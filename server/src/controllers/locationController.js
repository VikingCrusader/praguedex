import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import sharp from 'sharp';
import Location from '../models/Location.js';
import CheckIn from '../models/CheckIn.js';
import { locationCatalog } from '../services/locationCatalog.js';
import { BIG_BATCH } from '../utils/dbBatch.js';
import { generateLocationDescription } from '../services/claudeService.js';
import { RARITY_XP } from '../data/rarityMap.js';
import { packsOfCard } from '../data/packs.js';
import { shareKey, isShareKey } from '../utils/shareKey.js';
import cloudinary from '../config/cloudinary.js';
import { writeCoverThumb, removeCoverThumb } from '../utils/coverThumb.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PIXEL_ART_DIR = path.resolve(__dirname, '../../../client/public/pixel-art');
const COVER_MANIFEST_PATH = path.resolve(__dirname, '../../../client/src/utils/coverManifest.json');

// Keeps the frontend's slug -> local filename lookup (client/src/utils/coverManifest.json)
// in sync when a dev-mode upload drops a new file into PIXEL_ART_DIR, so the local copy
// is served on the next request instead of Cloudinary. Best-effort: never blocks the upload.
function updateCoverManifest(slug, filename) {
  try {
    const manifest = fs.existsSync(COVER_MANIFEST_PATH)
      ? JSON.parse(fs.readFileSync(COVER_MANIFEST_PATH, 'utf8'))
      : {};
    manifest[slug] = filename;
    const sorted = Object.fromEntries(
      Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))
    );
    fs.writeFileSync(COVER_MANIFEST_PATH, JSON.stringify(sorted, null, 2) + '\n', 'utf8');
  } catch (err) {
    console.error('Failed to update coverManifest.json:', err.message);
  }
}

function cloudinaryUpload(buffer, options) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) reject(err); else resolve(result);
    }).end(buffer);
  });
}

export const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
  },
});

// The card list, from the in-memory catalog (2026-12-02): it used to read
// every card from the database on each request (the stories too, on the
// database's side, since a projection doesn't save reading them), then the
// player's check-ins after that. Now the catalog's freshness check and the
// check-ins go together. The catalog's objects are shared: copy, never change.
export async function getLocations(req, res, next) {
  try {
    const { labels } = req.query;
    const labelArr = labels ? labels.split(',').map(l => l.trim()).filter(Boolean) : [];
    const [catalog, checkins] = await Promise.all([
      locationCatalog(),
      req.user
        ? CheckIn.find({ user: req.user._id }).select('location checkedInAt guessAttempt').batchSize(BIG_BATCH).lean()
        : null,
    ]);
    const locations = labelArr.length
      ? catalog.docs.filter(loc => (loc.labels || []).some(l => labelArr.includes(l)))
      : catalog.docs;

    if (checkins) {
      const checkinMap = new Map(checkins.map(c => [c.location.toString(), c]));
      return res.json(locations.map(loc => {
        const ci = checkinMap.get(loc._id.toString());
        return {
          ...loc,
          unlocked: !!ci,
          _checkedInAt: ci?.checkedInAt ?? null,
          // Found through a treasure hunt: which guess hit (shown on the card).
          _guessAttempt: ci?.guessAttempt ?? null,
        };
      }));
    }

    res.json(locations.map(loc => ({ ...loc, unlocked: false })));
  } catch (err) {
    next(err);
  }
}

// A card's story is only for those who collected it themselves (user's
// rule, 2026-10-16), or who added the card: everyone else gets just the
// opening paragraph or two, cut here so the rest never leaves the server.
// One paragraph when the story is short (3 paragraphs or fewer) or the EN
// opening is already long (over 20 words), else two.
const paras = text => (text || '').split('\n').filter(l => l.trim());
export function storyTeaser(description = {}) {
  const firstEnWords = paras(description.en)[0]?.trim().split(/\s+/).length || 0;
  const out = {};
  for (const lang of ['en', 'cz', 'zh', 'de']) {
    if (lang === 'de' && !description.de) continue; // no German yet: the client shows English
    const p = paras(description[lang]);
    out[lang] = p.slice(0, p.length <= 3 || firstEnWords > 20 ? 1 : 2).join('\n\n');
  }
  return out;
}
const isOwnCard = (location, user) => !!(user && location.addedBy && String(location.addedBy) === String(user._id));
// The location as returned after an edit or cover upload: still only the
// preview of the story for someone who hasn't collected the card.
async function forEditor(location, user) {
  const body = location.toObject();
  if (isOwnCard(location, user) || await CheckIn.exists({ user: user._id, location: location._id })) return body;
  return { ...body, description: storyTeaser(body.description), storyLocked: true };
}

export async function getLocation(req, res, next) {
  try {
    const location = await Location.findOne({ slug: req.params.slug });
    if (!location) return res.status(404).json({ code: 'locationNotFound', message: 'Location not found' });

    if (!location.description.en || !location.description.cz || !location.description.zh) {
      try {
        const desc = await generateLocationDescription(
          location.name,
          location.labels?.[0] || 'architecture',
          location.description.en || null
        );
        const patch = {};
        if (!location.description.en && desc.en) patch['description.en'] = desc.en;
        if (!location.description.cz && desc.cz) patch['description.cz'] = desc.cz;
        if (!location.description.zh && desc.zh) patch['description.zh'] = desc.zh;
        if (Object.keys(patch).length) {
          await Location.updateOne({ _id: location._id }, { $set: patch });
          if (patch['description.en']) location.description.en = patch['description.en'];
          if (patch['description.cz']) location.description.cz = patch['description.cz'];
          if (patch['description.zh']) location.description.zh = patch['description.zh'];
        }
      } catch (aiErr) {
        console.error('AI description generation failed:', aiErr.message);
      }
    }

    let unlocked = false;
    let checkedInAt = null;
    // Found on a treasure hunt: which guess hit and the XP it paid, shown
    // after the collection date in the detail view.
    let guessAttempt = null;
    let xpEarned = null;
    let huntMode = null;
    if (req.user) {
      const checkIn = await CheckIn.findOne({ user: req.user._id, location: location._id });
      unlocked = !!checkIn;
      checkedInAt = checkIn?.checkedInAt ?? null;
      guessAttempt = checkIn?.guessAttempt ?? null;
      xpEarned = checkIn?.xpEarned ?? null;
      huntMode = checkIn?.huntMode ?? null;
    }

    const body = { ...location.toObject(), unlocked, checkedInAt, guessAttempt, xpEarned, huntMode, packs: packsOfCard(location.slug) };
    if (unlocked || isOwnCard(location, req.user)) {
      // For the share button: a link with it opens the whole story (utils/shareKey.js).
      body.shareKey = shareKey(location.slug);
    } else if (isShareKey(location.slug, req.query.gift)) {
      body.storyGift = true; // the whole story to read; the card stays uncollected
    } else {
      body.description = storyTeaser(body.description);
      body.storyLocked = true;
    }
    res.json(body);
  } catch (err) {
    next(err);
  }
}

export async function deleteLocation(req, res, next) {
  try {
    const location = await Location.findOne({ slug: req.params.slug });
    if (!location) return res.status(404).json({ code: 'locationNotFound', message: 'Location not found' });

    if (location.coverImage?.startsWith('/pixel-art/')) {
      fs.unlink(path.join(PIXEL_ART_DIR, path.basename(location.coverImage)), () => {});
    } else if (location.coverImage?.includes('cloudinary.com')) {
      cloudinary.uploader.destroy(`prague-stories/covers/${req.params.slug}`).catch(() => {});
    }

    await CheckIn.deleteMany({ location: location._id });
    await location.deleteOne();
    res.json({ message: 'Location deleted', slug: req.params.slug });
  } catch (err) {
    next(err);
  }
}

export async function updateLocation(req, res, next) {
  try {
    const location = await Location.findOne({ slug: req.params.slug });
    if (!location) return res.status(404).json({ code: 'locationNotFound', message: 'Location not found' });

    const { name, localizedNames, labels, coordinates, wikipediaUrl, description, rarity } = req.body;

    if (name)                             location.name        = name;
    if (labels)                           location.labels      = Array.isArray(labels) ? labels : [labels];
    if (coordinates?.lat != null && coordinates?.lng != null) location.coordinates = coordinates;
    if (wikipediaUrl !== undefined)        location.wikipediaUrl = wikipediaUrl;
    if (rarity && RARITY_XP[rarity]) {
      location.rarity   = rarity;
      location.xpReward = RARITY_XP[rarity];
    }
    if (localizedNames) {
      if (localizedNames.cz !== undefined) location.localizedNames.cz = localizedNames.cz;
      if (localizedNames.zh !== undefined) location.localizedNames.zh = localizedNames.zh;
      if (localizedNames.de !== undefined) location.localizedNames.de = localizedNames.de;
      location.markModified('localizedNames');
    }
    if (description) {
      // Same rule as reading: only the story of a card you collected (or added).
      if (!isOwnCard(location, req.user) && !(await CheckIn.exists({ user: req.user._id, location: location._id }))) {
        return res.status(403).json({ code: 'storyLocked', message: 'Collect this card before editing its story' });
      }
      if (description.en !== undefined) location.description.en = description.en;
      if (description.cz !== undefined) location.description.cz = description.cz;
      if (description.zh !== undefined) location.description.zh = description.zh;
      location.markModified('description');
    }

    await location.save();
    res.json(await forEditor(location, req.user));
  } catch (err) {
    next(err);
  }
}

export async function createLocation(req, res, next) {
  try {
    const { name, localizedNames, labels, coordinates, wikipediaUrl, rarity, description } = req.body;
    if (!name || !coordinates?.lat || !coordinates?.lng) {
      return res.status(400).json({ message: 'name and coordinates are required' });
    }

    const slug = name.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim() + '-' + Date.now();

    const resolvedRarity = rarity && RARITY_XP[rarity] ? rarity : 'common';

    const location = await Location.create({
      name,
      slug,
      localizedNames: localizedNames || {},
      labels: Array.isArray(labels) ? labels : [],
      coordinates,
      wikipediaUrl: wikipediaUrl || '',
      description: description && typeof description === 'object'
        ? { en: description.en || '', cz: description.cz || '', zh: description.zh || '' }
        : {},
      addedBy:  req.user._id,
      rarity:   resolvedRarity,
      xpReward: RARITY_XP[resolvedRarity],
    });

    res.status(201).json(location);
  } catch (err) {
    next(err);
  }
}

export async function uploadCoverImage(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image file provided' });

    const location = await Location.findOne({ slug: req.params.slug });
    if (!location) return res.status(404).json({ code: 'locationNotFound', message: 'Location not found' });

    // Clean up old local file if it predates the Cloudinary migration
    if (location.coverImage?.startsWith('/pixel-art/')) {
      fs.unlink(path.join(PIXEL_ART_DIR, path.basename(location.coverImage)), () => {});
      removeCoverThumb(PIXEL_ART_DIR, path.basename(location.coverImage));
    }

    const webpBuffer = await sharp(req.file.buffer).webp({ quality: 85 }).toBuffer();

    const uploads = [
      cloudinaryUpload(webpBuffer, {
        public_id: `prague-stories/covers/${req.params.slug}`,
        overwrite: true,
        format: 'webp',
      }),
    ];

    let localFilename = null;
    if (process.env.NODE_ENV !== 'production') {
      localFilename = `${req.params.slug}-v${Date.now()}.webp`;
      uploads.push(
        fs.promises.writeFile(path.join(PIXEL_ART_DIR, localFilename), webpBuffer),
        writeCoverThumb(PIXEL_ART_DIR, localFilename, webpBuffer),
      );
    }

    const [result] = await Promise.all(uploads);
    if (localFilename) updateCoverManifest(req.params.slug, localFilename);

    location.coverImage = result.secure_url;
    await location.save();

    res.json(await forEditor(location, req.user));
  } catch (err) {
    next(err);
  }
}

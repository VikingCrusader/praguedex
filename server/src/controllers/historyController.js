import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import HistoryEvent from '../models/HistoryEvent.js';
import Location from '../models/Location.js';
import CheckIn from '../models/CheckIn.js';
import { HISTORY_ERAS } from '../data/historyEras.js';
import { PACKS } from '../data/packs.js';
import { BACKGROUND_HOSTS } from '../data/backgroundHosts.js';

// Single read endpoint for the whole History Timeline: the era roster (all
// six, including the five not seeded yet) plus every HistoryEvent, sorted
// for the scrub. Unlike GET /api/locations, this doesn't split list/detail —
// event copy is a few short hand-written sentences, not a heavy lazily
// generated description, so there's nothing worth deferring.
//
// relatedLandmarks are stored as bare slugs on the event; here they're
// resolved against the live locations collection in one batched query and
// enriched with everything LocationCard needs to render the exact same
// mystery/revealed card Explore uses (name, localizedNames, coordinates,
// rarity, labels, pixelArtKey, coverImage, xpReward, unlocked) — the History
// page renders these landmarks with that real component, not a bespoke
// chip. `unlocked` is computed the same way getLocations does it: false for
// a guest, true when the authenticated user (via optionalAuth) already has
// a CheckIn against it. A slug that doesn't resolve to a real Location is
// dropped rather than sent to the client as a dead link.
//
// The payload is mostly trilingual prose (~2.5 MB with every language), so the
// client passes `?lang=` and gets only that language: every `{ en, cz, zh }`
// object is collapsed to `{ [lang]: value }`, pre-applying the frontend's own
// `x[lang] || x.en` fallback. Without `lang`, all languages are returned.
// German: eras and the era-overview cards have it (2026-12-13), event cards
// era by era (eras 1–6 on 2026-12-14, eras 7–12 on 2026-12-15); a field without `de` falls back to English.
const LANGS = ['en', 'cz', 'zh', 'de'];

// Only the fields LocationCard renders; LocationDetail fetches the full doc
// by slug when a card is opened.
const LANDMARK_FIELDS = 'slug name localizedNames labels pixelArtKey rarity xpReward coverImage coordinates quarter';

function isLocalized(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  return keys.includes('en') && keys.every(k => LANGS.includes(k));
}

function pickLang(value, lang) {
  if (lang === 'all') return value;
  if (isLocalized(value)) return { [lang]: value[lang] || value.en };
  if (Array.isArray(value)) return value.map(v => pickLang(v, lang));
  if (value && typeof value === 'object' && value.constructor === Object) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, pickLang(v, lang)]));
  }
  return value;
}

// Every request used to pull all events (~2.5 MB of trilingual prose) from
// Atlas, which alone took most of a second. The assembled payload is now kept
// in memory, per language, and reused until the data changes. "Changed" is
// checked on each request with two tiny aggregates (document count + newest
// updatedAt, for events and locations), so a seed-script or updateOne sync
// shows up on the very next request. Per-user `unlocked` flags are applied
// on top of the cached payload.
let cache = { version: null, byLang: new Map() };
let building = null;

async function dataVersion() {
  const stamp = model => model.aggregate([
    { $group: { _id: null, n: { $sum: 1 }, latest: { $max: '$updatedAt' } } },
  ]).then(([r]) => `${r?.n ?? 0}@${r?.latest?.getTime?.() ?? 0}`);
  const [events, locations] = await Promise.all([stamp(HistoryEvent), stamp(Location)]);
  return `${events}|${locations}`;
}

// The events themselves, by _id, kept between rebuilds so that only the changed
// ones are fetched: Atlas can hand the whole timeline (7.6 MB) over at under
// 0.2 MB/s, 40 s and more (measured 2026-12-22), and one edited card used to
// pull all of it again. A change shows as a new updatedAt or a new size (a raw
// updateOne may leave updatedAt alone). On a developer's machine the store is also
// kept on disk, since nodemon empties the memory at every restart; in the temp
// folder, as nodemon would restart for a file written under server/.
let eventStore = null;
const STORE_FILE = !['production', 'test'].includes(process.env.NODE_ENV)
  ? path.join(os.tmpdir(), 'praguedex-history-events.json')
  : null;

async function loadEvents() {
  if (!eventStore) {
    const saved = STORE_FILE && await fs.readFile(STORE_FILE, 'utf8').then(JSON.parse).catch(() => null);
    eventStore = new Map(Array.isArray(saved) ? saved : []);
  }
  const store = eventStore;
  const stamps = new Map((await HistoryEvent.aggregate([
    { $project: { updatedAt: 1, size: { $bsonSize: '$$ROOT' } } },
  ])).map(d => [String(d._id), `${d.updatedAt?.getTime?.() ?? 0}:${d.size}`]));
  const changed = [...stamps.keys()].filter(id => store.get(id)?.stamp !== stamps.get(id));
  const gone = [...store.keys()].filter(id => !stamps.has(id));
  const docs = changed.length ? await HistoryEvent.find({ _id: { $in: changed } }).lean() : [];
  for (const event of docs) store.set(String(event._id), { stamp: stamps.get(String(event._id)), event });
  for (const id of gone) store.delete(id);
  if (STORE_FILE && (docs.length || gone.length)) {
    await fs.writeFile(STORE_FILE, JSON.stringify([...store])).catch(() => {});
  }
  return [...store.values()].map(s => s.event);
}

async function buildPayload() {
  const events = await loadEvents();
  // Era order first, then each era's overview card, then startYear. Sorting
  // by startYear alone can't place an era's overview ahead of a neighbouring
  // era's events when the two eras share a boundary year (1346).
  const eraIndex = new Map(HISTORY_ERAS.map((era, i) => [era.key, i]));
  events.sort((a, b) =>
    (eraIndex.get(a.era) ?? Infinity) - (eraIndex.get(b.era) ?? Infinity)
    || (b.cardType === 'overview') - (a.cardType === 'overview')
    || a.startYear - b.startYear);

  const allSlugs = [...new Set(events.flatMap(e => e.relatedLandmarks.map(r => r.slug)))];
  const locations = await Location.find(
    { slug: { $in: allSlugs } },
    LANDMARK_FIELDS
  ).lean();
  const locationBySlug = new Map(locations.map(loc => [loc.slug, { ...loc, unlocked: false }]));

  // A related landmark can be a card pack (data/packs.js); the pack wins over a
  // card of the same slug. Each player's progress in it is added on the client.
  const landmarkBySlug = new Map([
    ...locationBySlug,
    ...PACKS.map(({ slug, name, localizedNames, foil }) => [slug, { isPack: true, slug, name, localizedNames, foil }]),
  ]);

  // The events each background card hangs on (data/backgroundHosts.js), home
  // first; left out when none of them exists, and the client then hangs the
  // card on the event before it.
  const datedSlugs = new Set(events.filter(e => (e.cardType ?? 'event') === 'event').map(e => e.slug));
  const hostsOf = (event) => {
    if (event.cardType !== 'background') return {};
    const hosts = (BACKGROUND_HOSTS[event.slug] ?? []).filter(slug => datedSlugs.has(slug));
    return hosts.length ? { attachedTo: hosts } : {};
  };

  const enrichedEvents = events.map(event => ({
    ...event,
    ...hostsOf(event),
    relatedLandmarks: event.relatedLandmarks
      .filter(r => landmarkBySlug.has(r.slug))
      .map(r => ({ relation: r.relation, landmark: landmarkBySlug.get(r.slug) })),
  }));

  // Round-trip through JSON so ObjectIds/Dates become plain values, which
  // pickLang (and the cache) can treat as ordinary data.
  return JSON.parse(JSON.stringify({ eras: HISTORY_ERAS, events: enrichedEvents }));
}

async function getCachedPayload(lang) {
  const version = await dataVersion();
  if (version !== cache.version) {
    // Requests that come in while it is being built wait for the same build.
    if (building?.version !== version) {
      const promise = buildPayload().then(payload => {
        cache = { version, byLang: new Map([['all', payload]]) };
      }).finally(() => { if (building?.promise === promise) building = null; });
      building = { version, promise };
    }
    await building.promise;
  }
  const { byLang } = cache;
  if (!byLang.has(lang)) byLang.set(lang, pickLang(byLang.get('all'), lang));
  return byLang.get(lang);
}

// How far a reader at `slug` has got: dated events read so far (background and
// overview cards don't count) out of all of them, and the card they are on.
export async function historyReadingSummary(slug) {
  const { eras, events } = await getCachedPayload('all');
  const isEvent = e => (e.cardType ?? 'event') === 'event';
  const at = slug ? events.findIndex(e => e.slug === slug) : -1;
  return {
    read: at < 0 ? 0 : events.slice(0, at + 1).filter(isEvent).length,
    total: events.filter(isEvent).length,
    title: at < 0 ? null : events[at].title,
    era: at < 0 ? null : eras.find(era => era.key === events[at].era)?.title ?? null,
    // An era's overview card has no year of its own, as on the timeline.
    startYear: at < 0 || events[at].cardType === 'overview' ? null : events[at].startYear,
  };
}

// Test hook: the in-memory cache would otherwise outlive a test's DB reset
// whenever two tests happen to produce the same count/updatedAt stamp.
export function clearHistoryCache() {
  cache = { version: null, byLang: new Map() };
  building = null;
  eventStore = null;
}

// What a shared link's preview needs (client/api/share.mjs): title, hook line
// and picture of one card, without the whole timeline.
export async function getHistoryEventPreview(req, res, next) {
  try {
    const lang = LANGS.includes(req.query.lang) ? req.query.lang : 'en';
    const { events } = await getCachedPayload(lang);
    const event = events.find(e => e.slug === req.params.slug);
    if (!event) return res.status(404).json({ code: 'eventNotFound', message: 'Event not found' });
    res.json({
      slug: event.slug,
      title: event.title?.[lang] ?? '',
      hookLine: event.hookLine?.[lang] ?? '',
      image: event.images?.[0] ?? null,
    });
  } catch (err) {
    next(err);
  }
}

export async function getHistoryEvents(req, res, next) {
  try {
    const lang = LANGS.includes(req.query.lang) ? req.query.lang : 'all';
    const payload = await getCachedPayload(lang);

    let body = payload;
    if (req.user) {
      const checkins = await CheckIn.find({ user: req.user._id }).select('location').lean();
      const checkedIn = new Set(checkins.map(c => c.location.toString()));
      if (checkedIn.size > 0) {
        body = {
          ...payload,
          events: payload.events.map(event => ({
            ...event,
            relatedLandmarks: event.relatedLandmarks.map(r => (
              checkedIn.has(r.landmark._id)
                ? { ...r, landmark: { ...r.landmark, unlocked: true } }
                : r
            )),
          })),
        };
      }
    }

    // Short private cache: lets a reload render from the browser cache while
    // the next request revalidates. Private because `unlocked` is per-user.
    // Outside production the browser asks every time, so a card just written shows on the first reload.
    res.set('Cache-Control', process.env.NODE_ENV === 'production' ? 'private, max-age=60, stale-while-revalidate=86400' : 'private, no-cache');
    res.json(body);
  } catch (err) {
    next(err);
  }
}

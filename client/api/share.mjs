import { readFileSync } from 'node:fs';

// Vercel function behind /s/<kind>/<slug> (vercel.json; kinds in PAGES): the page
// a shared link points to. Programs that make link previews don't run the
// app, so they get the thing's own title, first lines and picture here; people are
// sent on to the card in the app.
const API = 'https://prague-stories-api.onrender.com/api';
const LANGS = { en: 'en_GB', cz: 'cs_CZ', zh: 'zh_CN', 'zh-tw': 'zh_TW', de: 'de_DE' };
const PREVIEW_BOT = /bot|crawl|spider|preview|facebookexternalhit|facebookcatalog|whatsapp|telegram|slack|discord|twitter|linkedin|pinterest|skype|viber|embed/i;
// As in src/utils/shareLink.js.
const PAGES = { card: '/explore', pack: '/explore', event: '/history', achievement: '/achievements', district: '/explore', quarter: '/explore' };
const FALLBACK = {
  title: 'Praguedex',
  description: 'Your Prague dex: over a thousand real places are cards waiting to be collected.',
  image: '/brand/app-icon.png',
};

const readJSON = (url) => {
  try { return JSON.parse(readFileSync(url, 'utf8')); } catch { return {}; }
};
let covers = null;
let areas = null;

// Simplified → Traditional, with the app's own converter; loaded only for zh-tw
// links. Should it fail, the preview stays Simplified.
let toTW = null;
async function traditional(text) {
  try {
    // Put together here, not taken from zhTW/index.js: Vercel turns the app's .js
    // files into CommonJS, and that one then asked for a build of opencc-js
    // that wasn't uploaded with the function.
    toTW ??= Promise.all([import('opencc-js/cn2t'), import('../src/utils/zhTW/convert.js')]).then(([opencc, ours]) => (
      (ours.makeToTW ?? ours.default.makeToTW)(opencc.Converter({ from: 'cn', to: 'tw' }))));
    return (await toTW)(text);
  } catch (err) {
    console.error('Share preview, Traditional:', err.message);
    return text;
  }
}

function localCover(slug, cloudUrl) {
  covers ??= readJSON(new URL('../src/utils/coverManifest.json', import.meta.url));
  const file = Object.hasOwn(covers, slug) ? covers[slug] : null;
  if (!file) return null;
  // As in src/utils/localCover.js: a newer upload to Cloudinary wins.
  const local = /-v(\d{10,})\.[a-z0-9]+$/i.exec(file);
  const cloud = /\/upload\/v(\d+)\//.exec(cloudUrl || '');
  if (local && cloud && Number(cloud[1]) * 1000 > Number(local[1])) return null;
  return `/pixel-art/${encodeURIComponent(file)}`;
}

const escape = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shorten = (text, max = 200) => {
  const chars = [...text.replace(/\s+/g, ' ').trim()];
  return chars.length > max ? `${chars.slice(0, max - 1).join('').trimEnd()}…` : chars.join('');
};

async function getJSON(path) {
  const res = await fetch(API + path, { signal: AbortSignal.timeout(7000) });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

async function previewOf(kind, slug, lang) {
  const key = lang === 'zh-tw' ? 'zh' : lang;
  if (kind === 'event') {
    const event = await getJSON(`/history/${encodeURIComponent(slug)}?lang=${key}`);
    return { title: event.title, description: event.hookLine, image: event.image };
  }
  if (kind === 'district' || kind === 'quarter') {
    // Their texts are in the app, not in the API (scripts/generateAreaPreviews.mjs).
    areas ??= readJSON(new URL('../src/utils/areaPreviews.json', import.meta.url));
    const area = areas[kind]?.[slug];
    if (!area) throw new Error(`no ${kind} ${slug}`);
    return { title: area.title[key], description: area.text[key], image: area.landmarks.map(s => localCover(s)).find(Boolean) };
  }
  if (kind === 'achievement') {
    const ach = await getJSON(`/user/achievements/${encodeURIComponent(slug)}?lang=${key}`);
    return { title: ach.name, description: ach.flavor, image: ach.image, small: true };
  }
  // A card or a pack. Asked without a gift, so only the opening of the story can
  // end up in a preview.
  const card = await getJSON(`/${kind === 'pack' ? 'packs' : 'locations'}/${encodeURIComponent(slug)}`);
  const story = card.description?.[key] || card.description?.en || '';
  return {
    title: (key !== 'en' && card.localizedNames?.[key]) || card.name,
    description: story.split('\n').find(line => line.trim()),
    image: localCover(slug, card.coverImage)
      || card.coverImage?.replace('/upload/', '/upload/f_jpg,q_auto,w_1200/'),
  };
}

export default async function handler(req, res) {
  const { searchParams } = new URL(req.url, 'https://praguedex.com');
  const one = name => String(req.query?.[name] ?? searchParams.get(name) ?? '');
  const kind = Object.hasOwn(PAGES, one('kind')) ? one('kind') : 'card';
  const slug = one('slug');
  const lang = Object.hasOwn(LANGS, one('lang')) ? one('lang') : 'en';
  const gift = /^[\w-]{22}$/.test(one('gift')) ? one('gift') : null;
  const valid = /^[\p{L}\p{N}_-]{1,120}$/u.test(slug);

  const params = new URLSearchParams(valid ? { [kind]: slug } : {});
  if (gift && (kind === 'card' || kind === 'pack')) params.set('gift', gift);
  params.set('lang', lang);
  const target = `${PAGES[kind]}?${params}`;

  // A person's browser opening the link needn't wait for the preview.
  if (req.headers['sec-fetch-dest'] === 'document' && !PREVIEW_BOT.test(req.headers['user-agent'] || '')) {
    res.statusCode = 302;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Location', target);
    res.end();
    return;
  }

  let found = null;
  if (valid) {
    try { found = await previewOf(kind, slug, lang); } catch (err) { console.error('Share preview:', err.message); }
  }
  if (found && lang === 'zh-tw') {
    found.title = await traditional(found.title);
    found.description = await traditional(found.description || '');
  }
  const title = found?.title ? `${found.title} · Praguedex` : FALLBACK.title;
  const description = shorten(found?.description || FALLBACK.description);
  const image = new URL(found?.image || FALLBACK.image, `https://${req.headers.host || 'praguedex.com'}`).href;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // A failed lookup isn't kept, so the next preview tries again.
  res.setHeader('Cache-Control', found ? 'public, s-maxage=3600, stale-while-revalidate=86400' : 'no-store');
  // No og:url: some sites open that address instead, which would lose the gift.
  res.end(`<!DOCTYPE html>
<html lang="${LANGS[lang].slice(0, 2)}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Praguedex">
<meta property="og:locale" content="${LANGS[lang]}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${escape(image)}">
<meta name="twitter:card" content="${found?.image && !found.small ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${escape(image)}">
<script>location.replace(${JSON.stringify(target).replace(/</g, '\\u003c')});</script>
</head>
<body><p><a href="${escape(target)}">${escape(title)}</a></p></body>
</html>`);
}

// Links to one card, history event, card pack, achievement or area guide (2026-12-30; docs/frontend-ui.md, "Sharing").
// On the live site they go through /s/... (client/api/share.mjs), a small page
// that gives social media the card's own title and picture and sends people on to
// the app. The dev server has no such page: there the link opens the app directly.
const PAGES = { card: '/explore', pack: '/explore', district: '/explore', quarter: '/explore', event: '/history', achievement: '/achievements' };

export function appPath(kind, slug, { lang, gift } = {}) {
  const params = new URLSearchParams({ [kind]: slug });
  if (gift) params.set('gift', gift);
  if (lang) params.set('lang', lang);
  return `${PAGES[kind]}?${params}`;
}

export function shareUrl(kind, slug, { lang, gift, origin = window.location.origin, preview = true } = {}) {
  if (!preview) return origin + appPath(kind, slug, { lang, gift });
  const params = new URLSearchParams();
  if (lang) params.set('lang', lang);
  if (gift) params.set('gift', gift);
  return `${origin}/s/${kind}/${encodeURIComponent(slug)}?${params}`;
}

// The gifts received in this visit: the key a collector's link carried, sent
// along when the card or pack is fetched so the server gives the whole story.
const KEY = 'storyGifts';
const read = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; }
};
let gifts = null;

export function rememberGift(kind, slug, key) {
  if (!key) return;
  gifts = { ...(gifts ?? read()), [`${kind}:${slug}`]: key };
  try { sessionStorage.setItem(KEY, JSON.stringify(gifts)); } catch { /* kept in memory */ }
}

export function giftFor(kind, slug) {
  gifts ??= read();
  return gifts[`${kind}:${slug}`] ?? null;
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch { /* no permission, or an in-app browser without it */ }
  const field = document.createElement('textarea');
  field.value = text;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.append(field);
  field.select();
  let done = false;
  try { done = document.execCommand('copy'); } catch { /* not supported */ }
  field.remove();
  return done;
}

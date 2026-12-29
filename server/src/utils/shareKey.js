import crypto from 'crypto';

// The gift in a shared link (user's decision, 2026-12-30): someone who collected
// a card, or unlocked a pack, can send a link that opens its whole story. The key
// is a signature of the kind and slug, so it opens that one card or pack only, can't be made up, and
// says nothing about who shared it. Changing JWT_SECRET ends all links sent so far
// (they then show the opening, like any other link).
export function shareKey(slug, kind = 'card') {
  return crypto.createHmac('sha256', process.env.JWT_SECRET)
    .update(`share-${kind}:${slug}`).digest('base64url').slice(0, 22);
}

export function isShareKey(slug, key, kind = 'card') {
  if (typeof key !== 'string') return false;
  const given = Buffer.from(key);
  const real = Buffer.from(shareKey(slug, kind));
  return given.length === real.length && crypto.timingSafeEqual(given, real);
}

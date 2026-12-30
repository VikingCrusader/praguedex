import { hasLocationConsent, requestLocationConsent, subscribeToLocationConsent } from './locationConsent';

// Explore: a locked card this close to the user starts revealing itself
// (name, colours, flickering cover; see LocationCard's `nearby`).
export const NEARBY_REVEAL_M = 100;
// Explore: a pack this close to any of its cards goes up front (on phones into
// the banner above the grid). Wider than a card's 100 m (2026-11-16, user's
// call): in the outer packs (Prokopské Valley, Barrandov, Kunratice, Jižní
// Město) cards stand 280–380 m apart, so 100 m missed people walking inside
// them, while in the centre 300 m adds at most one pack anywhere.
export const NEARBY_PACK_M = 300;

export function formatDistance(m) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
}

export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Shared position cache — populated by watchPosition in useProximityDetection
// and by getCurrentPosition. Emptied when location consent is withdrawn.
let _cachedPos = null;
const _subs = new Set();

// The browser itself says no (or has no geolocation), though the player agreed
// in the app. A position that arrives clears it.
let _refused = false;
const _offSubs = new Set();
export function setLocationRefused(refused) {
  if (_refused === refused) return;
  _refused = refused;
  _offSubs.forEach(cb => cb());
}
// No position can come: cards then show their place instead of a distance.
// Kept, not worked out each time: every card on a page asks.
let _consent = hasLocationConsent();
export const isLocationOff = () => !_consent || _refused;
export function subscribeToLocationOff(cb) {
  _offSubs.add(cb);
  return () => _offSubs.delete(cb);
}

export function setCachedPosition(lat, lng) {
  setLocationRefused(false);
  _cachedPos = { lat, lng, ts: Date.now() };
  _subs.forEach(cb => cb({ lat, lng }));
}

export function subscribeToPosition(cb) {
  _subs.add(cb);
  if (_cachedPos) cb({ lat: _cachedPos.lat, lng: _cachedPos.lng });
  return () => _subs.delete(cb);
}

// Forget the last known position; subscribers get null.
export function clearCachedPosition() {
  _cachedPos = null;
  _subs.forEach(cb => cb(null));
}

subscribeToLocationConsent(() => {
  _consent = hasLocationConsent();
  if (!_consent) clearCachedPosition();
  _offSubs.forEach(cb => cb());
});

// Asks the browser for the position only once the user has agreed to
// location use (utils/locationConsent.js); without that, the consent dialog
// opens first and a "Not now" rejects without touching the GPS. Only call
// this for something the user started (a check-in, a guess), since it may
// open that dialog; background callers check hasLocationConsent() first.
// The error carries a `code` so the page can say it in the player's language
// (utils/apiError.js).
function geoError(code, message) {
  const e = new Error(message);
  e.code = code;
  return e;
}

export async function getCurrentPosition() {
  if (!hasLocationConsent() && !(await requestLocationConsent())) {
    throw geoError('locationOff', 'Location use is turned off. You can allow it under Privacy.');
  }
  return new Promise((resolve, reject) => {
    // Use watchPosition's last result if it's less than 60 seconds old
    if (_cachedPos && Date.now() - _cachedPos.ts < 60_000) {
      resolve({ lat: _cachedPos.lat, lng: _cachedPos.lng });
      return;
    }
    if (!navigator.geolocation) {
      setLocationRefused(true);
      reject(geoError('noGeolocation', 'Geolocation is not supported by your browser'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCachedPosition(lat, lng);
        resolve({ lat, lng });
      },
      err => {
        if (err.code === err.PERMISSION_DENIED) {
          setLocationRefused(true);
          reject(geoError('locationDenied', 'Location permission denied'));
        } else {
          reject(geoError('locationUnavailable', 'Could not get your location'));
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  });
}

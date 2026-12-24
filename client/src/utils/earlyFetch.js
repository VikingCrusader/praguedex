import { locationAPI } from '../services/api';
import { loadPragueAreas } from './pragueAreas';
import { EXPLORE_SIDE_QUERY } from './exploreLayout';

// The Dex's card list is asked for as soon as the app starts (main.jsx), at
// the same time as the sign-in check, instead of after it (2026-11-27): the
// page uses it only once the check is done (ExplorePage), so on a cold start
// that was two round trips one after the other. The answer depends
// only on the token sent, so it is used only if the token is still the same.

let early = null;

// Resolves when the list has arrived (or failed); at once on other pages.
export function startEarlyFetches() {
  const { pathname } = window.location;
  if (pathname !== '/' && pathname !== '/explore') return Promise.resolve();
  const locations = locationAPI.getAll();
  const settled = locations.then(() => {}, () => {});
  early = { token: localStorage.getItem('token'), locations };
  // The side column's map needs the district and quarter outlines (a 214 KB
  // chunk); it used to be fetched only once the cards had arrived and the
  // page mounted. Phones and narrow windows have no side column.
  if (window.matchMedia?.(EXPLORE_SIDE_QUERY).matches) loadPragueAreas().catch(() => {});
  return settled;
}

// The early answer, once; null if there is none or the token has changed.
export function takeEarlyLocations() {
  if (!early) return null;
  const { token, locations } = early;
  early = null;
  return token === localStorage.getItem('token') ? locations : null;
}

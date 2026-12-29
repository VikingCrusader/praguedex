// Title, opening and landmarks of every area guide, for shared links' previews
// (api/share.mjs). Only for scripts/generateAreaPreviews.mjs and its test: it
// loads the guides in all languages, so the app must never import it.
import en from './areaGuides/en.js';
import cz from './areaGuides/cz.js';
import zh from './areaGuides/zh.js';
import de from './areaGuides/de.js';
import { AREA_GUIDE_KEYS, AREA_LANDMARKS, areaSlug } from './areaGuides/index.js';
import { quarterName } from './pragueQuarters.js';
import { QUARTER_DISTRICT } from './quarterDistricts.js';

const GUIDES = { en, cz, zh, de };
// As 'detail.district' in LanguageContext.jsx.
const DISTRICT = { en: n => `Prague ${n}`, cz: n => `Praha ${n}`, zh: n => `布拉格${n}区`, de: n => `Prag ${n}` };
const each = make => Object.fromEntries(Object.keys(GUIDES).map(lang => [lang, make(lang)]));

// A district's guide lists no landmarks: the first one of each of its quarters.
const landmarksOf = (kind, value) => AREA_LANDMARKS[kind]?.[value]
  ?? AREA_GUIDE_KEYS.quarter.filter(q => QUARTER_DISTRICT[q] === value).flatMap(q => AREA_LANDMARKS.quarter[q]?.slice(0, 1) ?? []);

export function buildAreaPreviews() {
  return Object.fromEntries(['district', 'quarter'].map(kind => [kind, Object.fromEntries(
    AREA_GUIDE_KEYS[kind].map(value => [areaSlug(value), {
      title: each(lang => (kind === 'district' ? DISTRICT[lang](value.slice(6)) : quarterName(value, lang))),
      text: each(lang => [...GUIDES[lang][kind][value][0].p[0]].slice(0, 220).join('')),
      landmarks: landmarksOf(kind, value).slice(0, 4), // the first with a cover is the picture
    }]),
  )]));
}

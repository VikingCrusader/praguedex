import { ERA_ALIASES, EVENT_ALIASES } from './historyAliases';
import { HISTORY_ERA_LINES } from './historyEraLines';
import { bareYear } from './bareYear';

// Search of the History contents (HistoryContents): titles, years and the
// other names in historyAliases.js. Not the cards' texts.

const HAN = /\p{Script=Han}/u;
const plain = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss').replace(/['’]/g, '');
const words = (s) => plain(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const packed = (s) => words(s).join('');
// "WWI" must not find WWII, nor "World War I" the second one.
const EXACT = /^(ww)?i{1,3}$/;

// 0 the whole name, 1 its beginning, 2 somewhere in it, null not at all.
// Chinese matches anywhere; other languages from the start of a word, so that
// "hus" doesn't find "Olomouchus" and endings needn't be typed.
export function matchRank(query, name) {
  const q = packed(query);
  const n = packed(name);
  if (!q || !n) return null;
  if (q === n) return 0;
  if (HAN.test(query)) return n.startsWith(q) ? 1 : n.includes(q) ? 2 : null;
  const own = words(name);
  const found = words(query).every(w => own.some(o => (EXACT.test(w) ? o === w : o.startsWith(w))));
  if (!found) return null;
  return own[0].startsWith(words(query)[0]) ? 1 : 2;
}

// Best match among [text, shown] pairs; `shown` names the alias that matched.
function best(query, names) {
  let hit = null;
  for (const [name, alias] of names) {
    const rank = matchRank(query, name);
    if (rank !== null && (!hit || rank < hit.rank)) hit = { rank, alias };
  }
  return hit;
}

// The years an era covers, from its English line ("1618–1648"; "Prehistory –
// c. AD 800" runs up to its year, "1989–present" on from it).
function span(line) {
  const years = (line.years.en.match(/\d+/g) ?? []).map(Number);
  if (years.length > 1) return years;
  return line === HISTORY_ERA_LINES[0] ? [-Infinity, years[0]] : [years[0], Infinity];
}

// `loc` gives a field in the reader's language, `convert` turns Simplified
// into Traditional for readers who use it; both spellings are searched.
export function searchHistory(query, { events, eras, lang, loc, convert = (s) => s }) {
  if (!packed(query)) return { eras: [], events: [] };
  const aliases = (list = []) => list.flatMap(a => {
    const shown = convert(a);
    return shown === a ? [[a, a]] : [[shown, shown], [a, shown]];
  });
  const year = /^\s*\d{3,4}\s*$/.test(query) ? Number(query) : null;

  const foundEras = eras.flatMap((era) => {
    const line = HISTORY_ERA_LINES.find(l => l.key === era.key);
    const titles = Object.values({ ...line?.title, ...era.title }).filter(v => typeof v === 'string');
    let hit = best(query, [...titles.map(v => [v, null]), [loc(era.title), null], ...aliases(ERA_ALIASES[era.key])]);
    if (!hit && year !== null && line) {
      const [from, to] = span(line);
      if (year >= from && year <= to) hit = { rank: 2, alias: null };
    }
    return hit ? [{ era, ...hit }] : [];
  });

  const foundEvents = events.flatMap((event) => {
    if (event.cardType === 'overview') return [];
    const hit = best(query, [
      ...new Set([loc(event.title), ...Object.values(event.title ?? {})].filter(v => typeof v === 'string')),
      loc(event.year), bareYear(event.startYear, lang),
    ].map(v => [v, null]).concat(aliases(EVENT_ALIASES[event.slug])));
    return hit ? [{ event, ...hit }] : [];
  });
  foundEvents.sort((a, b) => a.rank - b.rank || a.event.startYear - b.event.startYear);
  return { eras: foundEras, events: foundEvents };
}

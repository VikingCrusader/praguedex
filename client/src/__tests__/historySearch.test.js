import fs from 'fs';
import path from 'path';
import { ERA_ALIASES, EVENT_ALIASES } from '../utils/historyAliases';
import { HISTORY_ERA_LINES } from '../utils/historyEraLines';
import { matchRank, searchHistory } from '../utils/historySearch';

const ev = (slug, startYear, zh, extra) => ({ slug, startYear, cardType: 'event', title: { zh }, year: { zh: `${startYear}年` }, ...extra });
const eras = HISTORY_ERA_LINES.map(l => ({ key: l.key, title: l.title }));
const events = [
  ev('era-guide-fire-and-ashes', 1618, '白山', { cardType: 'overview' }),
  ev('two-hours-1620', 1620, '两个钟头'),
  ev('thirty-years-1648', 1648, '三十年'),
  ev('a-peace-for-thirty-one-years-1485', 1485, '约好三十一年'),
];
const find = (q, more) => {
  const r = searchHistory(q, { events, eras, lang: 'zh', loc: f => f?.zh ?? '', ...more });
  return { eras: r.eras.map(e => e.era.key), events: r.events.map(e => e.event.slug) };
};

describe('history contents search', () => {
  test.each(['三十年战争', '三十年', 'Třicetiletá válka', 'tricetileta', 'dreissigjahriger krieg', "thirty years' war"])('%s finds Fire and Ashes', (q) => {
    expect(find(q).eras).toEqual(['fire-and-ashes']);
  });
  test.each(['二战', '第二次世界大战', 'WW2', 'WWII', 'World War II'])('%s finds only the occupation', (q) => {
    expect(find(q).eras).toEqual(['nazi-nightmare']);
  });
  test('WWI does not find the second war', () => {
    expect(find('WWI').eras).toEqual(['chimneys-and-song']);
    expect(find('World War I').eras).toEqual(['chimneys-and-song']);
  });
  test.each(['白山', '白山战役', 'bila hora', 'White Mountain'])('%s finds Two Hours, never the overview card', (q) => {
    expect(find(q)).toEqual({ eras: [], events: ['two-hours-1620'] });
  });
  test('a year finds its events and the chapters it falls in', () => {
    expect(find('1620')).toEqual({ eras: ['fire-and-ashes'], events: ['two-hours-1620'] });
    expect(find('1995').eras).toEqual(['freedom-regained']);
  });
  test('Traditional finds the same as Simplified', () => {
    const convert = s => s.replace(/战/g, '戰').replace(/争/g, '爭');
    expect(find('三十年戰爭', { convert }).eras).toEqual(['fire-and-ashes']);
    expect(find('三十年战争', { convert }).eras).toEqual(['fire-and-ashes']);
  });
  test('Latin words match from their start only; nothing for blanks', () => {
    expect(matchRank('hus', 'Jan Hus')).toBe(2);
    expect(matchRank('ountain', 'White Mountain')).toBeNull();
    expect(find(' · ')).toEqual({ eras: [], events: [] });
  });
  test('every alias belongs to a real chapter or event, and none is empty', () => {
    const seed = fs.readFileSync(path.resolve(process.cwd(), '../server/src/data/seedHistoryEvents.js'), 'utf8');
    const slugs = new Set([...seed.matchAll(/\bslug['"]?: ['"]([^'"]+)['"]/g)].map(m => m[1]));
    expect(Object.keys(EVENT_ALIASES).filter(s => !slugs.has(s))).toEqual([]);
    expect(Object.keys(ERA_ALIASES).sort()).toEqual(HISTORY_ERA_LINES.map(e => e.key).sort());
    for (const names of [...Object.values(ERA_ALIASES), ...Object.values(EVENT_ALIASES)]) expect(names.every(n => n.trim())).toBe(true);
  });
});

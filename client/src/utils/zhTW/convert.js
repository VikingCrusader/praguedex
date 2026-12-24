// Simplified → Traditional as written in Taiwan.
//
// OpenCC reads left to right and takes the longest phrase it knows, so it cuts
// through names and words: 走遍布拉格 became 走遍佈拉格, 霍莱绍维采 became
// 霍萊紹維採. Our own dictionary (dictionary.js) therefore goes first: whatever
// it knows is settled, and OpenCC only converts the text in between.
// `base` is the plain OpenCC converter (cn → tw).
import { ENTRIES, NAMES } from './dictionary.js';

// "几周!围边=幾週": 几周 becomes 幾週, unless 围 or 边 comes next.
function parse(text) {
  return text.trim().split(/\s+/).map(item => {
    const eq = item.lastIndexOf('=');
    const [from, not = ''] = item.slice(0, eq).split('!');
    return { from, not, to: item.slice(eq + 1) };
  });
}

function buildIndex(entries) {
  const index = new Map();
  for (const entry of entries) {
    const first = entry.from[0];
    if (!index.has(first)) index.set(first, []);
    index.get(first).push(entry);
  }
  for (const list of index.values()) list.sort((a, b) => b.from.length - a.from.length);
  return index;
}

// Metres are 公尺 in Taiwan. Only a 米 right after a number is a length
// ("100米", "几米"), so names like 斯米霍夫 or 米兰 stay as they are.
// 千米 (kilometre) becomes 公里, not 千公尺.
function units(text) {
  return text
    .replace(/([0-9.]+)(\s*)攝氏度/g, '攝氏$1$2度')
    .replace(/([0-9〇零一二三四五六七八九十百萬])(\s*)千米/g, '$1$2公里')
    .replace(/([0-9〇零一二三四五六七八九十百千萬兩幾數半多每]|[十百]來)(\s*)米(?![蘭開尼諾克拉爾])/g, '$1$2公尺');
}

export function makeToTW(base) {
  const entries = parse(ENTRIES);
  const single = new Map(entries.filter(e => e.from.length === 1).map(e => [e.from, e.to]));
  const spell = c => (c === '里' ? '里' : single.get(c) ?? base(c));
  for (const name of NAMES.trim().split(/\s+/)) {
    entries.push({ from: name, not: '', to: [...name].map(spell).join('') });
  }
  const index = buildIndex(entries);

  return function toTW(text) {
    let out = '';
    let from = 0; // start of the stretch left to OpenCC
    let i = 0;
    while (i < text.length) {
      const hit = index.get(text[i])?.find(e =>
        text.startsWith(e.from, i) && !(e.not && e.not.includes(text[i + e.from.length] || '\n')));
      if (hit) {
        if (from < i) out += base(text.slice(from, i));
        out += hit.to;
        i += hit.from.length;
        from = i;
      } else {
        i += 1;
      }
    }
    if (from < text.length) out += base(text.slice(from));
    return units(out);
  };
}

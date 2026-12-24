/**
 * Looks for Traditional Chinese that may have come out wrong, in all the
 * Chinese text of the app (client/src and server/src). Run it after writing
 * new content; it only prints what nobody has looked at yet.
 *
 *   npm run audit:tw              list new suspicious places
 *   npm run audit:tw -- --accept  they are all right: remember them
 *
 * Something wrong? Add the word to src/utils/zhTW/dictionary.js
 * (docs/zh-traditional.md) and run it again.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ST_PHRASES from 'opencc-js/dict/STPhrases';
import ST_CHARACTERS from 'opencc-js/dict/STCharacters';
import TW_VARIANTS from 'opencc-js/dict/TWVariants';
import TW_PHRASES from 'opencc-js/dict/TWPhrases';
import { makeToTW } from '../src/utils/zhTW/convert.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REVIEWED = path.join(HERE, 'zhTWReviewed.txt');
const ROOTS = [path.join(HERE, '../src'), path.join(HERE, '../../server/src')];
const LONGEST = 8;

const table = text => new Map(text.split('|').map(line => {
  const space = line.indexOf(' ');
  return [line.slice(0, space), line.slice(space + 1)];
}));
const phrases = table(ST_PHRASES);
const characters = table(ST_CHARACTERS);
const variants = table(TW_VARIANTS);
const look = word => [...(phrases.get(word) ?? characters.get(word) ?? word)]
  .map(c => variants.get(c) ?? c).join('');

// OpenCC cuts text into words from the left. Where cutting from the right
// gives other characters, one of the two has cut through a word.
function fromLeft(text) {
  let out = '';
  for (let i = 0; i < text.length;) {
    let n = Math.min(LONGEST, text.length - i);
    while (n > 1 && !phrases.has(text.slice(i, i + n))) n -= 1;
    out += look(text.slice(i, i + n));
    i += n;
  }
  return out;
}
function fromRight(text) {
  let out = '';
  for (let i = text.length; i > 0;) {
    let n = Math.min(LONGEST, i);
    while (n > 1 && !phrases.has(text.slice(i - n, i))) n -= 1;
    out = look(text.slice(i - n, i)) + out;
    i -= n;
  }
  return out;
}

function chineseTexts() {
  const files = [];
  const walk = dir => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!['node_modules', '__tests__', 'zhTW'].includes(entry.name)) walk(full);
      } else if (/\.(jsx?|json)$/.test(entry.name)) files.push(full);
    }
  };
  ROOTS.forEach(walk);
  const texts = new Set();
  for (const file of files) {
    const source = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const line of source.split('\n')) {
      if (/^\s*(\/\/|\*)/.test(line)) continue;
      const plain = line.replace(/\s\/\/ .*$/, '').replace(/\[\[[^\]]*\]\]/g, '').replace(/\\n/g, '\n');
      for (const text of plain.match(/[\u4e00-\u9fff，、·0-9“”《》]*[\u4e00-\u9fff][\u4e00-\u9fff，、·0-9“”《》]*/g) || []) texts.add(text);
    }
  }
  return texts;
}

// Characters that mostly spell out foreign names: a 裡 between two of them is
// probably a 里.
const NAME = '[阿埃艾奧巴貝比波伯博布達德迪爾法費弗戈格哈赫胡基加卡科克庫拉萊蘭雷黎利盧魯羅洛馬邁曼梅莫穆納內尼諾帕佩皮普契切薩塞沙斯蘇塔泰特提蒂圖托瓦維韋沃西希謝亞揚耶伊茲茨]';
const nameWithInside = new RegExp(`(?<=${NAME})裡(?=${NAME})`, 'g');
const mainland = [...table(TW_PHRASES)].filter(([cn, tw]) => cn !== tw && cn.length > 1);

const left = makeToTW(fromLeft);
const right = makeToTW(fromRight);
const found = new Set();
for (const text of chineseTexts()) {
  const a = left(text);
  const b = right(text);
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) found.add(`字 ${a.slice(Math.max(0, i - 2), i)}[${a[i]}/${b[i]}]${a.slice(i + 1, i + 3)}`);
  }
  for (const m of a.matchAll(nameWithInside)) found.add(`里 ${a.slice(Math.max(0, m.index - 2), m.index + 3)}`);
  for (const [cn, tw] of mainland) {
    // Only the word, not every place it is used: one decision covers them all.
    if (a.includes(cn)) found.add(`词 ${cn} (${tw}?)`);
  }
}

const reviewed = new Set(existsSync(REVIEWED) ? readFileSync(REVIEWED, 'utf8').split(/\r?\n/).filter(Boolean) : []);
const fresh = [...found].filter(item => !reviewed.has(item)).sort();
if (process.argv.includes('--accept')) {
  writeFileSync(REVIEWED, `${[...found].sort().join('\n')}\n`);
  console.log(`${found.size} remembered (${fresh.length} new)`);
} else {
  console.log(fresh.length ? fresh.join('\n') : 'Nothing new to look at.');
}

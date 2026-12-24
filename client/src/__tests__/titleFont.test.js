import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import path from 'path';
import { toTW } from '../utils/zhTW';

// Chinese page titles use a small subset of 朱雀仿宋. A character missing from it
// falls back to another face, in the middle of the title. If this fails, run
// `python scripts/subsetTitleFonts.py title` from client/.
const root = path.resolve(__dirname, '../..');
const read = file => readFileSync(path.join(root, file), 'utf8');
const chars = new Set(read('scripts/zhuqueTitleChars.txt').trim());

const source = read('src/context/LanguageContext.jsx');
const zhStart = source.indexOf('  zh: {');
const zh = source.slice(zhStart, source.slice(zhStart).search(/\r?\n {2}\},/) + zhStart);
const others = ['detail.district', 'history.heroTitle', 'explore.myCollection', 'nav.more', 'auth.login', 'auth.register', 'draw.modeHunt'];
const titles = [...zh.matchAll(/'([\w.]+)': '([^']*)'/g)]
  .filter(([, key]) => /^\w+\.title\w*$/.test(key) || others.includes(key));

test('finds the Chinese page titles', () => {
  const keys = titles.map(([, key]) => key);
  expect(keys).toEqual(expect.arrayContaining([...others, 'explore.titleCollection', 'explore.titlePacks', 'map.titleCity', 'dashboard.title']));
});

test.each(titles.map(([, key, text]) => [key, text]))('the title font has every character of %s', (key, text) => {
  const plain = text.replace('{n}', '');
  const missing = [...plain, ...toTW(plain)].filter(c => c !== ' ' && !chars.has(c));
  expect(missing).toEqual([]);
});

test.each(['zhuque-title', 'title-digits'])('the address of %s changes with the file', name => {
  const hash = createHash('sha256').update(readFileSync(path.join(root, `public/fonts/${name}.woff2`))).digest('hex').slice(0, 8);
  expect(read('src/styles/global.css')).toContain(`/fonts/${name}.woff2?v=${hash}`);
});

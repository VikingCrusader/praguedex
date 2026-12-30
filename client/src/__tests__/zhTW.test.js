import { readFileSync } from 'fs';
import path from 'path';
import { toTW } from '../utils/zhTW';

// Each of these came out wrong with plain OpenCC, or shows an exception that a
// rule must not swallow.
test.each([
  // names are not words
  ['走遍布拉格的每个街区', '走遍布拉格的每個街區'],
  ['霍莱绍维采和弗尔绍维采制糖厂', '霍萊紹維采和弗爾紹維采製糖廠'],
  ['弗里德兰公爵', '弗里德蘭公爵'],
  ['教皇使节范蒂诺', '教皇使節范蒂諾'],
  ['罗兹托基', '羅茲托基'],
  ['埃里希·鲁登道夫', '埃里希·魯登道夫'],
  ['改名叫乌尔里克·罗伊斯', '改名叫烏爾里克·羅伊斯'],
  ['约瑟夫·莫德里后来在法庭上说', '約瑟夫·莫德里後來在法庭上說'],
  ['尼采自己', '尼采自己'],
  ['哥特瓦尔德', '哥特瓦爾德'],
  // characters with several forms
  ['德语里说的是喂牲口', '德語裡說的是餵牲口'],
  ['皇帝的面点燃了', '皇帝的面點燃了'],
  ['面包、面粉，外面包着石头', '麵包、麵粉，外面包著石頭'],
  ['七百年历史，新日历', '七百年歷史，新日曆'],
  ['在议会里布道', '在議會裡佈道'],
  ['菜单只有捷克文，一只猫', '菜單只有捷克文，一隻貓'],
  ['大火把钟熔化了', '大火把鐘熔化了'],
  ['国王后来，王后', '國王後來，王后'],
  ['才被发明出来，头发', '才被發明出來，頭髮'],
  ['池塘被排干，领主的活干完了，互不干涉', '池塘被排乾，領主的活幹完了，互不干涉'],
  ['从未被征服，被征税', '從未被征服，被徵稅'],
  ['几周后，教堂周围', '幾週後，教堂周圍'],
  ['从不向往外国', '從不嚮往外國'],
  ['在索尔费里诺会战', '在索爾費里諾會戰'],
  ['意大利的加里波第', '義大利的加里波第'],
  // Taiwanese words
  ['土豆仓库', '馬鈴薯倉庫'],
  ['哥特式教堂旁的酒店', '哥德式教堂旁的飯店'],
  ['地铁站', '地鐵站'],
  ['开普勒和斯大林', '克卜勒和史達林'],
  ['老约翰·施特劳斯', '老約翰·史特勞斯'],
  ['他的士兵在布尔诺', '他的士兵在布爾諾'],
  ['高约43米，几米外，120平方米，3千米', '高約43公尺，幾公尺外，120平方公尺，3公里'],
  ['米兰的斯米霍夫', '米蘭的斯米霍夫'],
])('%s', (cn, tw) => {
  expect(toTW(cn)).toBe(tw);
});

test('keeps the markup of History texts', () => {
  expect(toTW('[[link:the-diet-1619]]邦联[[/link]]\n\n[[quote:1]]')).toBe('[[link:the-diet-1619]]邦聯[[/link]]\n\n[[quote:1]]');
});

test('no name of a city quarter has a word character in it', () => {
  const source = readFileSync(path.resolve(__dirname, '../utils/pragueQuarters.js'), 'utf8');
  const names = [...source.matchAll(/zh: '([^']*)'/g)].map(m => toTW(m[1]));
  expect(names.length).toBeGreaterThan(100);
  expect(names.filter(name => /[採佈託裡範鬆剋]/.test(name))).toEqual([]);
});

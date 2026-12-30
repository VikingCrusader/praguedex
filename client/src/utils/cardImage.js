// A still picture of a card on the page, as a PNG (SaveCardButton). The browser
// draws it itself: the card is copied with every computed style written into it,
// its pictures and the fonts it uses are put in as data, and the copy goes through
// an SVG <foreignObject> onto a canvas. So the picture always follows the card's
// CSS, and nothing is drawn a second time by hand.
//
// Every length is written into the copy already enlarged, and nothing is scaled
// afterwards: Safari draws shadows and positioned elements of a scaled
// <foreignObject> in the wrong place.

const PICTURE_W = 1080;
// The moment the looping effects are stopped at: the same picture every time.
const STILL_MS = 2500;

// Every browser on an iPhone is Safari inside.
const isSafari = () => /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent);

const pause = ms => new Promise(r => setTimeout(r, ms));

const kept = new Map(); // address → promise of its data: URL
function asData(url) {
  if (url.startsWith('data:')) return Promise.resolve(url);
  if (!kept.has(url)) {
    const job = fetch(url).then(async (res) => {
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      const blob = await res.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    });
    job.catch(() => kept.delete(url));
    kept.set(url, job);
  }
  return kept.get(url);
}

// Inside an SVG, Safari leaves out a background or mask of more than about
// 500 KB unpacked (the corner ornaments), so there it gets a smaller one.
const SAFARI_SIDE = 300; // 360 is already too big
async function asCssImage(url) {
  const data = await asData(url);
  if (!isSafari() || data.startsWith('data:image/svg')) return data;
  const key = `small ${url}`;
  if (!kept.has(key)) {
    kept.set(key, load(data).then((img) => {
      const k = SAFARI_SIDE / Math.max(img.naturalWidth, img.naturalHeight);
      if (k >= 1) return data;
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/png');
    }));
  }
  return kept.get(key);
}

const URL_RE = /url\((?:"([^"]*)"|'([^']*)'|([^"')]+))\)/g;
async function inlineUrls(css) {
  const found = [...css.matchAll(URL_RE)].filter(m => !/^(data:|#)/.test(m[1] ?? m[2] ?? m[3]));
  for (const m of found) {
    const data = await asCssImage(new URL(m[1] ?? m[2] ?? m[3], document.baseURI).href);
    css = css.replace(m[0], () => `url("${data}")`);
  }
  return css;
}

// Computed lengths are all in px; a matrix has its shift in bare numbers.
// Text and addresses in quotes stay as they are.
function enlarge(css, k) {
  return css.split(/("(?:[^"\\]|\\.)*")/).map((part, i) => (i % 2 ? part : part
    .replace(/(-?[\d.]+(?:e-?\d+)?)px/g, (_, n) => `${n * k}px`)
    .replace(/matrix\(([^)]*)\)/g, (_, m) => {
      const n = m.split(',').map(Number);
      return `matrix(${[...n.slice(0, 4), n[4] * k, n[5] * k].join(',')})`;
    }))).join('');
}

function styleText(cs, k) {
  let out = '';
  for (let i = 0; i < cs.length; i++) {
    const p = cs[i];
    if (/^(--|animation|transition|will-change|cursor|zoom|stroke)/.test(p)) continue; // Safari: `stroke-color` would win over the lettering's -webkit-text-stroke
    out += `${p}:${cs.getPropertyValue(p)};`;
  }
  return enlarge(out, k);
}

// Text that stands on one line must not break at the picture's larger size.
function onOneLine(el, cs) {
  if (!el.childNodes.length || [...el.childNodes].some(n => n.nodeType !== 3)) return false;
  const range = document.createRange();
  range.selectNodeContents(el);
  const line = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
  return range.getBoundingClientRect().height < line * 1.6;
}

// ── Fonts ──────────────────────────────────────────────────

function inRange(code, range) {
  if (!range) return true;
  return range.split(',').some((part) => {
    const [a, b] = part.trim().replace(/^U\+/i, '').split('-');
    const from = parseInt(a.replace(/\?/g, '0'), 16);
    const to = parseInt(b ?? a.replace(/\?/g, 'F'), 16);
    return code >= from && code <= to;
  });
}

const bare = family => family.trim().replace(/^["']|["']$/g, '');

function facesIn(rules, base, out) {
  for (const rule of rules) {
    if (rule.type === 5) { // @font-face
      const get = p => rule.style.getPropertyValue(p);
      const src = get('src');
      const urls = [...src.matchAll(URL_RE)].map(m => m[1] ?? m[2] ?? m[3]);
      const url = urls.find(u => /woff2/.test(u)) ?? urls[0];
      if (!url) continue;
      const weight = (get('font-weight') || '400').replace('normal', '400').replace('bold', '700').split(/\s+/).map(Number);
      out.push({
        family: bare(get('font-family')),
        style: get('font-style') || 'normal',
        min: weight[0], max: weight[1] ?? weight[0],
        range: get('unicode-range'),
        url: new URL(url, base).href,
      });
    } else if (rule.cssRules) facesIn(rule.cssRules, base, out);
  }
}

async function allFaces() {
  const lists = await Promise.all([...document.styleSheets].map(async (sheet) => {
    const out = [];
    const base = sheet.href || document.baseURI;
    try {
      facesIn(sheet.cssRules, base, out);
    } catch (_) { // another site's stylesheet (Google Fonts): read its text instead
      try {
        const doc = document.implementation.createHTMLDocument('');
        const style = doc.createElement('style');
        style.textContent = await (await fetch(sheet.href)).text();
        doc.head.append(style);
        facesIn(style.sheet.cssRules, base, out);
      } catch (__) { /* that font falls back to the next one */ }
    }
    return out;
  }));
  return lists.flat();
}

// Only the files that hold the card's own letters: the Chinese fonts come in
// hundreds of slices.
// (One weight is written as one number: given a range, Safari makes no bold of it.)
async function fontCss(texts) {
  const faces = await allFaces();
  const chosen = new Set();
  for (const { text, families, weight, style } of texts) {
    let codes = [...new Set(text + text.toUpperCase())].map(c => c.codePointAt(0)).filter(c => c > 32);
    for (const family of families) {
      const own = faces.filter(f => f.family === family);
      if (!own.length) continue; // a font of the system's
      const off = f => (weight < f.min ? f.min - weight : weight > f.max ? weight - f.max : 0) + (f.style === style ? 0 : 1000);
      const nearest = Math.min(...own.map(off));
      const fit = own.filter(f => off(f) === nearest);
      codes = codes.filter((code) => {
        const face = fit.findLast?.(f => inRange(code, f.range)) ?? fit.find(f => inRange(code, f.range));
        if (face) chosen.add(face);
        return !face;
      });
      if (!codes.length) break;
    }
  }
  const css = await Promise.all([...chosen].map(async (f) => {
    try {
      return `@font-face{font-family:"${f.family}";font-style:${f.style};font-weight:${f.min === f.max ? f.min : `${f.min} ${f.max}`};${f.range ? `unicode-range:${f.range};` : ''}src:url("${await asData(f.url)}")}`;
    } catch (_) { return ''; }
  }));
  return css.join('\n');
}

// ── The copy ───────────────────────────────────────────────

async function toSvg(card, k, w, h) {
  const texts = [];
  let rules = '';
  let count = 0;

  const copy = async (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none') return null;
    const out = el.cloneNode(false);
    for (const { name } of [...out.attributes]) if (name !== 'alt') out.removeAttribute(name);
    let css = styleText(cs, k);
    if (onOneLine(el, cs)) css += 'white-space:nowrap;';
    if (el === card) css += 'margin:0;transform:none;box-shadow:none;';
    out.setAttribute('style', await inlineUrls(css));
    if (el.tagName === 'IMG') { out.setAttribute('decoding', 'sync'); out.setAttribute('src', await asData(el.currentSrc || el.src)); }

    const font = c => ({ families: c.fontFamily.split(',').map(bare), weight: Number(c.fontWeight) || 400, style: c.fontStyle });
    for (const pseudo of ['::before', '::after']) {
      const ps = getComputedStyle(el, pseudo);
      if (ps.content === 'none' || ps.content === 'normal' || ps.display === 'none') continue;
      const cls = `p${count++}`;
      out.setAttribute('class', `${out.getAttribute('class') || ''} ${cls}`.trim());
      rules += `.${cls}${pseudo}{${await inlineUrls(styleText(ps, k))}}\n`;
      texts.push({ text: ps.content, ...font(ps) });
    }
    for (const node of el.childNodes) {
      if (node.nodeType === 3) {
        out.append(node.cloneNode());
        if (node.data.trim()) texts.push({ text: node.data, ...font(cs) });
      } else if (node.nodeType === 1) {
        const child = await copy(node);
        if (child) out.append(child);
      }
    }
    return out;
  };

  const body = await copy(card);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', w);
  svg.setAttribute('height', h);
  const style = document.createElementNS(NS, 'style');
  style.textContent = `${await fontCss(texts)}\n${rules}`;
  const holder = document.createElementNS(NS, 'foreignObject');
  holder.setAttribute('width', '100%');
  holder.setAttribute('height', '100%');
  holder.append(body);
  svg.append(style, holder);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
}

function load(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('The picture could not be drawn'));
    img.src = src;
  });
}

// A number for the canvas's pixels (every fifth one), to see whether they changed.
function fingerprint(ctx, canvas) {
  const d = new Uint32Array(ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer);
  let h = 0;
  for (let i = 0; i < d.length; i += 5) h = (Math.imul(h, 31) + d[i]) | 0;
  return h;
}

// Whether the cover is in the picture. Compares where the two are light and dark, so a glow
// over the cover doesn't matter.
function hasCover(canvas, cover, box, scale) {
  const small = document.createElement('canvas');
  small.width = 256; small.height = 128;
  const ctx = small.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  const fit = Math.min(cover.naturalWidth / box.width, cover.naturalHeight / box.height);
  const sw = box.width * fit, sh = box.height * fit;
  ctx.drawImage(cover, (cover.naturalWidth - sw) / 2, (cover.naturalHeight - sh) / 2, sw, sh, 0, 0, 128, 128);
  ctx.drawImage(canvas, box.x * scale, box.y * scale, box.width * scale, box.height * scale, 128, 0, 128, 128);
  const light = (x) => { // 16 x 16 squares, each the mean of its 8 x 8 pixels
    const d = ctx.getImageData(x, 0, 128, 128).data;
    const all = new Array(256).fill(0);
    for (let i = 0; i < 128 * 128; i++) {
      all[(i >> 10) * 16 + ((i % 128) >> 3)] += d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2];
    }
    const mean = all.reduce((s, v) => s + v, 0) / 256;
    return all.map(v => v - mean);
  };
  const a = light(0), b = light(128);
  const dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0);
  return dot(a, b) / (Math.sqrt(dot(a, a) * dot(b, b)) || 1) > 0.7;
}

async function settled(card) {
  const end = Date.now() + 10000;
  // A cover that fails is swapped for the next source, so look again each time.
  while ([...card.querySelectorAll('img')].some(i => !i.complete || !i.naturalWidth)) {
    if (Date.now() > end) throw new Error('The cover did not load');
    await pause(50);
  }
  card.getBoundingClientRect(); // laid out, so its fonts are asked for
  await document.fonts?.ready;
  await pause(60); // utils/fitLabels.js fits the lettering once the fonts are in
}

export async function cardToPng(card) {
  await settled(card);
  for (const a of card.getAnimations?.({ subtree: true }) ?? []) {
    a.pause();
    a.currentTime = STILL_MS;
  }
  const scale = PICTURE_W / card.offsetWidth;
  const height = Math.round(card.offsetHeight * scale);
  const src = await toSvg(card, scale, PICTURE_W, height);

  const canvas = document.createElement('canvas');
  canvas.width = PICTURE_W;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const draw = async () => {
    const img = await load(src);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  };

  const cover = card.querySelector('.loc-card__banner img');
  let real = null, box = null;
  if (cover) {
    real = await load(await asData(cover.currentSrc || cover.src));
    const c = card.getBoundingClientRect(), r = cover.getBoundingClientRect();
    box = { x: r.x - c.x, y: r.y - c.y, width: r.width, height: r.height };
  }
  await draw();
  // Safari says the SVG is loaded before the fonts, cover and ornaments inside
  // it are: draw again until nothing has changed for a while.
  if (isSafari()) {
    let last = null;
    for (let i = 0, same = 0; i < 20 && same < 4; i++) {
      await pause(120);
      await draw(); // with a new image: one already drawn never changes
      const now = fingerprint(ctx, canvas);
      same = now === last ? same + 1 : 0;
      last = now;
    }
  }
  if (cover && !hasCover(canvas, real, box, scale)) throw new Error('The cover is missing from the picture');
  return new Promise((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('No picture'))), 'image/png');
  });
}

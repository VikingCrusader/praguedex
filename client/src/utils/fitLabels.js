// Shrinks each card's first label until it fits on one line (EN/CZ), for every
// card at once. Each card used to fit its own label in its own layout effect
// and ResizeObserver: read, shrink by 0.5 px, read again, and every read after
// a write forced a layout of the whole page, so opening a pack's 25 cards over
// Explore froze the page for about a second (2026-11-13). Here one shared
// ResizeObserver hands over all labels that changed size in one go (its first
// call comes before the first paint, so a new card never shows an overflowing
// label), and they are measured together: reads, then writes, then reads, a
// handful of layouts in all however many cards there are.
//
// Past MIN_SIZE on one line (long German/English labels in Cinzel capitals on
// a phone's narrow card), the label breaks onto two lines (class
// label-pill-sm--two, global.css), starting at TWO_LINE_START and shrinking
// until both lines fit the plaque's height too; nothing is ever cut off
// (user's rule, 2026-12-19).
const MIN_SIZE = 10;
const TWO_LINE_START = 12.5;
const TWO_LINE_MIN = 6;
const TWO = 'label-pill-sm--two';
const watched = new Set();
const fittedWidth = new WeakMap();
// A footer's place name → the footer. The name is watched too: Safari doesn't
// always say when a web font has arrived, but the name's width changes with it.
// (Fitting changes it once more, and the second fitting comes out the same.)
const footerOf = new WeakMap();
let observer = null;

const fits = el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight;

function shrink(list, min) {
  for (let round = 0; round < 40 && list.length; round++) {
    list = list.filter(x => x.size > min && !fits(x.el));
    for (const x of list) {
      x.size -= 0.5;
      x.el.style.fontSize = `${x.size}px`;
    }
  }
}

// The card's footer (rarity word and distance side by side): both shrink
// together, half a pixel at a time, until the row fits between the corner
// ornaments, with the letter spacing dropped first (class
// loc-card__footer--tight). Below FOOTER_MIN (Czech "Legendární" beside a
// distance on a 320 px phone's legend card) the two go on two lines
// (loc-card__footer--wrap) at FOOTER_WRAP, shrinking again if a line is
// still too wide.
const FOOTER_MIN = 8;
const FOOTER_WRAP = 10;
const TIGHT = 'loc-card__footer--tight';
const WRAP = 'loc-card__footer--wrap';

function fitFooters(list) {
  const parts = el => [...el.querySelectorAll('.loc-card__xp, .loc-card__dist')];
  for (const el of list) {
    el.classList.remove(TIGHT, WRAP);
    for (const p of parts(el)) p.style.fontSize = '';
  }
  let over = list.filter(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth);
  for (const el of over) el.classList.add(TIGHT);
  over = over.filter(el => el.scrollWidth > el.clientWidth)
    .map(el => ({ el, ps: parts(el), size: parseFloat(getComputedStyle(el.querySelector('.loc-card__xp')).fontSize) }));
  const shrinkRow = (items, min) => {
    for (let round = 0; round < 40 && items.length; round++) {
      items = items.filter(x => x.size > min && x.el.scrollWidth > x.el.clientWidth);
      for (const x of items) {
        x.size -= 0.5;
        for (const p of x.ps) p.style.fontSize = `${x.size}px`;
      }
    }
  };
  shrinkRow(over, FOOTER_MIN);
  const wrap = over.filter(x => x.el.scrollWidth > x.el.clientWidth);
  for (const x of wrap) {
    x.el.classList.add(WRAP);
    x.size = FOOTER_WRAP;
    for (const p of x.ps) p.style.fontSize = `${x.size}px`;
  }
  shrinkRow(wrap, 6);
}

function fitAll(els) {
  // Cards the browser isn't rendering (a content-visibility: auto panel off
  // screen, see history.css) are left alone; they get a size, and so a call
  // from the observer, once they are rendered.
  const all = els.filter(el => el.isConnected && (!el.checkVisibility || el.checkVisibility({ contentVisibilityAuto: true })));
  fitFooters(all.filter(el => el.classList.contains('loc-card__footer')));
  const list = all.filter(el => !el.classList.contains('loc-card__footer'));
  if (!list.length) return;
  for (const el of list) {
    if (el.style.fontSize) el.style.fontSize = '';
    el.classList.remove(TWO);
  }
  const sizes = list.map(el => ({ el, size: parseFloat(getComputedStyle(el).fontSize), sw: el.scrollWidth, cw: el.clientWidth }));
  const over = sizes.filter(x => x.cw > 0 && x.sw > x.cw);
  // A first guess in proportion, then half a pixel at a time, all labels per round.
  for (const x of over) {
    x.size = Math.max(MIN_SIZE, Math.floor((x.size * x.cw) / x.sw * 2) / 2);
    x.el.style.fontSize = `${x.size}px`;
  }
  shrink(over, MIN_SIZE);
  // Still too long at the smallest one-line size: two lines.
  const two = over.filter(x => !fits(x.el));
  for (const x of two) {
    x.el.classList.add(TWO);
    x.size = TWO_LINE_START;
    x.el.style.fontSize = `${x.size}px`;
  }
  shrink(two, TWO_LINE_MIN);
}

function getObserver() {
  if (observer || typeof ResizeObserver === 'undefined') return observer;
  observer = new ResizeObserver(entries => {
    const changed = [];
    for (const entry of entries) {
      const w = entry.contentRect.width;
      if (fittedWidth.get(entry.target) === w) continue;
      fittedWidth.set(entry.target, w);
      changed.push(footerOf.get(entry.target) ?? entry.target);
    }
    fitAll([...new Set(changed)]);
  });
  // Measured against a fallback font, a label can overflow once the web font arrives.
  const refit = () => fitAll([...watched]);
  document.fonts?.ready.then(refit);
  document.fonts?.addEventListener?.('loadingdone', refit);
  return observer;
}

// Fit `el` (a label pill or a card footer) now and whenever it changes size;
// returns the cleanup. Call it again when its text changes. `text`: a part of
// the footer whose own width is watched as well.
export function watchLabelFit(el, text = null) {
  watched.add(el);
  const ro = getObserver();
  if (ro) {
    fittedWidth.delete(el);
    ro.observe(el);
    if (text) { footerOf.set(text, el); ro.observe(text); }
  } else {
    fitAll([el]);
  }
  return () => {
    watched.delete(el);
    ro?.unobserve(el);
    if (text) ro?.unobserve(text);
  };
}

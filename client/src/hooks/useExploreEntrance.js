import { startTransition, useEffect, useState } from 'react';
import { viewportRect } from '../utils/fitPage';

// Explore's entrance (2026-12-24, user's call; until then the cards dropped in
// like bricks and the rest slid in, with everything hidden before): the header
// is there from the first frame, grey ghost cards stand where the cards will
// be, and the cards in view fade in over them row by row. The same on a start
// of the app and coming back from another page.
//
// Cards are heavy (a big screen holds over 40, each with its frame and
// textures), so none is mounted while the page turns in; mounting them in the
// click's own task froze a desktop for 0.3 s and the turn lost its first frames.
// Here a row is mounted at a time, then, with the entrance over, the rest of
// the first page in small steps while the browser is idle. A scroll ends it at
// once: everything is mounted.

const ROW_GAP = 70;        // between one row's cards and the next
const FADE = 280;          // one row's fade, as in pixelart.css
const COVER_WAIT_MS = 200; // longest wait for the covers in view
const FILL_STEP = 6;       // cards added per idle step afterwards

const idle = (fn) => {
  if (window.requestIdleCallback) {
    const id = requestIdleCallback(fn, { timeout: 300 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 60); // Safari
  return () => clearTimeout(id);
};

// `ready`: the list is here and the page has turned in. `coversOf(n)`: the
// cover addresses of the first n cards. `page`: how many cards to fill up to.
// Returns `mounted`, how many cards may be mounted (Infinity in the end), and
// `entering`, true until the rows in view are in.
export function useExploreEntrance(gridRef, { ready, coversOf, page }) {
  const [mounted, setMounted] = useState(0);
  const [entering, setEntering] = useState(true);

  useEffect(() => {
    if (!ready || mounted === Infinity) return undefined;
    const all = () => { setMounted(Infinity); setEntering(false); };
    window.addEventListener('scroll', all, { passive: true, once: true });
    return () => window.removeEventListener('scroll', all);
  }, [ready, mounted]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!ready || !entering || !grid) return undefined;
    // The ghosts already stand in the cards' places.
    const places = [...grid.children].filter(el => el.classList.contains('ghost-card') || el.classList.contains('loc-card'));
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length || 1;
    const inView = places.filter(el => viewportRect(el).top < window.innerHeight).length;
    const first = Math.max(columns, Math.ceil(inView / columns) * columns);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setMounted(first);
      setEntering(false);
      return undefined;
    }

    let live = true;
    let timer = null;
    const row = (n) => {
      if (!live) return;
      startTransition(() => setMounted(m => Math.max(m, n)));
      timer = n < first
        ? setTimeout(row, ROW_GAP, n + columns)
        : setTimeout(() => setEntering(false), FADE + 120);
    };
    // Covers already in the browser's cache are decoded in a few ms.
    const covers = Promise.all(coversOf(first).map((src) => {
      const img = new Image();
      img.src = src;
      return img.decode ? img.decode().catch(() => {}) : undefined;
    }));
    Promise.race([covers, new Promise(done => setTimeout(done, COVER_WAIT_MS))]).then(() => row(columns));
    return () => { live = false; clearTimeout(timer); };
  }, [ready, entering]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready || entering || mounted === Infinity) return undefined;
    return idle(() => startTransition(() => setMounted(n => (n + FILL_STEP >= page ? Infinity : n + FILL_STEP))));
  }, [ready, entering, mounted, page]);

  return { mounted, entering };
}

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useT, useLang, useConvert } from '../../context/LanguageContext';
import HistoryEventSection, {
  EventTitle, EventHook, EventSummary, EventImages, EventImageCaptions, EventReferences, EventLandmarks, EventAchievements,
} from './HistoryEventSection';
import HistoryAxis from './HistoryAxis';
import { groupPages } from '../../utils/historyPages';
import EraIntro from './EraIntro';
import HistoryReturn from './HistoryReturn';
import { readingMark, findMark, scrollToMark, flashMark } from '../../utils/historyReturn';
import { noteEra } from '../../utils/eraChapter';

// "Wikipedia: <article>", the name read from the link (.../wiki/Great_Fire_of_Prague).
// The few links to other sites just show the site.
export function wikipediaLabel(url, prefix) {
  try {
    const { hostname, pathname, hash } = new URL(url);
    if (!hostname.endsWith('wikipedia.org')) return hostname;
    const title = decodeURIComponent(pathname.split('/').pop()).replace(/_/g, ' ');
    const section = decodeURIComponent(hash.slice(1)).replace(/_/g, ' ');
    return `${prefix}${title}${section ? `: ${section}` : ''}`;
  } catch {
    return url;
  }
}

// Must match the page and axis animations in history.css.
const TURN_MS = 500;

// The landmark panel turns pages instead of scrolling. All cards are rendered
// once and measured: cards too tall for the panel are scaled down to fit, then
// split into pages of whole rows; with room to spare they grow to fill the
// panel, up to MAX_LANDMARK_ZOOM. Only the cards scale: captions keep their size
// and a fixed height (history.css), so a long caption can't shrink anything.
// A resize measures again.
const MIN_LANDMARK_ZOOM = 0.55;
const MAX_LANDMARK_ZOOM = 1.1; // 1.45 until 2026-12-03: a few cards came out oversized
const CAPTION_LINE = 20; // px, as in history.css
// When the cards don't all fit, the panel becomes one row that moves on by
// itself (2026-12-20, user's call): every AUTO_MS the row slides slowly left
// by one card (SLIDE_MS, as in history.css), the first card fading out on the
// left as the next comes in on the right; the arrows move it one card either
// way, and it runs round in a loop (the first cards are repeated at the end).
// Paused while the pointer or focus is in the panel, a caption is open, or the
// tab is hidden; no autoplay and no slide with reduced motion.
const AUTO_MS = 6000;
const SLIDE_MS = 1800;
// More landmarks than this and the panel gets a button on its left that opens
// them all over the right column (AllLandmarks; 2026-12-24, user's idea).
const EXPAND_OVER = 5;

function LandmarkPager({ event, onOpenLandmark, expanded, onExpand }) {
  const t = useT();
  const panelRef = useRef(null);
  const sizeRef = useRef('');
  const grownRef = useRef(false);
  const [pages, setPages] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [captionLines, setCaptionLines] = useState(4);
  const [perRow, setPerRow] = useState(1);
  const [slot, setSlot] = useState({ width: 200, gap: 16 }); // a card's width and the gap, as measured

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const size = `${Math.round(width)}x${Math.round(height)}`;
      if (size !== sizeRef.current) {
        sizeRef.current = size;
        grownRef.current = false;
        setZoom(1);
        setCaptionLines(4);
        setPages(null);
      }
    });
    const panel = panelRef.current;
    observer.observe(panel);
    // A card grows when its cover arrives, which the observer doesn't see.
    const onImageLoad = () => {
      if (panel.scrollHeight > panel.clientHeight + 1) setPages(null);
    };
    panel.addEventListener('load', onImageLoad, true);
    return () => {
      observer.disconnect();
      panel.removeEventListener('load', onImageLoad, true);
    };
  }, []);

  useLayoutEffect(() => {
    if (pages) return;
    const panel = panelRef.current;
    const bottom = panel.getBoundingClientRect().bottom - parseFloat(getComputedStyle(panel).paddingBottom);
    const rows = [];
    panel.querySelectorAll('.history-landmark-item').forEach((el, i) => {
      const { top, bottom: rowBottom } = el.getBoundingClientRect();
      const row = rows[rows.length - 1];
      if (row && Math.abs(row.top - top) < 2) {
        row.end = i + 1;
        row.bottom = Math.max(row.bottom, rowBottom);
      } else rows.push({ start: i, end: i + 1, top, bottom: rowBottom });
    });
    const room = bottom - (rows[0]?.top ?? 0) - 3; // a little spare, or a stray scrollbar can appear
    const tallest = Math.max(...rows.map(row => row.bottom - row.top));
    if (tallest > room + 1 && zoom > MIN_LANDMARK_ZOOM) {
      const card = Math.max(...[...panel.querySelectorAll('.loc-card')].map(el => el.getBoundingClientRect().height));
      const roomForCard = room - (tallest - card);
      // Short of space, two caption lines leave the cards a sensible size.
      const tighten = captionLines === 4 && (roomForCard / card) * zoom < 0.7;
      if (tighten) setCaptionLines(2);
      const fit = zoom * ((roomForCard + (tighten ? 2 * CAPTION_LINE : 0)) / card) * 0.97;
      setZoom(Math.max(MIN_LANDMARK_ZOOM, Math.min(fit, zoom)));
      return; // measure again at the new size
    }
    if (zoom === 1 && !grownRef.current && rows.length) {
      grownRef.current = true;
      const gap = rows[1] ? rows[1].top - rows[0].bottom : 12;
      const perPage = Math.min(rows.length, Math.max(1, Math.floor((room + gap) / (tallest + gap))));
      const card = Math.max(...[...panel.querySelectorAll('.loc-card')].map(el => el.getBoundingClientRect().height));
      const grow = ((room - gap * (perPage - 1)) / perPage - (tallest - card)) / card;
      if (grow > 1.03) {
        setZoom(Math.min(MAX_LANDMARK_ZOOM, grow * 0.98));
        return; // measure again at the new size
      }
    }
    const next = [];
    for (const row of rows) {
      const last = next[next.length - 1];
      if (last && row.bottom - last.top <= room) last.end = row.end;
      else next.push({ start: row.start, end: row.end, top: row.top });
    }
    setPerRow(rows[0] ? rows[0].end - rows[0].start : 1);
    // The moving row keeps the measured card size, or it would grow and overflow.
    const items = panel.querySelectorAll('.history-landmark-item');
    if (items[0]) {
      const a = items[0].getBoundingClientRect();
      const b = rows[0]?.end > 1 ? items[1].getBoundingClientRect() : null;
      setSlot({ width: a.width, gap: b ? b.left - a.right : 16 });
    }
    setPages(next);
  }, [pages, zoom, captionLines]);

  const all = event.relatedLandmarks;
  const n = all.length;
  const carousel = pages?.length > 1;
  const visible = Math.min(perRow, n);
  const [offset, setOffset] = useState(0); // index of the first card shown, 0..n
  const [still, setStill] = useState(false); // a jump without the slide
  const [hold, setHold] = useState(false);
  const [tick, setTick] = useState(0); // a manual move restarts the wait
  const offsetRef = useRef(0);
  offsetRef.current = offset;
  const calm = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => { if (!carousel) setOffset(0); }, [carousel]);

  // Jump between the real cards and their repeats at the end without a slide,
  // then slide on from there in the next frame.
  const jumpThen = (from, to) => {
    setStill(true);
    setOffset(from);
    requestAnimationFrame(() => requestAnimationFrame(() => { setStill(false); setOffset(to); }));
  };
  const move = (dir) => {
    const at = offsetRef.current;
    if (calm()) { setOffset(((at % n) + dir + n) % n); return; }
    if (dir > 0) {
      if (at >= n) jumpThen(at - n, at - n + 1);
      else setOffset(at + 1);
    } else if (at <= 0) jumpThen(n, n - 1);
    else setOffset(at - 1);
  };
  const moveRef = useRef(move);
  moveRef.current = move;
  const press = (dir) => { setTick(k => k + 1); moveRef.current(dir); };
  // After sliding onto the repeats of the first cards, step back to the real ones.
  const onSlideEnd = (e) => {
    if (e.target === e.currentTarget && e.propertyName === 'transform' && offsetRef.current >= n) {
      setStill(true);
      setOffset(offsetRef.current - n);
      requestAnimationFrame(() => requestAnimationFrame(() => setStill(false)));
    }
  };

  useEffect(() => {
    if (!carousel || hold || expanded || calm()) return undefined;
    const id = setInterval(() => {
      if (document.hidden || panelRef.current?.querySelector('.history-landmark-caption .is-open')) return;
      moveRef.current(1);
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [carousel, hold, expanded, tick]);

  // Cards outside the shown stretch are faded out (opacity has the same slow
  // transition as the row), so the leaving card fades on the left and the new
  // one fades in on the right.
  const landmarks = carousel ? [...all, ...all.slice(0, visible)] : all;
  useLayoutEffect(() => {
    const items = panelRef.current.querySelectorAll('.history-landmark-item');
    items.forEach((el, i) => el.classList.toggle('is-off', carousel && (i < offset || i >= offset + visible)));
  });
  useLayoutEffect(() => {
    const grid = panelRef.current.querySelector('.history-landmark-grid');
    if (!grid) return;
    grid.addEventListener('transitionend', onSlideEnd);
    return () => grid.removeEventListener('transitionend', onSlideEnd);
  });

  return (
    <div
      className={`history-book__panel history-book__links${carousel ? ' is-carousel' : ''}${still ? ' is-still' : ''}`}
      ref={panelRef}
      style={{ '--landmark-zoom': zoom, '--caption-lines': captionLines, '--visible': visible, '--offset': offset, '--slot': `${slot.width}px`, '--row-gap': `${slot.gap}px` }}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHold(false); }}
    >
      {n > EXPAND_OVER && (
        <button
          type="button"
          className="history-book__expand"
          aria-label={t('history.expandLandmarks')}
          title={t('history.expandLandmarks')}
          aria-expanded={expanded}
          onClick={(e) => onExpand(panelRef.current, e.detail === 0)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10.5l5-5 5 5" /></svg>
          <span>{t('history.expandLandmarks')}</span>
        </button>
      )}
      {carousel && (
        <div className="history-book__links-pager">
          <button type="button" aria-label={t('history.prevPage')} onClick={() => press(-1)}>‹</button>
          <button type="button" aria-label={t('history.nextPage')} onClick={() => press(1)}>›</button>
        </div>
      )}
      <EventLandmarks event={{ ...event, relatedLandmarks: landmarks }} count={n} onOpenLandmark={onOpenLandmark} />
    </div>
  );
}

// Every landmark of the event with its whole caption, over the right column.
// It grows upward out of the landmark panel (`top`, where that begins) and
// shrinks back into it. Nothing moves by itself; what doesn't fit scrolls.
function AllLandmarks({ event, top, byKeyboard, closing, onClose, onClosed, onOpenLandmark }) {
  const t = useT();
  const closeRef = useRef(null);
  useEffect(() => { if (byKeyboard) closeRef.current.focus({ preventScroll: true }); }, [byKeyboard]);
  return (
    <aside
      className={`history-book__float history-book__all${closing ? ' is-closing' : ''}`}
      style={{ '--from': `${top}px` }}
      onAnimationEnd={(e) => { if (closing && e.target === e.currentTarget) onClosed(); }}
    >
      <button ref={closeRef} type="button" className="history-book__expand" aria-label={t('history.collapseCard')} title={t('history.collapseCard')} onClick={onClose}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5.5l5 5 5-5" /></svg>
        <span>{t('history.collapseCard')}</span>
      </button>
      <div className="history-book__all-body">
        <EventLandmarks event={event} onOpenLandmark={onOpenLandmark} />
      </div>
    </aside>
  );
}

// A background card shown over the right column, so the event's text stays
// readable beside it. `cards` are the ones to switch between.
function BackgroundWindow({ cards, openSlug, onOpen, onClose, onNavigateToEvent }) {
  const t = useT();
  const { lang } = useLang();
  const convert = useConvert();
  const card = cards.find(c => c.slug === openSlug);
  if (!card) return null;
  return (
    <aside className="history-book__float">
      <div className="history-book__float-bar">
        <div className="history-book__float-tabs">
          {cards.length > 1 && cards.map((c, i) => (
            <button
              key={c.slug}
              type="button"
              className={c.slug === openSlug ? 'is-active' : ''}
              title={convert(c.title[lang] || c.title.en)}
              onClick={() => onOpen(c.slug)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <button type="button" className="history-book__float-close" aria-label={t('history.collapseCard')} onClick={onClose}>×</button>
      </div>
      <div className="history-book__float-body" key={card.slug}>
        <EventTitle event={card} link={false} />
        <EventHook event={card} />
        <EventSummary event={card} onNavigateToEvent={onNavigateToEvent} />
        <EventImages event={card} />
        <EventReferences event={card} />
        {card.wikipediaUrl && (
          <a className="history-book__wiki" href={card.wikipediaUrl} target="_blank" rel="noopener noreferrer">
            {wikipediaLabel(card.wikipediaUrl, t('history.wikipediaPrefix'))}
          </a>
        )}
      </div>
    </aside>
  );
}

// One of the page's images, or one of its artefacts, enlarged over the right
// column. `items` are { src, caption }, the ones to switch between.
function ImageWindow({ items, shown, onShow, onClose }) {
  const t = useT();
  const { lang } = useLang();
  const caption = items[shown]?.caption;
  return (
    <aside className="history-book__float history-book__float--image">
      <div className="history-book__float-bar">
        <div className="history-book__float-tabs">
          {items.length > 1 && items.map(({ src }, i) => (
            <button key={src} type="button" className={i === shown ? 'is-active' : ''} onClick={() => onShow(i)}>{i + 1}</button>
          ))}
        </div>
        <button type="button" className="history-book__float-close" aria-label={t('history.collapseCard')} onClick={onClose}>×</button>
      </div>
      <div className="history-book__zoom">
        <img src={items[shown].src} alt="" />
        {(caption?.[lang] || caption?.en) && (
          <div className="history-book__zoom-caption"><EventImageCaptions event={{ imageCaptions: [caption] }} /></div>
        )}
      </div>
    </aside>
  );
}

export { groupPages };

// The History page on a 2K screen or larger: one event per screen, turned with
// the buttons or the arrow keys, never by scrolling the page. Everything fits
// the window; only a panel whose content is too long scrolls, inside itself.
// Smaller screens use HistoryPaged.
//
// Background cards take no page: each opens in a floating window from a button
// on the pages it hangs on (utils/historyPages.js), or from an in-text link
// anywhere.
export default function HistoryBook({ events, eras, activeSlug, onGo, onMark, returnTo, back, onOpenLandmark, onOpenAchievement, onOpenContents, paused }) {
  const t = useT();
  const { lang } = useLang();
  const convert = useConvert();
  const rootRef = useRef(null);

  const { pages, backgrounds, hostOf, redirect } = useMemo(() => groupPages(events), [events]);

  // An old reading position or a link can still name a background card:
  // show the page it belongs to, with the card open.
  const pageSlug = hostOf.get(activeSlug) ?? redirect.get(activeSlug) ?? activeSlug;
  const found = pages.findIndex(e => e.slug === pageSlug);
  const index = found < 0 ? 0 : found;
  const event = pages[index];
  // The era the reader is on, so an era intro opens only when its era is entered.
  useEffect(() => { if (event) noteEra(event.era); }, [event?.slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const prev = pages[index - 1];
  const next = pages[index + 1];

  // While a page turns, the old one stays on screen and slides out as the new
  // one slides in. Set during render, so the old page is never unmounted.
  const [turn, setTurn] = useState(null);
  const [shownIndex, setShownIndex] = useState(index);
  if (index !== shownIndex) {
    setShownIndex(index);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTurn(pages[shownIndex] && !calm ? { from: pages[shownIndex], dir: index > shownIndex ? 1 : -1 } : null);
  }
  useEffect(() => {
    if (!turn) return undefined;
    const timer = setTimeout(() => setTurn(null), TURN_MS);
    return () => clearTimeout(timer);
  }, [turn]);

  // The images of this page and the pages either side, so they are there when switched or turned to.
  useEffect(() => {
    for (const page of [pages[index], pages[index + 1], pages[index - 1]]) {
      page?.images?.forEach((src) => { new Image().src = src; });
    }
  }, [index, pages]);

  const [openBackground, setOpenBackground] = useState(null);
  const [zoomedImage, setZoomedImage] = useState(null); // index into the page's images
  const [zoomedArtefact, setZoomedArtefact] = useState(null); // index into the page's artefacts
  const [allLandmarks, setAllLandmarks] = useState(null); // { top, byKeyboard, closing } while the landmarks are expanded
  const collapseLandmarks = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setAllLandmarks(now => (now && !calm ? { ...now, closing: true } : null));
  };
  const [shownImage, setShownImage] = useState({ slug: null, i: 0 }); // the image on show, any other page shows its first
  useEffect(() => {
    setOpenBackground(hostOf.has(activeSlug) ? activeSlug : null);
    setZoomedImage(null);
    setZoomedArtefact(null);
    setAllLandmarks(null);
  }, [activeSlug, hostOf]);

  // Back at the line a link was clicked on, in the text or in a background
  // card's window, which is opened again first. After the effect above, which
  // closes the windows.
  const returned = useRef(null);
  useEffect(() => {
    if (!returnTo || returned.current === returnTo) return;
    const card = hostOf.has(returnTo.card) ? returnTo.card : null;
    setOpenBackground(card);
    if (openBackground !== card) return; // again once it is open
    const link = findMark(rootRef.current?.querySelector('.history-book__page:not([aria-hidden="true"])'), returnTo);
    returned.current = returnTo;
    if (!link) return;
    scrollToMark(link, returnTo);
    flashMark(link);
  }, [returnTo, openBackground]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fill the window below the navbar, whose height varies a little by language.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const fit = () => {
      const el = rootRef.current;
      if (el) el.style.height = `${window.innerHeight - el.getBoundingClientRect().top - window.scrollY}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (paused || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Escape') {
        setOpenBackground(null);
        setZoomedImage(null);
        setZoomedArtefact(null);
        collapseLandmarks();
      }
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowRight' && next) onGo(next.slug);
      if (e.key === 'ArrowLeft' && prev) onGo(prev.slug);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, prev?.slug, next?.slug]);

  if (!event) return null;

  // An in-text link to a background card opens it here instead of turning the page.
  const jump = (slug, link) => {
    const mark = readingMark(link);
    if (hostOf.has(slug)) {
      // From one background card to another; from the text, it stays in view.
      if (mark && hostOf.has(mark.card)) onMark(mark);
      setZoomedImage(null);
      setZoomedArtefact(null);
      setAllLandmarks(null);
      setOpenBackground(slug);
    } else onGo(slug, { push: true, mark });
  };
  const ownBackgrounds = backgrounds.get(event.slug) ?? [];
  const linked = openBackground && !ownBackgrounds.some(c => c.slug === openBackground)
    ? events.find(e => e.slug === openBackground)
    : null;
  const windowCards = linked ? [...ownBackgrounds, linked] : ownBackgrounds;
  // Everything to read on from a page: its background cards, references and
  // Wikipedia. Beside the image, otherwise beside the landmarks.
  const hasMore = (page) => !!(backgrounds.get(page.slug) || page.artefacts?.length || page.referenceMaps?.links?.length || page.wikipediaUrl);
  const hasSidePanels = (page) => hasMore(page) || page.relatedAchievements?.length > 0;
  const morePanel = (page) => {
    if (!hasMore(page)) return null;
    const cards = backgrounds.get(page.slug);
    return (
      <div className="history-book__panel history-book__more">
        <div className="history-event__landmarks-label">{t('history.readMore')}</div>
        {cards && <span className="history-event__reference-maps-label">{t('history.backgroundLabel')}</span>}
        {cards?.map(card => (
          <button
            key={card.slug}
            type="button"
            className="history-book__bg-button"
            aria-expanded={openBackground === card.slug}
            onClick={() => setOpenBackground(openBackground === card.slug ? null : card.slug)}
          >
            {convert(card.title[lang] || card.title.en)}
          </button>
        ))}
        <EventReferences
          event={page}
          onOpenArtefact={(i) => { setOpenBackground(null); setZoomedImage(null); setZoomedArtefact(i); }}
        />
        {page.wikipediaUrl && (
          <a className="history-book__wiki" href={page.wikipediaUrl} target="_blank" rel="noopener noreferrer">
            {wikipediaLabel(page.wikipediaUrl, t('history.wikipediaPrefix'))}
          </a>
        )}
      </div>
    );
  };
  // Read-more above, the page's achievements below, each its own panel.
  const sidePanels = (page, style) => {
    if (!hasSidePanels(page)) return null;
    return (
      <div className="history-book__more-col" style={style}>
        {morePanel(page)}
        {page.relatedAchievements?.length > 0 && (
          <div className="history-book__panel history-book__ach">
            <EventAchievements event={page} onOpen={onOpenAchievement} />
          </div>
        )}
      </div>
    );
  };
  const backgroundWindow = (
    <BackgroundWindow
      cards={windowCards}
      openSlug={openBackground}
      onOpen={setOpenBackground}
      onClose={() => setOpenBackground(null)}
      onNavigateToEvent={jump}
    />
  );

  const renderPage = (ev, current) => {
    const hasImages = ev.images?.length > 0;
    // The image (one shown at a time) leaves room beside it for the side panels.
    // A page without one gets a placeholder of the same size (2026-12-20, user's
    // call: the landmarks otherwise took over half the page), so it is laid out
    // like a page with an image.
    const moreBeside = hasSidePanels(ev);
    // Artefacts need the room: the side panels then run down beside the landmarks too.
    const tall = moreBeside && ev.artefacts?.length > 0;
    const hasLandmarks = ev.relatedLandmarks?.length > 0;
    const pageEra = eras.findIndex(e => e.key === ev.era);
    const turnClass = turn ? ` history-book__page--${current ? 'in' : 'out'}-${turn.dir > 0 ? 'next' : 'prev'}` : '';
    return ev.cardType === 'overview' ? (
        <div key={ev.slug} className={`history-book__page history-book__page--overview${turnClass}`} aria-hidden={!current}>
          <HistoryEventSection
            event={ev}
            era={eras[pageEra]}
            chapter={pageEra + 1}
            onOpenLandmark={onOpenLandmark}
            onNavigateToEvent={jump}
          />
          {morePanel(ev)}
          {current && backgroundWindow}
        </div>
      ) : (
        <div key={ev.slug} className={`history-book__page${turnClass}`} aria-hidden={!current}>
          <div className="history-book__columns">
            <div className="history-book__main">
              {/* An era opens with its one-line intro on its first page. */}
              {pages.find(p => p.era === ev.era)?.slug === ev.slug && (
                <EraIntro era={eras[pageEra]} chapter={pageEra + 1} lang={lang} convert={convert} className="history-book__panel" />
              )}
              <header className="history-book__panel history-book__head">
                <EventTitle event={ev} link={false} />
                <EventHook event={ev} />
              </header>
              <div className="history-book__panel history-book__text">
                <EventSummary event={ev} onNavigateToEvent={jump} />
              </div>
            </div>
            <div className={`history-book__side${tall ? ' history-book__side--tall' : ''}`}>
              {!hasImages && (
                <div className={`history-book__gallery${moreBeside ? ' history-book__gallery--side' : ''}`}>
                  <div className="history-book__panel history-book__images history-book__images--pending" style={{ gridColumn: 1, gridRow: 1 }}>
                    <div className="history-book__placeholder" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <rect x="3" y="5" width="18" height="14" rx="1.5" />
                        <circle cx="9" cy="10" r="1.8" />
                        <path d="M3.5 17l5-5 4 4 3-3 5 5" />
                      </svg>
                    </div>
                  </div>
                  <div className="history-book__panel history-book__captions" style={{ gridColumn: 1, gridRow: 2 }}>
                    <p className="history-landmark-caption history-book__pending-note">{t('history.imagePending')}</p>
                  </div>
                  {moreBeside && sidePanels(ev, { gridColumn: 2, gridRow: tall ? '1 / 4' : '1 / 3' })}
                </div>
              )}
              {hasImages && (() => {
                // One image at a time, the first (the most telling) to start with,
                // with ‹ 1 / 2 › to switch when there are more (2026-12-03, user's call:
                // side by side they came out too small).
                const shown = shownImage.slug === ev.slug ? Math.min(shownImage.i, ev.images.length - 1) : 0;
                const src = ev.images[shown];
                const caption = ev.imageCaptions?.[shown];
                const one = { images: [src], imageCaptions: [caption] };
                const many = ev.images.length > 1;
                const show = (i, e) => { e.stopPropagation(); setShownImage({ slug: ev.slug, i }); };
                return (
                <div className={`history-book__gallery${moreBeside ? ' history-book__gallery--side' : ''}`}>
                        <div
                          className="history-book__panel history-book__images"
                          style={{ gridColumn: 1, gridRow: 1 }}
                          role="button"
                          tabIndex={0}
                          onClick={() => { setZoomedArtefact(null); setZoomedImage(shown); }}
                          onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) { setZoomedArtefact(null); setZoomedImage(shown); } }}
                        >
                          <EventImages key={src} event={one} captions={false} />
                          {/* Marks the picture as one to open bigger, touch screens included;
                              only on the very first page (2026-11-14, user's call). */}
                          {ev.slug === pages[0]?.slug && <svg className="history-book__zoom-mark" viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="10" cy="10" r="6.5" />
                            <path d="M15 15l5.5 5.5M10 7v6M7 10h6" />
                          </svg>}
                          {many && (
                            <div className="history-book__image-pager">
                              <button type="button" aria-label={t('history.prevPage')} disabled={shown === 0} onClick={(e) => show(shown - 1, e)}>‹</button>
                              <span>{shown + 1} / {ev.images.length}</span>
                              <button type="button" aria-label={t('history.nextPage')} disabled={shown === ev.images.length - 1} onClick={(e) => show(shown + 1, e)}>›</button>
                            </div>
                          )}
                        </div>
                        {(caption?.[lang] || caption?.en) && (
                          <div className="history-book__panel history-book__captions" style={{ gridColumn: 1, gridRow: 2 }}>
                            <EventImageCaptions key={src} event={one} />
                          </div>
                        )}
                  {moreBeside && sidePanels(ev, { gridColumn: 2, gridRow: tall ? '1 / 4' : '1 / 3' })}
                </div>
                );
              })()}
              <div className="history-book__bottom">
                {hasLandmarks ? (
                  <LandmarkPager
                    event={ev}
                    onOpenLandmark={onOpenLandmark}
                    expanded={current && !!allLandmarks}
                    onExpand={(panel, byKeyboard) => setAllLandmarks({
                      top: panel.getBoundingClientRect().top - panel.closest('.history-book__page').getBoundingClientRect().top,
                      byKeyboard,
                    })}
                  />
                ) : (
                  <div className="history-book__panel history-book__links">
                    <p className="history-book__no-landmarks">{t('history.noLandmarks')}</p>
                  </div>
                )}
                {!moreBeside && sidePanels(ev)}
              </div>
            </div>
          </div>
          {current && allLandmarks && hasLandmarks && (
            <AllLandmarks event={ev} {...allLandmarks} onClose={collapseLandmarks} onClosed={() => setAllLandmarks(null)} onOpenLandmark={onOpenLandmark} />
          )}
          {current && backgroundWindow}
          {current && zoomedImage !== null && !openBackground && ev.images?.[zoomedImage] && (
            <ImageWindow
              items={ev.images.map((src, i) => ({ src, caption: ev.imageCaptions?.[i] }))}
              shown={zoomedImage}
              onShow={(i) => { setZoomedImage(i); setShownImage({ slug: ev.slug, i }); }}
              onClose={() => setZoomedImage(null)}
            />
          )}
          {current && zoomedArtefact !== null && !openBackground && ev.artefacts?.[zoomedArtefact] && (
            <ImageWindow items={ev.artefacts} shown={zoomedArtefact} onShow={setZoomedArtefact} onClose={() => setZoomedArtefact(null)} />
          )}
        </div>
      );
  };

  return (
    <div className="history-book" ref={rootRef}>
      <HistoryAxis pages={pages} eras={eras} index={index} onJump={(slug) => onGo(slug, { push: true })} onOpenContents={onOpenContents} />

      <div className="history-book__stage">
        {[turn?.from, event].filter(Boolean).map(page => renderPage(page, page === event))}
      </div>

      <nav className="history-book__nav">
        <div className="history-book__prev">
          <button type="button" className="history-book__turn" disabled={!prev} onClick={() => onGo(prev.slug)}>
            ‹ {t('history.prevPage')}
          </button>
          <HistoryReturn {...back} />
        </div>
        <span className="history-book__count">{index + 1} / {pages.length}</span>
        <div className="history-book__next">
          {/* Only on the very first page, on desktop (2026-11-14, user's call). */}
          {index === 0 && <span className="history-book__keys">{t('history.arrowKeysHint')}</span>}
          <button type="button" className="history-book__turn" disabled={!next} onClick={() => onGo(next.slug)}>
            {t('history.nextPage')} ›
          </button>
        </div>
      </nav>
    </div>
  );
}

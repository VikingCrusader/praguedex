import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useT, useLang, useConvert } from '../../context/LanguageContext';
import { useWindowEntrance } from '../../hooks/useModalEntrance';
import { useMedia } from '../../hooks/useMedia';
import { HISTORY_ERA_LINES } from '../../utils/historyEraLines';
import { groupPages } from '../../utils/historyPages';
import { searchHistory } from '../../utils/historySearch';
import { chapterLabel } from '../../utils/eraChapter';
import { bareYear } from '../../utils/bareYear';

// The History page's table of contents (2026-12-30, user's request: the only
// way to a chapter was dragging the timeline). Chapters on the left, the open
// one's events on the right with background cards under the event they hang on;
// a narrow screen folds the events open under their chapter. A click on a
// chapter only opens its list (user's call), a click on an event goes there.
// The search also knows other names for things (utils/historyAliases.js).
export default function HistoryContents({ events, eras, activeSlug, onGo, onClose }) {
  const { overlayRef, modalRef, close } = useWindowEntrance(onClose);
  const t = useT();
  const { lang } = useLang();
  const convert = useConvert();
  const loc = (f) => (f ? convert(f[lang] ?? f.en ?? '') : '');
  const narrow = useMedia('(max-width: 760px)');

  const { chapters, current, currentEra } = useMemo(() => {
    const { pages, hostOf, redirect } = groupPages(events);
    const page = hostOf.get(activeSlug) ?? redirect.get(activeSlug) ?? activeSlug;
    const reading = pages.find(p => p.slug === page) ?? pages[0];
    const hung = new Map();
    for (const e of events) {
      const host = hostOf.get(e.slug);
      if (host) hung.set(host, [...(hung.get(host) ?? []), e]);
    }
    return {
      chapters: eras.map((era, i) => ({
        era,
        number: i + 1,
        pages: pages.filter(p => p.era === era.key).map(p => ({ page: p, backgrounds: hung.get(p.slug) ?? [] })),
      })),
      current: reading?.slug,
      currentEra: reading?.era,
    };
  }, [events, eras, activeSlug]);

  const [openKey, setOpenKey] = useState(currentEra);
  const [query, setQuery] = useState('');
  const asked = useDeferredValue(query.trim());
  const open = chapters.find(c => c.era.key === openKey);
  const chapterOf = (key) => chapters.find(c => c.era.key === key);
  const results = useMemo(
    () => (asked ? searchHistory(asked, { events, eras, lang, loc, convert }) : null),
    [asked, events, eras, lang], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const searchRef = useRef(null);
  const listRef = useRef(null); // the chapters (narrow: everything)
  const eventsRef = useRef(null);

  // Ready to type at once with a mouse; on touch the keyboard would cover the list.
  // Closing gives the focus back to what opened the window.
  useEffect(() => {
    const before = document.activeElement;
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) searchRef.current?.focus({ preventScroll: true });
    else modalRef.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Each list starts at the place being read, or at the chapter just opened.
  // By offsets: the window is still growing in, so its rects are not final.
  useLayoutEffect(() => {
    if (results) return;
    const show = (box, row, share) => { if (box && row) box.scrollTop = row.offsetTop - (box.clientHeight - row.offsetHeight) * share; };
    const list = listRef.current;
    const here = (box) => box?.querySelector('.history-contents__event.is-current');
    if (narrow) {
      show(list, here(list) ?? list?.querySelector('.is-open'), here(list) ? 0.4 : 0);
      return;
    }
    show(list, list?.querySelector('.is-open'), 0.4);
    if (eventsRef.current) eventsRef.current.scrollTop = 0;
    show(eventsRef.current, here(eventsRef.current), 0.4);
  }, [openKey, narrow, !results]); // eslint-disable-line react-hooks/exhaustive-deps

  // Capture: Escape must not also close something under this window.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.isComposing) return;
      e.stopImmediatePropagation();
      if (query) setQuery('');
      else close();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [close, query]);

  const go = (slug) => {
    if (slug !== activeSlug) onGo(slug);
    close();
  };
  const openChapter = (key) => {
    setQuery('');
    setOpenKey(key);
  };
  const onSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    // Straight from the box, not from the deferred results.
    const now = searchHistory(query, { events, eras, lang, loc, convert });
    const chapter = now.eras.find(r => chapterOf(r.era.key).pages.length);
    if (chapter) openChapter(chapter.era.key);
    else if (now.events.length) go(now.events[0].event.slug);
  };

  const eraRow = ({ era, number, pages }, { alias, folds } = {}) => {
    const isOpen = !results && openKey === era.key;
    return (
      <button
        key={era.key}
        type="button"
        className={`history-contents__row history-contents__era${isOpen ? ' is-open' : ''}${currentEra === era.key ? ' is-current' : ''}`}
        disabled={!pages.length}
        aria-expanded={folds ? isOpen : undefined}
        aria-pressed={folds || results ? undefined : isOpen}
        onClick={() => (folds && isOpen ? setOpenKey(null) : openChapter(era.key))}
      >
        <span className="history-contents__chapter">{convert(chapterLabel(number, lang))}</span>
        <span className="history-contents__name">{loc(era.title)}</span>
        <span className="history-contents__years">
          {[loc(era.yearRange), !pages.length && t('history.contentsSoon'), alias].filter(Boolean).join(' · ')}
        </span>
      </button>
    );
  };

  const eventRow = (event, isBackground) => {
    const here = event.slug === current;
    return (
      <button
        key={event.slug}
        type="button"
        className={`history-contents__row history-contents__event${isBackground ? ' history-contents__event--bg' : ''}${here ? ' is-current is-open' : ''}`}
        aria-current={here ? 'page' : undefined}
        onClick={() => go(event.slug)}
      >
        <span className={isBackground ? 'history-contents__note' : 'history-contents__year'}>
          {isBackground ? t('history.backgroundLabel') : bareYear(event.startYear, lang)}
        </span>
        <span className="history-contents__name">{loc(event.title)}</span>
        {here && <span className="history-contents__note">{t('history.contentsHere')}</span>}
      </button>
    );
  };

  const chapterEvents = ({ era, pages }) => {
    const line = HISTORY_ERA_LINES.find(l => l.key === era.key)?.line;
    return (
      <>
        <div className="history-contents__intro">
          <h3>{loc(era.title)}</h3>
          {line && <p>{loc(line)}</p>}
          <button type="button" className="history-contents__read" onClick={() => go(pages[0].page.slug)}>{t('history.contentsRead')}</button>
        </div>
        {pages.map(({ page, backgrounds }) => [eventRow(page), ...backgrounds.map(b => eventRow(b, true))])}
      </>
    );
  };

  const found = results && (
    <div className="history-contents__panes history-contents__panes--one">
      <div className="history-contents__scroll" key={asked}>
        {!results.eras.length && !results.events.length && <p className="history-contents__none">{t('history.contentsNone')}</p>}
        {results.eras.length > 0 && <h3 className="history-contents__group">{t('history.contentsChapters')}</h3>}
        {results.eras.map(r => eraRow(chapterOf(r.era.key), { alias: r.alias }))}
        {results.events.length > 0 && <h3 className="history-contents__group">{t('history.contentsEvents')}</h3>}
        {results.events.map(({ event, alias }) => {
          const chapter = chapterOf(event.era);
          return (
            <button key={event.slug} type="button" className="history-contents__row history-contents__result" onClick={() => go(event.slug)}>
              <span className="history-contents__year">{bareYear(event.startYear, lang)}</span>
              <span className="history-contents__name">{loc(event.title)}</span>
              <span className="history-contents__note">
                {[
                  alias,
                  chapter && `${convert(chapterLabel(chapter.number, lang))} ${loc(chapter.era.title)}`,
                  event.cardType === 'background' && t('history.backgroundLabel'),
                ].filter(Boolean).join(' · ')}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div ref={overlayRef} className="px-overlay history-contents-overlay" onClick={close} data-no-swipe>
      <div ref={modalRef} className="px-modal history-contents" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={t('history.contents')} tabIndex={-1}>
        <button type="button" className="px-modal__close" onClick={close} aria-label={t('areaGuide.close')}>✕</button>
        <form className="history-contents__head" role="search" onSubmit={onSubmit}>
          <h2 className="px-title">{t('history.contents')}</h2>
          <input
            ref={searchRef}
            type="search"
            className="history-contents__search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={t('history.contentsSearch')}
            aria-label={t('history.contentsSearch')}
            enterKeyHint="search"
            autoComplete="off"
          />
        </form>
        {found || (narrow ? (
          <div className="history-contents__panes history-contents__panes--one">
            <div className="history-contents__scroll" ref={listRef}>
              {chapters.map(c => (
                <div key={c.era.key}>
                  {eraRow(c, { folds: true })}
                  {c === open && <div className="history-contents__fold">{chapterEvents(c)}</div>}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="history-contents__panes">
            <div className="history-contents__scroll" ref={listRef}>{chapters.map(c => eraRow(c))}</div>
            <div className="history-contents__scroll" ref={eventsRef}>{open && chapterEvents(open)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

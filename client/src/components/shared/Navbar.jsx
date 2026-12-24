import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useT, useLang } from '../../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import LevelsModal from '../dashboard/LevelsModal';
import { useCountUp } from '../../hooks/useCountUp';
import { numberLocale } from '../../utils/langLocale';

// The XP figure runs up to its new total after a check-in (it starts at the
// real total, so a page load doesn't count up from 0).
function NavXP({ xp, locale }) {
  const shown = useCountUp(xp);
  return shown.toLocaleString(locale);
}

export default function Navbar() {
  const { user, guest, loading, logout } = useAuth();
  const navigate = useNavigate();
  const t = useT();
  const { lang } = useLang();
  // The XP · Lv figure opens the list of every explorer level.
  const [levelsOpen, setLevelsOpen] = useState(false);
  // The gold frame of the current page glides from link to link (see .navbar__indicator).
  const linksRef = useRef(null);
  const indicatorRef = useRef(null);
  const { pathname } = useLocation();
  // During the sign-in check the header already stands as it will for the
  // signed-in player, with a grey bar for the XP.
  const checking = loading && !user;
  const showLinks = user || guest || (checking && pathname !== '/login' && pathname !== '/register');
  // Puts the frame on a link: the current page's, or (on a click) the link
  // just pressed, so it starts gliding at once instead of after the new page
  // has mounted (2026-11-13; see the exit turn in PageTurn.jsx).
  const placedOn = useRef(null);
  const placeOn = useCallback((active) => {
    placedOn.current = active;
    const box = linksRef.current;
    const ind = indicatorRef.current;
    if (!box || !ind) return;
    if (!active) { ind.style.opacity = '0'; return; }
    ind.style.opacity = '1';
    ind.style.width = `${active.offsetWidth}px`;
    ind.style.height = `${active.offsetHeight}px`;
    ind.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
    if (!box.hasAttribute('data-ready')) requestAnimationFrame(() => box.setAttribute('data-ready', ''));
  }, []);
  const place = useCallback(() => placeOn(linksRef.current?.querySelector('.navbar__link--active')), [placeOn]);
  useLayoutEffect(place, [place, user, guest, showLinks, lang]);
  // After a click the frame is already on the new page's link; measuring again
  // would force a layout of the whole page that is just mounting.
  useLayoutEffect(() => {
    if (placedOn.current !== (linksRef.current?.querySelector('.navbar__link--active') ?? null)) place();
  }, [place, pathname]);
  useLayoutEffect(() => {
    window.addEventListener('resize', place);
    const box = linksRef.current;
    const ro = typeof ResizeObserver !== 'undefined' && box ? new ResizeObserver(place) : null;
    if (ro) ro.observe(box);
    // The links shift when their font arrives, though the box keeps its size.
    document.fonts?.addEventListener?.('loadingdone', place);
    return () => { window.removeEventListener('resize', place); document.fonts?.removeEventListener?.('loadingdone', place); ro?.disconnect(); };
  }, [place, user, guest, showLinks]);

  return (
    <nav className={`navbar${user || checking ? ' navbar--user' : ''}`}>
      <span className="navbar__logo" onClick={() => window.location.reload()} style={{ cursor: 'pointer' }}>
        {/* A shape filled with the wordmark's own colour, so the two match on every theme. */}
        <span className="navbar__logo-icon navbar__logo-mark" aria-hidden="true" />
        {/* "Praguedex" in blackletter in every language. */}
        {t('appName')}
      </span>

      {showLinks && (
        <div className="navbar__links" ref={linksRef} onClick={e => { const link = e.target.closest('a.navbar__link'); if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey) placeOn(link); }}>
          <span ref={indicatorRef} className="navbar__indicator" aria-hidden="true" />
          {/* Order (2026-11-04, user's call): going out (Explore, Map,
              Treasure Hunt), reading (History, then the Guide), and the
              user's own progress last (Achievements, Profile). */}
          <NavLink to="/explore"   className={({ isActive }) => 'navbar__link' + (isActive ? ' navbar__link--active' : '')}>{t('nav.explore')}</NavLink>
          <NavLink to="/map"       className={({ isActive }) => 'navbar__link' + (isActive ? ' navbar__link--active' : '')}>{t('nav.map')}</NavLink>
          <NavLink to="/treasure-hunt" className={({ isActive }) => 'navbar__link' + (isActive ? ' navbar__link--active' : '')}>{t('nav.treasureHunt')}</NavLink>
          <NavLink to="/history"   className={({ isActive }) => 'navbar__link' + (isActive ? ' navbar__link--active' : '')}>{t('nav.history')}</NavLink>
          <NavLink to="/guide"     className={({ isActive }) => 'navbar__link' + (isActive ? ' navbar__link--active' : '')}>{t('nav.guide')}</NavLink>
          <NavLink to="/achievements" className={({ isActive }) => 'navbar__link' + (isActive ? ' navbar__link--active' : '')}>{t('nav.achievements')}</NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => 'navbar__link' + (isActive ? ' navbar__link--active' : '')}>{t('nav.dashboard')}</NavLink>
        </div>
      )}

      <div className="navbar__right">
        <ThemeToggle />
        <LanguageSwitcher />
        {user ? (
          <button type="button" className="navbar__user" onClick={() => setLevelsOpen(true)} title={t('nav.levelsHint')}>
            <NavXP xp={user.totalXP ?? 0} locale={numberLocale(lang)} /> XP · Lv {user.explorerLevel}
          </button>
        ) : checking ? (
          <span className="navbar__user" aria-hidden="true"><i className="ghost-bar" style={{ width: 84, height: 16 }} /></span>
        ) : guest ? (
          <button className="px-btn px-btn--gold px-btn--sm" onClick={() => navigate('/login')}>{t('nav.login')}</button>
        ) : null}
        {/* Desktop only; phones have it on the profile page (pixelart.css). */}
        {(user || checking) && <button type="button" className="px-btn px-btn--dark px-btn--sm navbar__logout" onClick={() => { logout(); navigate('/login'); }}>{t('nav.logout')}</button>}
      </div>
      {levelsOpen && user && <LevelsModal currentLevel={user.explorerLevel} onClose={() => setLevelsOpen(false)} />}
    </nav>
  );
}

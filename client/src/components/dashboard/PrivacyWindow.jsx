import { useEffect } from 'react';
import { useWindowEntrance } from '../../hooks/useModalEntrance';
import { useT, useConvert } from '../../context/LanguageContext';
import { PrivacyContent } from '../../pages/PrivacyPage';

// The privacy notice as a window over the profile (2026-12-08, user's call: on
// the desktop the profile's Privacy button opens this instead of the /privacy
// page). Phones keep the page, and so do the links from the sign-in pages and
// the location consent dialog.
export default function PrivacyWindow({ onClose }) {
  const { overlayRef, modalRef, close } = useWindowEntrance(onClose);
  const t = useT();
  const convert = useConvert();
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  return (
    <div ref={overlayRef} className="px-overlay" onClick={e => e.target === e.currentTarget && close()}>
      <div ref={modalRef} className="px-modal privacy-window privacy-page" role="dialog" aria-modal="true" aria-labelledby="privacy-window-title">
        <button type="button" className="px-modal__close" onClick={close} aria-label={convert(t('areaGuide.close'))}>✕</button>
        <PrivacyContent titleId="privacy-window-title" />
      </div>
    </div>
  );
}

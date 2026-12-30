import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import LocationCard from './LocationCard';
import { useLang, useT } from '../../context/LanguageContext';
import { cardToPng } from '../../utils/cardImage';
import { isAppleHandheld, isHandheld } from '../../utils/installPrompt';

// Saves a collected card's face as a still picture. A web page can't write to
// an iPhone's Photos by itself: there the system's sheet opens, with "Save
// Image" in it. Android and computers download the file.
export default function SaveCardButton({ location, className = '' }) {
  const t = useT();
  const { lang, zhVariant } = useLang();
  const [state, setState] = useState('idle'); // idle | busy | ready | saved | failed
  const hostRef = useRef(null);
  const fileRef = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    fileRef.current = null;
    setState('idle');
    return () => clearTimeout(timer.current);
  }, [location.slug, lang, zhVariant]);

  const say = (what) => {
    setState(what);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 3000);
  };

  const give = async (file) => {
    if (isAppleHandheld() && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        setState('idle');
        return;
      } catch (err) {
        if (err?.name === 'AbortError') { setState('idle'); return; }
        // Drawing took longer than Safari lets a tap count for: the picture is
        // kept, and the next tap opens the sheet at once.
        if (err?.name === 'NotAllowedError') { setState('ready'); return; }
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    say('saved');
  };

  // Busy: the card is on the page, out of sight, and is drawn from there.
  useEffect(() => {
    if (state !== 'busy') return undefined;
    let gone = false;
    (async () => {
      try {
        const blob = await cardToPng(hostRef.current.querySelector('.loc-card'));
        if (gone) return;
        fileRef.current = new File([blob], `praguedex-${location.slug}.png`, { type: 'image/png' });
        await give(fileRef.current);
      } catch (err) {
        console.error('Card picture:', err);
        if (!gone) say('failed');
      }
    })();
    return () => { gone = true; };
  }, [state === 'busy']); // eslint-disable-line react-hooks/exhaustive-deps

  const text = {
    idle: t(isHandheld() ? 'saveCard.album' : 'saveCard.image'),
    busy: t('saveCard.busy'),
    ready: t('saveCard.ready'),
    saved: `✓ ${t('saveCard.saved')}`,
    failed: t('saveCard.failed'),
  }[state];

  return (
    <>
      <button
        type="button"
        className={`save-card-button ${className}`}
        disabled={state === 'busy'}
        onClick={() => (fileRef.current ? give(fileRef.current) : setState('busy'))}
      >
        <span aria-live="polite">
          {state === 'idle' && (
            <svg className="share-button__arrow" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 2v8.5M4.5 7 8 10.5 11.5 7M2.5 13.5h11" />
            </svg>
          )}
          {text}
        </span>
      </button>
      {state === 'busy' && createPortal(
        // The showcase's classes, so the card gets the showcase's proportions and lettering.
        <div className="card-showcase card-picture" ref={hostRef} aria-hidden="true">
          <div className="card-showcase__card">
            <LocationCard location={{ ...location, unlocked: true }} onClick={() => {}} picture showcase />
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

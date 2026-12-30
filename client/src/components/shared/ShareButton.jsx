import { useEffect, useRef, useState } from 'react';
import { useLang, useT } from '../../context/LanguageContext';
import { isHandheld } from '../../utils/installPrompt';
import { copyText, shareUrl } from '../../utils/shareLink';

// Drawn, not the character U+2197: the Latin fonts have no such glyph, and iOS
// then shows the blue emoji instead.
function ShareArrow() {
  return (
    <svg className="share-button__arrow" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 13 13 3M5.5 3H13v7.5" />
    </svg>
  );
}

// Shares a link to one card, history event, card pack or achievement: the phone's own share sheet, or on
// a computer (and where there is no sheet) the link is copied. `gift` is the
// server's key that lets the receiver read the whole story of
// a collected card or an unlocked pack. `onShare` lets a window that closes by
// itself start its clock again.
export default function ShareButton({ kind, slug, title, gift, disabled, onShare, className = '' }) {
  const t = useT();
  const { lang, zhVariant } = useLang();
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(null); // copying failed: the link, to copy by hand
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { setCopied(false); setManual(null); }, [slug]);

  const share = async (e) => {
    e.stopPropagation(); // the celebration windows close on a click
    onShare?.();
    const url = shareUrl(kind, slug, {
      gift,
      lang: lang === 'zh' && zhVariant === 'tw' ? 'zh-tw' : lang,
      preview: import.meta.env.PROD,
    });
    if (isHandheld() && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return; // closed without sharing
      }
    }
    if (await copyText(url)) {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2500);
    } else setManual(url);
  };

  return (
    <>
      <button
        type="button"
        className={`share-button ${className}`}
        onClick={share}
        disabled={disabled}
        title={gift ? t(kind === 'pack' ? 'share.packGiftHint' : 'share.giftHint') : undefined}
      >
        <span aria-live="polite">{copied ? `✓ ${t('share.copied')}` : <><ShareArrow />{t('share.button')}</>}</span>
      </button>
      {manual && (
        <label className="share-manual" onClick={e => e.stopPropagation()}>
          {t('share.copyManually')}
          <input className="px-input" readOnly value={manual} onFocus={e => e.target.select()} />
        </label>
      )}
    </>
  );
}

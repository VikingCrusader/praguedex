import { useT, useLang, useConvert } from '../../context/LanguageContext';

// After an in-text link: back to the line it was clicked on, or × to stay.
export default function HistoryReturn({ to, onBack, onDismiss, floating = false }) {
  const t = useT();
  const { lang } = useLang();
  const convert = useConvert();
  if (!to) return null;
  const title = convert(to.title[lang] || to.title.en);
  return (
    <div className={`history-return${floating ? ' history-return--floating' : ''}`}>
      <button type="button" className="history-return__go" title={title} onClick={onBack}>
        <span aria-hidden="true">↩</span>
        <span className="history-return__label">{t('history.backTo').replace('{title}', title)}</span>
      </button>
      <button type="button" className="history-return__close" aria-label={t('history.backDismiss')} onClick={onDismiss}>×</button>
    </div>
  );
}

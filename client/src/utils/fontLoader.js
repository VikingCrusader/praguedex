// Google Fonts stylesheets by language (2026-12-02). index.html adds the ones
// the saved language needs before the first paint; this adds the rest when
// the reader switches to Chinese or 繁體 later. Keep the two lists the same.
// A stylesheet once added stays: switching back to English loads nothing.

const G = 'https://fonts.googleapis.com/css2?family=';

export const FONT_SHEETS = {
  zh: 'ZCOOL+QingKe+HuangYou&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@300;400;500;600;700&family=LXGW+WenKai+TC:wght@300;400;700&display=swap',
  tw: 'Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@300;400;500;600;700&display=swap',
};

function addSheet(key) {
  if (typeof document === 'undefined') return;
  if (document.querySelector(`link[data-fonts="${key}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = G + FONT_SHEETS[key];
  link.setAttribute('data-fonts', key);
  document.head.appendChild(link);
}

export function ensureFonts(lang, zhVariant) {
  if (lang !== 'zh') return;
  addSheet('zh');
  if (zhVariant === 'tw') addSheet('tw');
}

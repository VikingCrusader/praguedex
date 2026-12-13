// Per-language helpers for the four UI languages (German added 2026-12-12).

// Numbers ("1,234" / "1 234" / "1.234") and dates.
const NUMBER_LOCALE = { en: 'en-US', cz: 'cs-CZ', zh: 'zh-CN', de: 'de-DE' };
const DATE_LOCALE = { en: 'en-GB', cz: 'cs-CZ', zh: 'zh-CN', de: 'de-DE' };
const COLLATOR_LOCALE = { en: 'en', cz: 'cs', zh: 'zh', de: 'de' };

export const numberLocale = lang => NUMBER_LOCALE[lang] || NUMBER_LOCALE.en;
export const dateLocale = lang => DATE_LOCALE[lang] || DATE_LOCALE.en;
export const collatorLocale = lang => COLLATOR_LOCALE[lang] || COLLATOR_LOCALE.en;

// A level's title (`title`, `title_cz`, `title_zh`, `title_de`), English when
// the language has none.
export const levelTitle = (lvl, lang) => (lvl ? (lang !== 'en' && lvl[`title_${lang}`]) || lvl.title : '');

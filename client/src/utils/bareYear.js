// A History event's single year, as the timeline labels it (fractional
// startYears only order events within a year).
export function bareYear(startYear, lang) {
  const year = Math.trunc(startYear);
  if (year >= 0) return String(year);
  if (lang === 'zh') return `前${-year}`;
  if (lang === 'de') return `${-year} v. Chr.`;
  return lang === 'cz' ? `${-year} př. n. l.` : `${-year} BC`;
}

// The same for a label with no room for days and months: "1945" for
// "5–6 May 1945", "1941–1942" for "October 1941 – January 1942". Taken from the
// displayed date, since startYear is only a sort anchor and can sit mid-range.
export function eventYears(event, lang) {
  const years = event.year?.en?.match(/\b\d{4}\b/g);
  if (years) return [...new Set([years[0], years.at(-1)])].join('–');
  return event.startYear == null ? '' : bareYear(event.startYear, lang);
}

// "Barricades in May, 1945"; no comma after a title that ends in ? or !
export function titleWithYears(title, event, lang) {
  const years = eventYears(event, lang);
  if (!years) return title;
  if (/[?!？！]$/.test(title)) return `${title} ${years}`;
  return `${title}${lang === 'zh' ? '，' : ', '}${years}`;
}

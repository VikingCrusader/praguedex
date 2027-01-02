import { eventYears, titleWithYears } from '../utils/bareYear';

const at = (en, startYear) => ({ year: { en }, startYear });

test('eventYears drops days and months and keeps a range', () => {
  expect(eventYears(at('5–6 May 1945', 1945.34), 'en')).toBe('1945');
  expect(eventYears(at('October 1941 – January 1942', 1941.97), 'en')).toBe('1941–1942');
  expect(eventYears(at('1939–1941', 1941.54), 'en')).toBe('1939–1941');
  expect(eventYears(at('8th century (legendary)', 730), 'en')).toBe('730');
});

test('titleWithYears', () => {
  const event = at('5–6 May 1945', 1945.34);
  expect(titleWithYears('Barricades in May', event, 'en')).toBe('Barricades in May, 1945');
  expect(titleWithYears('五月的街垒', event, 'zh')).toBe('五月的街垒，1945');
  expect(titleWithYears('Who Is Jan Hus?', event, 'en')).toBe('Who Is Jan Hus? 1945');
  // An answer from a server or cache without the years yet.
  expect(titleWithYears('Barricades in May', {}, 'en')).toBe('Barricades in May');
});

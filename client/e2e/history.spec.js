import { test, expect } from '@playwright/test';

const T = (s) => ({ en: s, cz: s, zh: s });
const landmark = {
  slug: 'bridge', name: 'Bridge', localizedNames: { cz: 'Bridge', zh: 'Bridge' }, labels: ['bridge'], rarity: 'rare', xpReward: 20,
  coverImage: '', pixelArtKey: '', unlocked: true, coordinates: { lat: 50.08, lng: 14.41 },
};
const event = (slug, startYear, extra) => ({
  slug, era: 'one', startYear, cardType: 'event', tone: 'serious', year: T(String(startYear)), title: T(`Title ${slug}`),
  hookLine: T(`Hook ${slug}`), summary: T(`Summary of ${slug}.`), relatedLandmarks: [], images: [], ...extra,
});
const DATA = {
  eras: [{ key: 'one', order: 1, themeClass: 'era-1', title: T('Era One'), yearRange: T('1–10'), tagline: T('Tag'), hasContent: true }],
  events: [
    event('first', 1, { summary: T('See [[link:aside]]the aside[[/link]].'), relatedLandmarks: [{ landmark, relation: T('A crossing') }] }),
    event('aside', 1.5, { cardType: 'background' }),
    event('second', 2),
    event('third', 3),
  ],
};

test.beforeEach(async ({ page }) => {
  await page.route('**/api/history*', route => route.fulfill({ json: DATA }));
  await page.route('**/api/locations', route => route.fulfill({ json: [] }));
  await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [] } }));
  await page.addInitScript(() => sessionStorage.setItem('guest', 'true'));
});

test.describe('History when the server does not answer', () => {
  test('a short gap mends itself without a reload', async ({ page }) => {
    let calls = 0;
    await page.route('**/api/history*', route => (++calls === 1 ? route.abort('connectionrefused') : route.fulfill({ json: DATA })));
    await page.goto('/history');
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title first');
    await expect(page.locator('.history-load-failed')).toHaveCount(0);
  });

  test('a longer one says so, and the button loads the page', async ({ page }) => {
    let down = true;
    await page.route('**/api/history*', route => (down ? route.abort('connectionrefused') : route.fulfill({ json: DATA })));
    await page.goto('/history');
    await expect(page.locator('.history-load-failed')).toBeVisible();
    down = false;
    await page.getByRole('button', { name: 'Load again' }).click();
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title first');
    await expect(page.locator('.history-load-failed')).toHaveCount(0);
  });
});

test.describe('History below 2K', () => {
  test('one event a time under the timeline, its extras after the text; turned with buttons and keys', async ({ page }) => {
    await page.goto('/history');
    await expect(page.locator('.history-axis')).toBeVisible();
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title first');
    const summary = await page.locator('.history-event__summary').first().boundingBox();
    // Polled: the landmark wall is remounted when it measures again after the fonts load.
    await expect.poll(async () => {
      const landmarks = await page.locator('.history-event__landmarks').boundingBox();
      return !!landmarks && landmarks.x > summary.x + summary.width - 1; // text left, the rest right
    }).toBe(true);
    await expect(page.locator('.history-paged__reading')).toContainText('Related Reading');
    const [text, side] = await Promise.all(['.history-paged__text', '.history-paged__side'].map(c => page.locator(c).boundingBox()));
    expect(Math.abs(text.y + text.height - (side.y + side.height))).toBeLessThan(2); // the two end level
    await expect(page.locator('.history-sidebar')).toHaveCount(0);
    await expect(page.locator('.history-book')).toHaveCount(0);

    await page.getByRole('button', { name: 'Next ›' }).click();
    await expect(page).toHaveURL(/event=second/);
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title second');
    await expect(page.locator('.history-book__count')).toHaveText('2 / 3');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title third');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title second');
  });

  test('a new page starts at its top, and an in-text link to a background card stays on the page', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 400 });
    await page.goto('/history');
    await page.locator('.history-event__title').first().waitFor();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.getByRole('button', { name: 'Next ›' }).click();
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title second');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

    await page.getByRole('button', { name: '‹ Previous' }).click();
    await page.getByText('the aside', { exact: true }).click();
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText(['Title first', 'Title aside']);
    expect(page.url()).not.toContain('event=aside');
  });

  test('achievements and reading go under the landmarks, under a short text, or else across the bottom', async ({ page }) => {
    const long = T(Array.from({ length: 60 }, () => 'A long paragraph of history that takes up a good deal of room on the page.').join('\n'));
    const many = Array.from({ length: 40 }, (_, i) => ({ landmark: { ...landmark, slug: `b${i}`, name: `B${i}` }, relation: T('A crossing') }));
    const links = { wikipediaUrl: 'https://en.wikipedia.org/wiki/Prague' };
    const data = {
      ...DATA,
      events: [
        event('roomy', 1, { summary: long, relatedLandmarks: [{ landmark, relation: T('A crossing') }], ...links }),
        event('short-text', 2, { relatedLandmarks: many, ...links }),
        event('no-room', 3, { summary: T('Line.'), relatedLandmarks: many, images: [], ...links }),
      ],
    };
    await page.route('**/api/history*', route => route.fulfill({ json: data }));
    await page.setViewportSize({ width: 1920, height: 950 });
    await page.goto('/history');
    const reading = page.locator('.history-paged__reading');
    await expect(reading).toBeVisible();
    await expect(page.locator('.history-paged__side .history-paged__reading')).toHaveCount(1); // room under the landmarks
    await expect(page.locator('.history-paged__bottom')).toHaveCount(0);

    await page.getByRole('button', { name: 'Next ›' }).click();
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title short-text');
    await expect(page.locator('.history-paged__reading')).toHaveCount(1);
    await expect(page.locator('.history-paged__bottom')).toHaveCount(0); // room in one column or the other

    // Both columns ending level whichever way it went.
    const [text, side] = await Promise.all([page.locator('.history-paged__text').boundingBox(), page.locator('.history-paged__side').boundingBox()]);
    expect(Math.abs(text.height - side.height)).toBeLessThan(2);
  });

  test('more landmarks than a page holds turn pages, four to a row on a wide screen', async ({ page }) => {
    const many = Array.from({ length: 14 }, (_, i) => ({ landmark: { ...landmark, slug: `b${i}`, name: `B${i}` }, relation: T('A crossing') }));
    const data = { ...DATA, events: [event('first', 1, { relatedLandmarks: many }), ...DATA.events.slice(2)] };
    await page.route('**/api/history*', route => route.fulfill({ json: data }));
    await page.setViewportSize({ width: 1920, height: 950 });
    await page.goto('/history');
    const cards = page.locator('.history-paged__side .loc-card');
    await expect(page.locator('.history-book__links-pager')).toBeVisible();
    await expect.poll(() => cards.evaluateAll(els => new Set(els.map(e => Math.round(e.getBoundingClientRect().left))).size)).toBe(4);
    const shown = await cards.count();
    expect(shown).toBeLessThan(14);
    await page.locator('.history-book__links-pager button').last().click();
    await expect(cards.first().locator('.loc-card__name')).not.toHaveText('B0');
  });

  test('nine landmarks show whole however long the text is; a tenth starts paging', async ({ page }) => {
    const wall = n => Array.from({ length: n }, (_, i) => ({ landmark: { ...landmark, slug: `b${i}`, name: `B${i}` }, relation: T('A crossing') }));
    const data = { ...DATA, events: [event('nine', 1, { relatedLandmarks: wall(9) }), event('ten', 2, { relatedLandmarks: wall(10) })] };
    await page.route('**/api/history*', route => route.fulfill({ json: data }));
    await page.setViewportSize({ width: 1440, height: 790 });
    await page.goto('/history');
    const cards = page.locator('.history-paged__side .loc-card');
    await expect(cards).toHaveCount(9);
    await expect(page.locator('.history-book__links-pager')).toHaveCount(0);

    await page.getByRole('button', { name: 'Next ›' }).click();
    await expect(cards).toHaveCount(9);
    await expect(page.locator('.history-book__links-pager span')).toHaveText('1 / 2');
    await expect(page.locator('.history-event__landmarks .history-event__landmarks-label')).toContainText('(10)'); // all of them, not the nine shown
    const before = await page.locator('.history-book__links').boundingBox();
    await page.locator('.history-book__links-pager button').last().click();
    await expect(cards).toHaveCount(1);
    expect((await page.locator('.history-book__links').boundingBox()).height).toBeCloseTo(before.height, 0); // the page doesn't jump
  });

  test('on a phone the landmarks are two to a row', async ({ page }) => {
    const four = Array.from({ length: 4 }, (_, i) => ({ landmark: { ...landmark, slug: `b${i}`, name: `B${i}` }, relation: T('A crossing') }));
    await page.route('**/api/history*', route => route.fulfill({ json: { ...DATA, events: [event('first', 1, { relatedLandmarks: four })] } }));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/history');
    const cards = page.locator('.history-paged__side .loc-card');
    await expect(cards).toHaveCount(4);
    expect(await cards.evaluateAll(els => new Set(els.map(e => Math.round(e.getBoundingClientRect().left))).size)).toBe(2);
  });

  test('on a phone, pulling on past the end of a page turns it; a short pull does not', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, baseURL: 'http://localhost:5173',
      storageState: { cookies: [], origins: [{ origin: 'http://localhost:5173', localStorage: [{ name: 'locationConsent', value: JSON.stringify({ granted: true, version: 2, at: '2026-10-22T00:00:00.000Z' }) }] }] } });
    const page = await context.newPage();
    await page.route('**/api/history*', route => route.fulfill({ json: DATA }));
    await page.route('**/api/locations', route => route.fulfill({ json: [] }));
    await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [] } }));
    await page.addInitScript(() => sessionStorage.setItem('guest', 'true'));
    await page.goto('/history?event=second');
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title second');
    await expect(page.locator('.history-sidebar')).toHaveCount(0);
    await expect(page.locator('.history-paged__pull')).toBeVisible();

    const cdp = await context.newCDPSession(page);
    const drag = async (from, to) => {
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(100);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: from }] });
      for (let y = from; y >= to; y -= 20) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await drag(600, 560);
    await page.waitForTimeout(200);
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title second');
    await drag(600, 460);
    await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title third');
    await context.close();
  });
});

test('a Mac or iPad gets the book view below 2K, and a tap opens a cut-off caption', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 790 },
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
    baseURL: 'http://localhost:5173',
    storageState: { cookies: [], origins: [{ origin: 'http://localhost:5173', localStorage: [{ name: 'locationConsent', value: JSON.stringify({ granted: true, version: 2, at: '2026-10-22T00:00:00.000Z' }) }] }] },
  });
  const page = await context.newPage();
  await page.route('**/api/history*', route => route.fulfill({ json: DATA }));
  await page.route('**/api/locations', route => route.fulfill({ json: [] }));
  await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [] } }));
  await page.addInitScript(() => sessionStorage.setItem('guest', 'true'));
  await page.goto('/history');
  await expect(page.locator('.history-book')).toBeVisible();
  await expect(page.locator('.history-paged')).toHaveCount(0);
  const caption = page.locator('.history-book__links .history-landmark-caption > span').first();
  await caption.click();
  await expect(caption).toHaveClass(/is-open/);
  await context.close();
});

test('a pack among the related landmarks looks unlocked, with its true progress', async ({ page }) => {
  const pack = (slug) => ({ slug, name: slug, localizedNames: { cz: slug, zh: slug }, foil: '#7a2f2f' });
  const landmarks = ['sealed-pack', 'open-pack'].map(slug => ({ landmark: { ...pack(slug), isPack: true }, relation: T('A crossing') }));
  await page.route('**/api/history*', route => route.fulfill({ json: { ...DATA, events: [event('first', 1, { relatedLandmarks: landmarks })] } }));
  await page.route('**/api/packs', route => route.fulfill({ json: [
    { ...pack('sealed-pack'), total: 8, collected: 2, unlocked: false, completed: false },
    { ...pack('open-pack'), total: 4, collected: 3, unlocked: true, completed: false },
  ] }));
  await page.goto('/history');
  const sealed = page.locator('.history-landmark-item [data-pack="sealed-pack"]').first();
  const open = page.locator('.history-landmark-item [data-pack="open-pack"]').first();
  await expect(sealed).toContainText('2/8');
  await expect(sealed).toHaveClass(/pack-card--open/);
  await expect(sealed.locator('.pack-card__lock')).toHaveCount(0);
  await expect(sealed.locator('.pack-card__fill')).toHaveAttribute('style', /width: 25%/);
  await expect(sealed).not.toHaveClass(/loc-card--holdable/); // the showcase is still for those who unlocked it
  await expect(open).toContainText('3/4');
  await expect(open).toHaveClass(/loc-card--holdable/);
});

test('the book view counts each landmark once, though its moving row repeats the first ones', async ({ page }) => {
  const many = Array.from({ length: 30 }, (_, i) => ({ landmark: { ...landmark, slug: `b${i}`, name: `B${i}` }, relation: T('A crossing') }));
  await page.route('**/api/history*', route => route.fulfill({ json: { ...DATA, events: [event('first', 1, { relatedLandmarks: many })] } }));
  await page.setViewportSize({ width: 2560, height: 1300 });
  await page.goto('/history');
  await expect(page.locator('.history-book__links.is-carousel')).toBeVisible();
  await expect.poll(() => page.locator('.history-book__links .history-landmark-item').count()).toBeGreaterThan(30);
  await expect(page.locator('.history-event__landmarks .history-event__landmarks-label')).toContainText('(30)');
});

for (const [width, height, mac] of [[2560, 1300], [1440, 790, true]]) {
  test(`more than five landmarks can be expanded over the right half at ${width}x${height}${mac ? ' (Mac)' : ''}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height }, baseURL: 'http://localhost:5173',
      ...(mac ? { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15' } : {}),
      storageState: { cookies: [], origins: [{ origin: 'http://localhost:5173', localStorage: [{ name: 'locationConsent', value: JSON.stringify({ granted: true, version: 2, at: '2026-10-22T00:00:00.000Z' }) }] }] },
    });
    const page = await context.newPage();
    const some = (n) => Array.from({ length: n }, (_, i) => ({ landmark: { ...landmark, slug: `b${i}`, name: `B${i}` }, relation: T('A crossing') }));
    await page.route('**/api/history*', route => route.fulfill({ json: { ...DATA, events: [event('first', 1, { relatedLandmarks: some(30) }), event('second', 2, { relatedLandmarks: some(5) })] } }));
    await page.route('**/api/locations', route => route.fulfill({ json: [] }));
    await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [] } }));
    await page.addInitScript(() => sessionStorage.setItem('guest', 'true'));
    await page.goto('/history');
    await page.locator('.history-book__links .history-book__expand').click();
    const all = page.locator('.history-book__all');
    await expect(all.locator('.history-landmark-item')).toHaveCount(30); // each once, no moving row
    // It covers the right column from top to bottom, and the text stays free.
    await expect.poll(async () => {
      const [a, side, text] = await Promise.all(['.history-book__all', '.history-book__side', '.history-book__text'].map(c => page.locator(c).boundingBox()));
      return Math.abs(a.y - side.y) < 3 && Math.abs(a.height - side.height) < 5 && Math.abs(a.width - side.width) < 5 && a.x >= text.x + text.width - 1;
    }).toBe(true);
    await all.hover();
    await page.mouse.wheel(0, 5000);
    await expect(all.locator('.history-landmark-item').last()).toBeInViewport();
    await all.getByRole('button', { name: 'Collapse' }).click();
    await expect(all).toHaveCount(0);
    await page.locator('.history-book__links .history-book__expand').click();
    await page.keyboard.press('Escape');
    await expect(all).toHaveCount(0);
    await page.locator('.history-book__links .history-book__expand').click();
    await expect(all).toBeVisible();
    await page.keyboard.press('ArrowRight'); // a page turn closes it; five landmarks get no button
    await expect(page.locator('.history-book__count')).toHaveText('2 / 2');
    await expect(all).toHaveCount(0);
    await expect(page.locator('.history-book__expand')).toHaveCount(0);
    await context.close();
  });
}

test('a 2K screen keeps the one-screen book view', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1300 });
  await page.goto('/history');
  await expect(page.locator('.history-book')).toBeVisible();
  await expect(page.locator('.history-paged')).toHaveCount(0);
});

// The browser keeps its own copy of each language for up to a day; one from
// before the event was added sent the reader back to the first page.
test('switching language to an outdated cached copy asks again and stays on the event', async ({ page }) => {
  const asked = [];
  await page.route('**/api/history*', route => {
    const url = new URL(route.request().url());
    const lang = url.searchParams.get('lang');
    const fresh = url.searchParams.has('fresh');
    asked.push(`${lang}${fresh ? ' fresh' : ''}`);
    const outdated = lang === 'cz' && !fresh;
    route.fulfill({ json: outdated ? { ...DATA, events: DATA.events.filter(e => e.slug !== 'third') } : DATA });
  });
  await page.goto('/history?event=third');
  await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title third');
  await page.getByRole('button', { name: 'CZ', exact: true }).first().click();
  await expect.poll(() => asked).toContain('cz fresh');
  await expect(page.locator('.history-book__count')).toHaveText('3 / 3');
  await expect(page.locator('.history-paged__page .history-event__title')).toHaveText('Title third');
  expect(asked).not.toContain('en fresh');
});

// The heading above landmarks that turn pages or move sits in the middle, clear of the arrows.
for (const [width, height, mac, lang = 'en'] of [[2560, 1300], [1920, 950], [1440, 790], [1440, 790, true], [1100, 790, true], [1100, 790], [1100, 790, false, 'zh'], [1300, 790, false, 'cz'], [1300, 790, false, 'de']]) {
  test(`the landmarks heading is centred beside its arrows at ${width}x${height}${mac ? ' (Mac)' : ''} in ${lang}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height }, baseURL: 'http://localhost:5173',
      ...(mac ? { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15' } : {}),
      storageState: { cookies: [], origins: [{ origin: 'http://localhost:5173', localStorage: [{ name: 'locationConsent', value: JSON.stringify({ granted: true, version: 2, at: '2026-10-22T00:00:00.000Z' }) }] }] },
    });
    const page = await context.newPage();
    const many = Array.from({ length: 30 }, (_, i) => ({ landmark: { ...landmark, slug: `b${i}`, name: `B${i}` }, relation: T('A crossing') }));
    await page.route('**/api/history*', route => route.fulfill({ json: { ...DATA, events: [event('first', 1, { relatedLandmarks: many })] } }));
    await page.route('**/api/locations', route => route.fulfill({ json: [] }));
    await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [] } }));
    await page.addInitScript((l) => { sessionStorage.setItem('guest', 'true'); localStorage.setItem('lang', l); }, lang);
    await page.goto('/history');
    await expect(page.locator('.history-book__links-pager')).toBeVisible();
    await expect.poll(() => page.evaluate(() => {
      const label = document.querySelector('.history-book__links .history-event__landmarks-label');
      const range = document.createRange();
      range.selectNodeContents(label);
      const text = range.getBoundingClientRect();
      const box = label.getBoundingClientRect();
      const pager = document.querySelector('.history-book__links-pager').getBoundingClientRect();
      return { centred: Math.abs((text.left + text.right) / 2 - (box.left + box.right) / 2) < 3, clear: text.right <= pager.left, lines: Math.round(text.height / parseFloat(getComputedStyle(label).fontSize) / 1.3) };
    })).toEqual({ centred: true, clear: true, lines: width === 1100 && !mac && lang === 'en' ? 2 : 1 }); // the longer English heading wraps in the narrow column
    await context.close();
  });
}

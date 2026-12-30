import { test, expect } from '@playwright/test';

const T = (s) => ({ en: s, cz: s, zh: s, de: s });
const era = (key, order, name, hasContent = true) => ({ key, order, themeClass: 'era-1', title: T(name), yearRange: T('1–10'), tagline: T('Tag'), hasContent });
const event = (slug, eraKey, startYear, title, extra) => ({
  slug, era: eraKey, startYear, cardType: 'event', tone: 'serious', year: T(String(startYear)), title: T(title),
  hookLine: T('Hook'), summary: T('Short.'), relatedLandmarks: [], images: [], ...extra,
});
const DATA = {
  eras: [era('legends-origins', 1, 'Legends'), era('fire-and-ashes', 2, 'Fire and Ashes'), era('freedom-regained', 3, 'Freedom Regained', false)],
  events: [
    ...Array.from({ length: 30 }, (_, i) => event(`old-${i}`, 'legends-origins', 700 + i, `Old ${i}`)),
    event('two-hours-1620', 'fire-and-ashes', 1620, 'Two Hours'),
    event('aside', 'fire-and-ashes', 1620.5, 'An Aside', { cardType: 'background' }),
    event('last', 'fire-and-ashes', 1648, 'The Last'),
  ],
};
const VIEWS = { desktop: { width: 1440, height: 800 }, phone: { width: 390, height: 760 }, book: { width: 2560, height: 1300 } };

test.beforeEach(async ({ page }) => {
  await page.route('**/api/history*', route => route.fulfill({ json: DATA }));
  await page.route('**/api/locations', route => route.fulfill({ json: [] }));
  await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [] } }));
  await page.addInitScript(() => sessionStorage.setItem('guest', 'true'));
});

for (const [view, viewport] of Object.entries(VIEWS)) {
  test.describe(view, () => {
    test.use({ viewport });
    const box = (page) => page.locator('.history-contents');
    const row = (page, name) => box(page).locator('.history-contents__row').filter({ hasText: name });
    const title = (page) => page.locator(`${view === 'book' ? '.history-book__page:not([aria-hidden="true"])' : '.history-paged'} .history-event__title`).first();

    test('opens at the event being read; a chapter only opens, an event goes there, Back returns', async ({ page }) => {
      await page.goto('/history?event=old-25');
      await expect(title(page)).toHaveText('Old 25');
      await page.locator('.history-axis__contents').click();
      await expect(row(page, 'Old 25')).toBeInViewport();
      await expect(row(page, 'Old 25')).toHaveAttribute('aria-current', 'page');
      await expect(row(page, 'Freedom Regained')).toBeDisabled();
      await row(page, 'Fire and Ashes').click();
      await expect(page).toHaveURL(/event=old-25/);
      await expect(row(page, 'An Aside')).toBeVisible();
      await row(page, 'The Last').click();
      await expect(box(page)).toHaveCount(0);
      await expect(title(page)).toHaveText('The Last');
      await page.goBack();
      await expect(title(page)).toHaveText('Old 25');
    });

    test('another name finds the chapter, and Enter goes to the event', async ({ page }) => {
      await page.goto('/history?event=old-1');
      await page.locator('.history-axis__contents').click();
      const search = box(page).getByRole('searchbox');
      await search.fill('三十年');
      await expect(box(page).locator('.history-contents__row')).toHaveCount(1);
      await row(page, 'Fire and Ashes').click();
      await expect(row(page, 'Two Hours')).toBeVisible();
      await search.fill('nothing like it');
      await expect(box(page).locator('.history-contents__none')).toBeVisible();
      await search.fill('bila hora');
      await expect(row(page, 'Two Hours')).toBeVisible();
      await search.press('Enter');
      await expect(title(page)).toHaveText('Two Hours');
    });

    test('C opens it, the arrows leave the page alone, Escape clears and then closes', async ({ page }) => {
      await page.goto('/history?event=old-1');
      await expect(title(page)).toHaveText('Old 1');
      await page.keyboard.press('c');
      const search = box(page).getByRole('searchbox');
      await expect(search).toHaveValue('');
      await search.fill('old');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Escape');
      await expect(search).toHaveValue('');
      await page.keyboard.press('Escape');
      await expect(box(page)).toHaveCount(0);
      await expect(title(page)).toHaveText('Old 1');
    });
  });
}

for (const [width, height, mac] of [[1024, 768], [1440, 800], [1440, 790, true], [2400, 1300], [2560, 1300]]) {
  test(`the button stands in the margin beside the timeline at ${width}x${height}${mac ? ' (Mac)' : ''}`, async ({ page }) => {
    if (mac) await page.addInitScript(() => Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' }));
    await page.setViewportSize({ width, height });
    await page.goto('/history?event=old-25');
    const button = page.locator('.history-axis__contents');
    const [b, axis, bands] = await Promise.all([button, page.locator('.history-axis'), page.locator('.history-axis__bands')].map(async (l) => { await l.waitFor(); return l.boundingBox(); }));
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width).toBeLessThanOrEqual(bands.x);
    expect(bands.width).toBeCloseTo(axis.width, 0);
    await button.click();
    await expect(page.locator('.history-contents')).toBeVisible();
  });
}

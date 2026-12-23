import { test, expect } from '@playwright/test';

const T = (s) => ({ en: s, cz: s, zh: s, de: s });
const filler = (n, tag) => Array.from({ length: n }, (_, i) => `${tag} paragraph ${i}. ${'Words to read on the way down. '.repeat(12)}`).join('\n\n');
const event = (slug, startYear, summary, extra) => ({
  slug, era: 'one', startYear, cardType: 'event', tone: 'serious', year: T(String(startYear)), title: T(`Title ${slug}`),
  hookLine: T(`Hook ${slug}`), summary: T(summary), relatedLandmarks: [], images: [], ...extra,
});
const DATA = {
  eras: [{ key: 'one', order: 1, themeClass: 'era-1', title: T('Era One'), yearRange: T('1–10'), tagline: T('Tag'), hasContent: true }],
  events: [
    event('first', 1, `${filler(12, 'First')}\n\nSee [[link:third]]an early mention[[/link]] and [[link:third]]the third one[[/link]].\n\n[[link:aside]]An aside[[/link]].\n\n${filler(8, 'Later')}`),
    event('aside', 1.5, `${filler(9, 'Aside')}\n\nOn to [[link:third]]the third from here[[/link]].\n\n${filler(6, 'More')}`, { cardType: 'background' }),
    event('second', 2, 'Short.'),
    event('third', 3, `${filler(10, 'Third')}\n\nThen [[link:second]]the second[[/link]].\n\n${filler(8, 'End')}`),
  ],
};
const VIEWS = {
  desktop: { width: 1440, height: 800 },
  phone: { width: 390, height: 760 },
  book: { width: 2560, height: 1300 },
};
const root = (view) => (view === 'book' ? '.history-book__page:not([aria-hidden="true"])' : '.history-paged');
const title = (page, view) => page.locator(`${root(view)} .history-event__title`).first();
const topOf = async (link) => (await link.boundingBox()).y;

test.beforeEach(async ({ page }) => {
  await page.route('**/api/history*', route => route.fulfill({ json: DATA }));
  await page.route('**/api/locations', route => route.fulfill({ json: [] }));
  await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [] } }));
  await page.addInitScript(() => sessionStorage.setItem('guest', 'true'));
});

for (const [view, size] of Object.entries(VIEWS)) {
  test.describe(view, () => {
    test.use({ viewport: size });
    const back = (page) => page.locator('.history-return__go');

    test('the button leads back to the very line, one link at a time', async ({ page }) => {
      await page.goto('/history?event=first');
      const link = page.locator(root(view)).getByText('the third one', { exact: true });
      await link.scrollIntoViewIfNeeded();
      const before = await topOf(link);
      await expect(back(page)).toHaveCount(0);
      await link.click();
      await expect(title(page, view)).toHaveText('Title third');
      await expect(back(page)).toHaveText(/Back to: Title first/);
      await expect(back(page)).toBeInViewport();
      await page.waitForTimeout(600);
      const link2 = page.locator(root(view)).getByText('the second', { exact: true });
      await link2.scrollIntoViewIfNeeded();
      const before2 = await topOf(link2);
      await link2.click();
      await expect(title(page, view)).toHaveText('Title second');
      await page.waitForTimeout(600);

      await back(page).click();
      await expect(title(page, view)).toHaveText('Title third');
      await expect(link2).toHaveClass(/is-return/);
      await page.waitForTimeout(700);
      expect(Math.abs(await topOf(link2) - before2)).toBeLessThan(60);

      await back(page).click();
      await expect(title(page, view)).toHaveText('Title first');
      await expect(page).toHaveURL(/event=first/);
      await page.waitForTimeout(700);
      expect(Math.abs(await topOf(link) - before)).toBeLessThan(60);
      await expect(back(page)).toHaveCount(0);
    });

    test('reading on keeps it, the browser\'s Back does the same, × and the timeline end it', async ({ page }) => {
      await page.goto('/history?event=first');
      const link = page.locator(root(view)).getByText('the third one', { exact: true });
      await link.scrollIntoViewIfNeeded();
      const before = await topOf(link);
      await link.click();
      await expect(title(page, view)).toHaveText('Title third');
      await page.keyboard.press('ArrowLeft');
      await expect(title(page, view)).toHaveText('Title second');
      await expect(back(page)).toBeVisible();
      await page.waitForTimeout(600);
      await page.goBack();
      await expect(title(page, view)).toHaveText('Title first');
      await page.waitForTimeout(700);
      expect(Math.abs(await topOf(link) - before)).toBeLessThan(60);
      await expect(back(page)).toHaveCount(0);

      await link.click();
      await page.locator('.history-return__close').click();
      await expect(back(page)).toHaveCount(0);
      await expect(title(page, view)).toHaveText('Title third');
      await page.waitForTimeout(600);

      // Turned back to the page by hand: nothing left to go back to.
      await page.goBack();
      await expect(title(page, view)).toHaveText('Title first');
      await page.waitForTimeout(600);
      await link.click();
      await expect(back(page)).toBeVisible();
      await page.keyboard.press('ArrowLeft');
      await expect(title(page, view)).toHaveText('Title second');
      await page.keyboard.press('ArrowLeft');
      await expect(title(page, view)).toHaveText('Title first');
      await expect(back(page)).toHaveCount(0);

      await page.waitForTimeout(600);
      await link.click();
      await expect(back(page)).toBeVisible();
      await page.waitForTimeout(600);
      await page.locator('.history-axis__node').nth(1).dispatchEvent('click');
      await expect(title(page, view)).toHaveText('Title second');
      await expect(back(page)).toHaveCount(0);
    });

    test('a link inside a background card leads back into the card', async ({ page }) => {
      await page.goto('/history?event=first');
      const aside = page.locator(root(view)).getByText('An aside', { exact: true });
      await aside.scrollIntoViewIfNeeded();
      const asideTop = await topOf(aside);
      await aside.click();
      const link = page.locator(root(view)).getByText('the third from here', { exact: true });
      await page.waitForTimeout(900);
      await link.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      const before = await topOf(link);
      await link.click();
      await expect(title(page, view)).toHaveText('Title third');
      await page.waitForTimeout(600);
      await expect(back(page)).toHaveText(/Title aside/);
      await back(page).click();
      await expect(link).toBeInViewport();
      await page.waitForTimeout(700);
      expect(Math.abs(await topOf(link) - before)).toBeLessThan(60);
      if (view === 'book') { await expect(back(page)).toHaveCount(0); return; }
      // On the scrolling page the card is far below the line that opened it.
      await expect(back(page)).toHaveText(/Title first/);
      await back(page).click();
      await expect.poll(async () => Math.abs(await topOf(aside) - asideTop)).toBeLessThan(60);
      await expect(back(page)).toHaveCount(0);
    });
  });
}

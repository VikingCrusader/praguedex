import { test, expect, devices } from '@playwright/test';

// The installed app on a phone: Explore's level sits in the top row, right of
// the wordmark, with the level's title; the website on a phone keeps it under the title.
const { defaultBrowserType, ...iPhone } = devices['iPhone 13'];
test.use({ ...iPhone });

const USER = {
  _id: 'u1', username: 'explorer', totalXP: 9870, explorerLevel: 44,
  levelInfo: { level: 44, title: 'Seasoned Wayfarer', title_cz: 'Zkušený poutník', title_zh: '老练的旅人', progress: 77, nextLevelXP: 10000 },
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('token', 'fake-jwt-token'));
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: USER } }));
  await page.route('**/api/packs', route => route.fulfill({ json: [] }));
  await page.route('**/api/locations', route => route.fulfill({ json: [] }));
  await page.route('**/api/history**', route => route.fulfill({ json: [] }));
});

test('the app shows the level in the top row', async ({ page }) => {
  await page.goto('/explore?pwa=1');
  const level = page.locator('.app-topbar .explore-level--topbar');
  await expect(level).toBeVisible();
  await expect(level.locator('.explore-level__lv')).toHaveText('Lv 44');
  await expect(level.locator('.explore-level__title')).toHaveText('Seasoned Wayfarer');
  await expect(page.locator('.explore-header .explore-level')).toHaveCount(0);
  // Wordmark on the left, level to its right, both inside the row.
  const logo = await page.locator('.app-topbar__logo').boundingBox();
  const box = await level.boundingBox();
  expect(logo.x).toBeLessThan(20);
  expect(box.x).toBeGreaterThanOrEqual(logo.x + logo.width);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  if (process.env.SHOTS) {
    for (const [lang, w] of [['en', 390], ['zh', 390], ['cz', 390], ['zh', 320], ['cz', 320]]) {
      await page.setViewportSize({ width: w, height: 300 });
      await page.evaluate(l => localStorage.setItem('lang', l), lang);
      await page.reload();
      await expect(page.locator('.app-topbar .explore-level--topbar')).toBeVisible();
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${process.env.SHOTS}/topbar-${lang}-${w}.png`, clip: { x: 0, y: 0, width: w, height: 160 } });
    }
  }
});

test('the website on a phone keeps the level under the title', async ({ page }) => {
  await page.goto('/explore');
  await expect(page.locator('.explore-header .explore-level')).toBeVisible();
});

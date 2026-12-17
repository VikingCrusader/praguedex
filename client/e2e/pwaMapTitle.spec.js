import { test, expect, devices } from '@playwright/test';

// The installed app on a phone: the Map's top row names the place the map shows
// (the city, a district, a district and quarter) instead of the wordmark.
const { defaultBrowserType, ...iPhone } = devices['iPhone 13'];
test.use({ ...iPhone });

test.beforeEach(async ({ page }) => {
  await page.route('**/api/packs', route => route.fulfill({ json: [] }));
  await page.route('**/api/locations', route => route.fulfill({ json: [] }));
  await page.route('**/api/history**', route => route.fulfill({ json: [] }));
});

test('the Map names the place it shows in the top row', async ({ page }) => {
  await page.goto('/map?pwa=1');
  const title = page.locator('.app-topbar .app-topbar__title-text');
  await expect(title).toHaveText('Map of Prague');
  await expect(page.locator('.app-topbar__logo')).toBeHidden();
  const map = page.locator('.leaflet-container');
  const box = await map.boundingBox();
  const shot = async name => {
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/maptitle-${name}.png`, clip: { x: 0, y: 0, width: 390, height: 200 } });
  };
  await shot('city');
  // A click in the middle picks its district, the map zooms to it.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(title).toHaveText(/^Prague \d+$/, { timeout: 5000 });
  await shot('district');
  // Zoomed in further, the quarter joins it.
  await page.waitForTimeout(800);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(800);
  await map.focus();
  await page.keyboard.press('Equal');
  await expect(title).toHaveText(/^Prague \d+ · .+/, { timeout: 5000 });
  await shot('quarter');
  // Clear of a guest's Log in button.
  const t = await title.boundingBox();
  const login = await page.locator('.app-topbar__login').boundingBox();
  expect(t.x + t.width).toBeLessThanOrEqual(login.x);
  if (process.env.SHOTS) {
    for (const lang of ['zh', 'cz', 'de']) {
      await page.evaluate(l => localStorage.setItem('lang', l), lang);
      await page.reload();
      await expect(page.locator('.app-topbar__title-text')).toBeVisible();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(1200);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(1200);
      await shot(`quarter-${lang}`);
    }
    await page.evaluate(() => localStorage.setItem('lang', 'en'));
  }
  // Other pages keep the wordmark.
  await page.goto('/explore?pwa=1');
  await expect(page.locator('.app-topbar__logo')).toBeVisible();
});

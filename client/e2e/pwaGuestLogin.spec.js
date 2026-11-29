import { test, expect } from '@playwright/test';

// A guest in the installed app logs in from the top row's right (2026-11-29):
// on a tab's own page, never beside Back, and clear of the wordmark on every
// phone width in every language.
for (const width of [320, 375, 430]) {
  for (const lang of ['en', 'cz', 'zh']) {
    test(`guest Log in fits the top row at ${width}px (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.addInitScript(l => localStorage.setItem('lang', l), lang);
      await page.route('**/api/packs', route => route.fulfill({ json: [] }));
      await page.route('**/api/locations', route => route.fulfill({ json: [] }));
      await page.goto('/explore?pwa=1');
      const login = page.locator('.app-topbar__login');
      await expect(login).toBeVisible();
      const b = await login.boundingBox();
      const logo = await page.locator('.app-topbar__logo').boundingBox();
      expect(b.x).toBeGreaterThanOrEqual(logo.x + logo.width);
      expect(b.x + b.width).toBeLessThanOrEqual(width);
      // One line, inside the row.
      expect(b.height).toBeLessThan(40);
      await login.click();
      await expect(page).toHaveURL(/\/login$/);
    });
  }
}

test('no Log in beside Back on a page under More', async ({ page }) => {
  await page.route('**/api/history**', route => route.fulfill({ json: [] }));
  await page.goto('/explore?pwa=1');
  await page.goto('/achievements');
  await expect(page.locator('.app-topbar__back')).toBeVisible();
  await expect(page.locator('.app-topbar__login')).toHaveCount(0);
});

import { test, expect } from '@playwright/test';

// The boot splash holds its layout while its images load (2026-11-29): the
// <img>s carry width/height, so the wordmark sits where the iOS launch image
// has it from the first paint instead of dropping once the emblem arrives.
test('the splash wordmark does not move when the emblem loads', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let release;
  const held = new Promise(r => { release = r; });
  await page.route('**/brand/splash-emblem.webp', async route => { await held; await route.continue(); });
  await page.route('**/api/**', route => new Promise(() => {})); // keep the splash up
  await page.goto('/explore', { waitUntil: 'commit' });
  const word = page.locator('.boot-splash__wordmark');
  await expect(word).toBeVisible();
  const before = await word.boundingBox();
  const emblem = await page.locator('.boot-splash__emblem').boundingBox();
  expect(emblem.height).toBeGreaterThan(100);
  release();
  await page.waitForFunction(() => document.querySelector('.boot-splash__emblem').complete);
  const after = await word.boundingBox();
  expect(Math.abs(after.y - before.y)).toBeLessThan(1);
});

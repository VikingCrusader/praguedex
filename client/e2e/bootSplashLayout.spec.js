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

// The page's colour comes back over the splash's fade, not at once: an
// installed app on iOS shows the body by the home bar, outside the splash,
// and it flashed cream there (user's report, 2026-11-29).
test('the page colour fades in with the splash, not before it', async ({ page }) => {
  await page.goto('/privacy');
  // Read in the first frame of the fade: without the transition the body is
  // already cream there.
  const mid = await (await page.waitForFunction(() => {
    const el = document.getElementById('boot-splash');
    return el?.classList.contains('is-hiding') && getComputedStyle(document.body).backgroundColor;
  }, null, { polling: 'raf' })).jsonValue();
  // Still close to the navy (#111428 = 17, 20, 40), not the page's cream yet.
  const [red] = mid.match(/\d+/g).map(Number);
  expect(red).toBeLessThan(150);
  await page.waitForFunction(() => !document.getElementById('boot-splash'));
  const end = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(end).not.toBe('rgb(17, 20, 40)');
});

// The installed app (2026-11-29): iOS starts the page in a viewport a little
// too short and corrects it a moment later. The splash is laid out on the
// screen, so it holds still through that, and the page under it stays hidden.
test('in the installed app the splash holds still when the viewport changes', async ({ browser }) => {
  const { devices } = await import('@playwright/test');
  const { defaultBrowserType, ...iPhone } = devices['iPhone 13'];
  const context = await browser.newContext({ ...iPhone, viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  await page.route('**/api/**', () => new Promise(() => {})); // keep the splash up
  await page.goto('/explore', { waitUntil: 'commit' });
  const word = page.locator('.boot-splash__wordmark');
  await expect(word).toBeVisible();
  await page.waitForFunction(() => document.querySelector('.boot-splash__emblem').complete);
  const full = await word.boundingBox();
  const emblem = await page.locator('.boot-splash__emblem').boundingBox();
  // As drawn by scripts/generateSplash.mjs: min(52vw, 40vh, 340px) of the screen.
  expect(Math.abs(emblem.width - 390 * 0.52)).toBeLessThan(1);
  await page.setViewportSize({ width: 390, height: 800 });
  const short = await word.boundingBox();
  expect(Math.abs(short.y - full.y)).toBeLessThan(1);
  expect(Math.abs(short.width - full.width)).toBeLessThan(1);
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('root')).visibility)).toBe('hidden');
  await context.close();
});

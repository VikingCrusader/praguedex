import { test, expect } from '@playwright/test';

// Starting on the Dex (2026-12-24): no emblem splash. A grey shell of the page
// (index.html), then the real header with ghost cards while the list loads,
// then the cards fade in over them.

const USER = { _id: 'u1', username: 'tester', email: 't@example.com', totalXP: 0, explorerLevel: 1, achievements: [] };
const CARDS = Array.from({ length: 30 }, (_, i) => ({
  _id: `l${i}`, slug: `place-${i}`, name: `Place ${i}`, localizedNames: {}, labels: ['church'], rarity: 'common',
  xpReward: 10, coordinates: { lat: 50.08, lng: 14.42 }, unlocked: false, coverImage: `https://covers.test/${i}.png`, createdAt: '2026-01-01T00:00:00.000Z',
}));

async function mock(page, { me, locations }) {
  await page.route('**/api/**', route => route.fulfill({ json: {} }));
  await page.route('**/api/packs', route => route.fulfill({ json: [] }));
  await page.route('**/api/auth/me', async route => { await me; await route.fulfill({ json: { user: USER } }); });
  await page.route('**/api/locations', async route => { await locations; await route.fulfill({ json: CARDS }); });
  await page.route('https://covers.test/**', route => route.fulfill({ path: 'public/brand/favicon.png' }));
  await page.addInitScript(() => localStorage.setItem('token', 'test-token'));
}

const gate = () => { let open; const wait = new Promise(r => { open = r; }); return { open, wait }; };

test('the shell is there before the app, without the emblem', async ({ page }) => {
  await page.route('**/src/main.jsx*', () => new Promise(() => {})); // the bundle never comes
  await page.goto('/explore', { waitUntil: 'commit' });
  await expect(page.locator('#boot-shell .navbar')).toHaveCount(1);
  await expect(page.locator('#boot-shell .ghost-card')).toHaveCount(54);
  await expect(page.locator('#boot-shell img')).toHaveCount(0);
});

for (const [name, viewport] of [['side column', { width: 1536, height: 864 }], ['phone', { width: 390, height: 844 }]]) {
  test(`${name}: header first, ghosts while the list loads, then the cards in their place`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const me = gate();
    const locations = gate();
    await mock(page, { me: me.wait, locations: locations.wait });
    await page.goto('/explore');
    // Neither the sign-in check nor the list has answered.
    await expect(page.locator('#boot-shell')).toHaveCount(0);
    await expect(page.locator('.navbar__link')).toHaveCount(7);
    await expect(page.locator('.explore-title')).toBeVisible();
    await expect(page.locator('.location-grid > .ghost-card')).toHaveCount(54);
    me.open();
    await expect(page.locator('.location-grid > .ghost-card')).toHaveCount(54);
    const ghost = await page.locator('.location-grid > .ghost-card').first().boundingBox();
    locations.open();
    await expect(page.locator('.location-grid > .loc-card')).toHaveCount(30);
    await expect(page.locator('.ghost-card')).toHaveCount(0);
    await expect(page.locator('.location-grid')).not.toHaveAttribute('data-enter', /./);
    const card = await page.locator('.location-grid > .loc-card').first().boundingBox();
    expect(Math.abs(card.x - ghost.x)).toBeLessThan(2);
    expect(Math.abs(card.y - ghost.y)).toBeLessThan(6);
    expect(Math.abs(card.width - ghost.width)).toBeLessThan(2);
    expect(Math.abs(card.height - ghost.height)).toBeLessThan(12);
  });
}

test('coming back from another page: header and ghosts from the first frame, never a blank page', async ({ page }) => {
  await mock(page, {});
  await page.goto('/explore');
  await expect(page.locator('.location-grid > .loc-card')).toHaveCount(30);
  await page.locator('.navbar__link[href="/guide"]').click();
  await expect(page.locator('.explore-page')).toHaveCount(0);
  await page.evaluate(() => {
    window.frames_ = [];
    const look = () => {
      const root = document.querySelector('.explore-page');
      if (root) {
        const card = root.querySelector('.location-grid > .loc-card');
        window.frames_.push({
          header: getComputedStyle(root.querySelector('.explore-header')).opacity,
          filled: !!root.querySelector('.ghost-card') || (!!card && getComputedStyle(card).opacity === '1'),
          ghosts: !!root.querySelector('.ghost-card'),
        });
      }
      requestAnimationFrame(look);
    };
    look();
  });
  await page.locator('.navbar__link[href="/explore"]').click();
  await expect(page.locator('.location-grid__ghosts')).toHaveCount(1);
  await expect(page.locator('.location-grid')).not.toHaveAttribute('data-enter', /./);
  await expect(page.locator('.ghost-card')).toHaveCount(0);
  const frames = await page.evaluate(() => window.frames_);
  expect(frames[0].ghosts).toBe(true);
  expect(frames.filter(f => f.header !== '1' || !f.filled)).toEqual([]);
});

test('a phone mounts one screen of cards first, the rest once they are in', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mock(page, {});
  await page.addInitScript(() => {
    const look = () => {
      const n = document.querySelectorAll('.location-grid > .loc-card').length;
      if (n && !window.firstCards) window.firstCards = n;
      requestAnimationFrame(look);
    };
    look();
  });
  const locations = gate();
  await page.route('**/api/locations', async route => { await locations.wait; await route.fulfill({ json: CARDS }); });
  await page.goto('/explore');
  await expect(page.locator('.location-grid > .ghost-card')).toHaveCount(54);
  await page.waitForTimeout(200);
  locations.open();
  await expect(page.locator('.location-grid > .loc-card')).toHaveCount(30);
  expect(await page.evaluate(() => window.firstCards)).toBeLessThanOrEqual(10);
});

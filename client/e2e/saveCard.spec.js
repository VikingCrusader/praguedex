import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Saving a collected card's face as a picture (SaveCardButton, utils/cardImage.js).
const card = (over = {}) => ({
  _id: '1', name: 'Charles Bridge', slug: 'charles-bridge', localizedNames: { cz: 'Karlův most', zh: '查理大桥', de: 'Karlsbrücke' },
  labels: ['bridge'], coordinates: { lat: 50.0865, lng: 14.4114 }, rarity: 'legend', xpReward: 100, coverImage: '', pixelArtKey: '',
  district: 'Praha 1', quarter: 'Staré Město', unlocked: true, _checkedInAt: new Date().toISOString(), createdAt: '2026-06-20T00:00:00Z', ...over,
});
const T = s => ({ en: s, cz: s, zh: s, de: s });

async function open(page, c, lang = 'en') {
  await page.route('**/api/packs', route => route.fulfill({ json: [] }));
  await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [] } }));
  await page.route('**/api/locations', route => route.fulfill({ json: [c] }));
  await page.route(`**/api/locations/${c.slug}*`, route => route.fulfill({ json: { ...c, description: T('Story.') } }));
  await page.goto(`/explore?card=${c.slug}&lang=${lang}`);
  await expect(page.locator('.px-modal--detail').getByText('Story.')).toBeVisible();
}
// Keeps the place name of the card the picture is made from.
const watchPlace = page => page.evaluate(() => {
  new MutationObserver(() => {
    const el = document.querySelector('.card-picture .loc-card__dist');
    if (el) window.place = el.textContent;
    const mark = document.querySelector('.card-picture .loc-card__watermark');
    if (mark) window.mark = `${mark.textContent}, ${getComputedStyle(mark).fontFamily}`;
    if (document.querySelector('.card-picture .loc-card__new')) window.badge = true;
  }).observe(document.body, { childList: true, subtree: true });
});

for (const [what, c, lang, place] of [
  ['a Prague card has its quarter', card(), 'en', 'Old Town'],
  ['in Chinese too', card(), 'zh', '老城'],
  ['a card outside Prague says Praguedex', card({ slug: 'karlstejn', name: 'Karlštejn', labels: ['castle', 'outside'], rarity: 'expedition', xpReward: 240, district: '', quarter: '' }), 'en', 'Praguedex'],
]) {
  test(`the saved picture: ${what}`, async ({ page }) => {
    await open(page, c, lang);
    await watchPlace(page);
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.save-card-button').click()]);
    expect(download.suggestedFilename()).toBe(`praguedex-${c.slug}.png`);
    const png = readFileSync(await download.path());
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1529]);
    expect(png.length).toBeGreaterThan(300_000); // the cover is in it
    expect(await page.evaluate(() => [window.place, window.badge])).toEqual([place, undefined]);
    expect(await page.evaluate(() => window.mark)).toMatch(/^Praguedex, "?Manufacturing Consent/);
    await expect(page.locator('.card-picture')).toHaveCount(0);
    await expect(page.locator('.loc-card__watermark')).toHaveCount(0); // only in the picture
  });
}

test('a card not collected has no such button', async ({ page }) => {
  await open(page, card({ unlocked: false }));
  await expect(page.locator('.px-modal--detail .share-button')).toHaveCount(1);
  await expect(page.locator('.save-card-button')).toHaveCount(0);
});

test.describe('iPhone', () => {
  test.use({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1', viewport: { width: 390, height: 844 } });
  test('opens the share sheet with the picture; a tap that ran out is asked for again', async ({ page }) => {
    await page.addInitScript(() => {
      window.givenFiles = [];
      navigator.canShare = () => true;
      navigator.share = async (d) => {
        window.givenFiles.push(d.files[0].name);
        if (window.givenFiles.length === 1) throw new DOMException('late', 'NotAllowedError');
      };
    });
    await open(page, card());
    const button = page.locator('.save-card-button');
    await expect(button).toHaveText('Save to Photos');
    await button.click();
    await expect(button).toHaveText('Ready: tap to save');
    await button.click();
    await expect(button).toHaveText('Save to Photos');
    expect(await page.evaluate(() => window.givenFiles)).toEqual(['praguedex-charles-bridge.png', 'praguedex-charles-bridge.png']);
  });
});

test('with location off, cards show their quarter instead of a distance; with it on, the distance', async ({ page, context }) => {
  await context.addInitScript(() => { if (!sessionStorage.on) localStorage.setItem('locationConsent', JSON.stringify({ granted: false, version: 2, at: '2026-10-22T00:00:00.000Z' })); });
  await open(page, card({ unlocked: false }));
  const dist = page.locator('.explore-page .loc-card__dist').first();
  await expect(dist).toHaveText('Old Town');
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 50.08, longitude: 14.41 });
  await page.evaluate(() => { sessionStorage.on = '1'; localStorage.setItem('locationConsent', JSON.stringify({ granted: true, version: 2, at: '2026-10-22T00:00:00.000Z' })); localStorage.setItem('token', 'x'); });
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: { _id: 'u', username: 'u', xp: 0 } } }));
  await page.reload();
  await expect(dist).toHaveText(/\d m$/);
});

test('the Map has the button too, and Traditional Chinese says it the Taiwanese way', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('lang', 'zh'); localStorage.setItem('zhVariant', 'tw'); });
  await page.setViewportSize({ width: 1500, height: 900 });
  const c = card();
  await page.route('**/api/packs', route => route.fulfill({ json: [] }));
  await page.route('**/api/locations', route => route.fulfill({ json: [c] }));
  await page.route(`**/api/locations/${c.slug}*`, route => route.fulfill({ json: { ...c, description: T('Story.') } }));
  await page.goto('/map');
  await page.locator('.leaflet-marker-icon, .leaflet-interactive').last().click({ force: true });
  const button = page.locator('.save-card-button');
  await expect(button).toHaveText('儲存卡片');
  await button.scrollIntoViewIfNeeded();
  await page.screenshot({ path: test.info().outputPath('map.png') });
  const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
  expect(download.suggestedFilename()).toBe('praguedex-charles-bridge.png');
});

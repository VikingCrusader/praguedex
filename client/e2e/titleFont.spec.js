import { test, expect } from '@playwright/test';

// Chinese page titles must be in one face: a character missing from the
// 朱雀仿宋 subset used to fall back to the Song in mid-title (2026-12-23).

const USER = { _id: 'u1', username: 'tester', email: 't@t.cz', totalXP: 500, explorerLevel: 3, achievements: [], levelInfo: { level: 3, title: 'T', progress: 10, nextLevelXP: 900 }, preferences: {} };
const LOC = { _id: '1', name: 'Golden Lane', slug: 'golden-lane', labels: ['museum'], rarity: 'epic', xpReward: 50, coordinates: { lat: 50.092, lng: 14.404 }, quarter: 'Hradčany', district: 'Praha 1', localizedNames: { zh: '黄金巷' }, unlocked: true };
const PROGRESS = { totalCheckins: 1, presetCheckins: 1, totalPreset: 10, unlockPercent: 10, cityCheckins: 1, totalCity: 8, cityUnlockPercent: 13, labelCount: {}, rarityCount: { epic: 1 }, levelInfo: USER.levelInfo, totalXP: 500, rank: 1, week: { cards: 1, xp: 50, rankChange: null }, recentFinds: { treasure: { count: 0, cards: [] }, expedition: { count: 0, cards: [] } }, districtProgress: [] };

async function facesOf(page, locator) {
  await expect(locator).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  await locator.evaluate(el => el.setAttribute('data-font-probe', ''));
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-font-probe]' });
  const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
  await locator.evaluate(el => el.removeAttribute('data-font-probe'));
  return fonts.map(f => f.familyName);
}

for (const [name, viewport] of [['phone', { width: 390, height: 844 }], ['desktop', { width: 1500, height: 900 }], ['2K', { width: 2560, height: 1300 }]]) {
  test.describe(name, () => {
    test.use({ viewport });

    test('Chinese titles are in one face', async ({ page }) => {
      await page.addInitScript(() => { localStorage.setItem('lang', 'zh'); localStorage.setItem('zhVariant', 'cn'); localStorage.setItem('token', 'fake-jwt-token'); });
      await page.route('**/api/**', route => route.fulfill({ json: [] }));
      await page.route('**/api/auth/me', route => route.fulfill({ json: { user: USER, newPacks: [] } }));
      await page.route('**/api/locations', route => route.fulfill({ json: [LOC] }));
      const oneFace = async (locator, text) => {
        await expect(locator).toHaveText(text);
        await expect.poll(() => facesOf(page, locator)).toEqual(['Zhuque Fangsong (technical preview)']);
      };
      await page.goto('/explore');
      const title = page.locator('h1.explore-title');
      await oneFace(title, '集齐布拉格的每张卡片');
      await page.locator('.filter-btn', { hasText: '卡包' }).click();
      await oneFace(title, '走遍布拉格的每个街区');
      await page.locator('.filter-btn', { hasText: '卡包' }).click();
      await page.locator('.filter-btn', { hasText: '已收集' }).first().click({ timeout: 5000 });
      await oneFace(title, '到目前为止的全部收藏');
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/tf-${name}.png` });
      await page.route('**/api/user/progress', route => route.fulfill({ json: PROGRESS }));
      await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [], levels: [] } }));
      await page.goto('/dashboard');
      await oneFace(page.locator('h1.dashboard-title'), '探索者主页');
      if (name === '2K') {
        await page.goto('/map');
        await oneFace(page.locator('h1.map-topbar__title'), '布拉格地图');
      }
    });
  });
}

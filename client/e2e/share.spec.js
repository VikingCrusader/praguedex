import { test, expect } from '@playwright/test';
import handler from '../api/share.mjs';

// Sharing a card or an event: the link, what it opens, and its preview page.
const STORY = 'Opening.\n\nSecond.\n\nThird.\n\nThe very end.';
const CARD = {
  _id: '1', name: 'Charles Bridge', slug: 'charles-bridge', localizedNames: { cz: 'Karlův most', zh: '查理大桥', de: 'Karlsbrücke' },
  labels: ['bridge'], coordinates: { lat: 50.0865, lng: 14.4114 }, rarity: 'legend', xpReward: 100, coverImage: '', pixelArtKey: '', unlocked: false,
};
const GIFT = 'abcdefghijklmnopqrstuv';
const T = s => ({ en: s, cz: s, zh: s, de: s });
const event = (slug, startYear) => ({
  slug, era: 'one', startYear, cardType: 'event', tone: 'serious', year: T(String(startYear)), title: T(`Title ${slug}`),
  hookLine: T(`Hook ${slug}`), summary: T(`Summary of ${slug}.`), relatedLandmarks: [], images: [],
});

async function mockApi(page, card = CARD) {
  await page.route('**/api/packs', route => route.fulfill({ json: [] }));
  await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [] } }));
  await page.route('**/api/locations', route => route.fulfill({ json: [card] }));
  await page.route('**/api/locations/charles-bridge*', (route) => {
    const gifted = new URL(route.request().url()).searchParams.get('gift') === GIFT;
    const own = card.unlocked;
    route.fulfill({ json: {
      ...card,
      description: T(gifted || own ? STORY : 'Opening.'),
      ...(own ? { shareKey: GIFT } : gifted ? { storyGift: true } : { storyLocked: true }),
    } });
  });
  await page.route('**/api/history*', route => route.fulfill({ json: {
    eras: [{ key: 'one', order: 1, themeClass: 'era-1', title: T('Era One'), yearRange: T('1–10'), tagline: T('Tag'), hasContent: true }],
    events: [event('first', 1), event('second', 2)],
  } }));
}
// Keeps what is copied, so the test needs no clipboard permission.
const catchCopies = page => page.addInitScript(() => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => { window.copied = text; } } });
});

test('a collector\'s link opens the card with its whole story, still uncollected', async ({ page }) => {
  await mockApi(page);
  await page.goto(`/explore?card=charles-bridge&gift=${GIFT}&lang=en`);
  const modal = page.locator('.px-modal--detail');
  await expect(modal.getByText('The very end.')).toBeVisible();
  await expect(modal.getByText('sent you this story')).toBeVisible();
  await expect(modal.getByText('The archive seems to be locked')).toHaveCount(0);
  await expect(modal.getByRole('button', { name: 'Log in to collect' })).toBeVisible();
  // The picture is a collected card's: in colour, no lock.
  await expect(modal.locator('img[src*="lock"]')).toHaveCount(0);
  await expect(modal.locator('.detail-cover img, .detail-art').last()).toHaveCSS('filter', 'none');
  await expect(page.locator('.loc-card--locked')).toHaveCount(1); // not collected in the Dex
  await page.waitForTimeout(600);
  await page.screenshot({ path: test.info().outputPath('gift.png') });
  await expect(page).toHaveURL(/\/explore$/);
});

test('a link without a gift opens the card with only the opening', async ({ page }) => {
  await mockApi(page);
  await page.goto('/explore?card=charles-bridge');
  const modal = page.locator('.px-modal--detail');
  await expect(modal.getByText('Opening.')).toBeVisible();
  await expect(modal.getByText('The archive seems to be locked')).toBeVisible();
  await expect(modal.locator('img[src*="lock"]')).toHaveCount(1);
});

test('a link opens in its language, but keeps the one the reader has picked', async ({ page }) => {
  await mockApi(page);
  await page.goto('/explore?card=charles-bridge&lang=zh');
  await expect(page.locator('.px-modal--detail').getByRole('heading', { name: '查理大桥' })).toBeVisible();
  await page.goto('/explore?card=charles-bridge&lang=de');
  await expect(page.locator('.px-modal--detail').getByRole('heading', { name: '查理大桥' })).toBeVisible();
});

test('on a computer the share button copies the link, with the gift for a collected card', async ({ page }) => {
  await catchCopies(page);
  await mockApi(page, { ...CARD, unlocked: true });
  await page.goto('/explore?card=charles-bridge');
  await page.locator('.px-modal--detail .share-button').click();
  await expect(page.locator('.px-modal--detail .share-button')).toContainText('Link copied');
  expect(await page.evaluate(() => window.copied)).toBe(`http://localhost:5173/explore?card=charles-bridge&gift=${GIFT}&lang=en`);
});

for (const [name, viewport] of [['phone', { width: 360, height: 740 }], ['laptop', { width: 1280, height: 800 }], ['2K', { width: 2560, height: 1300 }]]) {
  test(`an event is shared from its corner, clear of the year (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await catchCopies(page);
    await mockApi(page);
    await page.goto('/history?event=second');
    const button = page.locator('.history-event__share .share-button').first();
    await button.click();
    expect(await page.evaluate(() => window.copied)).toBe('http://localhost:5173/history?event=second&lang=en');
    await expect(button).toContainText('Share', { timeout: 5000 });
    await page.screenshot({ path: test.info().outputPath('event.png') });
    const overlap = await page.evaluate(() => {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('.history-event__year'));
      const year = range.getBoundingClientRect();
      const share = document.querySelector('.history-event__share .share-button').getBoundingClientRect();
      const title = document.querySelector('.history-event__title').getBoundingClientRect();
      return { year: year.right > share.left, title: share.bottom > title.top + 6, off: share.right > innerWidth };
    });
    expect(overlap).toEqual({ year: false, title: false, off: false });
  });
}

test('the admin has Share beside Edit, as the same kind of button', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('token', 'x'));
  await mockApi(page, { ...CARD, unlocked: true, createdAt: '2026-06-01T00:00:00.000Z' });
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: { _id: 'u', username: 'admin', isAdmin: true, totalXP: 0, explorerLevel: 1 } } }));
  await page.goto('/explore?card=charles-bridge');
  const modal = page.locator('.px-modal--detail');
  const edit = modal.getByRole('button', { name: 'Edit' });
  const share = modal.locator('.share-button');
  await share.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const look = el => el.evaluate((n) => {
    const s = getComputedStyle(n);
    const r = n.getBoundingClientRect();
    return { y: Math.round(r.y), h: Math.round(r.height), css: [s.color, s.backgroundColor, s.border, s.padding, s.fontFamily, s.fontSize, s.fontWeight, s.boxShadow] };
  });
  expect(await look(share)).toEqual(await look(edit));
  await page.screenshot({ path: test.info().outputPath('admin.png') });
});

const PACK = {
  slug: 'vysehrad', name: 'Vyšehrad', localizedNames: { cz: 'Vyšehrad', zh: '高堡' }, foil: '#7a1f2b', labels: ['castle and fortress'],
  districts: ['Praha 2'], quarters: ['Vyšehrad'], memberSlugs: ['charles-bridge'], unlockAt: 3, unlockXp: 40, completeXp: 100,
  total: 1, collected: 0, unlocked: false, completed: false,
};
async function mockPack(page, extra) {
  await mockApi(page);
  await page.route('**/api/packs/vysehrad*', (route) => {
    const gifted = new URL(route.request().url()).searchParams.get('gift') === GIFT;
    route.fulfill({ json: { ...PACK, members: [CARD], description: T(gifted ? STORY : 'Opening.'), storyLocked: !gifted, ...(gifted ? { storyGift: true } : {}), ...extra } });
  });
}

test('a shared pack opens over the Dex with its whole text, and can be shared', async ({ page }) => {
  await catchCopies(page);
  await mockPack(page);
  await page.goto(`/explore?pack=vysehrad&gift=${GIFT}&lang=en`);
  const modal = page.locator('.pack-detail');
  await expect(modal.getByText('The very end.')).toBeVisible();
  await expect(modal.getByText('sent you this story')).toBeVisible();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(modal.locator('.pack-card__lock')).toHaveCount(0);
  await page.waitForTimeout(600);
  await page.screenshot({ path: test.info().outputPath('gift-pack.png') });
  await expect(modal.locator('.pack-detail__hint')).toHaveCount(0); // "collect 3 to read it all"
  await modal.locator('.share-button').scrollIntoViewIfNeeded();
  await page.screenshot({ path: test.info().outputPath('pack.png') });
  await modal.locator('.share-button').click();
  expect(await page.evaluate(() => window.copied)).toBe('http://localhost:5173/explore?pack=vysehrad&lang=en');
});

test('someone who unlocked a pack shares it with the gift', async ({ page }) => {
  await catchCopies(page);
  await mockPack(page, { unlocked: true, shareKey: GIFT });
  await page.goto('/explore?pack=vysehrad');
  await page.locator('.pack-detail .share-button').click();
  expect(await page.evaluate(() => window.copied)).toBe(`http://localhost:5173/explore?pack=vysehrad&gift=${GIFT}&lang=en`);
});

test('a shared achievement opens on its page, closes for good, and can be shared', async ({ page }) => {
  await catchCopies(page);
  await mockApi(page);
  const ach = (id, name) => ({ id, icon: '👣', name, flavor: `${name} line.`, description: 'Collect a card.', difficulty: 'easy', xp: 25, unlocked: false, progress: null });
  await page.route('**/api/user/achievements', route => route.fulfill({ json: { achievements: [ach('night_owl', 'Night Owl'), ach('first_step', 'First Step')] } }));
  await page.goto('/achievements?achievement=first_step&lang=en');
  const modal = page.locator('.ach-modal');
  await expect(modal.locator('.ach-modal__name')).toHaveText('First Step');
  await expect(page).toHaveURL(/\/achievements$/);
  await page.waitForTimeout(400);
  await page.screenshot({ path: test.info().outputPath('achievement.png') });
  await modal.locator('.share-button').click();
  expect(await page.evaluate(() => window.copied)).toBe('http://localhost:5173/achievements?achievement=first_step&lang=en');
  await modal.locator('.px-modal__close').click();
  await expect(modal).toHaveCount(0);
});

test('a shared area guide opens over the Dex and can be shared; an unknown one opens nothing', async ({ page }) => {
  await catchCopies(page);
  await mockApi(page);
  await page.goto('/explore?quarter=stare-mesto&lang=en');
  const guide = page.locator('.area-guide');
  await expect(guide.getByRole('heading', { name: 'Old Town', exact: true })).toBeVisible();
  await guide.locator('.share-button').click();
  expect(await page.evaluate(() => window.copied)).toBe('http://localhost:5173/explore?quarter=stare-mesto&lang=en');
  await page.screenshot({ path: test.info().outputPath('area.png') });
  await page.goto('/explore?district=praha-99');
  await expect(page.locator('.loc-card').first()).toBeVisible();
  await expect(guide).toHaveCount(0);
});

test.describe('celebration windows', () => {
  const start = async (page, me) => {
    await catchCopies(page);
    await page.addInitScript(() => localStorage.setItem('token', 'x'));
    await mockPack(page);
    await page.route('**/api/auth/me', route => route.fulfill({ json: { user: { _id: 'u', username: 'p', totalXP: 0, explorerLevel: 1 }, ...me } }));
    await page.goto('/explore');
  };
  const copied = page => page.evaluate(() => window.copied);

  test('an unlocked pack is shared with its gift, and stays to say so', async ({ page }) => {
    await start(page, { newPacks: [{ ...PACK, stage: 'unlock', xp: 40, cards: ['charles-bridge'], shareKey: GIFT }] });
    const moment = page.locator('.pack-open');
    await page.waitForTimeout(3000);
    await moment.locator('.share-button').click();
    expect(await copied(page)).toBe(`http://localhost:5173/explore?pack=vysehrad&gift=${GIFT}&lang=en`);
    await page.screenshot({ path: test.info().outputPath('pack-open.png') });
    await page.waitForTimeout(2800); // past its first 5 seconds
    await expect(moment).toBeVisible();
    await expect(moment).toHaveCount(0, { timeout: 5000 });
  });

  test('an unlocked achievement is shared without leaving the page', async ({ page }) => {
    await start(page, { newAchievements: [{ id: 'first_step', icon: '👣', name: 'First Step', flavor: 'A single card.', difficulty: 'easy', xp: 25 }] });
    await page.locator('.ach-unlock .share-button').click();
    expect(await copied(page)).toBe('http://localhost:5173/achievements?achievement=first_step&lang=en');
    await page.waitForTimeout(600);
    await page.screenshot({ path: test.info().outputPath('ach-unlock.png') });
    await expect(page.locator('.ach-unlock')).toBeVisible();
    await expect(page).toHaveURL(/\/explore$/);
  });

  test('a card just collected is shared with its gift', async ({ page }) => {
    await start(page, {});
    await page.locator('.loc-card').first().waitFor();
    await page.evaluate(gift => window.dispatchEvent(new CustomEvent('checkin-reward', { detail: {
      xpEarned: 100, levelInfo: { level: 2, title: 'Apprentice' }, card: { slug: 'charles-bridge', name: 'Charles Bridge', shareKey: gift },
    } })), GIFT);
    await page.locator('.ci-reward .share-button').click();
    expect(await copied(page)).toBe(`http://localhost:5173/explore?card=charles-bridge&gift=${GIFT}&lang=en`);
    await page.screenshot({ path: test.info().outputPath('reward.png') });
    await expect(page.locator('.ci-reward')).toBeVisible();
  });
});

test.describe('phone', () => {
  test.use({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', viewport: { width: 390, height: 844 }, hasTouch: true });
  test('the share button opens the phone\'s share sheet', async ({ page }) => {
    await page.addInitScript(() => { navigator.share = async (data) => { window.sharedData = data; }; });
    await mockApi(page);
    await page.goto('/explore?card=charles-bridge');
    await page.locator('.px-modal--detail .share-button').click();
    expect(await page.evaluate(() => window.sharedData)).toEqual({ title: 'Charles Bridge', url: 'http://localhost:5173/explore?card=charles-bridge&lang=en' });
    await page.screenshot({ path: test.info().outputPath('card.png') });
  });
});

test.describe('the preview page (api/share.mjs)', () => {
  test.describe.configure({ mode: 'serial' });
  const realFetch = globalThis.fetch;
  test.afterEach(() => { globalThis.fetch = realFetch; });
  const open = async (query, { headers = {}, answer } = {}) => {
    globalThis.fetch = async (url) => { open.asked = url; return { ok: !!answer, status: answer ? 200 : 500, json: async () => answer }; };
    const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(body) { this.body = body; } };
    await handler({ url: `/api/share?${new URLSearchParams(query)}`, headers: { host: 'praguedex.com', ...headers } }, res);
    return res;
  };

  test('gives a card its own title, first lines and picture', async () => {
    const res = await open({ kind: 'card', slug: 'charles-bridge', lang: 'zh', gift: GIFT }, {
      answer: { ...CARD, coverImage: '', description: { en: 'Opening.', zh: '桥 "<b>" 开头。\n\n第二段' } },
    });
    expect(res.body).toContain('<meta property="og:title" content="查理大桥 · Praguedex">');
    expect(res.body).toContain('content="桥 &#34;&#60;b&#62;&#34; 开头。"');
    expect(res.body).toMatch(/og:image" content="https:\/\/praguedex\.com\/pixel-art\/charles-bridge[^"]*"/);
    expect(res.body).toContain(`location.replace("/explore?card=charles-bridge&gift=${GIFT}&lang=zh")`);
    expect(open.asked).not.toContain(GIFT);
  });

  test('packs and achievements get their own preview too', async () => {
    const pack = await open({ kind: 'pack', slug: 'vysehrad', lang: 'zh', gift: GIFT }, { answer: { ...PACK, description: { en: 'Opening.', zh: '开头。' } } });
    expect(open.asked).toMatch(/\/packs\/vysehrad$/);
    expect(pack.body).toContain('og:title" content="高堡 · Praguedex"');
    expect(pack.body).toMatch(/og:image" content="https:\/\/praguedex\.com\/pixel-art\//);
    expect(pack.body).toContain(`location.replace("/explore?pack=vysehrad&gift=${GIFT}&lang=zh")`);
    const ach = await open({ kind: 'achievement', slug: 'first_step' }, { answer: { name: 'First Step', flavor: 'A line.', image: '/achievements/first_step.webp' } });
    expect(ach.body).toContain('og:image" content="https://praguedex.com/achievements/first_step.webp"');
    expect(ach.body).toContain('twitter:card" content="summary"');
    expect(ach.body).toContain('location.replace("/achievements?achievement=first_step&lang=en")');
  });

  test('area guides have a preview, and a Traditional link gets Traditional text', async () => {
    const area = await open({ kind: 'quarter', slug: 'stare-mesto', lang: 'zh-tw' });
    expect(area.body).toContain('og:title" content="老城 · Praguedex"');
    expect(area.body).toMatch(/og:image" content="https:\/\/praguedex\.com\/pixel-art\//);
    expect(area.body).toContain('location.replace("/explore?quarter=stare-mesto&lang=zh-tw")');
    const card = await open({ kind: 'card', slug: 'charles-bridge', lang: 'zh-tw' }, { answer: { ...CARD, localizedNames: { zh: '查理大桥' }, description: { zh: '在地铁站喝咖啡。' } } });
    expect(card.body).toContain('og:title" content="查理大橋 · Praguedex"');
    expect(card.body).toContain('og:description" content="在地鐵站喝咖啡。"');
  });

  test('sends a person straight on, and still works when the API is down or the link is broken', async () => {
    const person = await open({ kind: 'event', slug: 'second', lang: 'cz' }, { headers: { 'sec-fetch-dest': 'document', 'user-agent': 'Mozilla/5.0' } });
    expect([person.statusCode, person.headers.Location]).toEqual([302, '/history?event=second&lang=cz']);
    const down = await open({ kind: 'event', slug: 'second' }, {});
    expect(down.body).toContain('og:title" content="Praguedex"');
    expect(down.headers['Cache-Control']).toBe('no-store');
    const broken = await open({ kind: 'card', slug: '</script><script>alert(1)' }, { answer: CARD });
    expect(broken.body).not.toContain('alert(1)');
    expect(broken.body).toContain('location.replace("/explore?lang=en")');
  });
});

import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { localCodes } from '../unit/localCodes';

const START = '/?levels=M1,M6';
const GE = "created_at >= '2026-11-30'";
const LT = "created_at < '2026-12-01'";
const FINAL = '2 incidents fixed. 0 pages. Uptime: one whole sunset.';
const SHOTS = 'test-results/shots';

const problems = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const found: string[] = [];
  problems.set(page, found);
  page.on('console', (m) => m.type() === 'error' && found.push(m.text()));
  page.on('pageerror', (e) => found.push(e.message));
  page.on('request', (r) => {
    const { protocol, hostname } = new URL(r.url());
    if (protocol.startsWith('http') && hostname !== 'localhost') found.push(`left the origin: ${r.url()}`);
  });
});
test.afterEach(({ page }) => expect(problems.get(page)).toEqual([]));

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });

async function climb(page: Page, act: (name: string | RegExp) => Promise<void>): Promise<void> {
  for (const name of [GE, 'AND', LT, 'Try the fix', 'Climb on', /^Check what the replicas/, 'Try the fix', 'Climb on']) {
    await act(name);
  }
  await expect(page.getByText(FINAL)).toBeVisible();
}

const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test('a full climb by mouse', async ({ page }) => {
  await page.goto(START);
  await page.screenshot({ path: `${SHOTS}/level-wide.png` });
  await climb(page, (name) => button(page, name).click());
  await page.screenshot({ path: `${SHOTS}/sunset-wide.png` });
  await button(page, 'Climb again').click();
  await expect(button(page, 'Try the fix')).toBeVisible();
});

test('a full climb by keyboard only', async ({ page }) => {
  await page.goto(START);
  await climb(page, async (name) => {
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const focused = button(page, name).and(page.locator(':focus'));
      if ((await focused.count()) === 1) return page.keyboard.press('Enter');
    }
    throw new Error(`Could not reach ${name} with Tab`);
  });
});

test('a dragged piece lands on the side of the piece it was dropped on', async ({ page }) => {
  await page.goto(START);
  const answer = page.locator('[data-zone="answer"]');
  await button(page, 'AND').dragTo(answer);
  const onAnd = async (name: string, side: 'left' | 'right') => {
    const target = button(page, 'AND');
    const box = (await target.boundingBox())!;
    await button(page, name).dragTo(target, { targetPosition: { x: side === 'left' ? 4 : box.width - 4, y: box.height / 2 } });
  };
  await onAnd(LT, 'right');
  await onAnd(GE, 'left');
  await expect(answer.getByRole('button')).toHaveText([GE, 'AND', LT]);
  await button(page, 'Try the fix').click();
  await expect(button(page, 'Climb on')).toBeVisible();
});

test('dragging a piece out of the answer takes it back', async ({ page }) => {
  await page.goto(START);
  await button(page, 'OR').click();
  await button(page, 'OR').dragTo(page.locator('[data-zone="bank"]'));
  await expect(page.locator('[data-zone="answer"]').getByRole('button')).toHaveCount(0);
});

test('a wrong fix tumbles and can be retried', async ({ page }) => {
  await page.goto(START);
  await button(page, 'OR').click();
  await button(page, 'Try the fix').click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${SHOTS}/disaster-wide.png` });
  await button(page, 'Try again').click();
  await expect(button(page, 'OR')).toBeVisible();
});

test('the second ledge looks right', async ({ page }) => {
  await page.goto(START);
  for (const name of [GE, 'AND', LT, 'Try the fix', 'Climb on']) await button(page, name).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${SHOTS}/ledge2-wide.png` });
});

test('every pose', async ({ page }) => {
  await page.goto(START);
  await page.evaluate(async () => {
    const path = '/src/art/goat.ts';
    const { goatSvg } = await import(/* @vite-ignore */ path);
    const poses = ['ready', 'happy', 'confused', 'paged', 'headbutt', 'tumble', 'peace'];
    document.body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,300px);background:#8fc4d8">${poses.map((p) => goatSvg(p)).join('')}</div>`;
  });
  await page.screenshot({ path: `${SHOTS}/poses.png` });
});

test('code shows >= as typed, not as one symbol', async ({ page }) => {
  await page.goto(START);
  const ligatures = await button(page, GE).evaluate((n) => getComputedStyle(n).fontVariantLigatures);
  expect(ligatures).toBe('none');
});

const animations = (page: Page) => page.evaluate(() => document.getAnimations().length);

test('reduced motion removes every animation and still reaches the sunset', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(START);
  await button(page, 'OR').click();
  await button(page, 'Try the fix').click();
  expect(await animations(page)).toBe(0);
  await button(page, 'Try again').click();
  await button(page, 'OR').click();
  await climb(page, async (name) => {
    await button(page, name).click();
    expect(await animations(page)).toBe(0);
  });
});

test('a double click on Try the fix counts once', async ({ page }) => {
  await page.goto(START);
  for (const name of [GE, 'AND', LT]) await button(page, name).click();
  await button(page, 'Try the fix').dblclick();
  await expect(button(page, 'Climb on')).toBeVisible();
  await expect(page.locator('[data-part="route"]')).toHaveAttribute('data-height', '2100');
});

test('letting go of a piece after its level is over does not break the next level', async ({ page }) => {
  await page.goto(START);
  for (const name of [GE, 'AND', LT]) await button(page, name).click();
  await button(page, GE).hover();
  await page.mouse.down();
  await page.mouse.move(400, 300, { steps: 4 });
  for (const name of ['Try the fix', 'Climb on']) {
    await button(page, name).focus();
    await page.keyboard.press('Enter');
  }
  await page.mouse.up();
  await expect(page.locator('[data-zone="options"]').getByRole('button')).toHaveCount(3);
});

test('eating the last bale by keyboard keeps the place', async ({ page }) => {
  await page.goto(START);
  await button(page, 'Eat hay (3 left)').focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Enter');
  await expect(button(page, 'Eat hay (0 left)')).toBeFocused();
});

test('Pixel does not move when hints make the panel taller', async ({ page }) => {
  await page.goto('/?levels=M6');
  const top = async () => (await page.locator('[data-part="goat"]').boundingBox())!.y;
  await page.waitForTimeout(200);
  const before = await top();
  for (const n of [3, 2, 1]) await button(page, `Eat hay (${n} left)`).click();
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(Math.abs((await top()) - before)).toBeLessThan(1);
});

test('secret codes work', async ({ page }) => {
  const codes = localCodes();
  test.skip(!codes, 'needs codes.local.json');
  await page.goto(START);
  const whisper = async (code: string) => {
    const box = page.getByRole('textbox', { name: 'Secret code' });
    if (!(await box.isVisible())) await page.locator('[data-part="goat"]').click({ clickCount: 5 });
    await box.fill(code);
    await page.keyboard.press('Enter');
  };
  await whisper(codes!.helps);
  await expect(page.getByText('Percona to the rescue!').first()).toBeVisible();
  await button(page, 'Percona help (10 left)').click();
  await page.screenshot({ path: `${SHOTS}/help-wide.png`, fullPage: true });
  await whisper(codes!.jumps[0]!);
  await expect(page.getByRole('heading', { name: 'Fully equipped' })).toBeVisible();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${SHOTS}/gear-dressing.png` });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${SHOTS}/gear-dash.png` });
  await expect(page.getByRole('heading', { name: 'Flooded with Binlogs' })).toBeVisible({ timeout: 10000 });
  await button(page, 'Percona help (9 left)').click();
  await button(page, 'Try the fix').click();
  await button(page, 'Climb on').click();
  await expect(page.getByText('1 incident fixed.')).toBeVisible();
});

const SIZES = [
  [320, 700], [390, 844], [768, 1024], [820, 1180], [1024, 1366], [844, 390], [667, 375], [640, 400],
  [900, 700], [1024, 768], [1024, 1000], [1280, 800], [1920, 1080], [2560, 1080],
] as const;

for (const [width, height] of SIZES) {
  test(`Pixel and the sun are in view at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(START);
    const goatIsClear = async () => {
      await page.waitForTimeout(900);
      const goat = (await page.locator('[data-part="goat"]').boundingBox())!;
      const panel = (await page.locator('.panel').boundingBox())!;
      expect(goat.y).toBeGreaterThanOrEqual(0);
      expect(goat.x).toBeGreaterThanOrEqual(0);
      const beside = goat.x + goat.width <= panel.x + 12;
      const above = goat.y + goat.height <= panel.y + 12;
      expect(beside || above).toBe(true);
    };
    await goatIsClear();
    for (const name of [GE, 'AND', LT, 'Try the fix', 'Climb on']) await button(page, name).click();
    await goatIsClear();
    await page.screenshot({ path: `${SHOTS}/ledge2-${width}x${height}.png` });
    for (const name of [/^Check what the replicas/, 'Try the fix', 'Climb on']) await button(page, name).click();
    const sun = (await page.locator('[data-part="sun"]').boundingBox())!;
    expect(sun.x).toBeGreaterThanOrEqual(0);
    expect(sun.y).toBeGreaterThanOrEqual(0);
    expect(sun.x + sun.width).toBeLessThanOrEqual(width);
    expect(sun.y + sun.height).toBeLessThanOrEqual(height);
    const card = (await page.locator('.card').boundingBox())!;
    expect(sun.x >= card.x + card.width || sun.y + sun.height <= card.y).toBe(true);
    const pixel = (await page.locator('[data-part="pixel"]').boundingBox())!;
    expect(pixel.y >= card.y + card.height || pixel.y + pixel.height <= card.y + 1).toBe(true);
    await page.screenshot({ path: `${SHOTS}/sunset-${width}x${height}.png` });
  });
}

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the speech bubble does not cover Pixel', async ({ page }) => {
    await page.goto(START);
    const goat = (await page.locator('[data-part="goat"]').boundingBox())!;
    const bubble = (await page.locator('.bubble').boundingBox())!;
    expect(bubble.y).toBeGreaterThan(goat.y + goat.height - 24);
  });

  test('a full climb by touch with no sideways scrolling', async ({ page }) => {
    await page.goto(START);
    await page.screenshot({ path: `${SHOTS}/level-phone.png`, fullPage: true });
    await climb(page, async (name) => {
      await button(page, name).tap();
      expect(await noSideScroll(page)).toBe(true);
    });
    expect(await noSideScroll(page)).toBe(true);
    await page.screenshot({ path: `${SHOTS}/sunset-phone.png`, fullPage: true });
  });
});

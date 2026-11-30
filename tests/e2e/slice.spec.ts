import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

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
    document.body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,300px);background:#8fc4d8">${poses.map(goatSvg).join('')}</div>`;
  });
  await page.screenshot({ path: `${SHOTS}/poses.png` });
});

test('code shows >= as typed, not as one symbol', async ({ page }) => {
  await page.goto(START);
  const ligatures = await button(page, GE).evaluate((n) => getComputedStyle(n).fontVariantLigatures);
  expect(ligatures).toBe('none');
});

test('reduced motion still reaches the sunset', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(START);
  await climb(page, (name) => button(page, name).click());
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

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

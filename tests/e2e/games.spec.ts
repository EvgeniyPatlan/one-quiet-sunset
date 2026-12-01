import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { BREAKS } from '../../src/content/breaks';

const SHOTS = 'test-results/shots';
const START = '/?levels=L1,N2,M2,G1,P2,V1,C6&story';
const ANSWERS = ['df -i', 'Packets are probably being dropped, for example by a firewall', 'A primary key', 'No useful index was used, so the whole collection was read', 'Put a connection pooler in front', 'SCAN'];
const CAMPS = ['linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey'] as const;
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

async function win(page: Page, i: number): Promise<void> {
  await button(page, ANSWERS[i]!).click();
  await button(page, 'Try the fix').click();
  await button(page, 'Climb on').click();
  await button(page, 'Continue').click();
}

for (const [name, use] of [
  ['320', { viewport: { width: 320, height: 700 }, hasTouch: true, isMobile: true }],
  ['390', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
  ['1280', { viewport: { width: 1280, height: 800 } }],
] as const) {
  test.describe(name, () => {
    test.use(use);
    test('every camp has its game, and it fits', async ({ page }) => {
      test.setTimeout(60000);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await page.goto(START);
      await button(page, 'Skip the story').click();
      for (const [i, camp] of CAMPS.entries()) {
        await win(page, i);
        await expect(page.getByRole('heading', { name: BREAKS[camp].title })).toBeVisible();
        if (i === 0) await page.screenshot({ path: `${SHOTS}/game-intro-${name}.png`, fullPage: true });
        await button(page, BREAKS.play).click();
        await page.waitForTimeout(i === 5 ? 2500 : 1300);
        await page.screenshot({ path: `${SHOTS}/game-${camp}-${name}.png`, fullPage: true });
        expect(await noSideScroll(page)).toBe(true);
        for (const b of await page.locator('.mini-game button:visible').all()) {
          const box = (await b.boundingBox())!;
          expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
        }
        await button(page, BREAKS.skip).click();
      }
      await expect(page.getByText('Level 7 of 7')).toBeVisible();
      await page.getByRole('button', { name: /^Make sure/ }).click();
      expect(errors).toEqual([]);
    });
  });
}

for (const [width, height] of [[667, 375], [844, 390], [900, 420]] as const) {
  test(`each game fits a phone held sideways at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(START);
    await button(page, 'Skip the story').click();
    for (const [i, camp] of CAMPS.entries()) {
      await win(page, i);
      await button(page, BREAKS.play).click();
      await page.waitForTimeout(200);
      if (camp === 'linux' || camp === 'network' || camp === 'valkey') {
        const field = (await page.locator('.mini-game .field').boundingBox())!;
        const control = (await page.locator('.mini-game button').first().boundingBox())!;
        expect(control.y + control.height - field.y, camp).toBeLessThanOrEqual(height);
        expect(field.y, camp).toBeGreaterThanOrEqual(0);
        expect(control.y + control.height, camp).toBeLessThanOrEqual(height);
      }
      await page.screenshot({ path: `${SHOTS}/side-${camp}-${width}.png` });
      await button(page, BREAKS.skip).click();
    }
  });
}

test('the maze is walked by keyboard, and winning gives a life back', async ({ page }) => {
  await page.goto('/?levels=N2,M2&story');
  await button(page, 'Skip the story').click();
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Wrong password' }).click();
    await button(page, 'Try the fix').click();
    await button(page, 'Try again').click();
  }
  await expect(page.getByRole('img', { name: 'Lives: 4 of 5' })).toBeVisible();
  await win(page, 1);
  await button(page, BREAKS.play).click();
  const ring = [['up', 'ArrowUp'], ['right', 'ArrowRight'], ['down', 'ArrowDown'], ['left', 'ArrowLeft']] as const;
  let facing = 1;
  for (let i = 0; i < 400; i++) {
    const told = await page.locator('.telling').textContent({ timeout: 1000 }).catch(() => null);
    if (told === null) break;
    facing = (facing + [1, 0, 3, 2].find((t) => told.includes(ring[(facing + t) % 4]![0]))!) % 4;
    await page.keyboard.press(ring[facing]![1]);
    if ((await page.getByText(BREAKS.lifeBack).count()) > 0) break;
  }
  await expect(page.getByText(BREAKS.lifeBack)).toBeVisible();
  await button(page, BREAKS.on).click();
  await expect(page.getByRole('img', { name: 'Lives: 5 of 5' })).toBeVisible();
});

test('the campfire is jumped with the space bar', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/?levels=L1,M2&story');
  await button(page, 'Skip the story').click();
  await win(page, 0);
  await button(page, BREAKS.play).click();
  // Watches the fires from inside the page, where every frame can be seen.
  await page.evaluate(() => {
    const look = (): void => {
      const fires = [...document.querySelectorAll('[data-game^="fire-"]')].map((f) => Number(/translate\((-?\d+)/.exec(f.getAttribute('transform') ?? '')?.[1]) - 70);
      if (fires.some((gap) => gap > 5 && gap < 40)) document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      if (document.querySelector('.mini-game')) requestAnimationFrame(look);
    };
    look();
  });
  await expect(page.getByText(BREAKS.linux.won)).toBeVisible({ timeout: 40000 });
});

test('a break survives closing the tab', async ({ page }) => {
  await page.goto('/?levels=L1,M2&story');
  await button(page, 'Skip the story').click();
  await win(page, 0);
  await page.reload();
  await button(page, 'Continue the climb').click();
  await button(page, 'Continue').click();
  await expect(page.getByRole('heading', { name: BREAKS.linux.title })).toBeVisible();
});

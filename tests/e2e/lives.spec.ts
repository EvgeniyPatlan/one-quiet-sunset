import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const SHOTS = 'test-results/shots';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

async function fall(page: Page, wrong: string): Promise<void> {
  // A chosen option keeps its tick, which is part of its name.
  await page.getByRole('button', { name: wrong }).click();
  await button(page, 'Try the fix').click();
}

test('the third bale warns and costs a life', async ({ page }) => {
  await page.goto('/?levels=M2');
  for (const n of [3, 2]) await button(page, `Eat hay (${n} left)`).click();
  await expect(page.getByText('The third bale costs a life.')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/hay-warning.png` });
  await button(page, 'Eat hay (1 left)').click();
  await expect(page.getByRole('img', { name: 'Lives: 4 of 5' })).toBeVisible();
  await expect(page.locator('.hints li').last()).toHaveText('Answer: A primary key');
});

for (const [width, height] of [[320, 700], [390, 844], [1280, 800]] as const) {
  test(`attempts, lives and the way back to camp at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/?levels=M2,M5,P2');
    await button(page, 'A primary key').click();
    await button(page, 'Try the fix').click();
    await button(page, 'Climb on').click();
    for (let life = 5; life > 0; life--) {
      for (let attempt = 3; attempt > 0; attempt--) {
        await expect(page.locator('.attempts')).toHaveText(`${attempt} ${attempt === 1 ? 'attempt' : 'attempts'} left`);
        await expect(page.getByRole('img', { name: `Lives: ${life} of 5` })).toBeVisible();
        expect(await noSideScroll(page)).toBe(true);
        if (life === 4 && attempt === 2) await page.screenshot({ path: `${SHOTS}/lives-play-${width}.png`, fullPage: true });
        await fall(page, 'Run the ALTER again');
        if (life === 4 && attempt === 1) {
          await page.waitForTimeout(1000);
          await page.screenshot({ path: `${SHOTS}/lives-lost-${width}.png`, fullPage: true });
        }
        if (life > 1 || attempt > 1) await button(page, 'Try again').click();
      }
    }
    await expect(page.getByText('rolls back to the start of MySQL Lake')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/lives-gone-${width}.png`, fullPage: true });
    await button(page, 'Back to camp').click();
    await expect(page.getByText('Level 1 of 3')).toBeVisible();
    await expect(page.getByRole('img', { name: 'Lives: 5 of 5' })).toBeVisible();
  });
}

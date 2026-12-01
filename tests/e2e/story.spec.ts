import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const SHOTS = 'test-results/shots';
const START = '/?levels=M2,M6&story';
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
const press = async (page: Page, ...names: (string | RegExp)[]) => {
  for (const name of names) await button(page, name).click();
};
const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const CLIMB = ['A primary key', 'Try the fix', 'Climb on', /^Check what the replicas/, 'Try the fix', 'Climb on'];

const SIZES = [[320, 700], [390, 844], [768, 1024], [844, 390], [1280, 800], [1920, 1080]] as const;

for (const [width, height] of SIZES) {
  test(`the story is whole at ${width}x${height}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.setViewportSize({ width, height });
    await page.goto(START);
    const pixelIsClear = async () => {
      const goat = (await page.locator('.goat').boundingBox())!;
      const panel = (await page.locator('.panel').boundingBox())!;
      expect(goat.x >= 0 && goat.y >= 0).toBe(true);
      expect(goat.x + goat.width <= panel.x + 12 || goat.y + goat.height <= panel.y + 12).toBe(true);
    };
    await pixelIsClear();
    await page.screenshot({ path: `${SHOTS}/intro1-${width}x${height}.png` });
    await press(page, 'Look at the summit');
    await expect(page.getByText('Correction. 2.')).toBeVisible();
    await pixelIsClear();
    expect(await noSideScroll(page)).toBe(true);
    await page.screenshot({ path: `${SHOTS}/intro2-${width}x${height}.png` });
    await press(page, 'Start climbing', ...CLIMB.slice(0, 2));
    await expect(page.locator('.pager-line')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/pager-${width}x${height}.png` });
    await press(page, ...CLIMB.slice(2));
    await expect(page.getByText('4,000 days')).toBeVisible();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/alert-${width}x${height}.png` });
    expect(await noSideScroll(page)).toBe(true);
    await press(page, 'Headbutt');
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${SHOTS}/headbutt-${width}x${height}.png` });
    expect(await noSideScroll(page)).toBe(true);
    await press(page, 'Enjoy the silence');
    await page.waitForTimeout(3800);
    await page.screenshot({ path: `${SHOTS}/picnic-${width}x${height}.png` });
    expect(await noSideScroll(page)).toBe(true);
    await press(page, 'Watch the sunset');
    await expect(page.getByText('2 incidents fixed. 0 pages.')).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('the game opens with the story, and it can be played by keyboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'One Quiet Sunset' })).toBeVisible();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Correction. 28.')).toBeVisible();
  await button(page, 'Start climbing').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.badge', { hasText: 'Linux Valley' })).toBeVisible();
});

test('with reduced motion nothing moves and the Pager is simply gone', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(START);
  await press(page, 'Skip the story', ...CLIMB, 'Headbutt');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.locator('[data-part="pager"]')).toHaveCSS('opacity', '0');
});

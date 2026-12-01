import { expect, test } from '@playwright/test';

const SHOTS = 'test-results/shots';
for (const [width, height] of [[320, 700], [390, 844], [844, 390], [1280, 800]] as const) {
  test(`the route is chosen at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.getByRole('button', { name: 'Look at the summit' }).click();
    await page.screenshot({ path: `${SHOTS}/choose-${width}.png`, fullPage: true });
    await page.getByLabel('Short').check();
    for (const camp of ['Linux Valley', 'Network Bridge', 'Mongo Forest', 'Cloud Pass']) await page.getByLabel(camp).uncheck();
    await expect(page.getByText('Correction. 6.')).toBeVisible();
    for (const pick of await page.locator('.pick').all()) expect((await pick.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.getByRole('button', { name: 'Start climbing' }).click();
    await expect(page.getByText('Level 1 of 6')).toBeVisible();
    await expect(page.locator('.badge', { hasText: 'MySQL Lake' })).toBeVisible();
  });
}

test('the route is chosen by keyboard', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip the story' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Choose your route' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByLabel('Long')).toBeChecked();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.getByLabel('Linux Valley')).not.toBeChecked();
  await expect(page.getByText('36 questions to the summit.')).toBeVisible();
});

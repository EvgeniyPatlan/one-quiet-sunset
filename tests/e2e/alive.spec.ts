import { expect, test } from '@playwright/test';

const SHOTS = 'test-results/shots';

test('a question arrives with a buzz and an unhappy Pixel, and can be answered at once', async ({ page }) => {
  await page.goto('/?levels=M2,P2,P4&story');
  await page.getByRole('button', { name: 'Skip the story' }).click();
  const goat = page.locator('[data-part="goat"]');
  await expect(goat).toHaveAttribute('data-pose', 'paged');
  await page.screenshot({ path: `${SHOTS}/alive-paged.png` });
  await expect(goat).toHaveAttribute('data-pose', 'sigh');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/alive-sigh.png` });
  await expect(goat).toHaveAttribute('data-pose', 'ready');
  await page.getByRole('button', { name: 'A primary key' }).click();
  await page.getByRole('button', { name: 'Try the fix' }).click();
  await page.getByRole('button', { name: 'Climb on' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Skip the game' }).click();
  await expect(goat).toHaveAttribute('data-pose', 'eyeroll', { timeout: 4000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${SHOTS}/alive-eyeroll.png` });
  await page.getByRole('button', { name: 'Put a connection pooler in front' }).click();
  await page.getByRole('button', { name: 'Try the fix' }).click();
  await expect(goat).toHaveAttribute('data-pose', 'happy');
});

test('Pixel and its keeper move a little, and not at all with reduced motion', async ({ page }) => {
  const moving = () => page.evaluate(() => document.getAnimations().length);
  await page.goto('/?levels=M2');
  expect(await moving()).toBeGreaterThanOrEqual(6);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  expect(await moving()).toBe(0);
});

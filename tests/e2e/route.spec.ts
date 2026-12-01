import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const SHOTS = 'test-results/shots';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

const SIZES = [[320, 700], [390, 844], [768, 1024], [844, 390], [1280, 800], [1920, 1080], [2560, 1080]] as const;

for (const [width, height] of SIZES) {
  test(`the road is in view at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    // The answers do not matter here, only the places along the road.
    for (const ids of ['L1,L3,L6', 'M2,P2', 'L1,N2,M2,G1,P2,V1,C6', 'C6']) {
      await page.goto(`/?levels=${ids}`);
      const right: Record<string, string> = { 'L1,L3,L6': 'df -i', 'L1,N2,M2,G1,P2,V1,C6': 'df -i', 'M2,P2': 'A primary key', C6: 'Make sure the old primary is fenced off, then promote the standby' };
      await button(page, right[ids]!).click();
      await button(page, 'Try the fix').click();
      await expect(page.locator('[data-part="route"]')).toBeVisible();
      await page.waitForTimeout(1700);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${SHOTS}/road-${ids.slice(0, 5).replace(',', '')}-${width}x${height}.png` });
      const panel = (await page.locator('.panel').boundingBox())!;
      const stage = (await page.locator('.stage').boundingBox())!;
      const beside = panel.y < stage.y + stage.height - 1;
      const tents = await page.locator('[data-camp][data-reached]').evaluateAll((all) => all.map((n) => `[data-camp="${n.getAttribute('data-camp')}"][data-reached] path`));
      expect(tents.length).toBeGreaterThan(0);
      for (const part of ['[data-part="hiker"]', ...tents]) {
        const b = (await page.locator(part).first().boundingBox())!;
        expect(b.x, part).toBeGreaterThanOrEqual(0);
        expect(b.y, part).toBeGreaterThanOrEqual(0);
        if (beside) expect(b.x + b.width, part).toBeLessThanOrEqual(panel.x + 4);
        else expect(b.x + b.width, part).toBeLessThanOrEqual(width);
        expect(b.y + b.height, part).toBeLessThanOrEqual(beside ? height : panel.y + 4);
      }
    }
  });
}

test('Pixel walks from where it was to the next place', async ({ page }) => {
  await page.goto('/?levels=M2,P2');
  await button(page, 'A primary key').click();
  await button(page, 'Try the fix').click();
  const x = async () => (await page.locator('[data-part="hiker"]').boundingBox())!.x;
  await page.waitForTimeout(150);
  const early = await x();
  await page.waitForTimeout(1800);
  expect(Math.abs((await x()) - early)).toBeGreaterThan(20);
});

const hikerAnimations = (page: Page) =>
  page.evaluate(async () => {
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    await frame();
    await frame();
    return document.querySelector('[data-part="hiker"]')!.getAnimations().length;
  });

for (const [reducedMotion, expected] of [['no-preference', 1], ['reduce', 0]] as const) {
  test(`Pixel's walk with motion "${reducedMotion}"`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/?levels=M2,P2');
    await button(page, 'A primary key').click();
    await button(page, 'Try the fix').click();
    expect(await hikerAnimations(page)).toBe(expected);
    if (expected === 0) expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
}

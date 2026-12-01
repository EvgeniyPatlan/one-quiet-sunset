import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { SCENES } from '../../src/content/pagerScenes';

const SHOTS = 'test-results/shots';
const START = '/?levels=L1,N2,M2,G1,P2,V1,C6&story';
const ANSWERS = ['df -i', 'Packets are probably being dropped, for example by a firewall', 'A primary key', 'No useful index was used, so the whole collection was read', 'Put a connection pooler in front', 'SCAN'];
const CAMPS = ['linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey'] as const;
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

for (const [name, viewport] of [['1280', { width: 1280, height: 800 }], ['390', { width: 390, height: 844 }]] as const) {
  test(`every pager scene plays at ${name}`, async ({ page }) => {
    test.setTimeout(120000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize(viewport);
    await page.goto(START);
    await button(page, 'Skip the story').click();
    for (const [i, camp] of CAMPS.entries()) {
      await button(page, ANSWERS[i]!).click();
      await button(page, 'Try the fix').click();
      await button(page, 'Climb on').click();
      await expect(page.getByRole('heading', { name: SCENES[camp].title })).toBeVisible();
      for (const [n, beat] of SCENES[camp].beats.entries()) {
        if (beat.say) await expect(page.locator('.told')).toContainText(beat.say, { timeout: 9000 });
        await page.waitForTimeout(700);
        await page.screenshot({ path: `${SHOTS}/scene-${camp}-${n}-${name}.png` });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      await button(page, SCENES.next).click();
      await button(page, 'Skip the game').click();
    }
    expect(errors).toEqual([]);
  });
}

test('with reduced motion a scene is told at once and nothing moves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?levels=L1,N2&story');
  await button(page, 'Skip the story').click();
  await button(page, ANSWERS[0]!).click();
  await button(page, 'Try the fix').click();
  await button(page, 'Climb on').click();
  for (const beat of SCENES.linux.beats) if (beat.say) await expect(page.locator('.told')).toContainText(beat.say, { timeout: 500 });
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  // The lunch is gone in the last picture, as the story says.
  await expect(page.locator('.hay-pile')).toHaveCSS('opacity', '0');
});

for (const [width, height] of [[667, 375], [844, 390], [900, 420]] as const) {
  test(`a scene and its words fit a phone held sideways at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/?levels=G1,P2&story');
    await button(page, 'Skip the story').click();
    await button(page, ANSWERS[3]!).click();
    await button(page, 'Try the fix').click();
    await button(page, 'Climb on').click();
    await expect(page.locator('.told')).toContainText(SCENES.mongo.beats.at(-1)!.say!, { timeout: 9000 });
    await page.screenshot({ path: `${SHOTS}/scene-side-${width}.png` });
    const next = (await button(page, SCENES.next).boundingBox())!;
    const words = (await page.locator('.told').boundingBox())!;
    const goat = (await page.locator('.goat').boundingBox())!;
    expect(next.y + next.height).toBeLessThanOrEqual(height);
    expect(words.y).toBeGreaterThanOrEqual(0);
    expect(goat.x + goat.width).toBeLessThanOrEqual(words.x + 8);
    expect(goat.y).toBeGreaterThanOrEqual(0);
  });
}

test('every mood', async ({ page }) => {
  await page.goto('/?levels=M2');
  await page.evaluate(async () => {
    const path = '/src/art/goat.ts';
    const { goatSvg } = await import(/* @vite-ignore */ path);
    const moods = ['sigh', 'eyeroll', 'whistle', 'cover', 'hide', 'stare', 'asleep', 'paged'];
    document.body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,300px);background:#8fc4d8">${moods.map((p) => goatSvg(p)).join('')}${moods.map((p) => goatSvg(p, true)).join('')}</div>`;
  });
  await expect(page.locator('body svg')).toHaveCount(16);
  await page.screenshot({ path: `${SHOTS}/moods.png`, fullPage: true });
});

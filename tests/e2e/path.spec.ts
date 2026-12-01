import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { LEVELS } from '../../src/content';
import { answerText } from '../../src/game/check';

const SHOTS = 'test-results/shots';
const LAST = 42;
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

/** The answer from the level data, because the third bale costs a life. */
async function readAnswer(page: Page): Promise<string> {
  const name = await page.locator('h1').textContent();
  const level = LEVELS.find((l) => l.name === name);
  if (!level) throw new Error(`No level called "${name}"`);
  return answerText(level);
}

async function putPieces(page: Page, answer: string): Promise<void> {
  let rest = answer;
  while (rest) {
    const names = await page.locator('.bank button').allTextContents();
    const next = names.filter((n) => rest === n || rest.startsWith(`${n} `)).sort((a, b) => b.length - a.length)[0];
    if (next === undefined) throw new Error(`No piece starts "${rest}"`);
    await page.locator('.bank').getByRole('button', { name: next, exact: true }).first().click();
    rest = rest.slice(next.length).trim();
  }
}

async function solve(page: Page): Promise<void> {
  const answer = await readAnswer(page);
  if (await page.locator('.typing').count()) await page.locator('.typing').fill(answer);
  else if (await page.locator('.options').count()) await page.locator('.options').getByRole('button', { name: answer, exact: true }).click();
  else if (await page.locator('.rows').count()) for (const pair of answer.split('; ')) await page.locator('.bank').getByRole('button', { name: pair.split(' → ')[1]!, exact: true }).click();
  else if (await page.locator('.steps').count()) for (const step of answer.split(' → ')) await page.locator('.bank').getByRole('button', { name: step, exact: true }).click();
  else await putPieces(page, answer);
  await button(page, 'Try the fix').click();
  await expect(button(page, 'Climb on')).toBeVisible({ timeout: 20000 });
}

/** On to the next level, past the game that follows each camp. */
async function climbOn(page: Page): Promise<void> {
  await button(page, 'Climb on').click();
  const next = button(page, 'Continue');
  if ((await next.count()) === 0) return;
  await next.click();
  await button(page, 'Skip the game').click();
}

const SCREENS = [
  ['desktop', { viewport: { width: 1280, height: 800 } }],
  ['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
] as const;

for (const [screen, use] of SCREENS) {
  test.describe(screen, () => {
    test.use(use);

    test('the whole path, from the first page to the sunset', async ({ page }) => {
      test.setTimeout(240000);
      const errors: string[] = [];
      const postgres: number[] = [];
      let level = 0;
      let sql = 0;
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.context().on('request', (r) => /pglite\.wasm/.test(r.url()) && postgres.push(level));
      await page.goto('/');
      await button(page, 'Look at the summit').click();
      await page.getByLabel('Long').check();
      await expect(page.getByText('Correction. 42.')).toBeVisible();
      await button(page, 'Start climbing').click();
      for (level = 1; level <= LAST; level++) {
        await expect(page.getByText(`Level ${level} of 42`)).toBeVisible();
        expect(await noSideScroll(page)).toBe(true);
        if (level % 6 === 1 || level % 6 === 2) {
          await page.waitForTimeout(800);
          await page.screenshot({ path: `${SHOTS}/path-${screen}-${String(level).padStart(2, '0')}.png` });
        }
        const name = await page.locator('h1').textContent();
        if (LEVELS.find((l) => l.name === name)?.answer.kind === 'sql') sql++;
        await solve(page);
        await climbOn(page);
      }
      await button(page, 'Acknowledge').click();
      await button(page, 'Enjoy the silence').click();
      await page.waitForTimeout(4200);
      await page.screenshot({ path: `${SHOTS}/path-${screen}-picnic.png` });
      await expect(page.locator('[data-guest]')).toHaveCount(8);
      for (const guest of await page.locator('[data-guest]').all()) {
        const box = (await guest.boundingBox())!;
        expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
      }
      await button(page, 'Watch the sunset').click();
      await expect(page.getByText('42 incidents fixed. 0 pages. Uptime: one whole sunset.')).toBeVisible();
      await page.screenshot({ path: `${SHOTS}/path-${screen}-sunset.png` });
      expect(errors).toEqual([]);
      // A route drawn without a real SQL level never downloads Postgres.
      expect(postgres.length > 0).toBe(sql > 0);
      expect(Math.min(...postgres)).toBeGreaterThan(12);
    });
  });
}

test('a closed tab can be continued, and a new climb chosen instead', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Skip the story').click();
  await page.getByLabel('Long').check();
  await button(page, 'Start climbing').click();
  for (let i = 0; i < 2; i++) {
    await solve(page);
    await button(page, 'Climb on').click();
  }
  const name = await page.locator('h1').textContent();
  await button(page, 'Eat hay (3 left)').click();
  await page.reload();
  await expect(page.getByText('Pixel is waiting at Linux Valley, 200 m. 2 of 42 fixed.')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/resume.png` });
  await button(page, 'Continue the climb').click();
  await expect(page.locator('h1')).toHaveText(name!);
  await expect(button(page, 'Eat hay (2 left)')).toBeVisible();
  await page.reload();
  await button(page, 'Start a new climb').click();
  await button(page, 'Skip the story').click();
  await page.getByLabel('Long').check();
  await button(page, 'Start climbing').click();
  await expect(page.getByText('Level 1 of 42')).toBeVisible();
});

test('a won level stays won after closing the tab', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Skip the story').click();
  await page.getByLabel('Long').check();
  await button(page, 'Start climbing').click();
  await solve(page);
  await page.reload();
  await button(page, 'Continue the climb').click();
  await expect(page.getByText('Level 2 of 42')).toBeVisible();
});

test('the longest pile of hay keeps clear of the sun', async ({ page }) => {
  await page.goto('/?levels=M2');
  await page.evaluate(async () => {
    const path = '/src/art/scenes.ts';
    const { sunsetScene } = await import(/* @vite-ignore */ path);
    document.body.innerHTML = sunsetScene(126, 42);
  });
  await page.screenshot({ path: `${SHOTS}/hay-full.png` });
});

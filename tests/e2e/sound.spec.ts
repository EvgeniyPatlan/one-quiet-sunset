import { expect, test } from '@playwright/test';

test('sound is off at first, can be switched on, and stays on', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { made: number; notes: number };
    w.made = 0;
    w.notes = 0;
    const Real = window.AudioContext;
    window.AudioContext = class extends Real {
      constructor() { super(); w.made++; }
      override createOscillator() { w.notes++; return super.createOscillator(); }
    };
  });
  const counts = () => page.evaluate(() => {
    const w = window as unknown as { made: number; notes: number };
    return [w.made, w.notes];
  });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Look at the summit' }).click();
  expect(await counts()).toEqual([0, 0]);
  const sound = page.getByRole('button', { name: 'Sound', exact: true });
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  expect((await counts())[0]).toBe(1);
  const before = (await counts())[1]!;
  await page.getByRole('button', { name: 'Start climbing' }).click();
  await page.getByRole('button', { name: 'Eat hay (3 left)' }).click();
  expect((await counts())[1]).toBeGreaterThan(before);
  await page.reload();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

for (const [width, height] of [[320, 700], [390, 844], [844, 390], [1280, 800]] as const) {
  test(`the sound button covers nothing at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const id of ['N2', 'V4', 'C3', 'P5']) {
      await page.goto(`/?levels=${id}`);
      const box = (await page.getByRole('button', { name: 'Sound', exact: true }).boundingBox())!;
      for (const part of ['.panel', '.badge >> nth=0', '.badge >> nth=1', '.goat']) {
        const b = (await page.locator(part).boundingBox())!;
        const apart = b.x + b.width <= box.x + 1 || box.x + box.width <= b.x + 1 || b.y + b.height <= box.y + 1 || box.y + box.height <= b.y + 1;
        expect(apart, `${part} on ${id}`).toBe(true);
      }
    }
  });
}

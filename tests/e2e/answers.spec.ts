import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const SHOTS = 'test-results/shots';
const P1 = 'SELECT name FROM goats WHERE lunch IS NULL';
const POSTGRES_FILE = /pglite.*\.(wasm|data)/;

const problems = new WeakMap<Page, string[]>();
const fetched = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  problems.set(page, []);
  fetched.set(page, []);
  page.on('console', (m) => m.type() === 'error' && problems.get(page)!.push(m.text()));
  page.on('pageerror', (e) => problems.get(page)!.push(e.message));
  page.context().on('request', (r) => {
    fetched.get(page)!.push(r.url());
    const { protocol, hostname } = new URL(r.url());
    if (protocol.startsWith('http') && hostname !== 'localhost') problems.get(page)!.push(`left the origin: ${r.url()}`);
  });
});

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
const field = (page: Page) => page.getByRole('textbox', { name: 'Your answer' });
const passed = (page: Page) => expect(button(page, 'Climb on')).toBeVisible({ timeout: 20000 });
const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
async function fix(page: Page, text: string): Promise<void> {
  await field(page).fill(text);
  await button(page, 'Try the fix').click();
}

const STEPS = [/^check free space/, /^lvextend/, /^grow the filesystem/, /^confirm with/];
const PAIRS = ['sorted set', 'stream', 'HyperLogLog', 'hash'];

const SCREENS = [
  ['desktop', { viewport: { width: 1280, height: 800 } }],
  ['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
] as const;

for (const [screen, use] of SCREENS) {
  test.describe(screen, () => {
    test.use(use);
    test.afterEach(async ({ page }) => {
      expect(await noSideScroll(page)).toBe(true);
      expect(problems.get(page)).toEqual([]);
    });

    test('a command is typed and sent with Enter', async ({ page }) => {
      await page.goto('/?levels=L2');
      await field(page).pressSequentially('lsof +L1');
      await page.screenshot({ path: `${SHOTS}/command-${screen}.png`, fullPage: true });
      await page.keyboard.press('Enter');
      await passed(page);
    });

    test('steps are arranged', async ({ page }) => {
      await page.goto('/?levels=L5');
      for (const step of STEPS) await button(page, step).click();
      await page.screenshot({ path: `${SHOTS}/order-${screen}.png`, fullPage: true });
      await button(page, 'Try the fix').click();
      await passed(page);
    });

    test('pairs are matched', async ({ page }) => {
      await page.goto('/?levels=V5');
      for (const pair of PAIRS.slice(0, 2)) await button(page, pair).click();
      await page.screenshot({ path: `${SHOTS}/match-${screen}.png`, fullPage: true });
      for (const pair of PAIRS.slice(2)) await button(page, pair).click();
      await button(page, 'Try the fix').click();
      await passed(page);
    });

    test('real SQL runs: error, disaster, then the fix', async ({ page }) => {
      await page.goto('/?levels=P1');
      await fix(page, 'SELECT nam FROM goats');
      await expect(page.locator('.again-note')).toContainText('column "nam" does not exist', { timeout: 20000 });
      await expect(field(page)).toHaveValue('SELECT nam FROM goats');
      await expect(field(page)).toBeFocused();
      await page.screenshot({ path: `${SHOTS}/sql-${screen}.png`, fullPage: true });
      await fix(page, 'SELECT name FROM goats WHERE lunch = NULL');
      await expect(page.getByText('unknown goats')).toBeVisible({ timeout: 20000 });
      await button(page, 'Try again').click();
      await fix(page, P1);
      await passed(page);
    });

    test('P5 is fixed by editing the query already in the box', async ({ page }) => {
      await page.goto('/?levels=P5');
      const broken = 'SELECT name FROM goats WHERE id NOT IN (SELECT goat_id FROM naps)';
      await expect(field(page)).toHaveValue(broken);
      await button(page, 'Try the fix').click();
      await expect(page.getByText('Everyone is asleep')).toBeVisible({ timeout: 20000 });
      await button(page, 'Try again').click();
      await expect(field(page)).toHaveValue(broken);
      await page.screenshot({ path: `${SHOTS}/prefilled-${screen}.png`, fullPage: true });
      await field(page).focus();
      await page.keyboard.press('Control+End');
      await page.keyboard.press('ArrowLeft');
      await field(page).pressSequentially(' WHERE goat_id IS NOT NULL');
      await button(page, 'Try the fix').click();
      await passed(page);
    });

    test('a whole climb reaches the sunset', async ({ page }) => {
      await page.goto('/?levels=M2,M6,P1,P6');
      const go = async (name: string | RegExp) => button(page, name).click();
      for (const name of ['A primary key', 'Try the fix', 'Climb on', /^Check what the replicas/, 'Try the fix', 'Climb on']) await go(name);
      await expect(page.getByText('Postgres Cliffs')).toBeVisible();
      await expect(page.getByText('2,400 m')).toBeVisible();
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${SHOTS}/cliffs1-${screen}.png` });
      await fix(page, P1);
      await passed(page);
      await go('Climb on');
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${SHOTS}/cliffs2-${screen}.png` });
      for (const name of [/^End what holds/, 'Try the fix', 'Climb on']) await go(name);
      await expect(page.getByText('4 incidents fixed. 0 pages.')).toBeVisible();
    });
  });
}

test('steps and pairs work by keyboard alone', async ({ page }) => {
  const reach = async (name: string | RegExp) => {
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      if ((await button(page, name).and(page.locator(':focus')).count()) === 1) return page.keyboard.press('Enter');
    }
    throw new Error(`Could not reach ${name} with Tab`);
  };
  await page.goto('/?levels=L5,V5');
  for (const name of [...STEPS, 'Try the fix', 'Climb on', ...PAIRS, 'Try the fix']) await reach(name);
  await passed(page);
});

test('steps and pairs can be dragged', async ({ page }) => {
  await page.goto('/?levels=L5');
  const answer = page.locator('[data-zone="answer"]');
  await button(page, STEPS[1]!).dragTo(answer);
  const target = button(page, /^1\. lvextend/);
  await button(page, STEPS[0]!).dragTo(target, { targetPosition: { x: 20, y: 4 } });
  await expect(answer.getByRole('button')).toHaveText([/^1\. check/, /^2\. lvextend/]);
  await page.goto('/?levels=V5');
  await button(page, 'hash').dragTo(page.locator('[data-row="3"]'));
  await expect(button(page, 'goat profile fields: hash')).toBeVisible();
  await button(page, 'goat profile fields: hash').dragTo(page.locator('[data-row="0"]'));
  await expect(button(page, 'leaderboard: hash')).toBeVisible();
});

test('a runaway query is stopped, and the next one works', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/?levels=P3');
  for (const sql of ['SELECT pg_sleep(60)', 'WITH RECURSIVE r AS (SELECT 1 x UNION ALL SELECT x FROM r) SELECT count(*) FROM r']) {
    await fix(page, sql);
    await expect(page.locator('.again-note')).toContainText('still thinking', { timeout: 8000 });
  }
  await fix(page, "SELECT pid FROM pg_stat_activity WHERE state = 'idle in transaction'");
  await passed(page);
  expect(problems.get(page)).toEqual([]);
});

for (const file of ['pglite.wasm', 'initdb.wasm', 'pglite.data']) {
  test(`without ${file} the reference answer still passes`, async ({ page }) => {
    await page.context().route(`**/${file}*`, (route) => route.abort());
    await page.goto('/?levels=P1');
    await fix(page, 'SELECT 1');
    await expect(page.locator('.again-note')).toContainText("won't start", { timeout: 8000 });
    await fix(page, P1);
    await passed(page);
  });
}

test('a climb without SQL never downloads Postgres', async ({ page }) => {
  await page.goto('/?levels=M1,M6');
  await page.waitForTimeout(2500);
  expect(fetched.get(page)!.filter((url) => POSTGRES_FILE.test(url))).toEqual([]);
});

test('a double click sends one query', async ({ page }) => {
  await page.goto('/?levels=P1');
  await field(page).fill(P1);
  await button(page, 'Try the fix').dblclick();
  await passed(page);
  await expect(page.locator('[data-part="route"]')).toHaveCount(1);
});

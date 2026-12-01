// @vitest-environment node
import { LEVELS } from '../../src/content';
import { UI } from '../../src/content/ui';
import { judgeSql } from '../../src/game/sqlJudge';
import { openSandbox } from '../../src/sql/sandbox';

const LIMIT = 30000;
const run = async (id: string, sql: string) => {
  const level = LEVELS.find((l) => l.id === id)!;
  const sandbox = await openSandbox();
  return judgeSql(level, sql, await sandbox.run(sql));
};
const reference = (id: string): string => {
  const { answer } = LEVELS.find((l) => l.id === id)!;
  return answer.kind === 'sql' ? answer.reference : '';
};

test.each<readonly [string, string]>([
  ...['P1', 'P3', 'P5', 'P7', 'P9'].map((id) => [id, reference(id)] as const),
  ['P5', 'SELECT name FROM goats WHERE id NOT IN (SELECT goat_id FROM naps WHERE goat_id IS NOT NULL)'],
  ['P1', '-- who is hungry?\nSELECT name AS n\nFROM goats\nWHERE lunch IS NULL;'],
  ['P7', 'SELECT count(1) AS all_goats FROM goats'],
  ['P9', 'SELECT name, (SELECT count(*) FROM naps WHERE goat_id = goats.id) FROM goats'],
  ['P1', 'SELECT name FROM goats WHERE lunch IS NOT DISTINCT FROM NULL ORDER BY name DESC'],
  ['P3', "SELECT pid FROM pg_catalog.pg_stat_activity WHERE state = 'idle in transaction'"],
  ['P3', 'SELECT pid FROM pg_stat_activity WHERE state = ‘idle in transaction’'],
])('%s passes with %j', async (id, sql) => expect(await run(id, sql)).toEqual({ ok: true }), LIMIT);

test.each([
  ['P1', 'SELECT name FROM goats WHERE lunch = NULL'],
  ['P3', "SELECT pid FROM pg_stat_activity WHERE state = 'idle'"],
  ['P5', 'SELECT name FROM goats WHERE id NOT IN (SELECT goat_id FROM naps)'],
  ['P7', 'SELECT count(lunch) FROM goats'],
  ['P9', 'SELECT g.name, count(*) FROM goats g LEFT JOIN naps n ON n.goat_id = g.id GROUP BY g.name'],
  ['P9', 'SELECT g.name, count(*) FROM goats g JOIN naps n ON n.goat_id = g.id GROUP BY g.name'],
])('%s is a disaster with %j', async (id, sql) => expect(await run(id, sql)).toMatchObject({ ok: false }), LIMIT);

test.each([
  ['SELECT * FROM goats WHERE lunch IS NULL', UI.extraColumns],
  ["UPDATE goats SET lunch = 'hay'", UI.noRows],
  ['-- nothing', UI.noRows],
  ['SELECT nam FROM goats', UI.sqlError('column "nam" does not exist')],
])('try again for %j', async (sql, again) => expect(await run('P1', sql)).toEqual({ again }), LIMIT);

test.each([
  ['P5', 'SELECT id FROM goats WHERE id NOT IN (SELECT goat_id FROM naps WHERE goat_id IS NOT NULL)'],
  ['P1', 'SELECT id FROM goats WHERE lunch IS NULL'],
])('%s: the right goats by id are asked for by name', async (id, sql) => expect(await run(id, sql)).toEqual({ again: UI.wrongColumn }), LIMIT);

test('a run cannot spoil the next one', async () => {
  await run('P1', 'DROP TABLE goats');
  expect(await run('P1', reference('P1'))).toEqual({ ok: true });
}, LIMIT);

test('a huge result is cut short', async () => {
  const sandbox = await openSandbox();
  const result = await sandbox.run('SELECT generate_series(1, 5000)');
  expect(result).toMatchObject({ kind: 'rows', columns: 1, count: 5000 });
  expect(result.kind === 'rows' && result.rows.length).toBe(100);
}, LIMIT);

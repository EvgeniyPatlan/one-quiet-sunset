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
  ...LEVELS.filter((l) => l.answer.kind === 'sql').map(({ id }) => id).map((id) => [id, reference(id)] as const),
  ['P5', 'SELECT name FROM goats WHERE id NOT IN (SELECT goat_id FROM naps WHERE goat_id IS NOT NULL)'],
  ['P1', '-- who is hungry?\nSELECT name AS n\nFROM goats\nWHERE lunch IS NULL;'],
  ['P13', 'SELECT lunch FROM goats WHERE lunch IS NOT NULL GROUP BY lunch'],
  ['P14', "SELECT name, CASE WHEN lunch IS NULL THEN 'nothing' ELSE lunch END FROM goats"],
  ['P20', "SELECT format('%s eats %s', name, coalesce(lunch, 'nothing')) FROM goats"],
  ['P28', 'SELECT generate_series(1, 6) EXCEPT SELECT id FROM goats'],
  ['P29', "SELECT sum((lunch = 'hay')::int), count(*) - count(lunch) FROM goats"],
  ['P31', 'SELECT a.name, b.name FROM goats a, goats b WHERE b.id > a.id'],
  ['P32', 'SELECT pid, rank() OVER (PARTITION BY state ORDER BY pid) FROM pg_stat_activity'],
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
  ['P13', 'SELECT lunch FROM goats'],
  ['P13', 'SELECT DISTINCT lunch FROM goats'],
  ['P14', 'SELECT name, lunch FROM goats'],
  ['P20', "SELECT name || ' eats ' || lunch FROM goats"],
  ['P16', 'SELECT state, pid FROM pg_stat_activity'],
  ['P28', 'SELECT id FROM goats'],
  ['P29', 'SELECT count(lunch), count(*) FROM goats'],
  ['P31', 'SELECT a.name, b.name FROM goats a CROSS JOIN goats b'],
  ['P32', 'SELECT pid, row_number() OVER (ORDER BY pid) FROM pg_stat_activity'],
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

test.each([
  ['P32', 'SELECT pid, state, row_number() OVER (PARTITION BY state ORDER BY pid) FROM pg_stat_activity'],
  ['P14', "SELECT *, coalesce(lunch, 'nothing') FROM goats"],
  ['P31', 'SELECT a.id, a.name, b.id, b.name FROM goats a JOIN goats b ON a.id < b.id'],
  ['P16', 'SELECT state, min(pid), count(*) FROM pg_stat_activity GROUP BY state'],
])('%s: the right columns among others are try again', async (id, sql) => expect(await run(id, sql)).toEqual({ again: UI.extraColumns }), LIMIT);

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

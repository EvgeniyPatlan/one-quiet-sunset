import { answerText } from '../../src/game/check';
import { LEVELS } from '../../src/content';
import { UI } from '../../src/content/ui';
import { judgeSql } from '../../src/game/sqlJudge';
import type { SqlOutcome } from '../../src/game/sqlJudge';
import type { Row } from '../../src/game/types';

const p1 = LEVELS.find((l) => l.id === 'P1')!;
const p3 = LEVELS.find((l) => l.id === 'P3')!;
const rows = (list: readonly Row[], columns = list[0]?.length ?? 1): SqlOutcome => ({
  kind: 'rows', columns, count: list.length, rows: list,
});
const judge = (o: SqlOutcome, text = 'x') => judgeSql(p1, text, o);

test('the right rows pass in any order', () => {
  expect(judge(rows([['Bramble'], ['Nub']]))).toEqual({ ok: true });
  expect(judge(rows([['Nub'], ['Bramble']]))).toEqual({ ok: true });
});

test.each([
  ['missing', [['Bramble']]],
  ['extra', [['Bramble'], ['Nub'], ['Pixel']]],
  ['doubled', [['Bramble'], ['Nub'], ['Nub']]],
  ['swapped for a double', [['Nub'], ['Nub']]],
  ['null', [['Bramble'], [null]]],
])('a %s row is the disaster', (_, list) => {
  expect(judge(rows(list))).toMatchObject({ ok: false, disaster: expect.stringContaining('unknown goats') });
});

test('NULL is not the text NULL', () => {
  const answer = { ...p1.answer, rows: [['NULL']] } as typeof p1.answer;
  expect(judgeSql({ ...p1, answer }, 'x', rows([[null]]))).toMatchObject({ ok: false });
});

test('the reason comes with the disaster', () => {
  expect(judgeSql(p3, 'x', rows([], 1))).toMatchObject({ ok: false, reason: expect.stringContaining('Match the state') });
});

test('more rows than were sent back never pass', () => {
  expect(judge({ kind: 'rows', columns: 1, count: 500, rows: [['Bramble'], ['Nub']] })).toMatchObject({ ok: false });
});

test('right rows with extra columns are try again, wherever the column is', () => {
  expect(judge(rows([['2', 'Bramble', null], ['3', 'Nub', null]]))).toEqual({ again: UI.extraColumns });
  expect(judge(rows([['1', 'Pixel', null], ['3', 'Nub', null]]))).toMatchObject({ ok: false });
});

test('a statement without columns, an error and a timeout are try again', () => {
  expect(judge({ kind: 'rows', columns: 0, count: 0, rows: [] })).toEqual({ again: UI.noRows });
  expect(judge({ kind: 'error', message: 'column "nam" does not exist' })).toEqual({
    again: UI.sqlError('column "nam" does not exist'),
  });
  expect(UI.sqlError('abc')).toContain('abc');
  expect(judge({ kind: 'timeout' })).toEqual({ again: UI.sqlTimeout });
});

test('without Postgres only the reference passes, however it is spaced or cased', () => {
  const down: SqlOutcome = { kind: 'unavailable' };
  expect(judge(down, ' select NAME\n from goats where lunch is null ; ')).toEqual({ ok: true });
  expect(judge(down, 'SELECT 1')).toEqual({ again: UI.sqlUnavailable(answerText(p1)) });
  expect(UI.sqlUnavailable(answerText(p1))).toContain(answerText(p1));
  expect(judgeSql(p3, "SELECT pid FROM pg_stat_activity WHERE state='idle in transaction'", down)).toEqual({ ok: true });
  expect(judgeSql(p3, "SELECT pid FROM pg_stat_activity WHERE state = 'IDLE in transaction'", down)).toEqual({ again: UI.sqlUnavailable(answerText(p3)) });
});

test('a level without SQL is refused', () => {
  expect(() => judgeSql(LEVELS.find((l) => l.id === 'P2')!, 'x', { kind: 'timeout' })).toThrow();
});

test('a huge error is cut short', () => {
  expect(UI.sqlError('x'.repeat(5000)).length).toBeLessThan(340);
});

test('the right columns may be spread among others, but not in another order', () => {
  const answer = { ...p1.answer, rows: [['a', '1'], ['b', '2']] } as typeof p1.answer;
  const spread = (list: readonly Row[]) => judgeSql({ ...p1, answer }, 'x', rows(list));
  expect(spread([['a', 'x', '1'], ['b', 'y', '2']])).toEqual({ again: UI.extraColumns });
  expect(spread([['1', 'x', 'a'], ['2', 'y', 'b']])).toMatchObject({ ok: false });
});

test('extra columns do not excuse a wrong value, and NULL is not the text NULL', () => {
  const answer = { ...p1.answer, rows: [['a', null], ['b', '2']] } as typeof p1.answer;
  const spread = (list: readonly Row[]) => judgeSql({ ...p1, answer }, 'x', rows(list));
  expect(spread([['a', 'x', null], ['b', 'y', '2']])).toEqual({ again: UI.extraColumns });
  expect(spread([['a', 'x', 'NULL'], ['b', 'y', '2']])).toMatchObject({ ok: false });
  expect(spread([['a', 'x', null], ['b', 'y', '3']])).toMatchObject({ ok: false });
});

test('neighbouring columns are found in any width, spread ones in up to twelve', () => {
  const answer = { ...p1.answer, rows: [['a', '1']] } as typeof p1.answer;
  const judge = (row: Row) => judgeSql({ ...p1, answer }, 'x', rows([row]));
  const fill = (n: number) => Array.from({ length: n }, (_, i) => `c${i}`);
  expect(judge(['a', ...fill(10), '1'])).toEqual({ again: UI.extraColumns });
  expect(judge(['a', ...fill(11), '1'])).toMatchObject({ ok: false });
  expect(judge([...fill(20), 'a', '1'])).toEqual({ again: UI.extraColumns });
});

test('the most expensive search is quick', () => {
  const wanted = Array.from({ length: 50 }, (_, n) => Array.from({ length: 6 }, (_, i) => `w${n}-${i}`));
  const answer = { ...p1.answer, rows: wanted } as typeof p1.answer;
  const given = wanted.map((_, n) => Array.from({ length: 12 }, (_, i) => `g${n}-${i}`));
  const before = performance.now();
  expect(judgeSql({ ...p1, answer }, 'x', rows(given))).toMatchObject({ ok: false });
  expect(performance.now() - before).toBeLessThan(2000);
});

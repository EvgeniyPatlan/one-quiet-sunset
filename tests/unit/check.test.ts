import { LEVELS } from '../../src/content';
import { UI } from '../../src/content/ui';
import { MYSQL_LEVELS } from '../../src/content/mysql';
import { answerText, checkAnswer } from '../../src/game/check';

const m1 = MYSQL_LEVELS[0]!;
const m2 = MYSQL_LEVELS[1]!;

test('M1 right in either order', () => {
  for (const pieces of [
    ["created_at >= '2026-11-30'", 'AND', "created_at < '2026-12-01'"],
    ["created_at < '2026-12-01'", 'AND', "created_at >= '2026-11-30'"],
  ]) {
    expect(checkAnswer(m1, { kind: 'pieces', pieces })).toEqual({ ok: true });
  }
});

test('M1 with OR fails with its disaster', () => {
  const pieces = ["created_at >= '2026-11-30'", 'OR', "created_at < '2026-12-01'"];
  expect(checkAnswer(m1, { kind: 'pieces', pieces })).toMatchObject({
    ok: false,
    disaster: expect.stringContaining('every order ever placed'),
  });
});

test('empty pieces fail', () => {
  expect(checkAnswer(m1, { kind: 'pieces', pieces: [] }).ok).toBe(false);
});

test('a right answer with an extra piece fails', () => {
  const pieces = ["created_at >= '2026-11-30'", 'AND', "created_at < '2026-12-01'", 'OR'];
  expect(checkAnswer(m1, { kind: 'pieces', pieces }).ok).toBe(false);
});

test('M2 right option passes', () => {
  expect(checkAnswer(m2, { kind: 'choice', index: 0 })).toEqual({ ok: true });
});

test('M2 wrong option carries disaster and reason', () => {
  expect(checkAnswer(m2, { kind: 'choice', index: 1 })).toEqual({
    ok: false,
    disaster: 'The replica now lags more descriptively.',
    reason: expect.stringContaining('Row events'),
  });
});

test('mismatched kind or bad index throws', () => {
  const message = 'Submission does not match level';
  expect(() => checkAnswer(m1, { kind: 'choice', index: 0 })).toThrow(message);
  expect(() => checkAnswer(m2, { kind: 'pieces', pieces: [] })).toThrow(message);
  expect(() => checkAnswer(m2, { kind: 'choice', index: 9 })).toThrow(message);
});

test('answerText shows the first accepted answer', () => {
  expect(answerText(m1)).toBe("created_at >= '2026-11-30' AND created_at < '2026-12-01'");
  expect(answerText(m2)).toBe('A primary key');
});

test('M3 accepts the comparison written either way round', () => {
  const m3 = MYSQL_LEVELS[2]!;
  for (const pieces of [['WHERE', 'phone', '=', "'5551234'"], ['WHERE', "'5551234'", '=', 'phone']]) {
    expect(checkAnswer(m3, { kind: 'pieces', pieces })).toEqual({ ok: true });
  }
});

test('M1 explains a wrong answer without assuming which mistake was made', () => {
  const pieces = ["created_at >= '2026-11-30'", 'OR', "created_at < '2026-12-01'"];
  const verdict = checkAnswer(m1, { kind: 'pieces', pieces });
  expect(verdict).toMatchObject({
    disaster:
      'The goat reads every order ever placed, aloud. The index helps when the column stands bare and the range covers exactly one day.',
  });
});

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;

test('order: only the right order passes', () => {
  const l5 = byId('L5');
  const steps = l5.answer.kind === 'order' ? l5.answer.steps : [];
  expect(checkAnswer(l5, { kind: 'order', steps })).toEqual({ ok: true });
  const [a, b, ...rest] = steps;
  expect(checkAnswer(l5, { kind: 'order', steps: [b!, a!, ...rest] })).toEqual({
    ok: false,
    disaster: expect.stringContaining('outside only'),
    reason: expect.stringContaining('Each step needs'),
  });
  expect(checkAnswer(l5, { kind: 'order', steps: steps.slice(0, 3) }).ok).toBe(false);
});

test('match: every pair must be right', () => {
  const v5 = byId('V5');
  const rights = v5.answer.kind === 'match' ? v5.answer.pairs.map(([, right]) => right) : [];
  expect(checkAnswer(v5, { kind: 'match', rights })).toEqual({ ok: true });
  const [a, b, ...rest] = rights;
  expect(checkAnswer(v5, { kind: 'match', rights: [b!, a!, ...rest] })).toMatchObject({
    ok: false,
    disaster: expect.stringContaining('leaderboard hatches'),
  });
});

test('command: right, wrong, and not understood', () => {
  const l2 = byId('L2');
  expect(checkAnswer(l2, { kind: 'command', text: 'lsof +L1' })).toEqual({ ok: true });
  expect(checkAnswer(l2, { kind: 'command', text: 'df -h' })).toMatchObject({
    ok: false,
    disaster: expect.stringContaining('ghost log sits'),
  });
  expect(checkAnswer(l2, { kind: 'command', text: 'hello' })).toEqual({ again: UI.unknownCommand });
});

test('C1 accepts the rule with its parts in either order', () => {
  for (const pieces of [['allow', 'tcp 5432', 'from app-security-group'], ['allow', 'from app-security-group', 'tcp 5432']]) {
    expect(checkAnswer(byId('C1'), { kind: 'pieces', pieces })).toEqual({ ok: true });
  }
});

test('SQL is not judged here', () => {
  expect(() => checkAnswer(byId('P1'), { kind: 'sql', text: 'SELECT 1' })).toThrow();
});

test('answerText covers every kind of answer', () => {
  expect(answerText(byId('N1'))).toBe(
    'does the name resolve → is there a route to the address → is the port open → does the login work',
  );
  expect(answerText(byId('V5'))).toBe(
    'leaderboard → sorted set; event log with consumer groups → stream; rough count of unique visitors → HyperLogLog; goat profile fields → hash',
  );
  expect(answerText(byId('L2'))).toBe('lsof +L1');
  expect(answerText(byId('P1'))).toBe('SELECT name FROM goats WHERE lunch IS NULL');
});

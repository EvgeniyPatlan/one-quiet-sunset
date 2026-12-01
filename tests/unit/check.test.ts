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

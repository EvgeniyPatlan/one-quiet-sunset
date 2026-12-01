import { LEVELS } from '../../src/content';
import { answerText, checkAnswer } from '../../src/game/check';
import { newDraft, placePick, solvedDraft, submissionOf } from '../../src/ui/draft';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;

test('steps never start out in the right order', () => {
  const n1 = byId('N1');
  const steps = n1.answer.kind === 'order' ? n1.answer.steps : [];
  for (let seed = 0; seed < 200; seed++) {
    let n = seed;
    const rng = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
    expect(newDraft(n1, rng).texts).not.toEqual(steps);
  }
});

test.each(LEVELS.map((l) => [l.id, l] as const))('%s: an untouched draft cannot be submitted, a solved one passes', (_, level) => {
  const draft = newDraft(level, () => 0.3);
  if (level.answer.kind !== 'sql' || !level.code) expect(submissionOf(level, draft)).toBeUndefined();
  const solved = submissionOf(level, solvedDraft(draft, level))!;
  if (solved.kind === 'sql') expect(solved.text).toBe(answerText(level));
  else expect(checkAnswer(level, solved)).toEqual({ ok: true });
});

test('order and match wait until every place is filled', () => {
  const l5 = byId('L5');
  const order = solvedDraft(newDraft(l5, () => 0.3), l5);
  expect(submissionOf(l5, { ...order, order: order.order.slice(1) })).toBeUndefined();
  const v5 = byId('V5');
  const match = solvedDraft(newDraft(v5, () => 0.3), v5);
  expect(submissionOf(v5, { ...match, picks: [undefined, ...match.picks.slice(1)] })).toBeUndefined();
});

test.each(['P1', 'P5'])('%s starts with the broken query, ready to edit', (id) => {
  const level = byId(id);
  const draft = newDraft(level, () => 0.3);
  expect(draft.text).toBe(level.code);
  expect(submissionOf(level, draft)).toEqual({ kind: 'sql', text: level.code });
});

test('a query to write starts empty', () => {
  expect(newDraft(byId('P3'), () => 0.3).text).toBe('');
});

test('blank typing cannot be submitted', () => {
  const l2 = byId('L2');
  expect(submissionOf(l2, { ...newDraft(l2, () => 0.3), text: '  \n ' })).toBeUndefined();
});

test('a pick goes to the chosen row, or the first empty one, and is never in two rows', () => {
  expect(placePick([undefined, undefined, undefined], undefined, 2)).toEqual([2, undefined, undefined]);
  expect(placePick([2, undefined, undefined], 2, 1)).toEqual([2, undefined, 1]);
  expect(placePick([2, 0, undefined], 2, 0)).toEqual([2, undefined, 0]);
  expect(placePick([2, 0, undefined], 0, 1)).toEqual([1, 0, undefined]);
  expect(placePick([2, 0, 1], undefined, 3)).toEqual([2, 0, 1]);
});

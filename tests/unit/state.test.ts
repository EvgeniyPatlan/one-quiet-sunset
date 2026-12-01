import { LEVELS } from '../../src/content';
import { SIX_EACH } from './fixtures';
import { UI } from '../../src/content/ui';
import { MYSQL_LEVELS } from './fixtures';
import { HAY_PER_LEVEL, PANIC_SECONDS, heightOf, hints, newGame, reduce } from '../../src/game/state';
import type { Action, GameState } from '../../src/game/state';

const m1 = MYSQL_LEVELS[0]!;
const m6 = MYSQL_LEVELS[5]!;
const RIGHT_M1: Action = {
  type: 'submit',
  submission: { kind: 'pieces', pieces: ["created_at >= '2026-11-30'", 'AND', "created_at < '2026-12-01'"] },
};
const WRONG_M1: Action = { type: 'submit', submission: { kind: 'pieces', pieces: [] } };
const RIGHT_M6: Action = { type: 'submit', submission: { kind: 'choice', index: 0 } };
const WRONG_M6: Action = { type: 'submit', submission: { kind: 'choice', index: 1 } };

function deepFreeze<T>(x: T): T {
  if (typeof x === 'object' && x !== null && !Object.isFrozen(x)) {
    Object.freeze(x);
    Object.values(x).forEach(deepFreeze);
  }
  return x;
}

const play = (s: GameState, ...actions: Action[]): GameState =>
  actions.reduce((state, a) => reduce(deepFreeze(state), a), s);
const ticks = (n: number): Action[] => Array.from({ length: n }, () => ({ type: 'tick' }));
const start = () => newGame([m1, m6]);
const panic = () => newGame([m6]);

test('a right answer, then continue, reaches the next level and keeps unused hay', () => {
  const won = play(start(), { type: 'hay' }, RIGHT_M1);
  expect(won.phase).toBe('success');
  const next = play(won, { type: 'continue' });
  expect(next).toMatchObject({ phase: 'playing', index: 1, hayUsed: 0, hayLeftTotal: HAY_PER_LEVEL - 1 });
  expect(next.verdict).toBeUndefined();
});

test('the last level leads to the summit', () => {
  const s = play(start(), RIGHT_M1, { type: 'continue' }, RIGHT_M6, { type: 'continue' });
  expect(s).toMatchObject({ phase: 'summit', hayLeftTotal: 6 });
});

test('a wrong answer is a disaster, then the same level again', () => {
  const s = play(start(), { type: 'hay' }, WRONG_M1);
  expect(s.phase).toBe('disaster');
  expect(s.disasters).toEqual([expect.stringContaining('every order ever placed')]);
  expect(play(s, { type: 'continue' })).toMatchObject({ phase: 'playing', index: 0, hayUsed: 1 });
});

test('a double tap on submit is ignored', () => {
  const won = play(start(), RIGHT_M1);
  expect(reduce(won, RIGHT_M1)).toBe(won);
  const fell = play(start(), WRONG_M1);
  expect(reduce(fell, WRONG_M1)).toBe(fell);
});

test('continue while playing is ignored', () => {
  const s = start();
  expect(reduce(s, { type: 'continue' })).toBe(s);
});

test('hay gives two nudges, then the answer, and no more', () => {
  const s = play(start(), { type: 'hay' }, { type: 'hay' }, { type: 'hay' });
  expect(hints(s)).toEqual([
    'Leave the column bare.',
    'A day has a start and a next day.',
    "Answer: created_at >= '2026-11-30' AND created_at < '2026-12-01'",
  ]);
  expect(reduce(s, { type: 'hay' })).toBe(s);
});

test('the shown answer stays after a wrong try', () => {
  const s = play(start(), { type: 'hay' }, { type: 'hay' }, { type: 'hay' }, WRONG_M1, { type: 'continue' });
  expect(hints(s)).toHaveLength(3);
});

test('the panic timer counts down only on panic levels', () => {
  expect(play(panic(), ...ticks(4)).secondsLeft).toBe(PANIC_SECONDS - 4);
  const calm = start();
  expect(reduce(calm, { type: 'tick' })).toBe(calm);
});

test('at zero the goat faints and the timer restarts with nothing lost', () => {
  const s = play(panic(), { type: 'hay' }, ...ticks(PANIC_SECONDS));
  expect(s).toMatchObject({ faints: 1, secondsLeft: 30, phase: 'playing', index: 0, hayUsed: 1, disasters: [] });
});

test('the timer is paused during a disaster', () => {
  const fell = play(panic(), ...ticks(29), WRONG_M6);
  expect(reduce(fell, { type: 'tick' })).toBe(fell);
});

test('a retry after a disaster gets a full timer', () => {
  expect(play(panic(), ...ticks(29), WRONG_M6, { type: 'continue' }).secondsLeft).toBe(30);
});

test('switching the timer off stops it', () => {
  const s = play(panic(), { type: 'toggleTimer' });
  expect(s.timerOn).toBe(false);
  expect(reduce(s, { type: 'tick' })).toBe(s);
});

test('height climbs by ledge up to the summit', () => {
  expect(heightOf(start())).toBe(0);
  expect(heightOf(play(start(), RIGHT_M1, { type: 'continue' }))).toBe(2100);
  expect(heightOf(play(start(), RIGHT_M1, { type: 'continue' }, RIGHT_M6, { type: 'continue' }))).toBe(4200);
});

test('a game needs at least one level', () => {
  expect(() => newGame([])).toThrow('A game needs at least one level');
});

test('a stumble is remembered until the next ledge', () => {
  expect(play(start(), WRONG_M1, { type: 'continue' }).stumbled).toBe(true);
  expect(play(start(), WRONG_M1, { type: 'continue' }, RIGHT_M1, { type: 'continue' }).stumbled).toBe(false);
});

test('faints do not carry over to the next level', () => {
  const s = play(newGame([m6, m1]), ...ticks(PANIC_SECONDS), RIGHT_M6, { type: 'continue' });
  expect(s.faints).toBe(0);
});

test('a command that is not understood changes nothing but the message', () => {
  const l2 = LEVELS.find((l) => l.id === 'L2')!;
  const asked = play(newGame([l2]), { type: 'submit', submission: { kind: 'command', text: 'hello' } });
  expect(asked).toMatchObject({ phase: 'playing', stumbled: false, disasters: [], again: UI.unknownCommand });
  expect(play(asked, { type: 'hay' }).again).toBeUndefined();
  expect(play(asked, { type: 'submit', submission: { kind: 'command', text: 'lsof +L1' } })).toMatchObject({
    phase: 'success',
    again: undefined,
  });
});

describe('checking SQL', () => {
  const p1 = LEVELS.find((l) => l.id === 'P1')!;
  const ASK: Action = { type: 'submit', submission: { kind: 'sql', text: 'SELECT 1' } };
  const asked = () => play(newGame([p1]), ASK);

  test('SQL waits for a result', () => {
    expect(asked()).toMatchObject({ phase: 'checking', run: 1 });
  });

  test('nothing else happens while waiting', () => {
    const s = asked();
    const blocked: Action[] = [ASK, { type: 'hay' }, { type: 'continue' }, { type: 'tick' }, { type: 'help' }];
    for (const a of blocked) expect(reduce(s, a)).toBe(s);
  });

  test('the result decides', () => {
    expect(play(asked(), { type: 'judged', run: 1, result: { ok: true } }).phase).toBe('success');
    expect(play(asked(), { type: 'judged', run: 1, result: { ok: false, disaster: 'Oh no' } })).toMatchObject({
      phase: 'disaster', stumbled: true, disasters: ['Oh no'],
    });
    expect(play(asked(), { type: 'judged', run: 1, result: { again: 'Hm' } })).toMatchObject({
      phase: 'playing', stumbled: false, disasters: [], again: 'Hm',
    });
  });

  test('a result from an older run, or with nothing waiting, is ignored', () => {
    const twice = play(asked(), { type: 'judged', run: 1, result: { again: 'Hm' } }, ASK);
    expect(twice.run).toBe(2);
    expect(reduce(twice, { type: 'judged', run: 1, result: { ok: true } })).toBe(twice);
    const idle = newGame([p1]);
    expect(reduce(idle, { type: 'judged', run: 0, result: { ok: true } })).toBe(idle);
  });
});

test('every climb goes from 0 m to the summit in even steps', () => {
  const [p2, p4] = ['P2', 'P4'].map((id) => LEVELS.find((l) => l.id === id)!);
  const climb = { ...newGame([m1, m6, p2!, p4!]) };
  expect([0, 1, 2, 3].map((index) => heightOf({ ...climb, index }))).toEqual([0, 1050, 2100, 3150]);
  expect(heightOf({ ...climb, phase: 'summit' })).toBe(4200);
});

test('heights never go down on the long path, and each camp starts at its own', () => {
  const climb = newGame(SIX_EACH);
  const heights = SIX_EACH.map((_, index) => heightOf({ ...climb, index }));
  expect(heights.slice(0, 8)).toEqual([0, 100, 200, 300, 400, 500, 600, 700]);
  expect([0, 6, 12, 18, 24, 30, 36].map((i) => heights[i])).toEqual([0, 600, 1200, 1800, 2400, 3000, 3600]);
  heights.forEach((h, i) => i > 0 && expect(h).toBeGreaterThan(heights[i - 1]!));
  expect(heights.at(-1)).toBe(4100);
});

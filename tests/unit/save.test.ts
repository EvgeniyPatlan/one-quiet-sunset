import { LEVELS } from '../../src/content';
import { newGame, reduce } from '../../src/game/state';
import type { Action, GameState } from '../../src/game/state';
import { clearSave, loadGame, saveGame } from '../../src/game/save';
import type { Store } from '../../src/game/save';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;
const climb = ['M2', 'P2', 'P4'].map(byId);
const RIGHT: Action = { type: 'submit', submission: { kind: 'choice', index: 0 } };
const WRONG: Action = { type: 'submit', submission: { kind: 'choice', index: 1 } };
const NEXT: Action = { type: 'continue' };
const play = (s: GameState, ...actions: Action[]): GameState => actions.reduce(reduce, s);

function memory(initial?: string): Store & { text: string | null } {
  return {
    text: initial ?? null,
    getItem() { return this.text; },
    setItem(_, v) { this.text = v; },
    removeItem() { this.text = null; },
  };
}
const round = (s: GameState): GameState | undefined => {
  const store = memory();
  saveGame(store, s);
  return loadGame(store, LEVELS);
};

test('a climb comes back where it was', () => {
  const s = play(newGame(climb), WRONG, NEXT, { type: 'hay' }, RIGHT, NEXT, { type: 'hay' }, { type: 'hay' });
  expect(round(s)).toEqual({ ...s, verdict: undefined, notice: undefined, again: undefined });
});

test('a level already won is not asked again', () => {
  expect(round(play(newGame(climb), RIGHT))).toMatchObject({ index: 1, phase: 'playing', passed: 1, hayLeftTotal: 3 });
});

test('a fall comes back as a try', () => {
  expect(round(play(newGame(climb), WRONG))).toMatchObject({ index: 0, phase: 'playing', stumbled: true });
});

test('the last level won is played once more, and the summit leaves nothing to resume', () => {
  const last = play(newGame(climb), RIGHT, NEXT, RIGHT, NEXT, RIGHT);
  expect(round(last)).toMatchObject({ index: 2, phase: 'playing', passed: 2 });
  const store = memory();
  saveGame(store, last);
  saveGame(store, play(last, NEXT));
  expect(store.text).toBeNull();
});

test('an old tab does not overwrite newer progress of the same climb', () => {
  const store = memory();
  const behind = newGame(climb);
  saveGame(store, play(behind, RIGHT, NEXT));
  const newer = store.text;
  saveGame(store, play(behind, { type: 'hay' }));
  expect(store.text).toBe(newer);
});

test('another climb, or the same place, is saved over', () => {
  const store = memory();
  saveGame(store, play(newGame(climb), RIGHT, NEXT));
  saveGame(store, play(newGame(climb), RIGHT, NEXT, { type: 'hay' }));
  expect(loadGame(store, LEVELS)).toMatchObject({ index: 1, hayUsed: 1 });
  saveGame(store, newGame([...climb].reverse()));
  expect(loadGame(store, LEVELS)).toMatchObject({ index: 0 });
});

test('an unreadable save is simply replaced', () => {
  const store = memory('{');
  saveGame(store, newGame(climb));
  expect(loadGame(store, LEVELS)).toMatchObject({ index: 0 });
});

const good = (): Record<string, unknown> => {
  const store = memory();
  saveGame(store, play(newGame(climb), RIGHT, NEXT));
  return JSON.parse(store.text!) as Record<string, unknown>;
};

test.each([
  ['no save', null],
  ['not JSON', '{'],
  ['null', 'null'],
  ['a list', '[]'],
  ['another version', JSON.stringify({ ...good(), v: 99 })],
  ['an unknown level', JSON.stringify({ ...good(), ids: ['M2', 'X9'] })],
  ['a repeated level', JSON.stringify({ ...good(), ids: ['M2', 'M2'] })],
  ['no levels', JSON.stringify({ ...good(), ids: [] })],
  ['a place past the end', JSON.stringify({ ...good(), index: 3 })],
  ['a broken place', JSON.stringify({ ...good(), index: 0.5 })],
  ['too much hay', JSON.stringify({ ...good(), hayUsed: 4 })],
  ['more passed than possible', JSON.stringify({ ...good(), passed: 2 })],
  ['hay from nowhere', JSON.stringify({ ...good(), hayLeftTotal: 99 })],
  ['disasters that are not text', JSON.stringify({ ...good(), disasters: [1] })],
  ['a timer that is not yes or no', JSON.stringify({ ...good(), timerOn: 'x' })],
])('%s is ignored', (_, text) => {
  expect(loadGame(memory(text ?? undefined), LEVELS)).toBeUndefined();
});

test('storage that refuses never breaks the game', () => {
  const broken: Store = {
    getItem: () => { throw new Error('no'); },
    setItem: () => { throw new Error('no'); },
    removeItem: () => { throw new Error('no'); },
  };
  expect(loadGame(broken, LEVELS)).toBeUndefined();
  expect(() => saveGame(broken, newGame(climb))).not.toThrow();
  expect(() => clearSave(broken)).not.toThrow();
});

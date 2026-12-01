import { LEVELS } from '../../src/content';
import { goatSvg } from '../../src/art/goat';
import { routeScene } from '../../src/art/route';
import { sunsetScene } from '../../src/art/scenes';
import { loadGame, saveGame } from '../../src/game/save';
import { newGame, reduce } from '../../src/game/state';
import type { Action, GameState } from '../../src/game/state';
import { createStage } from '../../src/ui/stage';
import { LIFT_MS } from '../../src/ui/routeView';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;
const climb = newGame(['M2', 'M6', 'P2', 'P4'].map(byId));
const RIGHT: Action = { type: 'submit', submission: { kind: 'choice', index: 0 } };
const WRONG: Action = { type: 'submit', submission: { kind: 'choice', index: 1 } };
const NEXT: Action = { type: 'continue' };
const play = (s: GameState, ...actions: Action[]): GameState => actions.reduce(reduce, s);

test('gear fits every pose, on the road and at the sunset', () => {
  for (const pose of ['ready', 'happy', 'confused', 'paged', 'headbutt', 'tumble', 'peace'] as const) {
    expect(goatSvg(pose)).not.toContain('data-part="gear"');
    expect(goatSvg(pose, true)).toContain('data-part="gear"');
  }
  const walk = { camp: 'mysql', from: 2, to: 3, height: 'x' } as const;
  expect(routeScene({ ...walk, geared: true })).toContain('data-part="gear"');
  expect(routeScene(walk)).not.toContain('data-part="gear"');
  expect(sunsetScene(0, 1, '', true)).toContain('data-part="gear"');
});

test('gear is kept in a save, older saves have none, and nonsense is refused', () => {
  let text: string | null = null;
  const store = { getItem: () => text, setItem: (_: string, v: string) => { text = v; }, removeItem: () => { text = null; } };
  saveGame(store, { ...climb, geared: true });
  expect(loadGame(store, LEVELS)).toMatchObject({ geared: true });
  const { geared: _, ...older } = JSON.parse(text!) as Record<string, unknown>;
  text = JSON.stringify(older);
  expect(loadGame(store, LEVELS)).toMatchObject({ geared: false });
  text = JSON.stringify({ ...older, geared: 'yes' });
  expect(loadGame(store, LEVELS)).toBeUndefined();
});

describe('the stage', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const there = { ...climb, index: 3 };
  const make = (s: GameState) => {
    const stage = createStage(() => undefined);
    stage.update(s);
    return stage;
  };
  const flying = (n: HTMLElement) => n.querySelector('[data-part="helicopter"]') !== null;

  test('a flight ends by itself', () => {
    const stage = make(there);
    stage.lift(there, 0);
    stage.update({ ...there, hayUsed: 1 });
    expect(flying(stage.node)).toBe(true);
    vi.advanceTimersByTime(LIFT_MS);
    expect(flying(stage.node)).toBe(false);
    expect(stage.node.classList.contains('mapping')).toBe(false);
  });

  test('a right answer ends it with the road, a wrong one with the fall', () => {
    const won = make(there);
    won.lift(there, 0);
    won.update(play(there, RIGHT));
    expect(flying(won.node)).toBe(false);
    vi.advanceTimersByTime(LIFT_MS);
    expect(won.node.querySelector('[data-part="route"]')).not.toBeNull();
    const fell = make(there);
    fell.lift(there, 0);
    fell.update(play(there, WRONG));
    expect(fell.node.querySelector('[data-part="route"]')).toBeNull();
  });

  test('destroying the stage leaves no timer', () => {
    const stage = make(there);
    stage.lift(there, 0);
    stage.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });

  test('the mountain has the right size again after going back to camp', () => {
    const scale = (n: HTMLElement) => /scale\(([\d.]+)\) translate\(-/.exec(n.querySelector('.scene')!.innerHTML)![1];
    const five = newGame(['M2', 'M5', 'M6', 'P2'].map(byId));
    const stage = make(five);
    const first = scale(stage.node);
    const deep = play(five, RIGHT, NEXT, RIGHT, NEXT);
    expect(deep.index).toBe(2);
    stage.update(deep);
    expect(scale(stage.node)).not.toBe(first);
    const out = Array.from({ length: 15 }).reduce<GameState>((s) => play(s, WRONG, NEXT), deep);
    expect(out.index).toBe(0);
    stage.update(out);
    expect(scale(stage.node)).toBe(first);
  });
});

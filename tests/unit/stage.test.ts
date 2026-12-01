import { LEVELS } from '../../src/content';
import { goatSvg } from '../../src/art/goat';
import { routeScene } from '../../src/art/route';
import { sunsetScene } from '../../src/art/scenes';
import { loadGame, saveGame } from '../../src/game/save';
import { newGame, reduce } from '../../src/game/state';
import type { Action, GameState } from '../../src/game/state';
import { flightView } from '../../src/ui/flightView';
import { LIFT_MS } from '../../src/ui/routeView';
import { createStage } from '../../src/ui/stage';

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
  const walk = { camp: 'mysql', camps: [], from: 2, to: 3, height: 'x' } as const;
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
  const make = (s: GameState) => {
    const stage = createStage(() => undefined);
    stage.update(s);
    return stage;
  };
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

describe('a flight', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const end: GameState = { ...climb, index: 3, phase: 'summit', notice: 'lift' };

  test('goes to the summit, ends by itself once, and can be left', () => {
    let done = 0;
    const flight = flightView(end, 0, () => { done++; });
    document.body.replaceChildren(flight.node);
    expect(flight.node.querySelector('[data-part="helicopter"]')).not.toBeNull();
    expect(flight.node.querySelector('[data-part="route"]')!.getAttribute('data-height')).toBe('4200');
    vi.advanceTimersByTime(LIFT_MS - 1);
    expect(done).toBe(0);
    vi.advanceTimersByTime(1);
    expect(done).toBe(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  test('leaving early ends it once', () => {
    let done = 0;
    const flight = flightView(end, 0, () => { done++; });
    flight.node.querySelector('button')!.click();
    vi.advanceTimersByTime(LIFT_MS);
    expect(done).toBe(1);
    const other = flightView(end, 0, () => { done++; });
    other.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });
});

import { LEVELS } from '../../src/content';
import { goatSvg } from '../../src/art/goat';
import { campScene } from '../../src/art/camps';
import { newGame, reduce } from '../../src/game/state';
import type { Action, GameState } from '../../src/game/state';
import type { Sound, SoundName } from '../../src/sound/sound';
import { createStage, PAGE_TIMES } from '../../src/ui/stage';
import { mountApp } from '../../src/ui/app';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;
const climb = newGame(['M2', 'M6', 'P2', 'P4'].map(byId));
const RIGHT: Action = { type: 'submit', submission: { kind: 'choice', index: 0 } };
const WRONG: Action = { type: 'submit', submission: { kind: 'choice', index: 1 } };
const NEXT: Action = { type: 'continue' };
const parse = (svg: string) => new DOMParser().parseFromString(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), 'image/svg+xml');

test('Pixel has parts that can move, in every pose that is awake', () => {
  for (const pose of ['ready', 'confused', 'paged', 'sigh', 'eyeroll'] as const) {
    const pixel = parse(goatSvg(pose));
    expect(pixel.querySelector('parsererror')).toBeNull();
    for (const name of ['breath', 'tail', 'ear-left', 'ear-right', 'eyes']) expect(pixel.querySelectorAll(`.${name}`), `${pose} ${name}`).toHaveLength(1);
  }
});

test('an unhappy Pixel looks different in both moods, and says so', () => {
  const looks = (['ready', 'paged', 'sigh', 'eyeroll'] as const).map((p) => goatSvg(p));
  expect(new Set(looks).size).toBe(4);
  expect(goatSvg('sigh')).toContain('aria-label="Pixel sighing');
  expect(goatSvg('eyeroll')).toContain('aria-label="Pixel rolling its eyes');
});

test('every camp has a keeper that moves', () => {
  for (const camp of ['linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey', 'cloud'] as const) {
    expect(campScene(camp, 0).split('class="keeper"')).toHaveLength(2);
  }
});

describe('a page', () => {
  const pose = (n: HTMLElement) => n.querySelector<HTMLElement>('[data-part="goat"]')!.dataset['pose'];
  const make = (s: GameState) => {
    const stage = createStage(() => undefined);
    stage.update(s);
    return stage;
  };
  let buzzed: ReturnType<typeof vi.fn>;
  const still = (on: boolean) => vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: on } as MediaQueryList);
  beforeEach(() => {
    vi.useFakeTimers();
    buzzed = vi.fn();
    still(false);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  test('buzzes, annoys Pixel, and then Pixel gets to work', () => {
    const stage = make(climb);
    stage.page(climb, buzzed);
    expect(pose(stage.node)).toBe('ready');
    expect(buzzed).not.toHaveBeenCalled();
    vi.advanceTimersByTime(PAGE_TIMES.arrive);
    expect(pose(stage.node)).toBe('paged');
    expect(buzzed).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(PAGE_TIMES.buzz);
    expect(pose(stage.node)).toBe('sigh');
    vi.advanceTimersByTime(PAGE_TIMES.mood);
    expect(pose(stage.node)).toBe('ready');
    expect(vi.getTimerCount()).toBe(0);
  });

  test('the mood changes from question to question', () => {
    const moods = [0, 1].map((index) => {
      const s = { ...climb, index };
      const stage = make(s);
      stage.page(s, buzzed);
      vi.advanceTimersByTime(PAGE_TIMES.arrive + PAGE_TIMES.buzz);
      return pose(stage.node);
    });
    expect(moods).toEqual(['sigh', 'eyeroll']);
  });

  test('an answer ends the mood at once', () => {
    for (const [action, expected] of [[RIGHT, 'happy'], [WRONG, 'tumble']] as const) {
      const stage = make(climb);
      stage.page(climb, buzzed);
      vi.advanceTimersByTime(PAGE_TIMES.arrive + 10);
      stage.update(reduce(climb, action));
      expect(pose(stage.node)).toBe(expected);
      vi.advanceTimersByTime(10000);
      expect(pose(stage.node)).toBe(expected);
    }
  });

  test('redraws in between do not end it, and leaving does', () => {
    const stage = make(climb);
    stage.page(climb, buzzed);
    vi.advanceTimersByTime(PAGE_TIMES.arrive + 10);
    stage.update({ ...climb, hayUsed: 1 });
    expect(pose(stage.node)).toBe('paged');
    stage.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });

  test('with reduced motion Pixel keeps calm', () => {
    still(true);
    const stage = make(climb);
    stage.page(climb, buzzed);
    expect(vi.getTimerCount()).toBe(0);
    expect(pose(stage.node)).toBe('ready');
    expect(buzzed).toHaveBeenCalledTimes(1);
  });

  test('what Pixel puts on meanwhile stays on', () => {
    const stage = make(climb);
    stage.page(climb, buzzed);
    vi.advanceTimersByTime(PAGE_TIMES.arrive + 10);
    stage.update({ ...climb, geared: true });
    vi.advanceTimersByTime(PAGE_TIMES.buzz);
    expect(pose(stage.node)).toBe('sigh');
    expect(stage.node.querySelector('[data-part="gear"]')).not.toBeNull();
    vi.advanceTimersByTime(PAGE_TIMES.mood);
    expect(stage.node.querySelector('[data-part="gear"]')).not.toBeNull();
  });

  test('an answer before the buzz keeps it quiet', () => {
    const stage = make(climb);
    stage.page(climb, buzzed);
    stage.update(reduce(climb, RIGHT));
    vi.advanceTimersByTime(10000);
    expect(buzzed).not.toHaveBeenCalled();
  });
});

describe('in the game', () => {
  let played: SoundName[];
  const sound: Sound = { isOn: () => true, toggle: () => undefined, play: (n) => { played.push(n); }, unlock: () => undefined };
  const buzzes = () => played.filter((n) => n === 'buzz').length;
  let root: HTMLElement;
  const start = (options: Partial<Parameters<typeof mountApp>[1]> = {}) => {
    root = document.createElement('div');
    document.body.replaceChildren(root);
    return mountApp(root, { levels: climb.levels, pool: LEVELS, rng: () => 0.5, sound, ...options });
  };
  const press = (name: string): void => [...root.querySelectorAll('button')].find((b) => b.textContent === name)!.click();
  beforeEach(() => {
    vi.useFakeTimers();
    played = [];
  });
  afterEach(() => vi.useRealTimers());

  test('each new question buzzes once, and a second try does not', () => {
    const app = start();
    app.dispatch(WRONG);
    app.dispatch(NEXT);
    vi.advanceTimersByTime(5000);
    expect(buzzes()).toBe(0);
    app.dispatch(RIGHT);
    app.dispatch(NEXT);
    vi.advanceTimersByTime(5000);
    expect(buzzes()).toBe(1);
    app.destroy();
  });

  test('the first question, a continued climb and a new climb buzz too', () => {
    let text: string | null = null;
    const storage = { getItem: () => text, setItem: (_: string, v: string) => { text = v; }, removeItem: () => { text = null; } };
    const first = start({ story: true, storage });
    press('Skip the story');
    vi.advanceTimersByTime(5000);
    expect(buzzes()).toBe(1);
    first.dispatch({ type: 'hay' });
    first.destroy();
    const again = start({ story: true, storage });
    press('Continue the climb');
    vi.advanceTimersByTime(5000);
    expect(buzzes()).toBe(2);
    again.destroy();
    const short = start({ levels: climb.levels.slice(0, 1) });
    short.dispatch(RIGHT);
    short.dispatch(NEXT);
    press('Climb again');
    vi.advanceTimersByTime(5000);
    expect(buzzes()).toBe(3);
    short.destroy();
  });

  test('after a page the gone stage stays silent', () => {
    const app = start({ story: true });
    press('Skip the story');
    app.destroy();
    vi.advanceTimersByTime(5000);
    expect(buzzes()).toBe(0);
  });
});

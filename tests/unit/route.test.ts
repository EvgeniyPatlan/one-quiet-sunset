import { LEVELS } from '../../src/content';
import { SIX_EACH } from './fixtures';
import { UI } from '../../src/content/ui';
import { campScene } from '../../src/art/camps';
import { pointAt, routeScene } from '../../src/art/route';
import { campPlaces, newGame, routePlace } from '../../src/game/state';
import type { Action } from '../../src/game/state';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;
const RIGHT: Action = { type: 'submit', submission: { kind: 'choice', index: 0 } };
const WRONG: Action = { type: 'submit', submission: { kind: 'choice', index: 1 } };
const ALL = campPlaces(newGame(SIX_EACH));
const NEXT: Action = { type: 'continue' };

test('every level is further along the road than the one before, up to the summit', () => {
  const s = newGame(SIX_EACH);
  const places = Array.from({ length: SIX_EACH.length + 1 }, (_, i) => routePlace(s, i));
  expect(places[0]).toBe(0);
  expect(places.at(-1)).toBe(7);
  places.forEach((p, i) => i > 0 && expect(p).toBeGreaterThan(places[i - 1]!));
  expect([6, 12, 18, 24, 30, 36].map((i) => places[i])).toEqual([1, 2, 3, 4, 5, 6]);
});

test('each step leads visibly on, and higher from camp to camp', () => {
  const s = newGame(SIX_EACH);
  const points = Array.from({ length: SIX_EACH.length + 1 }, (_, i) => pointAt(routePlace(s, i)));
  points.forEach(([x, y], i) => {
    if (i === 0) return;
    const [px, py] = points[i - 1]!;
    expect(Math.hypot(x - px, y - py)).toBeGreaterThan(8);
  });
  const camps = [0, 1, 2, 3, 4, 5, 6, 7].map(pointAt);
  camps.forEach(([, y], i) => i > 0 && expect(y).toBeLessThan(camps[i - 1]![1]));
});

test('the road stays where phones and panels leave it visible', () => {
  for (let place = 0; place <= 7; place += 0.1) {
    const [x, y] = pointAt(place);
    expect(x).toBeGreaterThanOrEqual(40);
    expect(x).toBeLessThanOrEqual(560);
    expect(y).toBeGreaterThanOrEqual(270);
    expect(y).toBeLessThanOrEqual(720);
  }
});

test('the map has seven camps, the summit and the walked part of the road', () => {
  const map = new DOMParser().parseFromString(routeScene({ camp: 'mysql', camps: ALL, from: 2, to: 2.2, height: '1,300 m' }), 'image/svg+xml');
  expect(map.querySelector('parsererror')).toBeNull();
  expect([...map.querySelectorAll('[data-camp]')].map((n) => n.getAttribute('data-camp'))).toEqual([
    'linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey', 'cloud',
  ]);
  expect([...map.querySelectorAll('[data-camp][data-reached="true"]')]).toHaveLength(3);
  expect(map.querySelector('svg')!.textContent).toContain('4,200 m');
  expect(map.querySelector('svg')!.textContent).toContain('1,300 m');
});

test('a partial route uses the whole road, and shows only its own camps', () => {
  const s = newGame(['M1', 'M2', 'C1', 'C2'].map(byId));
  expect([0, 1, 2, 3, 4].map((i) => routePlace(s, i))).toEqual([0, 1.75, 3.5, 5.25, 7]);
  expect(campPlaces(s)).toEqual([{ camp: 'mysql', place: 0 }, { camp: 'cloud', place: 3.5 }]);
  const map = new DOMParser().parseFromString(routeScene({ camp: 'mysql', camps: campPlaces(s), from: 0, to: 1.75, height: 'x' }), 'image/svg+xml');
  expect([...map.querySelectorAll('[data-camp]')].map((n) => [n.getAttribute('data-camp'), n.getAttribute('data-reached')])).toEqual([['mysql', 'true'], ['cloud', 'false']]);
});

test('the mountain is closer the further Pixel has come', () => {
  for (const camp of ['linux', 'mysql', 'postgres'] as const) {
    const scale = (closeness: number): number => Number(/scale\(([\d.]+)\) translate\(-/.exec(campScene(camp, 0, closeness))![1]);
    expect(scale(1)).toBeGreaterThan(scale(0.5));
    expect(scale(0.5)).toBeGreaterThan(scale(0));
  }
});

describe('on screen', () => {
  let root: HTMLElement;
  let app: AppHandle;
  beforeEach(() => {
    root = document.createElement('div');
    document.body.replaceChildren(root);
    app = mountApp(root, { levels: ['M2', 'M6', 'P2'].map(byId), rng: () => 0.5 });
  });
  afterEach(() => app.destroy());
  const stage = () => root.querySelector('.stage')!;
  const map = () => root.querySelector<HTMLElement>('[data-part="route"]');

  test('a right answer shows the road, and the next question hides it', () => {
    expect(map()).toBeNull();
    app.dispatch(RIGHT);
    expect(stage().classList.contains('mapping')).toBe(true);
    expect(map()!.dataset['height']).toBe('1400');
    expect(map()!.querySelector('svg')!.getAttribute('aria-label')).toBe(UI.route('1,400 m', '4,200 m'));
    const before = map();
    app.dispatch({ type: 'toggleTimer' });
    expect(map()).toBe(before);
    app.dispatch(NEXT);
    expect(map()).toBeNull();
    expect(stage().classList.contains('mapping')).toBe(false);
  });

  test('a wrong answer shows no road', () => {
    app.dispatch(WRONG);
    expect(map()).toBeNull();
  });

  test('the last right answer leads to the summit, and the final card names its height', () => {
    for (const a of [RIGHT, NEXT, RIGHT, NEXT, RIGHT]) app.dispatch(a);
    expect(map()!.dataset['height']).toBe('4200');
    app.dispatch(NEXT);
    expect(root.textContent).toContain(UI.summitHeight('4,200 m'));
  });
});

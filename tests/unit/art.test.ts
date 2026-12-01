import { MYSQL_LEVELS } from '../../src/content/mysql';
import { goatSvg, poseFor } from '../../src/art/goat';
import type { Pose } from '../../src/art/goat';
import { LEVELS } from '../../src/content';
import { UI } from '../../src/content/ui';
import { cliffsScene, lakeScene, sunsetScene } from '../../src/art/scenes';
import { newGame, reduce } from '../../src/game/state';
import type { Action, GameState } from '../../src/game/state';
import { mountApp } from '../../src/ui/app';

const POSES: readonly Pose[] = ['ready', 'happy', 'confused', 'paged', 'headbutt', 'tumble', 'peace'];
const m2 = MYSQL_LEVELS[1]!;
const m6 = MYSQL_LEVELS[5]!;
const RIGHT: Action = { type: 'submit', submission: { kind: 'choice', index: 0 } };
const WRONG: Action = { type: 'submit', submission: { kind: 'choice', index: 1 } };
const NEXT: Action = { type: 'continue' };

const parse = (svg: string): HTMLElement => {
  const box = document.createElement('div');
  box.innerHTML = svg;
  return box;
};
const parts = (svg: string, name: string): Element[] => [...parse(svg).querySelectorAll(`[data-part="${name}"]`)];
const play = (...actions: Action[]): GameState => actions.reduce(reduce, newGame([m2, m6]));

test.each(POSES)('pose %s is one labelled drawing', (pose) => {
  const svg = goatSvg(pose);
  expect(svg.match(/<svg/g)).toHaveLength(1);
  expect(parse(svg).querySelector('svg')!.getAttribute('aria-label')).toBeTruthy();
});

test('poses look different from each other', () => {
  expect(new Set(POSES.map((p) => goatSvg(p))).size).toBe(POSES.length);
});

test('the pager is gone only when Pixel is at peace', () => {
  for (const pose of POSES) expect(parts(goatSvg(pose), 'pager')).toHaveLength(pose === 'peace' ? 0 : 1);
});

test('the pose follows the game', () => {
  expect(poseFor(play())).toBe('ready');
  expect(poseFor(play(RIGHT))).toBe('happy');
  expect(poseFor(play(WRONG))).toBe('tumble');
  expect(poseFor(play(WRONG, NEXT))).toBe('confused');
  expect(poseFor(play(RIGHT, NEXT))).toBe('ready');
  expect(poseFor(play(RIGHT, NEXT, RIGHT, NEXT))).toBe('peace');
});

test('a faint shows the paged pose', () => {
  const ticks: Action[] = Array.from({ length: 30 }, () => ({ type: 'tick' }));
  expect(poseFor(play(RIGHT, NEXT, ...ticks))).toBe('paged');
});

test('the lake has two different ledges, each with the far mountain', () => {
  expect(lakeScene(0)).not.toBe(lakeScene(1));
  for (const ledge of [0, 1] as const) expect(parts(lakeScene(ledge), 'mountain').length).toBeGreaterThan(1);
});

test('the sunset shows one light per level and one bale per unused hay', () => {
  expect(parts(sunsetScene(4, 2), 'light')).toHaveLength(2);
  expect(parts(sunsetScene(4, 2), 'bale')).toHaveLength(4);
  expect(parts(sunsetScene(0, 2), 'bale')).toHaveLength(0);
});

function distance(px: number, py: number, [ax, ay]: number[], [bx, by]: number[]): number {
  const [dx, dy] = [bx! - ax!, by! - ay!];
  const t = Math.max(0, Math.min(1, ((px - ax!) * dx + (py - ay!) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax! - t * dx, py - ay! - t * dy);
}

test('the sun is a single full circle that no mountain covers', () => {
  const suns = parts(sunsetScene(0, 2), 'sun');
  expect(suns).toHaveLength(1);
  const [cx, cy, r] = ['cx', 'cy', 'r'].map((a) => Number(suns[0]!.getAttribute(a)));
  expect([cx, cy, r]).toEqual([900, 334, 88]);
  const mountains = parts(sunsetScene(0, 2), 'mountain');
  expect(mountains.length).toBeGreaterThan(4);
  for (const m of mountains) {
    const points = (m.getAttribute('points') ?? '').trim().split(/\s+/).map((p) => p.split(',').map(Number));
    expect(points.length).toBeGreaterThan(2);
    points.forEach((p, i) => expect(distance(cx!, cy!, p, points[(i + 1) % points.length]!)).toBeGreaterThan(86));
  }
});

function mountAtSummit(redraw?: () => readonly (typeof m2)[]) {
  const root = document.createElement('div');
  document.body.replaceChildren(root);
  const app = mountApp(root, { levels: [m2, m6], rng: () => 0.5, redraw });
  for (const a of [WRONG, NEXT, RIGHT, NEXT, RIGHT, NEXT]) app.dispatch(a);
  return { root, app };
}

test('the final card counts incidents, hay and the funniest disaster', () => {
  const { root, app } = mountAtSummit();
  expect(root.textContent).toContain('2 incidents fixed. 0 pages. Uptime: one whole sunset.');
  expect(root.textContent).toContain('Hay left: 6');
  expect(root.textContent).toContain('The replica now lags more descriptively.');
  app.destroy();
});

test('a perfect climb shows no disaster line', () => {
  const root = document.createElement('div');
  const app = mountApp(root, { levels: [m2], rng: () => 0.5 });
  app.dispatch(RIGHT);
  app.dispatch(NEXT);
  expect(root.textContent).not.toContain('Funniest disaster');
  app.destroy();
});

test('climb again starts over with a new pair', () => {
  const { root, app } = mountAtSummit(() => [m6]);
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Climb again')!.click();
  expect(app.getState()).toMatchObject({ phase: 'playing', index: 0, hayLeftTotal: 0, disasters: [] });
  expect(app.getState().levels.map((l) => l.id)).toEqual(['M6']);
  app.destroy();
});

test('the goat stays the same drawing while a piece is picked, so it does not flicker', () => {
  const root = document.createElement('div');
  const app = mountApp(root, { levels: [MYSQL_LEVELS[0]!], rng: () => 0.5 });
  const before = root.querySelector('[data-part="goat"]');
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'AND')!.click();
  expect(root.querySelector('[data-part="goat"]')).toBe(before);
  app.destroy();
});

test('climb again remembers that the timer was switched off', () => {
  const { root, app } = mountAtSummit(() => [m6]);
  app.destroy();
  const again = mountApp(root, { levels: [m6], rng: () => 0.5 });
  for (const a of [{ type: 'toggleTimer' }, RIGHT, NEXT] as Action[]) again.dispatch(a);
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Climb again')!.click();
  expect(again.getState()).toMatchObject({ phase: 'playing', timerOn: false });
  again.destroy();
});

test('the cliffs have two ledges, the far mountain, and are not the lake', () => {
  expect(cliffsScene(0)).not.toBe(cliffsScene(1));
  expect(cliffsScene(0)).not.toBe(lakeScene(0));
  for (const ledge of [0, 1] as const) expect(parts(cliffsScene(ledge), 'mountain').length).toBeGreaterThan(1);
});

test('the badge, the picture and the greeting follow the camp', () => {
  const root = document.createElement('div');
  document.body.replaceChildren(root);
  const p2 = LEVELS.find((l) => l.id === 'P2')!;
  const p4 = LEVELS.find((l) => l.id === 'P4')!;
  const app = mountApp(root, { levels: [m2, m6, p2, p4], rng: () => 0.5 });
  const look = () => {
    const bubble = root.querySelector<HTMLElement>('.bubble')!;
    return [root.querySelector('.badge.dark')!.textContent, bubble.hidden ? '' : bubble.textContent];
  };
  const scene = () => root.querySelector('.scene')!.firstElementChild;
  expect(look()).toEqual(['MySQL Lake', UI.camps.mysql.arrival]);
  const before = scene();
  app.dispatch({ type: 'hay' });
  expect(scene()).toBe(before);
  app.dispatch(RIGHT);
  app.dispatch(NEXT);
  expect(look()).toEqual(['MySQL Lake', '']);
  app.dispatch(RIGHT);
  app.dispatch(NEXT);
  expect(look()).toEqual(['Postgres Cliffs', UI.camps.postgres.arrival]);
  expect(scene()!.outerHTML).not.toContain('#2f7fa6');
  app.dispatch(RIGHT);
  app.dispatch(NEXT);
  expect(look()).toEqual(['Postgres Cliffs', '']);
  app.destroy();
});

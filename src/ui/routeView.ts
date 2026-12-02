import { pointAt, pointsBetween, routeScene } from '../art/route';
import { UI } from '../content/ui';
import { campPlaces, currentLevel, heightAt, routePlace } from '../game/state';
import type { GameState } from '../game/state';
import { drawingNode, el } from './dom';
import { prefersStill } from './still';

const WALK_MS = 1400;

/** Walks Pixel along the road. The drawing already shows the end, so nothing is lost without it. */
function walk(map: HTMLElement, from: number, to: number, duration = WALK_MS): void {
  const hiker = map.querySelector<SVGElement>('[data-part="hiker"]');
  if (!hiker || typeof hiker.animate !== 'function' || prefersStill()) return;
  const steps = pointsBetween(from, to).map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` }));
  hiker.animate(steps, { duration, easing: 'ease-in-out' });
}

function roadMap(s: GameState, from: number, index: number, lifted: boolean): HTMLElement {
  const metres = heightAt(s, index);
  const to = routePlace(s, index);
  const camp = currentLevel(s).camp;
  const drawing = routeScene({ camp, camps: campPlaces(s), from, to, height: UI.height(metres), geared: s.geared, lifted });
  return el('div', { class: 'route', 'data-part': 'route', 'data-height': String(metres) }, [drawingNode(drawing)]);
}

/** The road after a right answer: where Pixel was, and where it is now. */
export function routeView(s: GameState): HTMLElement {
  const from = routePlace(s, s.index);
  const map = roadMap(s, from, s.index + 1, false);
  // Wait until the map is on the page, so the walk is seen from its start.
  requestAnimationFrame(() => walk(map, from, routePlace(s, s.index + 1)));
  return map;
}

export const LIFT_MS = 4200;

/** Down to Pixel, then through the air to where it is now. */
function fly(map: HTMLElement, from: number, to: number): void {
  const hiker = map.querySelector<SVGElement>('[data-part="hiker"]');
  if (!hiker || typeof hiker.animate !== 'function' || prefersStill()) return;
  const at = (x: number, y: number): string => `translate(${x}px, ${y}px)`;
  const [[x1, y1], [x2, y2]] = [pointAt(from), pointAt(to)];
  const middle = at((x1 + x2) / 2, Math.min(y1, y2) - 30);
  hiker.animate(
    [{ transform: at(x1, y1) }, { transform: at(x1, y1 - 14), offset: 0.15 }, { transform: middle, offset: 0.6 }, { transform: at(x2, y2) }],
    { duration: LIFT_MS - 600, easing: 'ease-in-out' },
  );
}

/** Pixel is carried from a level to the summit. */
export function liftView(s: GameState, fromIndex: number): HTMLElement {
  const from = routePlace(s, fromIndex);
  const top = s.levels.length;
  const map = roadMap(s, from, top, true);
  requestAnimationFrame(() => fly(map, from, routePlace(s, top)));
  return map;
}

/** Pixel, fully equipped, runs up the road from a level to the one it is on now. */
export function dashView(s: GameState, fromIndex: number, duration: number): HTMLElement {
  const from = routePlace(s, fromIndex);
  const map = roadMap(s, from, s.index, false);
  requestAnimationFrame(() => walk(map, from, routePlace(s, s.index), duration));
  return map;
}

import { pointsBetween, routeScene } from '../art/route';
import { UI } from '../content/ui';
import { currentLevel, heightAt, routePlace } from '../game/state';
import type { GameState } from '../game/state';
import { drawingNode, el } from './dom';

const WALK_MS = 1400;

const prefersStill = (): boolean => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Walks Pixel along the road. The drawing already shows the end, so nothing is lost without it. */
function walk(map: HTMLElement, from: number, to: number): void {
  const hiker = map.querySelector<SVGElement>('[data-part="hiker"]');
  if (!hiker || typeof hiker.animate !== 'function' || prefersStill()) return;
  const steps = pointsBetween(from, to).map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` }));
  hiker.animate(steps, { duration: WALK_MS, easing: 'ease-in-out' });
}

/** The road after a right answer: where Pixel was, and where it is now. */
export function routeView(s: GameState): HTMLElement {
  const [from, to] = [routePlace(s, s.index), routePlace(s, s.index + 1)];
  const metres = heightAt(s, s.index + 1);
  const drawing = routeScene({ camp: currentLevel(s).camp, from, to, height: UI.height(metres) });
  const map = el('div', { class: 'route', 'data-part': 'route', 'data-height': String(metres) }, [drawingNode(drawing)]);
  // Wait until the map is on the page, so the walk is seen from its start.
  requestAnimationFrame(() => walk(map, from, to));
  return map;
}

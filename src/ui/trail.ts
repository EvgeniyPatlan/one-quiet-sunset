import { UI } from '../content/ui';
import { MAX_LIVES } from '../game/state';
import type { GameState } from '../game/state';
import { drawingNode, el } from './dom';

export const PLACE_ID = 'place';

const heart = (full: boolean): string =>
  `<svg aria-hidden="true" data-heart="${full ? 'full' : 'empty'}" viewBox="0 0 24 22" width="18" height="17">` +
  `<path d="M12 20 Q2 12 2 7 Q2 2 7 2 Q10.500 2 12 5.500 Q13.500 2 17 2 Q22 2 22 7 Q22 12 12 20Z" fill="${full ? '#d9532f' : 'none'}" stroke="#14354a" stroke-width="2"/></svg>`;

function livesView(lives: number): HTMLElement {
  const hearts = Array.from({ length: MAX_LIVES }, (_, i) => drawingNode(heart(i < lives)));
  return el('span', { class: 'lives', role: 'img', 'aria-label': UI.lives(lives, MAX_LIVES) }, hearts);
}

/** The whole path as one row of steps, grouped by camp, and Pixel's lives. */
export function trailView({ levels, index, phase, lives }: GameState): HTMLElement {
  const done = phase === 'success' ? index + 1 : index;
  const camps = [...new Set(levels.map((l) => l.camp))];
  const steps = levels.map((level, i) => {
    const step = i < done ? 'done' : i === index ? 'here' : 'ahead';
    return { camp: level.camp, node: el('span', { 'data-step': step }) };
  });
  const groups = camps.map((camp) =>
    el('span', { 'data-camp': camp }, steps.filter((s) => s.camp === camp).map((s) => s.node)),
  );
  return el('div', { class: 'trail' }, [
    el('div', { class: 'trail-head' }, [
      el('span', { class: 'place', id: PLACE_ID }, [UI.place(index + 1, levels.length)]),
      livesView(lives),
    ]),
    el('span', { class: 'steps-row', 'aria-hidden': 'true' }, groups),
  ]);
}

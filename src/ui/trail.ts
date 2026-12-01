import { UI } from '../content/ui';
import type { GameState } from '../game/state';
import { el } from './dom';

export const PLACE_ID = 'place';

/** The whole path as one row of steps, grouped by camp. */
export function trailView({ levels, index, phase }: GameState): HTMLElement {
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
    el('span', { class: 'place', id: PLACE_ID }, [UI.place(index + 1, levels.length)]),
    el('span', { class: 'steps-row', 'aria-hidden': 'true' }, groups),
  ]);
}

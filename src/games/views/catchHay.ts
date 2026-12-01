import { goatInner } from '../../art/goat';
import { BREAKS } from '../../content/breaks';
import { el } from '../../ui/dom';
import { BALES, FIELD_HEIGHT, FIELD_WIDTH, newCatch, stepCatch } from '../catchHay';
import { startLoop } from '../loop';
import type { MiniGame } from '../types';
import { field, part, pressButton, tell, teller } from './parts';

const BALE =
  '<rect x="-14" y="-9" width="28" height="18" rx="4" fill="#e6b650" stroke="#7a5416" stroke-width="2.5"/><path d="M-14 -3 H14 M-14 4 H14" stroke="#a8772a" stroke-width="3"/>';
/** How long a press from a keyboard button or a screen reader moves the basket. */
const NUDGE_MS = 220;

export const catchHayGame: MiniGame = ({ rng, calm, end }) => {
  let state = newCatch(rng);
  let way = 0;
  let stop = (): void => undefined;
  let nudge: ReturnType<typeof setTimeout> | undefined;
  const picture = field(
    FIELD_WIDTH, FIELD_HEIGHT, BREAKS.valkey.title,
    `<rect width="${FIELD_WIDTH}" height="${FIELD_HEIGHT}" fill="#fdebc8"/><path d="M0 200 Q90 180 180 198 Q270 214 360 192 V220 H0Z" fill="#a9604e"/>` +
      state.bales.map((_, i) => `<g data-game="bale-${i}">${BALE}</g>`).join('') +
      `<g data-game="goat"><g transform="translate(-38 -62) scale(0.3)">${goatInner('happy')}</g></g>`,
  );
  const telling = teller();
  const go = (next: number): void => {
    clearTimeout(nudge);
    way = next;
  };
  const arrow = (label: string, face: string, next: number): HTMLButtonElement => {
    const node = pressButton({ label, key: `go-${label}`, face, className: 'arrow', onDown: () => go(next), onUp: () => go(0) });
    node.addEventListener('click', (e) => {
      if (e.detail !== 0) return;
      go(next);
      nudge = setTimeout(() => go(0), NUDGE_MS);
    });
    return node;
  };
  const left = arrow(BREAKS.arrows.left, '←', -1);
  const node = el('div', { class: 'mini-game' }, [picture, telling, el('div', { class: 'arrows' }, [left, arrow(BREAKS.arrows.right, '→', 1)])]);
  const wayOf = (key: string): number => (key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0);
  node.addEventListener('keydown', (e) => {
    if (!wayOf(e.key)) return;
    e.preventDefault();
    go(wayOf(e.key));
  });
  node.addEventListener('keyup', (e) => wayOf(e.key) === way && go(0));
  const letGo = (): void => go(0);
  window.addEventListener('blur', letGo);

  const draw = (): void => {
    part(picture, 'goat').setAttribute('transform', `translate(${Math.round(state.x)} 205)`);
    state.bales.forEach((b, i) => {
      const bale = part(picture, `bale-${i}`);
      bale.setAttribute('transform', `translate(${Math.round(b.x)} ${Math.round(b.y)})`);
      bale.setAttribute('opacity', b.done ? '0' : '1');
    });
    tell(telling, BREAKS.caught(state.caught, BALES - state.bales.filter((b) => b.done).length));
  };
  draw();
  return {
    node,
    start() {
      left.focus();
      stop = startLoop((seconds) => {
        state = stepCatch(state, seconds, way);
        draw();
        if (!state.over) return;
        stop();
        end(state.won);
      }, calm);
    },
    destroy() {
      clearTimeout(nudge);
      window.removeEventListener('blur', letGo);
      stop();
    },
  };
};

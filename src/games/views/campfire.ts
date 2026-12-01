import { goatInner } from '../../art/goat';
import { BREAKS } from '../../content/breaks';
import { el } from '../../ui/dom';
import { GOAT_X, JUMPS, newCampfire, stepCampfire } from '../campfire';
import { startLoop } from '../loop';
import type { MiniGame } from '../types';
import { field, part, pressButton, tell, teller } from './parts';

const GROUND = 180;
const FLAME =
  '<path d="M-15 0 Q-20 -18 -6 -28 Q-6 -18 0 -38 Q14 -22 10 -14 Q18 -20 15 0Z" fill="#e8663d"/><path d="M-7 0 Q-8 -12 0 -20 Q8 -10 7 0Z" fill="#ffd27a"/><path d="M-18 4 L18 -3 M-18 -3 L18 4" stroke="#5a3f2c" stroke-width="5" stroke-linecap="round"/>';

export const campfireGame: MiniGame = ({ rng, calm, end }) => {
  let state = newCampfire(rng);
  let jump = false;
  let stop = (): void => undefined;
  const fires = state.fires.map((_, i) => `<g data-game="fire-${i}">${FLAME}</g>`).join('');
  const picture = field(
    360, 220, BREAKS.linux.title,
    `<rect width="360" height="220" fill="#2e2850"/><circle cx="300" cy="46" r="20" fill="#ffe9ae"/><path d="M0 ${GROUND} H360 V220 H0Z" fill="#466356"/>${fires}` +
      `<g data-game="goat"><g transform="translate(-36 -70) scale(0.3)">${goatInner('ready')}</g></g>`,
  );
  const telling = teller();
  const onJump = (): void => {
    jump = true;
  };
  const button = pressButton({ label: BREAKS.jump, key: 'jump', onDown: onJump });
  const node = el('div', { class: 'mini-game' }, [picture, telling, button]);
  node.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    if (!e.repeat) onJump();
  });
  // Letting the space bar go must not press the button a second time.
  node.addEventListener('keyup', (e) => e.key === ' ' && e.preventDefault());

  const draw = (): void => {
    part(picture, 'goat').setAttribute('transform', `translate(${GOAT_X} ${GROUND - state.height})`);
    state.fires.forEach((f, i) => {
      const fire = part(picture, `fire-${i}`);
      fire.setAttribute('transform', `translate(${Math.round(f.x)} ${GROUND})`);
      fire.setAttribute('opacity', f.burned ? '0.45' : '1');
    });
    tell(telling, BREAKS.jumped(state.fires.filter((f) => f.passed).length, JUMPS, state.burns));
  };
  draw();
  return {
    node,
    start() {
      button.focus();
      stop = startLoop((seconds) => {
        state = stepCampfire(state, seconds, jump);
        jump = false;
        draw();
        if (!state.over) return;
        stop();
        end(state.won);
      }, calm);
    },
    destroy: () => stop(),
  };
};

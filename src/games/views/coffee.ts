import { BREAKS } from '../../content/breaks';
import { el } from '../../ui/dom';
import { isPerfect, markerAt, newTarget } from '../coffee';
import { startLoop } from '../loop';
import type { MiniGame } from '../types';
import { pressButton, tell, teller } from './parts';

const SWING = 2.1;
const CALM_SWING = 3.4;
const NEEDED = 2;
/** Long enough to lift the finger and read the last word. */
const LOOK_MS = 800;

export const coffeeGame: MiniGame = ({ rng, calm, end }) => {
  let step = 0;
  let perfect = 0;
  let seconds = 0;
  let target = newTarget(rng);
  let stop = (): void => undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const zone = el('span', { class: 'zone' });
  const marker = el('span', { class: 'marker' });
  const title = el('h2', {}, []);
  const telling = teller();
  const swing = calm ? CALM_SWING : SWING;

  const draw = (): void => {
    title.textContent = BREAKS.coffeeSteps[step] ?? '';
    zone.style.left = `${target.from * 100}%`;
    zone.style.width = `${(target.to - target.from) * 100}%`;
    marker.style.left = `${markerAt(seconds, swing) * 100}%`;
  };
  const press = (): void => {
    if (step >= BREAKS.coffeeSteps.length) return;
    const good = isPerfect(markerAt(seconds, swing), target);
    perfect += good ? 1 : 0;
    tell(telling, BREAKS.coffeeDone(BREAKS.coffeeSteps[step] ?? '', good));
    step += 1;
    seconds = 0;
    target = newTarget(rng);
    if (step < BREAKS.coffeeSteps.length) return draw();
    stop();
    timer = setTimeout(() => end(perfect >= NEEDED), LOOK_MS);
  };

  const button = pressButton({ label: BREAKS.stop, key: 'stop', onDown: press });
  const bar = el('div', { class: 'bar-game', 'aria-hidden': 'true' }, [zone, marker]);
  const node = el('div', { class: 'mini-game' }, [title, bar, telling, button]);
  node.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) press();
  });
  node.addEventListener('keyup', (e) => e.key === ' ' && e.preventDefault());
  draw();
  return {
    node,
    start() {
      button.focus();
      // The swing itself is already slower when calm.
      stop = startLoop((s) => {
        seconds += s;
        draw();
      }, false);
    },
    destroy() {
      clearTimeout(timer);
      stop();
    },
  };
};

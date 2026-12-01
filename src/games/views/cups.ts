import { BREAKS } from '../../content/breaks';
import { button, el } from '../../ui/dom';
import { applySwap, newCups, swaps } from '../cups';
import type { Swap } from '../cups';
import type { MiniGame } from '../types';
import { tellAgain, teller } from './parts';

const ROUNDS = [4, 6, 8] as const;
const NEEDED = 2;
const LOOK_MS = 1500;
const SWAP_MS = 520;
const CALM = 1.8;
const PLACES = [0, 1, 2] as const;

export const cupsGame: MiniGame = ({ rng, calm, end }) => {
  const slow = calm ? CALM : 1;
  let round = 0;
  let score = 0;
  let pebble = 0;
  /** Which place each cup stands at. */
  let places: readonly number[] = PLACES;
  let guessing = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const later = (ms: number, then: () => void): void => {
    timer = setTimeout(then, ms * slow);
  };

  const telling = teller();
  const pebbleNode = el('span', { class: 'pebble', 'aria-hidden': 'true' });
  const cups = PLACES.map((cup) => button({ label: '', key: `cup-${cup}`, className: 'cup', onPress: () => guess(cup) }));
  const table = el('div', { class: 'cups' }, [pebbleNode, ...cups]);
  table.style.setProperty('--swap', `${SWAP_MS * slow * 0.8}ms`);
  const next = button({ label: BREAKS.cupsNext, key: 'next-round', className: 'primary', onPress: () => startRound() });
  const node = el('div', { class: 'mini-game' }, [table, telling, next]);

  const draw = (shown: boolean): void => {
    cups.forEach((cup, i) => {
      const place = places[i] ?? 0;
      cup.style.setProperty('--place', String(place));
      cup.setAttribute('aria-label', BREAKS.cup[place] ?? '');
      cup.setAttribute('aria-disabled', String(!guessing));
      cup.classList.toggle('raised', shown && place === pebble);
    });
    pebbleNode.style.setProperty('--place', String(pebble));
    pebbleNode.hidden = !shown;
  };

  const run = (list: readonly Swap[]): void => {
    const [swap, ...rest] = list;
    if (!swap) {
      guessing = true;
      draw(false);
      telling.textContent = BREAKS.cupsAsk;
      cups[places.indexOf(0)]?.focus();
      return;
    }
    pebble = applySwap(pebble, swap);
    places = places.map((p) => applySwap(p, swap));
    tellAgain(telling, BREAKS.cupsSwap(BREAKS.cup[swap[0]] ?? '', BREAKS.cup[swap[1]] ?? ''));
    draw(false);
    later(SWAP_MS, () => run(rest));
  };

  const startRound = (): void => {
    next.hidden = true;
    guessing = false;
    pebble = newCups(rng);
    draw(true);
    telling.textContent = BREAKS.cupsWatch(BREAKS.cup[pebble] ?? '');
    later(LOOK_MS, () => run(swaps(ROUNDS[round] ?? 4, rng)));
  };

  const guess = (cup: number): void => {
    if (!guessing) return;
    guessing = false;
    const found = places[cup] === pebble;
    score += found ? 1 : 0;
    round += 1;
    draw(true);
    telling.textContent = BREAKS.cupsRound(found, score);
    if (round === ROUNDS.length) return later(LOOK_MS, () => end(score >= NEEDED));
    next.hidden = false;
    next.focus();
  };

  const start = (): void => {
    node.focus();
    startRound();
  };
  return { node, start, destroy: () => clearTimeout(timer) };
};

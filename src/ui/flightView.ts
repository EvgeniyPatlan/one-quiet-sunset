import { UI } from '../content/ui';
import type { GameState } from '../game/state';
import { button, el } from './dom';
import { LIFT_MS, liftView } from './routeView';

export interface FlightView {
  readonly node: HTMLElement;
  destroy(): void;
}

/** Pixel is carried over the whole mountain, to the very end. */
export function flightView(s: GameState, fromIndex: number, onDone: () => void): FlightView {
  const destroy = (): void => clearTimeout(timer);
  const land = (): void => {
    destroy();
    onDone();
  };
  const timer = setTimeout(land, LIFT_MS);
  const node = el('main', { class: 'game' }, [
    el('div', { class: 'stage mapping', 'data-ledge': '0' }, [el('div', { class: 'world' }, [liftView(s, fromIndex)])]),
    el('section', { class: 'panel', tabindex: '-1', 'data-key': 'summit' }, [
      el('h1', {}, [UI.flight]),
      el('p', {}, [UI.notices.lift]),
      button({ label: UI.land, key: 'land', className: 'primary', onPress: land }),
    ]),
  ]);
  return { node, destroy };
}

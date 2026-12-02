import { campScene } from '../art/camps';
import { UI } from '../content/ui';
import type { GameState } from '../game/state';
import { button, el } from './dom';
import type { FlightView } from './flightView';
import { dashView } from './routeView';
import { picture } from './storyView';

/** Long enough for the pack, then the cap, to go on. */
export const DRESS_MS = 2400;
export const DASH_MS = 2400;

/** Pixel puts on the gear piece by piece, then runs up the road to the level it is on now. */
export function gearView(s: GameState, fromIndex: number, onDone: () => void): FlightView {
  const camp = (s.levels[fromIndex] ?? s.levels[s.index]!).camp;
  const dressing = picture('happy', campScene(camp, 0, 0.5), true);
  dressing.classList.add('dressing');
  let timer: ReturnType<typeof setTimeout>;
  const destroy = (): void => clearTimeout(timer);
  const land = (): void => {
    destroy();
    onDone();
  };
  const run = (): void => {
    const road = el('div', { class: 'stage mapping dashing', 'data-ledge': '0' }, [el('div', { class: 'world' }, [dashView(s, fromIndex, DASH_MS)])]);
    dressing.replaceWith(road);
    timer = setTimeout(land, DASH_MS);
  };
  timer = setTimeout(fromIndex < s.index ? run : land, DRESS_MS);
  const node = el('main', { class: 'game' }, [
    dressing,
    el('section', { class: 'panel', tabindex: '-1', 'data-key': 'gear' }, [
      el('h1', { tabindex: '-1', 'data-key': 'gear-heading' }, [UI.gearUp]),
      el('p', {}, [UI.notices.gear]),
      button({ label: UI.land, key: 'land', className: 'primary', onPress: land }),
    ]),
  ]);
  return { node, destroy };
}

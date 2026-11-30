import { sunsetScene } from '../art/scenes';
import { UI } from '../content/ui';
import type { GameState } from '../game/state';
import { button, drawingNode, el } from './dom';

export function summitView(s: GameState, onAgain: () => void): HTMLElement {
  const worst = s.disasters.at(-1);
  const lines = [UI.hayLeft(s.hayLeftTotal), ...(worst ? [UI.funniest(worst)] : [])];
  return el('main', { class: 'summit' }, [
    el('div', { class: 'world' }, [drawingNode(sunsetScene(s.hayLeftTotal, s.levels.length))]),
    el('section', { class: 'card', tabindex: '-1', 'data-key': 'summit' }, [
      el('h1', {}, [UI.finalLine(s.levels.length)]),
      ...lines.map((l) => el('p', {}, [l])),
      button({ label: UI.again, key: 'again', className: 'again', onPress: onAgain }),
    ]),
  ]);
}

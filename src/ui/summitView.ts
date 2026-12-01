import { sunsetScene } from '../art/scenes';
import { UI } from '../content/ui';
import type { GameState } from '../game/state';
import { button, drawingNode, el } from './dom';

export function summitView(s: GameState, onAgain: () => void, company = ''): HTMLElement {
  const worst = s.disasters.at(-1);
  const lines = [UI.hayLeft(s.hayLeftTotal), ...(worst ? [UI.funniest(worst)] : [])];
  return el('main', { class: 'summit' }, [
    el('div', { class: 'world' }, [drawingNode(sunsetScene(s.hayLeftTotal, s.passed, company))]),
    el('section', { class: 'card', tabindex: '-1', 'data-key': 'summit' }, [
      el('h1', {}, [UI.finalLine(s.passed)]),
      ...lines.map((l) => el('p', {}, [l])),
      el('p', { 'data-part': 'beep', 'aria-live': 'polite' }),
      button({ label: UI.again, key: 'again', className: 'again', onPress: onAgain }),
    ]),
  ]);
}

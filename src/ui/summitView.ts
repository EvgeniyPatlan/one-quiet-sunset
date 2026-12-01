import { sunsetScene } from '../art/scenes';
import { STORY } from '../content/story';
import { UI } from '../content/ui';
import { SUMMIT_HEIGHT } from '../game/state';
import type { GameState } from '../game/state';
import { button, drawingNode, el } from './dom';

export function summitView(s: GameState, onAgain: () => void, company = '', onChange?: () => void): HTMLElement {
  const worst = s.disasters.at(-1);
  const lines = [UI.summitHeight(UI.height(SUMMIT_HEIGHT)), UI.hayLeft(s.hayLeftTotal), ...(worst ? [UI.funniest(worst)] : [])];
  return el('main', { class: 'summit' }, [
    el('div', { class: 'world' }, [drawingNode(sunsetScene(s.hayLeftTotal, s.passed, company, s.geared))]),
    el('section', { class: 'card', tabindex: '-1', 'data-key': 'summit' }, [
      el('h1', {}, [UI.finalLine(s.passed)]),
      ...lines.map((l) => el('p', {}, [l])),
      el('p', { 'data-part': 'beep', 'aria-live': 'polite' }),
      button({ label: UI.again, key: 'again', className: 'again', onPress: onAgain }),
      ...(onChange ? [button({ label: STORY.route.change, key: 'change', className: 'again', onPress: onChange })] : []),
    ]),
  ]);
}

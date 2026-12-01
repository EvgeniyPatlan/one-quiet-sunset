import { UI } from '../content/ui';
import type { Sound } from '../sound/sound';
import { drawingNode, el } from './dom';

const SPEAKER =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path d="M3 9 H8 L14 4 V20 L8 15 H3Z" fill="currentColor"/>' +
  '<path class="waves" d="M17 8 Q20 12 17 16 M19.5 5.5 Q24 12 19.5 18.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
  '<path class="slash" d="M17 9 L23 15 M23 9 L17 15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

export function soundButton(sound: Sound): HTMLElement {
  const node = el('button', { type: 'button', class: 'sound', 'data-key': 'sound', 'aria-label': UI.sound, title: UI.sound });
  const show = (): void => node.setAttribute('aria-pressed', String(sound.isOn()));
  node.append(drawingNode(SPEAKER));
  node.addEventListener('click', () => {
    sound.toggle();
    show();
    // A short answer, so the player hears that it works.
    sound.play('munch');
  });
  show();
  return node;
}

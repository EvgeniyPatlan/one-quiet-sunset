import { drawingNode, el } from '../../ui/dom';

/** A drawing that the game changes as it goes. */
export function field(width: number, height: number, label: string, inner: string): SVGElement {
  return drawingNode(
    `<svg role="img" aria-label="${label}" class="field" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`,
  ) as SVGElement;
}

export const part = (root: Element, name: string): Element => {
  const found = root.querySelector(`[data-game="${name}"]`);
  if (!found) throw new Error(`No part "${name}"`);
  return found;
};

/** Says what happens in words, for players who cannot see it. */
export const teller = (): HTMLElement => el('p', { class: 'telling', 'aria-live': 'polite' });

/** Only changes the text when it is new, so it is not read out again and again. */
export function tell(node: HTMLElement, text: string): void {
  if (node.textContent !== text) node.textContent = text;
}

/** Also says a line that repeats the last one: the change is invisible, but it is heard. */
export function tellAgain(node: HTMLElement, text: string): void {
  node.textContent = node.textContent === text ? `${text}\u00a0` : text;
}

interface PressOptions {
  readonly label: string;
  readonly key: string;
  readonly onDown: () => void;
  readonly onUp?: () => void;
  readonly className?: string;
  readonly face?: string;
}

/** Reacts to the press itself, not to letting go, and to assistive technology too. */
export function pressButton({ label, key, onDown, onUp, className, face }: PressOptions): HTMLButtonElement {
  const node = el('button', { type: 'button', class: className ?? 'primary', 'data-key': key, 'aria-label': face ? label : undefined }, [face ?? label]);
  node.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    node.focus();
    onDown();
  });
  for (const end of ['pointerup', 'pointercancel', 'pointerleave']) node.addEventListener(end, () => onUp?.());
  node.addEventListener('click', (e) => {
    // A real press was already handled above. This one comes from a keyboard or a screen reader.
    if (e.detail !== 0) return;
    onDown();
    onUp?.();
  });
  return node;
}

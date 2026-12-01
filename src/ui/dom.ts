type Props = Partial<Record<string, string>>;

/** Builds an element. Text is always set as text, never as markup. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  children: readonly (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value !== undefined) node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

interface ButtonOptions {
  readonly label: string;
  readonly key: string;
  readonly onPress: () => void;
  readonly className?: string;
  readonly disabled?: boolean;
  /** Used up: does nothing, but keeps keyboard focus, unlike disabled. */
  readonly spent?: boolean;
  readonly pressed?: boolean;
  /** The id of a note about this button. */
  readonly describedBy?: string;
}

/** `key` lets focus return to the same control after a redraw. */
export function button({ label, key, onPress, className, disabled, spent, pressed, describedBy }: ButtonOptions): HTMLButtonElement {
  const node = el(
    'button',
    {
      type: 'button',
      class: className,
      'data-key': key,
      'aria-disabled': spent ? 'true' : undefined,
      'aria-describedby': describedBy,
      'aria-pressed': pressed === undefined ? undefined : String(pressed),
    },
    [label],
  );
  node.disabled = disabled ?? false;
  node.addEventListener('click', onPress);
  return node;
}

/** Turns one of our own drawings into an element. Only ever pass markup from src/art. */
export function drawingNode(svg: string): Element {
  const holder = document.createElement('template');
  holder.innerHTML = svg;
  const node = holder.content.firstElementChild;
  if (!node) throw new Error('Drawing has no element');
  return node;
}

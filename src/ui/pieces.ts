import { UI } from '../content/ui';
import { button, el } from './dom';

export type Order = readonly number[];

const DRAG_THRESHOLD = 8;

export const removePiece = (order: Order, id: number): Order => order.filter((x) => x !== id);

/** Moves a piece into the gap before position `gap` of the current order, or last without one. */
export function dropPiece(order: Order, id: number, gap: number | undefined): Order {
  const at = gap ?? order.length;
  return [...removePiece(order.slice(0, at), id), id, ...removePiece(order.slice(at), id)];
}

interface PiecesProps {
  readonly texts: readonly string[];
  readonly order: Order;
  readonly onChange: (order: Order) => void;
  /** A numbered list, top to bottom. */
  readonly steps?: boolean;
}

function dropTarget(e: PointerEvent, vertical: boolean): { zone?: string; gap?: number } {
  const under = document.elementFromPoint(e.clientX, e.clientY);
  const zone = under?.closest<HTMLElement>('[data-zone]')?.dataset['zone'];
  const piece = under?.closest<HTMLElement>('[data-slot]');
  if (!piece) return { zone };
  const { left, width, top, height } = piece.getBoundingClientRect();
  const past = vertical ? e.clientY > top + height / 2 : e.clientX > left + width / 2;
  const after = past ? 1 : 0;
  return { zone, gap: Number(piece.dataset['slot']) + after };
}

/** Mouse and pen dragging. Touch players tap, so that swiping still scrolls the page. */
export function makeDraggable(node: HTMLElement, onDrop: (e: PointerEvent) => void): void {
  node.addEventListener('pointerdown', (down) => {
    if (down.pointerType === 'touch' || down.button !== 0) return;
    let dragging = false;
    const move = (e: PointerEvent): void => {
      const [dx, dy] = [e.clientX - down.clientX, e.clientY - down.clientY];
      dragging ||= Math.hypot(dx, dy) > DRAG_THRESHOLD;
      if (!dragging) return;
      node.classList.add('dragging');
      node.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    const stop = (e: PointerEvent): void => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      if (!dragging) return;
      node.style.transform = '';
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
      // A redraw during the drag means this piece, and what it knows, is out of date.
      if (e.type === 'pointerup' && node.isConnected) onDrop(e);
      node.classList.remove('dragging');
    };
    const swallow = (e: Event): void => e.stopPropagation();
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  });
}

export function piecesView({ texts, order, onChange, steps = false }: PiecesProps): HTMLElement {
  const piece = (id: number, slot?: number): HTMLElement => {
    const placed = slot !== undefined;
    const node = button({
      label: steps && placed ? UI.step(slot + 1, texts[id] ?? '') : (texts[id] ?? ''),
      key: `piece-${id}`,
      className: 'piece',
      onPress: () => onChange(placed ? removePiece(order, id) : [...order, id]),
    });
    if (placed) node.dataset['slot'] = String(slot);
    makeDraggable(node, (e) => {
      const target = dropTarget(e, steps);
      if (target.zone === 'answer') onChange(dropPiece(order, id, target.gap));
      else if (placed) onChange(removePiece(order, id));
    });
    return node;
  };
  const bank = texts.map((_, id) => id).filter((id) => !order.includes(id));
  const answer = order.length > 0 ? order.map((id, slot) => piece(id, slot)) : [steps ? UI.stepsEmpty : UI.answerEmpty];
  return el('div', { class: 'pieces' }, [
    el('div', { class: steps ? 'answer steps' : 'answer', 'data-zone': 'answer', role: 'group', 'aria-label': UI.answerLabel }, answer),
    el('div', { class: 'bank', 'data-zone': 'bank', role: 'group', 'aria-label': UI.bankLabel }, bank.map((id) => piece(id))),
  ]);
}

import { UI } from '../content/ui';
import { button, el } from './dom';
import { placePick } from './draft';
import type { Draft } from './draft';
import { makeDraggable } from './pieces';

interface MatchProps {
  readonly lefts: readonly string[];
  readonly draft: Draft;
  readonly onChange: (draft: Draft) => void;
}

function rowUnder(e: PointerEvent): number | undefined {
  const row = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-row]');
  return row ? Number(row.dataset['row']) : undefined;
}

export function matchView({ lefts, draft, onChange }: MatchProps): HTMLElement {
  const { texts, picks, row: chosen } = draft;
  const place = (id: number, row: number | undefined): void =>
    onChange({ ...draft, picks: placePick(picks, row, id), row: undefined });
  const takeBack = (row: number): void =>
    onChange({ ...draft, picks: picks.map((pick, i) => (i === row ? undefined : pick)), row });

  const draggable = (node: HTMLElement, id: number, from?: number): void =>
    makeDraggable(node, (e) => {
      const row = rowUnder(e);
      if (row !== undefined) place(id, row);
      else if (from !== undefined) takeBack(from);
    });

  const slot = (left: string, row: number): HTMLElement => {
    const id = picks[row];
    if (id === undefined) {
      const press = (): void => onChange({ ...draft, row: chosen === row ? undefined : row });
      return button({ label: UI.emptyRow(left), key: `row-${row}`, className: 'slot', pressed: chosen === row, onPress: press });
    }
    const label = UI.filledRow(left, texts[id] ?? '');
    const node = button({ label, key: `piece-${id}`, className: 'slot filled', onPress: () => takeBack(row) });
    draggable(node, id, row);
    return node;
  };

  const rows = lefts.map((left, row) => el('li', { 'data-row': String(row) }, [slot(left, row)]));
  const bank = texts
    .map((_, id) => id)
    .filter((id) => !picks.includes(id))
    .map((id) => {
      const node = button({ label: texts[id] ?? '', key: `piece-${id}`, className: 'piece', onPress: () => place(id, chosen) });
      draggable(node, id);
      return node;
    });
  return el('div', { class: 'pieces' }, [
    el('ul', { class: 'rows', 'aria-label': UI.answerLabel }, rows),
    el('div', { class: 'bank', role: 'group', 'aria-label': UI.bankLabel }, bank),
  ]);
}

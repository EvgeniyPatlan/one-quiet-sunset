import { STORY } from '../content/story';
import { UI } from '../content/ui';
import { CHOICE, LENGTHS } from '../game/draw';
import type { Choice } from '../game/draw';
import { el } from './dom';

interface ChooserOptions {
  readonly choice: Choice;
  readonly onChange: (choice: Choice) => void;
}

export const questionsIn = ({ perCamp, camps }: Choice): number => perCamp * camps.length;

function option(type: 'radio' | 'checkbox', label: string, checked: boolean, onPick: (on: boolean) => void, note?: string): HTMLElement {
  const input = el('input', { type, ...(type === 'radio' ? { name: 'route-length' } : {}) });
  input.checked = checked;
  input.addEventListener('change', () => onPick(input.checked));
  return el('label', { class: 'pick' }, [input, el('span', {}, [label]), ...(note ? [el('small', {}, [note])] : [])]);
}

/** Length and camps. Says at once how many questions that is. */
export function routeChooser({ choice: first, onChange }: ChooserOptions): HTMLElement {
  let choice = first;
  const total = el('p', { class: 'task', 'aria-live': 'polite' });
  const tell = (): void => {
    const n = questionsIn(choice);
    total.textContent = n === 0 ? STORY.route.none : STORY.route.total(n);
  };
  const change = (next: Choice): void => {
    choice = next;
    tell();
    onChange(choice);
  };
  const lengths = LENGTHS.map((n) =>
    option('radio', STORY.route.lengths[n], choice.perCamp === n, () => change({ ...choice, perCamp: n }), STORY.route.count(n)),
  );
  const camps = CHOICE.camps.map((camp) =>
    option('checkbox', UI.camps[camp].name, choice.camps.includes(camp), (on) =>
      change({ ...choice, camps: CHOICE.camps.filter((c) => (c === camp ? on : choice.camps.includes(c))) }),
    ),
  );
  tell();
  return el('div', { class: 'chooser' }, [
    el('fieldset', {}, [el('legend', {}, [STORY.route.length]), el('div', { class: 'picks' }, lengths)]),
    el('fieldset', {}, [el('legend', {}, [STORY.route.camps]), el('div', { class: 'picks' }, camps)]),
    total,
  ]);
}

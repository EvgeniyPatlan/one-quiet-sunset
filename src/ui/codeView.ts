import { UI } from '../content/ui';
import type { GameState } from '../game/state';
import { button, el } from './dom';

/** A typed box rather than hidden key presses, so it works on phones and beside typing levels. */
export function codeView(s: GameState, onCode: (code: string) => void): HTMLElement {
  const input = el('input', {
    type: 'text',
    'data-key': 'code',
    'aria-label': UI.codeLabel,
    autocomplete: 'off',
    autocapitalize: 'characters',
    spellcheck: 'false',
    maxlength: '20',
  });
  const submit = button({ label: UI.codeSubmit, key: 'code-submit', className: 'quiet', onPress: () => undefined });
  submit.type = 'submit';
  const form = el('form', { class: 'code-form' }, [input, submit]);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    onCode(input.value);
  });
  return el('div', { class: 'code' }, [form, ...(s.notice ? [el('p', { class: 'notice' }, [UI.notices[s.notice]])] : [])]);
}

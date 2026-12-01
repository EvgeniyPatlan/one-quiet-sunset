import { UI } from '../content/ui';
import { el } from './dom';

interface TypingProps {
  readonly text: string;
  /** SQL gets several lines, and Ctrl or Cmd with Enter submits it. */
  readonly several: boolean;
  readonly readOnly: boolean;
  readonly onText: (text: string) => void;
  readonly onSubmit: () => void;
}

const MAX_LENGTH = '1000';
/** Safari reports the Enter that ends a composed word only this way. */
const COMPOSING = 229;
const SQL_ROWS = '3';

export function typingView({ text, several, readOnly, onText, onSubmit }: TypingProps): HTMLElement {
  const props = {
    class: 'typing',
    'data-key': 'text',
    'aria-label': UI.answerLabel,
    autocomplete: 'off',
    autocapitalize: 'off',
    autocorrect: 'off',
    spellcheck: 'false',
    maxlength: MAX_LENGTH,
    placeholder: several ? UI.sqlPlaceholder : UI.commandPlaceholder,
  };
  const field = several ? el('textarea', { ...props, rows: SQL_ROWS }) : el('input', { ...props, type: 'text' });
  field.value = text;
  field.readOnly = readOnly;
  field.addEventListener('input', () => onText(field.value));
  field.addEventListener('keydown', (e) => {
    if (!(e instanceof KeyboardEvent) || e.key !== 'Enter' || e.isComposing || e.keyCode === COMPOSING) return;
    if (several && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    onSubmit();
  });
  return field;
}

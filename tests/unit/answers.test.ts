import { LEVELS } from '../../src/content';
import { UI } from '../../src/content/ui';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;

let root: HTMLElement;
let app: AppHandle;

function mount(...ids: string[]): void {
  root = document.createElement('div');
  document.body.replaceChildren(root);
  app = mountApp(root, { levels: ids.map(byId), rng: () => 0.5 });
}
const labels = (): string[] => [...root.querySelectorAll('button')].map((b) => b.textContent ?? '');
function button(label: string): HTMLButtonElement {
  const found = [...root.querySelectorAll('button')].find((b) => b.textContent === label);
  if (!found) throw new Error(`No button "${label}" among: ${labels().join(' | ')}`);
  return found;
}
const press = (...names: string[]): void => names.forEach((n) => button(n).click());
const field = () => root.querySelector<HTMLInputElement | HTMLTextAreaElement>('[data-key="text"]')!;
function type(text: string): void {
  field().value = text;
  field().dispatchEvent(new Event('input', { bubbles: true }));
}
const key = (init: KeyboardEventInit): void => {
  field().dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
};
const announced = () => root.querySelector('[data-part="announcer"]')!.textContent;
afterEach(() => app.destroy());

describe('typing', () => {
  test('enables the button without replacing the field', () => {
    mount('L2');
    const before = field();
    expect(button('Try the fix').disabled).toBe(true);
    type('lsof +L1');
    expect(button('Try the fix').disabled).toBe(false);
    expect(field()).toBe(before);
    type('  ');
    expect(button('Try the fix').disabled).toBe(true);
  });

  test('text survives eating hay', () => {
    mount('L2');
    type('lsof');
    press('Eat hay (3 left)');
    expect(field().value).toBe('lsof');
    expect(button('Try the fix').disabled).toBe(false);
  });

  test('the caret survives a redraw', () => {
    mount('L2');
    type('lsof +L1');
    field().focus();
    field().setSelectionRange(2, 4);
    app.dispatch({ type: 'hay' });
    expect(document.activeElement).toBe(field());
    expect([field().selectionStart, field().selectionEnd]).toEqual([2, 4]);
  });

  test('Enter submits a command, but not while a word is being composed', () => {
    mount('L2');
    type('lsof +L1');
    key({ key: 'Enter', isComposing: true });
    expect(app.getState().phase).toBe('playing');
    key({ key: 'Enter' });
    expect(app.getState().phase).toBe('success');
  });

  test('Enter on an empty field does nothing', () => {
    mount('L2');
    key({ key: 'Enter' });
    expect(app.getState().phase).toBe('playing');
  });

  test('SQL gets several lines, and plain Enter is a new line', () => {
    mount('P1');
    expect(field().tagName).toBe('TEXTAREA');
    type('SELECT 1');
    key({ key: 'Enter' });
    expect(app.getState().phase).toBe('playing');
  });

  test('the field is labelled, limited and left alone by phone keyboards', () => {
    mount('L2');
    for (const [name, value] of Object.entries({
      'aria-label': UI.answerLabel, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', maxlength: '1000',
    })) expect(field().getAttribute(name)).toBe(value);
  });

  test('a command that is not understood is neutral and is announced each time', () => {
    mount('L2');
    type('hello');
    press('Try the fix');
    expect(root.querySelector('.again-note')!.textContent).toBe(UI.unknownCommand);
    expect(field().value).toBe('hello');
    expect(root.querySelector('[data-part="goat"]')!.getAttribute('data-pose')).toBe('ready');
    const first = announced();
    expect(first).toContain(UI.unknownCommand);
    press('Try the fix');
    expect(announced()).toContain(UI.unknownCommand);
    expect(announced()).not.toBe(first);
    type('lsof +L1');
    press('Try the fix');
    expect(app.getState().phase).toBe('success');
  });

  test('typed text is never read as markup', () => {
    mount('L2');
    type('<img src=x>');
    press('Try the fix');
    expect(root.querySelector('.panel img')).toBeNull();
  });
});

describe('order', () => {
  const STEPS = ['does the name resolve', 'is there a route to the address', 'is the port open', 'does the login work'];

  test('steps are numbered as they are placed, and all must be placed', () => {
    mount('N1');
    press(...STEPS.slice(0, 3));
    expect(labels()).toContain('1. does the name resolve');
    expect(button('Try the fix').disabled).toBe(true);
    press(STEPS[3]!, 'Try the fix');
    expect(app.getState().phase).toBe('success');
  });

  test('a placed step can be taken back', () => {
    mount('N1');
    press(STEPS[2]!, '1. is the port open');
    expect(labels()).toContain('is the port open');
  });
});

describe('match', () => {
  test('pieces fill the first empty row, and a filled row gives its piece back', () => {
    mount('V5');
    press('sorted set');
    expect(labels()).toContain('leaderboard: sorted set');
    press('leaderboard: sorted set');
    expect(labels()).toContain('sorted set');
    expect(button(UI.emptyRow('leaderboard')).getAttribute('aria-pressed')).toBe('true');
  });

  test('a chosen row gets the next piece', () => {
    mount('V5');
    press(UI.emptyRow('goat profile fields'));
    button('hash').focus();
    press('hash');
    expect(labels()).toContain('goat profile fields: hash');
    expect(document.activeElement?.textContent).toBe('goat profile fields: hash');
  });

  test('the right pairs pass', () => {
    mount('V5');
    press('sorted set', 'stream', 'HyperLogLog');
    expect(button('Try the fix').disabled).toBe(true);
    press('hash', 'Try the fix');
    expect(app.getState().phase).toBe('success');
  });
});

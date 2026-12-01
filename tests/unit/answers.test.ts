import { LEVELS } from '../../src/content';
import { UI } from '../../src/content/ui';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';
import type { SqlOutcome } from '../../src/game/sqlJudge';
import type { SqlRunner } from '../../src/sql/runner';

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

  test('the caret survives pressing another control', () => {
    mount('L2');
    type('lsof +L1');
    field().focus();
    field().setSelectionRange(2, 4);
    button('Eat hay (3 left)').focus();
    press('Eat hay (3 left)');
    expect([field().selectionStart, field().selectionEnd]).toEqual([2, 4]);
    expect(document.activeElement?.textContent).toBe('Eat hay (2 left)');
  });

  test('the Enter that Safari sends to finish a composed word does not submit', () => {
    mount('L2');
    type('lsof +L1');
    const e = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
    Object.defineProperty(e, 'keyCode', { value: 229 });
    field().dispatchEvent(e);
    expect(app.getState().phase).toBe('playing');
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

describe('SQL', () => {
  const PASS: SqlOutcome = { kind: 'rows', columns: 1, count: 2, rows: [['Nub'], ['Bramble']] };
  let warmed: number;
  let asked: string[];
  let answers: ((o: SqlOutcome) => void)[];
  let fails: (() => void)[];
  let ready = true;

  function mountSql(...ids: string[]): void {
    [warmed, asked, answers, fails] = [0, [], [], []];
    const runner: SqlRunner = {
      warm: () => { warmed++; },
      rest: () => undefined,
      isReady: () => ready,
      run: (sql) => {
        asked = [...asked, sql];
        return new Promise((resolve, reject) => {
          answers = [...answers, resolve];
          fails = [...fails, () => reject(new Error('broken'))];
        });
      },
      destroy: () => undefined,
    };
    root = document.createElement('div');
    document.body.replaceChildren(root);
    app = mountApp(root, { levels: ids.map(byId), rng: () => 0.5, runner });
  }
  const settle = async (o: SqlOutcome, n = answers.length - 1): Promise<void> => {
    answers[n]!(o);
    await new Promise((r) => setTimeout(r, 0));
  };

  test('Postgres is warmed only when a level needs it', () => {
    mountSql('L2', 'P2');
    expect(warmed).toBe(0);
    app.destroy();
    mountSql('L2', 'P1');
    expect(warmed).toBe(1);
  });

  test('one press, one query, one verdict', async () => {
    mountSql('P1');
    type('SELECT x');
    field().focus();
    key({ key: 'Enter', ctrlKey: true });
    key({ key: 'Enter', ctrlKey: true });
    expect(asked).toEqual(['SELECT x']);
    expect(root.querySelector('.panel')!.textContent).toContain(UI.checking);
    expect(announced()).toBe(UI.checking);
    expect(field().readOnly).toBe(true);
    expect(document.activeElement).toBe(field());
    await settle(PASS);
    expect(app.getState().phase).toBe('success');
    expect(document.activeElement?.getAttribute('data-key')).toBe('status');
  });

  test('a press on the button ends with focus on the text after try again', async () => {
    mountSql('P1');
    type('SELECT nam');
    button('Try the fix').focus();
    press('Try the fix');
    await settle({ kind: 'error', message: 'column "nam" does not exist' });
    expect(app.getState().phase).toBe('playing');
    expect(field().value).toBe('SELECT nam');
    expect(field().readOnly).toBe(false);
    expect(document.activeElement).toBe(field());
    expect(root.querySelector('.again-note')!.textContent).toContain('column "nam" does not exist');
    expect(announced()).toContain('column "nam" does not exist');
  });

  test('while Postgres is still loading, the player is told so', async () => {
    mountSql('P1');
    ready = false;
    type('SELECT x');
    press('Try the fix');
    expect(root.querySelector('.again-note')!.textContent).toBe(UI.loading);
    expect(announced()).toBe(UI.loading);
    ready = true;
    await settle(PASS);
    expect(app.getState().phase).toBe('success');
  });

  test('the player can stop waiting, and a late result no longer counts', async () => {
    mountSql('P1');
    ready = false;
    type('SELECT x');
    press('Try the fix', UI.stopWaiting);
    expect(app.getState()).toMatchObject({ phase: 'playing', tries: 0, lives: 5 });
    expect(field().value).toBe('SELECT x');
    expect(document.activeElement).toBe(field());
    expect(root.querySelector('.again-note')!.textContent).toBe(UI.stoppedWaiting);
    ready = true;
    await settle(PASS);
    expect(app.getState().phase).toBe('playing');
    press('Eat hay (3 left)');
    expect(app.getState().hayUsed).toBe(1);
  });

  test('a broken run falls back to the reference answer', async () => {
    mountSql('P1');
    type('select name from goats where lunch is null');
    press('Try the fix');
    fails[0]!();
    await new Promise((r) => setTimeout(r, 0));
    expect(app.getState().phase).toBe('success');
  });

  test('without any runner the reference answer still passes', async () => {
    mount('P1');
    type('SELECT name FROM goats WHERE lunch IS NULL');
    press('Try the fix');
    await new Promise((r) => setTimeout(r, 0));
    expect(app.getState().phase).toBe('success');
  });

  test('a late result after a new climb or the end is ignored', async () => {
    mountSql('P1');
    type('SELECT x');
    press('Try the fix');
    await settle(PASS);
    press('Climb on', 'Climb again');
    expect(app.getState()).toMatchObject({ phase: 'playing', run: 1 });
    type('SELECT y');
    press('Try the fix');
    expect(app.getState().run).toBe(2);
    app.destroy();
    await settle(PASS);
    expect(app.getState().phase).toBe('checking');
  });
});

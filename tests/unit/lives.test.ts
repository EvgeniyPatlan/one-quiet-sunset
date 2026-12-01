import { LEVELS } from '../../src/content';
import { STORY } from '../../src/content/story';
import { UI } from '../../src/content/ui';
import { loadGame, saveGame } from '../../src/game/save';
import type { Store } from '../../src/game/save';
import { ATTEMPTS, MAX_LIVES, newGame, reduce } from '../../src/game/state';
import type { Action, GameState } from '../../src/game/state';
import { soundFor } from '../../src/sound/sound';
import { localCodes } from './localCodes';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;
const climb = ['M2', 'M6', 'P2', 'P4', 'P6'].map(byId);
const RIGHT: Action = { type: 'submit', submission: { kind: 'choice', index: 0 } };
const WRONG: Action = { type: 'submit', submission: { kind: 'choice', index: 1 } };
const NEXT: Action = { type: 'continue' };
const play = (s: GameState, ...actions: Action[]): GameState => actions.reduce(reduce, s);
const times = (n: number, ...a: Action[]): Action[] => Array.from({ length: n }, () => a).flat();
const start = () => newGame(climb);
const inPostgres = () => play(start(), { type: 'hay' }, RIGHT, NEXT, RIGHT, NEXT);

test('a climb starts with every life and every attempt', () => {
  expect(start()).toMatchObject({ lives: MAX_LIVES, tries: 0 });
  expect([MAX_LIVES, ATTEMPTS]).toEqual([5, 3]);
});

test('a wrong answer uses an attempt, and the third one costs a life', () => {
  expect(play(start(), WRONG)).toMatchObject({ tries: 1, lives: 5 });
  expect(play(start(), ...times(2, WRONG, NEXT))).toMatchObject({ tries: 2, lives: 5 });
  const lost = play(start(), ...times(2, WRONG, NEXT), WRONG);
  expect(lost).toMatchObject({ phase: 'disaster', tries: 3, lives: 4 });
  expect(play(lost, NEXT)).toMatchObject({ phase: 'playing', index: 0, tries: 0, lives: 4 });
});

test('a new question has all its attempts', () => {
  expect(play(start(), WRONG, NEXT, RIGHT, NEXT)).toMatchObject({ index: 1, tries: 0 });
});

test('try again, fainting and hay cost nothing', () => {
  const l2 = newGame([byId('L2')]);
  expect(play(l2, { type: 'submit', submission: { kind: 'command', text: 'hello' } }, { type: 'hay' })).toMatchObject({ tries: 0, lives: 5 });
  expect(play(newGame([byId('M6')]), ...times(31, { type: 'tick' }))).toMatchObject({ faints: 1, tries: 0, lives: 5 });
});

test('with no lives left Pixel goes back to the start of the camp, whole again', () => {
  const deep = play(inPostgres(), RIGHT, NEXT);
  expect(deep).toMatchObject({ index: 3, passed: 3, hayLeftTotal: 8 });
  const out = play(deep, ...times(15, WRONG, NEXT).slice(0, -1));
  expect(out).toMatchObject({ phase: 'disaster', lives: 0, index: 3 });
  expect(play(out, NEXT)).toMatchObject({ phase: 'playing', index: 2, lives: 5, tries: 0, hayUsed: 0, passed: 2, hayLeftTotal: 5 });
});

test('replaying a camp does not count its levels or hay twice', () => {
  const back = play(inPostgres(), RIGHT, NEXT, ...times(15, WRONG, NEXT));
  const done = play(back, ...times(3, RIGHT, NEXT));
  expect(done).toMatchObject({ phase: 'summit', passed: 5, hayLeftTotal: 14 });
});

test('finishing a camp gives one life back, never more than all', () => {
  const hurt = play(start(), ...times(3, WRONG, NEXT), RIGHT, NEXT);
  expect(hurt.lives).toBe(4);
  expect(play(hurt, RIGHT, NEXT)).toMatchObject({ index: 2, lives: 5 });
  expect(play(start(), RIGHT, NEXT, RIGHT, NEXT).lives).toBe(5);
});

const HAY: Action = { type: 'hay' };

test('two bales are free, and the third costs a life once', () => {
  expect(play(start(), HAY, HAY)).toMatchObject({ hayUsed: 2, lives: 5 });
  expect(play(start(), HAY, HAY, HAY)).toMatchObject({ phase: 'playing', hayUsed: 3, lives: 4, tries: 0 });
  expect(play(start(), HAY, HAY, HAY, HAY).lives).toBe(4);
  expect(play(start(), ...times(2, WRONG, NEXT), HAY, HAY, HAY)).toMatchObject({ lives: 4, tries: 0 });
  expect(play(start(), HAY, HAY, HAY, RIGHT, NEXT, HAY, HAY, HAY).lives).toBe(3);
  expect(play(start(), HAY, HAY, HAY, WRONG, NEXT, HAY).lives).toBe(4);
});

test('the third bale of the last life shows the answer and leads back to camp', () => {
  const last = play(inPostgres(), RIGHT, NEXT, ...times(12, WRONG, NEXT));
  expect(last).toMatchObject({ lives: 1, index: 3 });
  const out = play(last, HAY, HAY, HAY);
  expect(out).toMatchObject({ phase: 'disaster', lives: 0, disasters: last.disasters });
  expect(out.verdict).toMatchObject({ ok: false, reason: expect.stringContaining('Something holding old row versions') });
  expect(play(out, NEXT)).toMatchObject({ phase: 'playing', index: 2, lives: 5, hayUsed: 0, passed: 2 });
});

test('the third bale sounds like a lost life', () => {
  const two = play(start(), HAY, HAY);
  expect(soundFor(start(), reduce(start(), HAY), HAY)).toBe('munch');
  expect(soundFor(two, reduce(two, HAY), HAY)).toBe('life');
});

test('losing a life sounds worse than a fall', () => {
  const s = play(start(), ...times(2, WRONG, NEXT));
  expect(soundFor(start(), reduce(start(), WRONG), WRONG)).toBe('fall');
  expect(soundFor(s, reduce(s, WRONG), WRONG)).toBe('life');
});

describe('saving', () => {
  function memory(text: string | null = null): Store & { text: string | null } {
    return { text, getItem() { return this.text; }, setItem(_, v) { this.text = v; }, removeItem() { this.text = null; } };
  }
  const round = (s: GameState): GameState | undefined => {
    const store = memory();
    saveGame(store, s);
    return loadGame(store, LEVELS);
  };

  test('lives and attempts survive closing the tab, also in the middle of a fall', () => {
    expect(round(play(start(), ...times(4, WRONG, NEXT)))).toMatchObject({ lives: 4, tries: 1 });
    expect(round(play(start(), ...times(2, WRONG, NEXT), WRONG))).toMatchObject({ lives: 4, tries: 0, phase: 'playing' });
  });

  test('closing the tab does not save Pixel from going back', () => {
    const store = memory();
    const deep = play(inPostgres(), RIGHT, NEXT);
    saveGame(store, deep);
    saveGame(store, play(deep, ...times(15, WRONG, NEXT).slice(0, -1)));
    expect(loadGame(store, LEVELS)).toMatchObject({ index: 2, lives: 5, passed: 2, hayLeftTotal: 5 });
  });

  test('a climb kept before lives existed continues with all of them', () => {
    const old = {
      v: 1, ids: climb.map((l) => l.id), index: 3, hayUsed: 1, hayLeftTotal: 8, disasters: [], timerOn: true,
      stumbled: false, passed: 3, helpsLeft: 0, helpsTaken: false, helped: false,
    };
    const s = loadGame(memory(JSON.stringify(old)), LEVELS)!;
    expect(s).toMatchObject({ index: 3, lives: 5, tries: 0, passed: 3, hayLeftTotal: 8 });
    const back = play(s, ...times(15, WRONG, NEXT));
    expect(back).toMatchObject({ index: 2, lives: 5, passed: 2 });
    expect(back.hayLeftTotal).toBe(6);
  });

  test.each([
    ['no lives', { lives: 0 }], ['too many lives', { lives: 6 }], ['lives that are text', { lives: '5' }],
    ['used up attempts', { tries: 3 }], ['negative steps', { steps: -1 }], ['a camp that began with more than now', { campPassed: 9 }],
    ['camp hay out of nowhere', { campHay: 99 }],
  ])('%s is ignored', (_, change) => {
    const store = memory();
    saveGame(store, inPostgres());
    expect(loadGame(store, LEVELS)).toBeDefined();
    store.text = JSON.stringify({ ...JSON.parse(store.text!), ...change });
    expect(loadGame(store, LEVELS)).toBeUndefined();
  });
});

const codes = localCodes();
describe.skipIf(!codes)('after a jump', () => {
  test('losing every life in the new camp keeps what was earned before it', () => {
    const jumped = play(start(), { type: 'hay' }, RIGHT, NEXT, { type: 'cheat', code: codes!.jumps[0]! });
    expect(jumped).toMatchObject({ index: 4, passed: 1, hayLeftTotal: 2 });
    expect(play(jumped, ...times(15, WRONG, NEXT))).toMatchObject({ index: 2, passed: 1, hayLeftTotal: 2, lives: 5 });
  });
});

describe('on screen', () => {
  let root: HTMLElement;
  let app: AppHandle;
  beforeEach(() => {
    root = document.createElement('div');
    document.body.replaceChildren(root);
    app = mountApp(root, { levels: climb, rng: () => 0.5 });
  });
  afterEach(() => app.destroy());
  const press = (name: string): void => [...root.querySelectorAll('button')].find((b) => b.textContent === name)!.click();
  const lives = () => root.querySelector('.lives')!;
  const status = () => root.querySelector('[role="status"]')!.textContent!;

  test('hearts and attempts are shown and can be read out', () => {
    expect(lives().getAttribute('aria-label')).toBe(UI.lives(5, 5));
    expect(lives().querySelectorAll('[data-heart="full"]')).toHaveLength(5);
    expect(root.querySelector('.attempts')!.textContent).toBe(UI.attempts(3));
  });

  test('each fall says what is left', () => {
    app.dispatch(WRONG);
    expect(status()).toContain(UI.attempts(2));
    app.dispatch(NEXT);
    expect(root.querySelector('.attempts')!.textContent).toBe(UI.attempts(2));
    app.dispatch(WRONG);
    app.dispatch(NEXT);
    app.dispatch(WRONG);
    expect(status()).toContain(UI.lifeLost(4));
    expect(lives().querySelectorAll('[data-heart="full"]')).toHaveLength(4);
    expect(lives().querySelectorAll('[data-heart="empty"]')).toHaveLength(1);
  });

  test('the last life says where Pixel goes, and the button takes it there', () => {
    for (const a of [RIGHT, NEXT, ...times(15, WRONG, NEXT).slice(0, -1)]) app.dispatch(a);
    expect(status()).toContain(UI.livesGone('MySQL Lake'));
    press(UI.backToCamp);
    expect(app.getState()).toMatchObject({ index: 0, lives: 5 });
    expect(root.querySelector('h1')!.textContent).toBe(climb[0]!.name);
    expect(document.activeElement).toBe(root.querySelector('h1'));
  });

  test('the third bale warns first, then says what it cost', () => {
    expect(root.querySelector('.panel')!.textContent).not.toContain(UI.hayWarning);
    press('Eat hay (3 left)');
    const announced = () => root.querySelector('[data-part="announcer"]')!.textContent;
    expect(announced()).not.toContain(UI.hayWarning);
    press('Eat hay (2 left)');
    expect(announced()).toContain(UI.hayWarning);
    expect(root.querySelector('.panel')!.textContent).toContain(UI.hayWarning);
    const button = [...root.querySelectorAll('button')].find((b) => b.textContent === 'Eat hay (1 left)')!;
    expect(root.querySelector(`#${button.getAttribute('aria-describedby')}`)!.textContent).toBe(UI.hayWarning);
    press('Eat hay (1 left)');
    expect(root.querySelector('.panel')!.textContent).not.toContain(UI.hayWarning);
    expect(lives().getAttribute('aria-label')).toBe(UI.lives(4, 5));
    expect(root.querySelector('[data-part="announcer"]')!.textContent).toBe(`Answer: A primary key. ${UI.hayCost(4)}`);
  });

  test('on the last life only the result is read out, not the answer twice', () => {
    for (const a of [...times(12, WRONG, NEXT), HAY, HAY]) app.dispatch(a);
    app.dispatch(HAY);
    expect(status()).toContain('Answer: A primary key');
    expect(root.querySelector('[data-part="announcer"]')!.textContent).not.toContain('Answer');
    expect(document.activeElement).toBe(root.querySelector('[role="status"]'));
  });

  test('a life given back is announced with the last level of a camp', () => {
    for (const a of [...times(3, WRONG, NEXT), RIGHT]) app.dispatch(a);
    expect(status()).not.toContain(UI.healed);
    app.dispatch(NEXT);
    app.dispatch(RIGHT);
    expect(status()).toContain(UI.healed);
  });
});

test('closing the tab on the last bale still leads back to camp', () => {
  let text: string | null = null;
  const store: Store = { getItem: () => text, setItem: (_, v) => { text = v; }, removeItem: () => { text = null; } };
  const last = play(inPostgres(), RIGHT, NEXT, ...times(12, WRONG, NEXT));
  saveGame(store, play(last, HAY, HAY, HAY));
  expect(loadGame(store, LEVELS)).toMatchObject({ index: 2, lives: 5 });
});

test('the rules on the first pages tell about lives and attempts', () => {
  expect(STORY.rules.join(' ')).toContain('three attempts');
  expect(STORY.rules.join(' ')).toContain('five lives');
});

import { LEVELS } from '../../src/content';
import { BREAKS } from '../../src/content/breaks';
import { SCENES } from '../../src/content/pagerScenes';
import { STORY } from '../../src/content/story';
import { loadGame, saveGame } from '../../src/game/save';
import type { Store } from '../../src/game/save';
import { newGame, reduce } from '../../src/game/state';
import type { Action, GameState } from '../../src/game/state';
import { GAMES } from '../../src/games';
import { breakView } from '../../src/ui/breakView';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;
const climb = ['M2', 'M6', 'P2', 'P4', 'C6'].map(byId);
const RIGHT: Action = { type: 'submit', submission: { kind: 'choice', index: 0 } };
const WRONG: Action = { type: 'submit', submission: { kind: 'choice', index: 1 } };
const NEXT: Action = { type: 'continue' };
const REST = (won: boolean): Action => ({ type: 'rest', won });
const play = (s: GameState, ...a: Action[]): GameState => a.reduce(reduce, s);
const start = () => ({ ...newGame(climb), breaks: true });
const hurt = () => play(start(), WRONG, NEXT, WRONG, NEXT, WRONG, NEXT);
const CAMP = [RIGHT, NEXT, RIGHT, NEXT];

function memory(): Store & { text: string | null } {
  return { text: null, getItem() { return this.text; }, setItem(_, v) { this.text = v; }, removeItem() { this.text = null; } };
}

test('a break comes after a camp, not inside it and not at the summit', () => {
  expect(play(start(), RIGHT, NEXT).phase).toBe('playing');
  const rest = play(start(), ...CAMP);
  expect(rest).toMatchObject({ phase: 'break', index: 2 });
  expect(play(rest, REST(false), ...CAMP, REST(false), RIGHT, NEXT).phase).toBe('summit');
});

test('without breaks the climb goes straight on', () => {
  expect(play(newGame(climb), ...CAMP)).toMatchObject({ phase: 'playing', index: 2 });
});

test('winning gives one missing life back, never more; losing and skipping cost nothing', () => {
  expect(play(hurt(), ...CAMP, REST(true))).toMatchObject({ phase: 'playing', lives: 5 });
  expect(play(hurt(), ...CAMP, REST(false))).toMatchObject({ phase: 'playing', lives: 4 });
  expect(play(start(), ...CAMP, REST(true)).lives).toBe(5);
});

test('a break is taken once, and nothing else happens during it', () => {
  const rest = play(hurt(), ...CAMP);
  const back = play(rest, REST(true));
  expect(reduce(back, REST(true))).toBe(back);
  for (const a of [RIGHT, NEXT, { type: 'hay' }, { type: 'tick' }] as Action[]) expect(reduce(rest, a)).toBe(rest);
});

test('closing the tab in a break comes back to the break', () => {
  const store = memory();
  saveGame(store, play(start(), ...CAMP));
  expect(loadGame(store, LEVELS)).toMatchObject({ phase: 'break', index: 2 });
  saveGame(store, play(start(), ...CAMP, REST(false)));
  expect(loadGame(store, LEVELS)).toMatchObject({ phase: 'playing', index: 2 });
  store.text = JSON.stringify({ ...JSON.parse(store.text!), rest: 'x' });
  expect(loadGame(store, LEVELS)).toBeUndefined();
});

test('closing the tab on the last win of a camp still gives the break', () => {
  const store = memory();
  saveGame(store, play(start(), RIGHT, NEXT, RIGHT));
  expect(loadGame(store, LEVELS)).toMatchObject({ phase: 'break', index: 2 });
});

test('each camp but the last has its own game and its own ad', () => {
  const camps = ['linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey'] as const;
  expect(new Set(camps.map((c) => BREAKS[c].game)).size).toBe(6);
  expect(new Set(camps.map((c) => BREAKS[c].ad)).size).toBe(6);
  for (const c of camps) expect(GAMES[BREAKS[c].game]).toBeTypeOf('function');
});

describe('on screen', () => {
  let root: HTMLElement;
  let app: AppHandle;
  const labels = () => [...root.querySelectorAll('button')].map((b) => b.textContent ?? '');
  const press = (...names: string[]): void => {
    for (const name of names) {
      const found = [...root.querySelectorAll('button')].find((b) => b.textContent === name);
      if (!found) throw new Error(`No button "${name}" among: ${labels().join(' | ')}`);
      found.click();
    }
  };
  const mount = (storage?: Store): void => {
    root = document.createElement('div');
    document.body.replaceChildren(root);
    app = mountApp(root, { levels: climb, pool: LEVELS, rng: () => 0.5, story: true, breaks: true, storage });
  };
  const toBreak = (): void => {
    press(STORY.skip);
    for (const a of CAMP) app.dispatch(a);
    press(SCENES.next);
  };
  afterEach(() => app.destroy());

  test('the break shows its ad and game, and can be skipped', () => {
    mount();
    toBreak();
    expect(root.textContent).toContain(BREAKS.mysql.ad);
    expect(root.querySelector('h1')!.textContent).toBe(BREAKS.mysql.title);
    expect(document.activeElement).toBe(root.querySelector('h1'));
    press(BREAKS.skip);
    expect(root.querySelector('h1')!.textContent).toBe(climb[2]!.name);
    expect(document.activeElement).toBe(root.querySelector('h1'));
    expect(app.getState().lives).toBe(5);
  });

  test('a game can be left while it is played', () => {
    mount();
    toBreak();
    press(BREAKS.play);
    expect(root.querySelector('.mini-game')).not.toBeNull();
    press(BREAKS.skip);
    expect(app.getState().phase).toBe('playing');
  });

  test('a saved break is offered again after coming back', () => {
    const storage = memory();
    mount(storage);
    toBreak();
    app.destroy();
    mount(storage);
    press(STORY.resume, SCENES.next);
    expect(root.textContent).toContain(BREAKS.mysql.ad);
  });

  test.each(['linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey'] as const)('%s: leaving its game by Skip or by closing leaves nothing running', (camp) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame'] });
    const open = () => {
      const view = breakView({ camp, lives: 5, geared: false, rng: () => 0.5, play: () => undefined, onDone: () => undefined })!;
      document.body.replaceChildren(view.node);
      view.start();
      [...view.node.querySelectorAll('button')].find((b) => b.textContent === SCENES.next)!.click();
      [...view.node.querySelectorAll('button')].find((b) => b.textContent === BREAKS.play)!.click();
      vi.advanceTimersByTime(700);
      return view;
    };
    const skipped = open();
    [...skipped.node.querySelectorAll('button')].find((b) => b.textContent === BREAKS.skip)!.click();
    expect(vi.getTimerCount()).toBe(0);
    open().destroy();
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
    mount();
  });

  test('a tap on the picture keeps the keys working, and a held Enter does not press on', () => {
    mount();
    toBreak();
    press(BREAKS.play);
    const game = root.querySelector<HTMLElement>('.mini-game')!;
    (document.activeElement as HTMLElement).blur();
    game.querySelector('.telling')!.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(document.activeElement).toBe(game);
    const held = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true });
    game.dispatchEvent(held);
    expect(held.defaultPrevented).toBe(true);
  });
});

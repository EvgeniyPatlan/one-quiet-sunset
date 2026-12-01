import { MYSQL_LEVELS } from '../../src/content/mysql';
import { HELP_COUNT, newGame, reduce } from '../../src/game/state';
import type { Action, GameState } from '../../src/game/state';
import { goatSvg } from '../../src/art/goat';
import { routeScene } from '../../src/art/route';
import { sunsetScene } from '../../src/art/scenes';
import { loadGame, saveGame } from '../../src/game/save';
import { localCodes } from './localCodes';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';

const [m1, m2, , , m5, m6] = MYSQL_LEVELS as unknown as [typeof MYSQL_LEVELS[0], typeof MYSQL_LEVELS[0], unknown, unknown, typeof MYSQL_LEVELS[0], typeof MYSQL_LEVELS[0]];
const cheat = (code: string): Action => ({ type: 'cheat', code });
const HELP: Action = { type: 'help' };
const RIGHT: Action = { type: 'submit', submission: { kind: 'choice', index: 0 } };
const WRONG: Action = { type: 'submit', submission: { kind: 'choice', index: 1 } };
const codes = localCodes();
const { helps, jumps } = codes ?? { helps: '', jumps: ['', ''] };
const NEXT: Action = { type: 'continue' };
const play = (levels: GameState['levels'], ...actions: Action[]): GameState => actions.reduce(reduce, newGame(levels));

describe.skipIf(!codes)('secret codes', () => {
test('the helps code gives ten helps, in any letter case', () => {
  for (const code of [helps.toUpperCase(), helps.toLowerCase(), ` ${helps} `]) {
    expect(play([m2], cheat(code))).toMatchObject({ helpsLeft: 10, notice: 'helps' });
  }
  expect(HELP_COUNT).toBe(10);
});

test('the helps code works once per climb', () => {
  expect(play([m2], cheat(helps), HELP, cheat(helps))).toMatchObject({ helpsLeft: 9, notice: 'spent' });
});

test('a help costs no hay and is spent once per level', () => {
  expect(play([m2], cheat(helps), HELP, HELP)).toMatchObject({ helpsLeft: 9, helped: true, hayUsed: 0 });
});

test('a help without the code does nothing', () => {
  const s = newGame([m2]);
  expect(reduce(s, HELP)).toBe(s);
});

test('the next level can be helped again', () => {
  expect(play([m2, m6], cheat(helps), HELP, RIGHT, NEXT, HELP)).toMatchObject({ helpsLeft: 8, helped: true });
});

test('each jump code leads to a fresh last level', () => {
  for (const code of jumps.flatMap((j) => [j.toUpperCase(), j.toLowerCase()])) {
  const s = play([m2, m5, m6], { type: 'hay' }, WRONG, NEXT, cheat(code));
  expect(s).toMatchObject({ index: 2, phase: 'playing', hayUsed: 0, stumbled: false, passed: 0, hayLeftTotal: 0 });
  }
});

const [gear, lift] = jumps as [string, string];

test('one code equips Pixel for the whole climb, the other sends a lift', () => {
  const geared = play([m2, m5, m6], cheat(gear));
  expect(geared).toMatchObject({ index: 2, geared: true, notice: 'gear' });
  expect(play([m2, m5, m6], cheat(gear), RIGHT, NEXT).geared).toBe(true);
  expect(play([m2, m5, m6], cheat(lift))).toMatchObject({ index: 2, geared: false, notice: 'lift' });
  expect(play([m2, m6], RIGHT, NEXT).geared).toBe(false);
});

test('on the last level there is still gear to put on, but nowhere to be lifted', () => {
  expect(play([m6], cheat(gear))).toMatchObject({ index: 0, geared: true, notice: 'gear' });
  expect(play([m6], cheat(gear), cheat(lift))).toMatchObject({ geared: true, notice: 'there' });
});

test('gear is kept when the tab is closed, and older saves have none', () => {
  let text: string | null = null;
  const store = { getItem: () => text, setItem: (_: string, v: string) => { text = v; }, removeItem: () => { text = null; } };
  saveGame(store, play([m2, m5, m6], cheat(gear)));
  expect(loadGame(store, MYSQL_LEVELS)).toMatchObject({ geared: true });
  const { geared: _, ...older } = JSON.parse(text!) as Record<string, unknown>;
  text = JSON.stringify(older);
  expect(loadGame(store, MYSQL_LEVELS)).toMatchObject({ geared: false });
  text = JSON.stringify({ ...older, geared: 'yes' });
  expect(loadGame(store, MYSQL_LEVELS)).toBeUndefined();
});

test('gear fits every pose, on the road and at the sunset', () => {
  for (const pose of ['ready', 'happy', 'confused', 'paged', 'headbutt', 'tumble', 'peace'] as const) {
    expect(goatSvg(pose)).not.toContain('data-part="gear"');
    expect(goatSvg(pose, true)).toContain('data-part="gear"');
  }
  const walk = { camp: 'mysql', from: 2, to: 3, height: 'x' } as const;
  expect(routeScene(walk)).not.toContain('data-part="gear"');
  expect(routeScene({ ...walk, geared: true })).toContain('data-part="gear"');
  expect(routeScene({ ...walk, lifted: true })).toContain('data-part="helicopter"');
  expect(sunsetScene(0, 1, '', true)).toContain('data-part="gear"');
});

test('jumping from the last level changes nothing but the message', () => {
  expect(play([m6], { type: 'hay' }, cheat(lift))).toMatchObject({ index: 0, hayUsed: 1, notice: 'there' });
});

test('skipped levels are not counted as fixed', () => {
  expect(play([m2, m5, m6], cheat(jumps[1]!), RIGHT, NEXT)).toMatchObject({ phase: 'summit', passed: 1 });
  expect(play([m2, m6], RIGHT, NEXT, RIGHT, NEXT).passed).toBe(2);
});

test('an unknown code says so', () => {
  expect(play([m2], cheat('iddqd')).notice).toBe('unknown');
  expect(play([m2], cheat('')).notice).toBe('unknown');
});

test('codes only work while a level is being played', () => {
  const won = play([m2, m6], RIGHT);
  expect(reduce(won, cheat(jumps[0]!))).toBe(won);
});

test('a jump gives the last level a full clock and a help of its own', () => {
  const ticks: Action[] = Array.from({ length: 5 }, () => ({ type: 'tick' }));
  const s = play([m6, m6], cheat(helps), HELP, ...ticks, cheat(jumps[0]!));
  expect(s).toMatchObject({ index: 1, secondsLeft: 30, helped: false, helpsLeft: 9 });
});

test('codes are ignored during a disaster', () => {
  const fell = play([m2, m6], WRONG);
  expect(reduce(fell, cheat(jumps[0]!))).toBe(fell);
});

test('the message goes away with the next answer', () => {
  expect(play([m2], cheat('iddqd'), WRONG).notice).toBeUndefined();
});

describe('on screen', () => {
  let root: HTMLElement;
  let app: AppHandle;
  const mount = (levels: GameState['levels']): void => {
    root = document.createElement('div');
    document.body.replaceChildren(root);
    app = mountApp(root, { levels, rng: () => 0.5 });
  };
  const button = (label: string) => [...root.querySelectorAll('button')].find((b) => b.textContent === label);
  const goat = () => root.querySelector<HTMLElement>('[data-part="goat"]')!;
  const tapGoat = (times: number): void => { for (let i = 0; i < times; i++) goat().click(); };
  const enter = (code: string): void => {
    if (!root.querySelector('input')) tapGoat(5);
    root.querySelector<HTMLInputElement>('input')!.value = code;
    root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  };
  afterEach(() => app.destroy());

  test('nothing about codes shows until Pixel is tapped five times', () => {
    mount([m2]);
    expect(root.textContent).not.toMatch(/code/i);
    tapGoat(4);
    expect(root.querySelector('input')).toBeNull();
    tapGoat(1);
    expect(document.activeElement).toBe(root.querySelector('input'));
  });

  test('slow taps do not count', () => {
    mount([m2]);
    const now = vi.spyOn(performance, 'now');
    for (let i = 0; i < 6; i++) {
      now.mockReturnValue(i * 1500);
      goat().click();
    }
    now.mockRestore();
    expect(root.querySelector('input')).toBeNull();
  });

  test('there is no help button before the code', () => {
    mount([m1]);
    expect(root.textContent).not.toContain('Percona help');
  });

  test('a help fills in pieces that pass', () => {
    mount([m1]);
    enter(helps);
    button('Percona help (10 left)')!.click();
    button('Try the fix')!.click();
    expect(app.getState().phase).toBe('success');
  });

  test('a help chooses the option that passes', () => {
    mount([m2]);
    enter(helps);
    button('Percona help (10 left)')!.click();
    button('Try the fix')!.click();
    expect(app.getState().phase).toBe('success');
  });

  test('a used help stays in place but is marked as used', () => {
    mount([m2]);
    enter(helps);
    button('Percona help (10 left)')!.click();
    expect(button('Percona help (9 left)')!.getAttribute('aria-disabled')).toBe('true');
  });

  test('the result of a code is shown and announced', () => {
    mount([m2]);
    enter('nope');
    expect(root.querySelector('.panel')!.textContent).toContain("That's not a code");
    expect(root.querySelector('[data-part="announcer"]')!.textContent).toContain("That's not a code");
  });

  test('the final card and lights count only fixed levels', () => {
    mount([m2, m5, m6]);
    enter(jumps[0]!);
    app.dispatch(RIGHT);
    app.dispatch(NEXT);
    expect(root.textContent).toContain('1 incident fixed.');
    expect(root.querySelectorAll('[data-part="light"]')).toHaveLength(1);
  });

  test('the box stays open and the old message goes away after hay', () => {
    mount([m2]);
    enter('nope');
    button('Eat hay (3 left)')!.click();
    expect(root.querySelector('.panel')!.textContent).not.toContain("That's not a code");
    expect(root.querySelector('input')).not.toBeNull();
  });

  test('a known code hides the box, shows its message and moves focus on', () => {
    mount([m2, m5]);
    enter(helps);
    expect(root.querySelector('.code input')).toBeNull();
    expect(root.querySelector('.panel')!.textContent).toContain('Percona to the rescue!');
    expect(document.activeElement?.textContent).toBe('Percona help (10 left)');
    enter(helps);
    expect(root.querySelector('.code input')).toBeNull();
    expect(root.querySelector('.panel')!.textContent).toContain('already came by');
    enter(jumps[0]!);
    expect(root.querySelector('.code input')).toBeNull();
    expect(document.activeElement).toBe(root.querySelector('h1'));
  });

  test('gear shows on Pixel at once, and the lift shows on the road for a while', () => {
    vi.useFakeTimers();
    mount([m2, m5, m6]);
    enter(gear);
    expect(goat().querySelector('[data-part="gear"]')).not.toBeNull();
    expect(root.querySelector('[data-part="helicopter"]')).toBeNull();
    app.destroy();
    mount([m2, m5, m6]);
    enter(lift);
    expect(root.querySelector('h1')!.textContent).toBe(m6.name);
    expect(root.querySelector('[data-part="helicopter"]')).not.toBeNull();
    app.dispatch({ type: 'hay' });
    expect(root.querySelector('[data-part="helicopter"]')).not.toBeNull();
    vi.advanceTimersByTime(5000);
    expect(root.querySelector('[data-part="helicopter"]')).toBeNull();
    expect(root.querySelector('.stage')!.classList.contains('mapping')).toBe(false);
    vi.useRealTimers();
  });

  test('a right answer during the lift shows the road as usual', () => {
    vi.useFakeTimers();
    mount([m2, m5, m6]);
    enter(lift);
    app.dispatch(RIGHT);
    expect(root.querySelector('[data-part="helicopter"]')).toBeNull();
    expect(root.querySelector('[data-part="route"]')).not.toBeNull();
    vi.advanceTimersByTime(5000);
    expect(root.querySelector('[data-part="route"]')).not.toBeNull();
    vi.useRealTimers();
  });

  test('a new climb starts without gear', () => {
    mount([m2, m6]);
    enter(gear);
    app.dispatch(RIGHT);
    app.dispatch(NEXT);
    button('Climb again')!.click();
    expect(goat().querySelector('[data-part="gear"]')).toBeNull();
  });

  test('an unknown code leaves the box open', () => {
    mount([m2]);
    enter('nope');
    expect(root.querySelector('.code input')).not.toBeNull();
  });

  test('a new climb hides the box again', () => {
    mount([m2]);
    tapGoat(5);
    app.dispatch(RIGHT);
    app.dispatch(NEXT);
    button('Climb again')!.click();
    expect(root.querySelector('input')).toBeNull();
  });

  test('a new climb can use the helps code again', () => {
    mount([m2]);
    enter(helps);
    app.dispatch(RIGHT);
    app.dispatch(NEXT);
    button('Climb again')!.click();
    expect(app.getState().helpsLeft).toBe(0);
    enter(helps);
    expect(app.getState().helpsLeft).toBe(10);
  });
});

});

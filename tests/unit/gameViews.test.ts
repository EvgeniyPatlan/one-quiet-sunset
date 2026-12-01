import { BREAKS } from '../../src/content/breaks';
import type { GameId } from '../../src/content/breaks';
import { GAMES } from '../../src/games';
import type { RunningGame } from '../../src/games/types';

const RNG = () => 0.4;
let game: RunningGame;
let ended: boolean[];

function play(id: GameId, rng = RNG): HTMLElement {
  ended = [];
  game = GAMES[id]({ rng, calm: false, end: (won) => ended.push(won) });
  document.body.replaceChildren(game.node);
  game.start();
  return game.node;
}
const key = (name: string, type = 'keydown'): void => {
  (document.activeElement ?? game.node).dispatchEvent(new KeyboardEvent(type, { key: name, bubbles: true, cancelable: true }));
};
const labelled = (label: string): HTMLButtonElement =>
  [...game.node.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent) === label)!;
const down = (b: HTMLElement): void => void b.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
const up = (b: HTMLElement): void => void b.dispatchEvent(new Event('pointerup', { bubbles: true }));

beforeEach(() =>
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] }),
);
afterEach(() => {
  game.destroy();
  expect(vi.getTimerCount()).toBe(0);
  vi.useRealTimers();
});

test('campfire: jumping on time wins, by key or by press', () => {
  const node = play('campfire');
  const x = (i: number): number => Number(/translate\((-?\d+)/.exec(node.querySelector(`[data-game="fire-${i}"]`)!.getAttribute('transform')!)![1]);
  let turn = 0;
  for (let i = 0; i < 4000 && ended.length === 0; i++) {
    vi.advanceTimersByTime(16);
    const ahead = Array.from({ length: 8 }, (_, n) => x(n) - 70).find((gap) => gap > 5 && gap < 42);
    if (ahead === undefined) continue;
    if (turn++ % 2) key(' ');
    else down(labelled(BREAKS.jump));
  }
  expect(ended).toEqual([true]);
  expect(node.querySelector('.telling')!.textContent).toContain('8 of 8');
});

test('campfire: doing nothing ends without a win', () => {
  play('campfire');
  vi.advanceTimersByTime(60000);
  expect(ended).toEqual([false]);
});

test('maze: arrow keys and arrow buttons both lead out', () => {
  const node = play('maze');
  const told = (): string => node.querySelector('.telling')!.textContent!;
  // Keeping a hand on the right wall always leads out of this kind of maze.
  const ring = ['up', 'right', 'down', 'left'] as const;
  const names = { up: 'ArrowUp', right: 'ArrowRight', down: 'ArrowDown', left: 'ArrowLeft' };
  let facing = 1;
  for (let i = 0; i < 400 && ended.length === 0; i++) {
    const open = told();
    const turn = [1, 0, 3, 2].find((t) => open.includes(BREAKS.arrows[ring[(facing + t) % 4]!].toLowerCase()))!;
    facing = (facing + turn) % 4;
    if (i % 2) key(names[ring[facing]!]);
    else down(labelled(BREAKS.arrows[ring[facing]!]));
  }
  expect(ended).toEqual([true]);
});

test('cups: following the words finds the pebble every time', () => {
  const node = play('cups');
  const told = (): string => node.querySelector('.telling')!.textContent!;
  for (let round = 0; round < 3; round++) {
    let at = BREAKS.cup.findIndex((c) => told().includes(c.toLowerCase()));
    vi.advanceTimersByTime(1500);
    for (let i = 0; i < 20 && told() !== BREAKS.cupsAsk; i++) {
      const pair = BREAKS.cup.map((c, n) => (told().toLowerCase().includes(c.toLowerCase()) ? n : -1)).filter((n) => n >= 0);
      at = at === pair[0] ? pair[1]! : at === pair[1] ? pair[0]! : at;
      vi.advanceTimersByTime(520);
    }
    labelled(BREAKS.cup[at]!).click();
    expect(told()).toContain('Found it!');
    if (round < 2) labelled(BREAKS.cupsNext).click();
  }
  vi.advanceTimersByTime(2000);
  expect(ended).toEqual([true]);
});

test('cups: guessing too early does nothing', () => {
  const node = play('cups');
  labelled(BREAKS.cup[0]).click();
  expect(node.querySelector('.telling')!.textContent).not.toContain('Found so far');
});

test('tic-tac-toe: three in a row wins, and nobody moves out of turn', () => {
  let n = 0;
  // Fern forgets, then takes the last free square.
  const node = play('ticTacToe', () => (n++ % 2 ? 0.99 : 0));
  const squares = [...node.querySelectorAll<HTMLButtonElement>('.square')];
  squares[0]!.click();
  squares[1]!.click();
  expect(squares[1]!.textContent).toBe('');
  vi.advanceTimersByTime(600);
  squares[1]!.click();
  vi.advanceTimersByTime(600);
  squares[2]!.click();
  expect(squares.slice(0, 3).map((s) => s.textContent)).toEqual(['X', 'X', 'X']);
  vi.advanceTimersByTime(1200);
  expect(ended).toEqual([true]);
});

test('coffee: stopping in the orange part is a good cup, at the edge it is not', () => {
  for (const good of [true, false]) {
    const node = play('coffee');
    const at = (c: string): number => parseFloat(node.querySelector<HTMLElement>(c)!.style.left);
    for (let i = 0; i < 3; i++) {
      for (let f = 0; f < 400; f++) {
        vi.advanceTimersByTime(16);
        const inside = at('.marker') > at('.zone') + 3 && at('.marker') < at('.zone') + 19;
        if (good ? inside : at('.marker') < 5 && f > 2) break;
      }
      if (i % 2) key('Enter');
      else down(labelled(BREAKS.stop));
    }
    vi.advanceTimersByTime(1000);
    expect(ended).toEqual([good]);
    game.destroy();
  }
});

test('catching hay: holding the arrows towards the hay wins', () => {
  let n = 0;
  const node = play('catchHay', () => [0.2, 0.8, 0.5][n++ % 3]!);
  const at = (name: string): [number, number] => {
    const found = /translate\((-?\d+) (-?\d+)\)/.exec(node.querySelector(`[data-game="${name}"]`)!.getAttribute('transform')!)!;
    return [Number(found[1]), Number(found[2])];
  };
  const [left, right] = [labelled(BREAKS.arrows.left), labelled(BREAKS.arrows.right)];
  for (let i = 0; i < 4000 && ended.length === 0; i++) {
    vi.advanceTimersByTime(16);
    const next = Array.from({ length: 12 }, (_, b) => `bale-${b}`).find((b) => node.querySelector(`[data-game="${b}"]`)!.getAttribute('opacity') !== '0');
    if (!next) continue;
    const gap = at(next)[0] - at('goat')[0];
    up(left);
    up(right);
    key('ArrowLeft', 'keyup');
    if (gap > 5) down(right);
    else if (gap < -5) key('ArrowLeft');
  }
  expect(ended).toEqual([true]);
});

test('catching hay: a press from a screen reader moves the basket a little and then stops', () => {
  const node = play('catchHay');
  const x = (): number => Number(/translate\((\d+)/.exec(node.querySelector('[data-game="goat"]')!.getAttribute('transform')!)![1]);
  vi.advanceTimersByTime(50);
  const before = x();
  labelled(BREAKS.arrows.right).click();
  vi.advanceTimersByTime(1000);
  const after = x();
  expect(after).toBeGreaterThan(before);
  vi.advanceTimersByTime(1000);
  expect(x()).toBe(after);
});

test('catching hay: looking away lets go of the arrow, and other mouse buttons do nothing', () => {
  const node = play('catchHay');
  const x = (): number => Number(/translate\((\d+)/.exec(node.querySelector('[data-game="goat"]')!.getAttribute('transform')!)![1]);
  vi.advanceTimersByTime(50);
  key('ArrowRight');
  vi.advanceTimersByTime(100);
  window.dispatchEvent(new Event('blur'));
  vi.advanceTimersByTime(50);
  const after = x();
  vi.advanceTimersByTime(300);
  expect(x()).toBe(after);
  const other = new Event('pointerdown', { bubbles: true, cancelable: true });
  Object.defineProperty(other, 'button', { value: 2 });
  labelled(BREAKS.arrows.left).dispatchEvent(other);
  vi.advanceTimersByTime(300);
  expect(x()).toBe(after);
});

test('coffee: the last press cannot also press what comes next', () => {
  play('coffee');
  for (let i = 0; i < 3; i++) {
    vi.advanceTimersByTime(100);
    down(labelled(BREAKS.stop));
  }
  expect(ended).toEqual([]);
  vi.advanceTimersByTime(1000);
  expect(ended).toHaveLength(1);
});

test('every game can be stopped half way and leaves nothing running', () => {
  for (const id of Object.keys(GAMES) as GameId[]) {
    play(id);
    vi.advanceTimersByTime(300);
    game.destroy();
    expect(vi.getTimerCount(), id).toBe(0);
    vi.advanceTimersByTime(60000);
    expect(ended, id).toEqual([]);
  }
});

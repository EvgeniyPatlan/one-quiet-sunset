import { newCampfire, stepCampfire, JUMPS } from '../../src/games/campfire';
import { makeMaze, move, isOut } from '../../src/games/maze';
import { newCups, swaps, applySwap } from '../../src/games/cups';
import { fernMove, placeMark, winnerOf, EMPTY_BOARD } from '../../src/games/ticTacToe';
import type { Board } from '../../src/games/ticTacToe';
import { markerAt, isPerfect, newTarget } from '../../src/games/coffee';
import { newCatch, stepCatch, BALES } from '../../src/games/catchHay';

function seeded(seed: number): () => number {
  let n = seed * 7919 + 13;
  return () => ((n = (n * 9301 + 49297) % 233280) / 233280);
}

describe('campfire', () => {
  const run = (jumpWhen: (gap: number) => boolean, speed = 1) => {
    let s = newCampfire(seeded(3));
    for (let i = 0; i < 20000 && !s.over; i++) {
      const next = s.fires.find((f) => !f.passed);
      s = stepCampfire(s, 0.016 * speed, next !== undefined && jumpWhen(next.x - 70));
    }
    return s;
  };

  test('jumping in time passes every fire', () => {
    const s = run((gap) => gap < 45 && gap > 0);
    expect(s).toMatchObject({ over: true, won: true, burns: 0 });
    expect(s.fires).toHaveLength(JUMPS);
  });

  test('never jumping burns every time and loses, but still ends', () => {
    expect(run(() => false)).toMatchObject({ over: true, won: false, burns: JUMPS });
  });

  test('there is no second jump in the air', () => {
    let s = stepCampfire(newCampfire(seeded(1)), 0.016, true);
    s = stepCampfire(s, 0.2, false);
    const speed = s.rise;
    expect(stepCampfire(s, 0.001, true).rise).toBeLessThan(speed);
  });

  test('a long pause does not skip through fires', () => {
    expect(stepCampfire(newCampfire(seeded(2)), 60, false).over).toBe(false);
  });
});

describe('maze', () => {
  test('every place can be reached, and walls stop Pixel', () => {
    for (let seed = 0; seed < 30; seed++) {
      const maze = makeMaze(seeded(seed));
      const seen = new Set(['0,0']);
      let edge = [{ x: 0, y: 0 }];
      while (edge.length) {
        edge = edge.flatMap((at) =>
          (['up', 'down', 'left', 'right'] as const).map((d) => move(maze, at, d)).filter((to) => {
            const key = `${to.x},${to.y}`;
            return !seen.has(key) && seen.add(key);
          }),
        );
      }
      expect(seen.size).toBe(maze.width * maze.height);
    }
  });

  test('the way out is the far corner, and the border holds', () => {
    const maze = makeMaze(seeded(5));
    expect(isOut(maze, { x: maze.width - 1, y: maze.height - 1 })).toBe(true);
    expect(isOut(maze, { x: 0, y: 0 })).toBe(false);
    expect(move(maze, { x: 0, y: 0 }, 'left')).toEqual({ x: 0, y: 0 });
    expect(move(maze, { x: 0, y: 0 }, 'up')).toEqual({ x: 0, y: 0 });
  });
});

describe('cups', () => {
  test('the pebble follows its cup', () => {
    expect(applySwap(0, [0, 2])).toBe(2);
    expect(applySwap(2, [0, 2])).toBe(0);
    expect(applySwap(1, [0, 2])).toBe(1);
  });

  test('swaps are real swaps, and there are as many as asked', () => {
    const list = swaps(8, seeded(4));
    expect(list).toHaveLength(8);
    for (const [a, b] of list) {
      expect(a).not.toBe(b);
      expect([a, b].every((n) => n >= 0 && n <= 2)).toBe(true);
    }
    expect([0, 1, 2]).toContain(newCups(seeded(9)));
  });
});

describe('tic-tac-toe', () => {
  const board = (text: string): Board => [...text].map((c) => (c === '.' ? null : (c as 'X' | 'O')));

  test('lines win, a full board is a draw', () => {
    expect(winnerOf(board('XXX.OO...'))).toBe('X');
    expect(winnerOf(board('O..XO.X.O'))).toBe('O');
    expect(winnerOf(board('XOXXOOOXX'))).toBe('draw');
    expect(winnerOf(EMPTY_BOARD)).toBeUndefined();
  });

  test('a taken place stays taken, and the old board is not changed', () => {
    const one = placeMark(EMPTY_BOARD, 4, 'X');
    expect(placeMark(one, 4, 'O')).toBe(one);
    expect(EMPTY_BOARD[4]).toBeNull();
  });

  test('when Fern pays attention it wins, then blocks', () => {
    const careful = () => 0.99;
    expect(fernMove(board('OO.XX....'), careful)).toBe(2);
    expect(fernMove(board('XX..O....'), careful)).toBe(2);
  });

  test('Fern always plays on a free place, and can be beaten', () => {
    let wins = 0;
    for (let seed = 0; seed < 200; seed++) {
      const rng = seeded(seed);
      let b: Board = EMPTY_BOARD;
      while (!winnerOf(b)) {
        const free = b.flatMap((c, i) => (c ? [] : [i]));
        b = placeMark(b, free.find((i) => winnerOf(placeMark(b, i, 'X')) === 'X') ?? (b[4] ? free[0]! : 4), 'X');
        if (winnerOf(b)) break;
        const at = fernMove(b, rng);
        expect(b[at]).toBeNull();
        b = placeMark(b, at, 'O');
      }
      if (winnerOf(b) === 'X') wins++;
    }
    expect(wins).toBeGreaterThan(40);
  });
});

describe('coffee', () => {
  test('the marker swings from end to end and back', () => {
    expect(markerAt(0, 2)).toBe(0);
    expect(markerAt(1, 2)).toBe(1);
    expect(markerAt(2, 2)).toBeCloseTo(0);
    expect(markerAt(0.5, 2)).toBeCloseTo(0.5);
  });

  test('only the marked part is perfect, and it is always on the bar', () => {
    for (let seed = 0; seed < 50; seed++) {
      const t = newTarget(seeded(seed));
      expect(t.from).toBeGreaterThanOrEqual(0);
      expect(t.to).toBeLessThanOrEqual(1);
      expect(isPerfect((t.from + t.to) / 2, t)).toBe(true);
      expect(isPerfect(t.from - 0.01, t)).toBe(false);
      expect(isPerfect(t.to + 0.01, t)).toBe(false);
    }
  });
});

describe('catching hay', () => {
  const run = (chase: boolean) => {
    let s = newCatch(seeded(6));
    for (let i = 0; i < 20000 && !s.over; i++) {
      const bale = s.bales.find((b) => !b.done);
      const way = !chase || !bale || Math.abs(bale.x - s.x) < 4 ? 0 : bale.x > s.x ? 1 : -1;
      s = stepCatch(s, 0.016, way);
    }
    return s;
  };

  test('following the hay catches enough, standing still does not', () => {
    expect(run(true)).toMatchObject({ over: true, won: true });
    expect(run(false)).toMatchObject({ over: true, won: false });
    expect(run(true).bales).toHaveLength(BALES);
  });

  test('the basket stays in the picture', () => {
    let s = newCatch(seeded(1));
    for (let i = 0; i < 100; i++) s = stepCatch(s, 0.05, -1);
    expect(s.x).toBeGreaterThanOrEqual(0);
  });
});

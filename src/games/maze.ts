import type { Rng } from '../game/draw';

export type Direction = 'up' | 'down' | 'left' | 'right';
export interface Cell {
  readonly x: number;
  readonly y: number;
}
export interface Maze {
  readonly width: number;
  readonly height: number;
  /** Open passages, as "x,y,right" or "x,y,down". */
  readonly open: ReadonlySet<string>;
}

const WIDTH = 8;
const HEIGHT = 6;
const STEPS: Readonly<Record<Direction, Cell>> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const DIRECTIONS = Object.keys(STEPS) as readonly Direction[];

const after = ({ x, y }: Cell, d: Direction): Cell => ({ x: x + STEPS[d].x, y: y + STEPS[d].y });

export function passage(at: Cell, d: Direction): string {
  if (d === 'left' || d === 'up') return passage(after(at, d), d === 'left' ? 'right' : 'down');
  return `${at.x},${at.y},${d}`;
}

const inside = ({ x, y }: Cell): boolean => x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT;
const key = ({ x, y }: Cell): string => `${x},${y}`;

/** Digs from the start until every cell is connected. */
export function makeMaze(rng: Rng): Maze {
  const open = new Set<string>();
  const seen = new Set(['0,0']);
  const trail: Cell[] = [{ x: 0, y: 0 }];
  for (let here = trail.at(-1); here; here = trail.at(-1)) {
    const at = here;
    const ways = DIRECTIONS.filter((d) => inside(after(at, d)) && !seen.has(key(after(at, d))));
    const way = ways[Math.floor(rng() * ways.length)];
    if (!way) {
      trail.pop();
      continue;
    }
    open.add(passage(at, way));
    seen.add(key(after(at, way)));
    trail.push(after(at, way));
  }
  return { width: WIDTH, height: HEIGHT, open };
}

export const canMove = (maze: Maze, at: Cell, d: Direction): boolean => maze.open.has(passage(at, d));

export const move = (maze: Maze, at: Cell, d: Direction): Cell => (canMove(maze, at, d) ? after(at, d) : at);

export const isOut = (maze: Maze, { x, y }: Cell): boolean => x === maze.width - 1 && y === maze.height - 1;

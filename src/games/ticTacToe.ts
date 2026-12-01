import type { Rng } from '../game/draw';

export type Mark = 'X' | 'O';
export type Board = readonly (Mark | null)[];

export const EMPTY_BOARD: Board = Array.from({ length: 9 }, () => null);
/** How often Fern forgets what it was doing. */
const FORGETS = 0.55;

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]] as const;

export function winnerOf(board: Board): Mark | 'draw' | undefined {
  const line = LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
  if (line) return board[line[0]] ?? undefined;
  return board.every((c) => c !== null) ? 'draw' : undefined;
}

export const placeMark = (board: Board, at: number, mark: Mark): Board =>
  board[at] === null ? board.map((c, i) => (i === at ? mark : c)) : board;

export function fernMove(board: Board, rng: Rng): number {
  const free = board.flatMap((c, i) => (c === null ? [i] : []));
  const winning = (mark: Mark): number | undefined => free.find((i) => winnerOf(placeMark(board, i, mark)) === mark);
  const clever = rng() < FORGETS ? undefined : (winning('O') ?? winning('X'));
  return clever ?? free[Math.floor(rng() * free.length)] ?? 0;
}

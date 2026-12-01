import { BREAKS } from '../../content/breaks';
import { button, el } from '../../ui/dom';
import { EMPTY_BOARD, fernMove, placeMark, winnerOf } from '../ticTacToe';
import type { Board } from '../ticTacToe';
import type { MiniGame } from '../types';
import { teller } from './parts';

const FERN_MS = 600;
const LOOK_MS = 1200;

export const ticTacToeGame: MiniGame = ({ rng, end }) => {
  let board: Board = EMPTY_BOARD;
  let mine = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const telling = teller();
  const squares = board.map((_, i) => button({ label: '', key: `square-${i}`, className: 'square', onPress: () => play(i) }));
  const node = el('div', { class: 'mini-game' }, [el('div', { class: 'board' }, squares), telling]);

  const draw = (): void =>
    squares.forEach((square, i) => {
      const mark = board[i] ?? null;
      square.textContent = mark ?? '';
      square.dataset['mark'] = mark ?? '';
      square.setAttribute('aria-label', BREAKS.square(i + 1, mark ?? BREAKS.empty));
    });

  /** True when the game is over. */
  const finish = (): boolean => {
    const winner = winnerOf(board);
    if (!winner) return false;
    mine = false;
    timer = setTimeout(() => end(winner === 'X'), LOOK_MS);
    return true;
  };

  const fern = (): void => {
    const at = fernMove(board, rng);
    board = placeMark(board, at, 'O');
    telling.textContent = BREAKS.square(at + 1, 'O');
    mine = true;
    draw();
    finish();
  };

  const play = (i: number): void => {
    if (!mine || board[i]) return;
    board = placeMark(board, i, 'X');
    mine = false;
    draw();
    if (!finish()) timer = setTimeout(fern, FERN_MS);
  };

  draw();
  return { node, start: () => squares[4]?.focus(), destroy: () => clearTimeout(timer) };
};

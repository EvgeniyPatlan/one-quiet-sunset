import type { GameId } from '../content/breaks';
import type { MiniGame } from './types';
import { campfireGame } from './views/campfire';
import { catchHayGame } from './views/catchHay';
import { coffeeGame } from './views/coffee';
import { cupsGame } from './views/cups';
import { mazeGame } from './views/maze';
import { ticTacToeGame } from './views/ticTacToe';

export const GAMES: Readonly<Record<GameId, MiniGame>> = {
  campfire: campfireGame,
  maze: mazeGame,
  cups: cupsGame,
  ticTacToe: ticTacToeGame,
  coffee: coffeeGame,
  catchHay: catchHayGame,
};

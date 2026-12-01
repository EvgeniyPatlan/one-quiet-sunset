import type { Rng } from '../game/draw';

export interface GameHost {
  readonly rng: Rng;
  /** Slower, for players who asked for less motion. */
  readonly calm: boolean;
  readonly end: (won: boolean) => void;
}

export interface RunningGame {
  readonly node: HTMLElement;
  /** Called once the game is on the page. */
  start(): void;
  destroy(): void;
}

export type MiniGame = (host: GameHost) => RunningGame;

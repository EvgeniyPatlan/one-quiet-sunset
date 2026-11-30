import { answerText, checkAnswer } from './check';
import type { Submission, Verdict } from './check';
import type { Level } from './types';

export type Phase = 'playing' | 'disaster' | 'success' | 'summit';

export interface GameState {
  readonly levels: readonly Level[];
  readonly index: number;
  readonly phase: Phase;
  readonly hayUsed: number;
  readonly hayLeftTotal: number;
  readonly disasters: readonly string[];
  readonly verdict?: Verdict;
  readonly timerOn: boolean;
  readonly secondsLeft: number;
  readonly faints: number;
  /** True after a wrong answer on this level. */
  readonly stumbled: boolean;
}

export type Action =
  | { readonly type: 'submit'; readonly submission: Submission }
  | { readonly type: 'continue' }
  | { readonly type: 'hay' }
  | { readonly type: 'tick' }
  | { readonly type: 'toggleTimer' };

export const PANIC_SECONDS = 30;
export const HAY_PER_LEVEL = 3;
const CAMP_HEIGHT = 800;
const LEDGE_HEIGHT = 200;
const SUMMIT_HEIGHT = 2800;

export function newGame(levels: readonly Level[], timerOn = true): GameState {
  if (levels.length === 0) throw new Error('A game needs at least one level');
  return {
    levels,
    index: 0,
    phase: 'playing',
    hayUsed: 0,
    hayLeftTotal: 0,
    disasters: [],
    timerOn,
    secondsLeft: PANIC_SECONDS,
    faints: 0,
    stumbled: false,
  };
}

export function currentLevel(s: GameState): Level {
  const level = s.levels[s.index];
  if (!level) throw new Error(`No level at index ${s.index}`);
  return level;
}

function submit(s: GameState, submission: Submission): GameState {
  if (s.phase !== 'playing') return s;
  const verdict = checkAnswer(currentLevel(s), submission);
  if (verdict.ok) return { ...s, verdict, phase: 'success' };
  return { ...s, verdict, phase: 'disaster', stumbled: true, disasters: [...s.disasters, verdict.disaster] };
}

function retry(s: GameState): GameState {
  return { ...s, phase: 'playing', verdict: undefined, secondsLeft: PANIC_SECONDS };
}

function climb(s: GameState): GameState {
  const hayLeftTotal = s.hayLeftTotal + HAY_PER_LEVEL - s.hayUsed;
  if (s.index === s.levels.length - 1) return { ...s, phase: 'summit', hayLeftTotal, verdict: undefined };
  return { ...retry(s), index: s.index + 1, hayUsed: 0, faints: 0, stumbled: false, hayLeftTotal };
}

function next(s: GameState): GameState {
  if (s.phase === 'success') return climb(s);
  return s.phase === 'disaster' ? retry(s) : s;
}

function eatHay(s: GameState): GameState {
  if (s.phase !== 'playing' || s.hayUsed >= HAY_PER_LEVEL) return s;
  return { ...s, hayUsed: s.hayUsed + 1 };
}

function tick(s: GameState): GameState {
  if (s.phase !== 'playing' || !s.timerOn || currentLevel(s).type !== 'Panic') return s;
  if (s.secondsLeft > 1) return { ...s, secondsLeft: s.secondsLeft - 1 };
  return { ...s, secondsLeft: PANIC_SECONDS, faints: s.faints + 1 };
}

export function reduce(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'submit':
      return submit(s, a.submission);
    case 'continue':
      return next(s);
    case 'hay':
      return eatHay(s);
    case 'tick':
      return tick(s);
    case 'toggleTimer':
      return { ...s, timerOn: !s.timerOn };
  }
}

export function hints(s: GameState): readonly string[] {
  const level = currentLevel(s);
  return [...level.hay, `Answer: ${answerText(level)}`].slice(0, s.hayUsed);
}

export function heightOf(s: GameState): number {
  return s.phase === 'summit' ? SUMMIT_HEIGHT : CAMP_HEIGHT + LEDGE_HEIGHT * s.index;
}

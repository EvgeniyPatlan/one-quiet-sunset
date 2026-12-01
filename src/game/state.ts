import { cheatFor } from './cheats';
import { UI } from '../content/ui';
import { answerText, checkAnswer } from './check';
import type { Again, Submission, Verdict } from './check';
import type { CampId, Level } from './types';

export type Phase = 'playing' | 'checking' | 'disaster' | 'success' | 'break' | 'summit';

export type Notice = 'helps' | 'spent' | 'gear' | 'lift' | 'unknown';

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
  /** Levels really fixed. Skipped ones do not count. */
  readonly passed: number;
  readonly helpsLeft: number;
  readonly helpsTaken: boolean;
  /** True once a help has been spent on this level. */
  readonly helped: boolean;
  readonly notice?: Notice;
  /** Why the last answer was neither right nor wrong. */
  readonly again?: string;
  /** Counts the queries sent off, so a late result can be told apart. */
  readonly run: number;
  readonly lives: number;
  /** Wrong answers since the question was new or a life was lost. */
  readonly tries: number;
  /** Counts what the player did, so an old tab can be told from a newer one. */
  readonly steps: number;
  /** What was earned before the current camp, for when Pixel has to start it again. */
  readonly campPassed: number;
  readonly campHay: number;
  /** Pixel wears climbing gear. */
  readonly geared: boolean;
  /** Whether there is a game to rest with after each camp. */
  readonly breaks: boolean;
}

export type Action =
  | { readonly type: 'submit'; readonly submission: Submission }
  | { readonly type: 'judged'; readonly run: number; readonly result: Verdict | Again }
  | { readonly type: 'continue' }
  | { readonly type: 'rest'; readonly won: boolean }
  | { readonly type: 'hay' }
  | { readonly type: 'cheat'; readonly code: string }
  | { readonly type: 'help' }
  | { readonly type: 'tick' }
  | { readonly type: 'toggleTimer' };

export const PANIC_SECONDS = 30;
export const HAY_PER_LEVEL = 3;
export const MAX_LIVES = 5;
export const ATTEMPTS = 3;
export const HELP_COUNT = 10;
export const BASE_HEIGHT: Readonly<Record<CampId, number>> = {
  linux: 0,
  network: 600,
  mysql: 1200,
  mongo: 1800,
  postgres: 2400,
  valkey: 3000,
  cloud: 3600,
};
const CAMP_RISE = 600;
export const SUMMIT_HEIGHT = 4200;

export function newGame(levels: readonly Level[], timerOn = true, run = 0): GameState {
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
    passed: 0,
    helpsLeft: 0,
    helpsTaken: false,
    helped: false,
    run,
    lives: MAX_LIVES,
    tries: 0,
    steps: 0,
    campPassed: 0,
    campHay: 0,
    geared: false,
    breaks: false,
  };
}

export function currentLevel(s: GameState): Level {
  const level = s.levels[s.index];
  if (!level) throw new Error(`No level at index ${s.index}`);
  return level;
}

function settle(s: GameState, result: Verdict | Again): GameState {
  if ('again' in result) return { ...s, phase: 'playing', again: result.again };
  if (result.ok) return { ...s, verdict: result, phase: 'success' };
  const tries = s.tries + 1;
  const lives = tries >= ATTEMPTS ? s.lives - 1 : s.lives;
  const disasters = [...s.disasters, result.disaster];
  return { ...s, verdict: result, phase: 'disaster', stumbled: true, disasters, tries, lives };
}

function submit(before: GameState, submission: Submission): GameState {
  if (before.phase !== 'playing') return before;
  const s = { ...before, notice: undefined };
  if (submission.kind === 'sql') return { ...s, phase: 'checking', run: s.run + 1 };
  return settle(s, checkAnswer(currentLevel(s), submission));
}

function judged(s: GameState, run: number, result: Verdict | Again): GameState {
  return s.phase === 'checking' && s.run === run ? settle(s, result) : s;
}

function retry(s: GameState): GameState {
  const tries = s.tries >= ATTEMPTS ? 0 : s.tries;
  return { ...s, phase: 'playing', verdict: undefined, secondsLeft: PANIC_SECONDS, tries };
}

/** A level with nothing used up yet. */
function freshLevel(s: GameState, index: number): GameState {
  return { ...retry(s), index, hayUsed: 0, faints: 0, stumbled: false, tries: 0, helped: false, notice: undefined };
}

/** True on the last level of a camp, when another camp follows. */
export function isCampEnd(s: GameState): boolean {
  const next = s.levels[s.index + 1];
  return next !== undefined && next.camp !== currentLevel(s).camp;
}

/** Remembers what was earned on the way here. */
const enterCamp = (s: GameState): GameState => ({ ...s, campPassed: s.passed, campHay: s.hayLeftTotal });

function climb(s: GameState): GameState {
  const hayLeftTotal = s.hayLeftTotal + HAY_PER_LEVEL - s.hayUsed;
  const won = { ...s, hayLeftTotal, passed: s.passed + 1 };
  if (s.index === s.levels.length - 1) return { ...won, phase: 'summit', verdict: undefined };
  const next = freshLevel(won, s.index + 1);
  if (!isCampEnd(s)) return next;
  return s.breaks ? { ...enterCamp(next), phase: 'break' } : enterCamp(next);
}

/** The game is over or skipped. A win gives one missing life back. */
function endBreak(s: GameState, won: boolean): GameState {
  if (s.phase !== 'break') return s;
  return { ...s, phase: 'playing', lives: won ? Math.min(MAX_LIVES, s.lives + 1) : s.lives };
}

/** Out of lives: the camp starts again, and so does what was earned in it. */
function backToCamp(s: GameState): GameState {
  const first = s.index - ledgeInCamp(s);
  return { ...freshLevel(s, first), lives: MAX_LIVES, passed: s.campPassed, hayLeftTotal: s.campHay };
}

function next(s: GameState): GameState {
  if (s.phase === 'success') return climb(s);
  if (s.phase !== 'disaster') return s;
  return s.lives === 0 ? backToCamp(s) : retry(s);
}

/** The last bale shows the answer, so it costs a life. The last life still buys a look at the answer. */
function payForAnswer(s: GameState): GameState {
  const paid = { ...s, lives: s.lives - 1, tries: 0 };
  if (paid.lives > 0) return paid;
  return { ...paid, phase: 'disaster', verdict: { ok: false, disaster: UI.hayLastLife, reason: hints(s).at(-1) } };
}

function eatHay(s: GameState): GameState {
  if (s.phase !== 'playing' || s.hayUsed >= HAY_PER_LEVEL) return s;
  const fed = { ...s, hayUsed: s.hayUsed + 1, notice: undefined };
  return fed.hayUsed === HAY_PER_LEVEL ? payForAnswer(fed) : fed;
}

function giveHelps(s: GameState): GameState {
  if (s.helpsTaken) return { ...s, notice: 'spent' };
  return { ...s, helpsTaken: true, helpsLeft: HELP_COUNT, notice: 'helps' };
}

function toLast(s: GameState): GameState {
  const last = s.levels.length - 1;
  if (s.index === last) return s;
  const there = freshLevel(s, last);
  return currentLevel(there).camp === currentLevel(s).camp ? there : enterCamp(there);
}

/** To the very end, past everything. */
const lift = (s: GameState): GameState => ({ ...toLast(s), phase: 'summit', verdict: undefined, notice: 'lift' });

function enterCode(s: GameState, code: string): GameState {
  if (s.phase !== 'playing') return s;
  const cheat = cheatFor(code);
  if (!cheat) return { ...s, notice: 'unknown' };
  switch (cheat) {
    case 'helps':
      return giveHelps(s);
    case 'gear':
      return { ...toLast(s), geared: true, notice: 'gear' };
    case 'lift':
      return lift(s);
  }
}

function useHelp(s: GameState): GameState {
  if (s.phase !== 'playing' || s.helped || s.helpsLeft === 0) return s;
  return { ...s, helped: true, helpsLeft: s.helpsLeft - 1, notice: undefined };
}

function tick(s: GameState): GameState {
  if (s.phase !== 'playing' || !s.timerOn || currentLevel(s).type !== 'Panic') return s;
  if (s.secondsLeft > 1) return { ...s, secondsLeft: s.secondsLeft - 1 };
  return { ...s, secondsLeft: PANIC_SECONDS, faints: s.faints + 1 };
}

export function reduce(before: GameState, a: Action): GameState {
  const keeps = a.type === 'tick' || a.type === 'judged';
  const s = before.again !== undefined && !keeps ? { ...before, again: undefined } : before;
  const after = act(s, a);
  return after === before || a.type === 'tick' ? after : { ...after, steps: before.steps + 1 };
}

function act(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'submit':
      return submit(s, a.submission);
    case 'judged':
      return judged(s, a.run, a.result);
    case 'continue':
      return next(s);
    case 'rest':
      return endBreak(s, a.won);
    case 'hay':
      return eatHay(s);
    case 'cheat':
      return enterCode(s, a.code);
    case 'help':
      return useHelp(s);
    case 'tick':
      return tick(s);
    case 'toggleTimer':
      return { ...s, timerOn: !s.timerOn, notice: undefined };
  }
}

export function hints(s: GameState): readonly string[] {
  const level = currentLevel(s);
  return [...level.hay, `Answer: ${answerText(level)}`].slice(0, s.hayUsed);
}

/** How many ledges of the current camp are below Pixel. */
export function ledgeInCamp(s: GameState): number {
  const { camp } = currentLevel(s);
  return s.levels.slice(0, s.index).filter((l) => l.camp === camp).length;
}

const CAMP_ORDER = Object.keys(BASE_HEIGHT) as readonly CampId[];

/** How far along the road a level is: whole numbers are camps, and the last one is the summit. */
export function routePlace(s: GameState, index: number): number {
  const level = s.levels[index];
  if (!level) return CAMP_ORDER.length;
  const inCamp = s.levels.filter((l) => l.camp === level.camp).length;
  const before = s.levels.slice(0, index).filter((l) => l.camp === level.camp).length;
  return CAMP_ORDER.indexOf(level.camp) + before / inCamp;
}

/** The height of a level, or of the summit after the last one. */
export const heightAt = (s: GameState, index: number): number => Math.round(routePlace(s, index) * CAMP_RISE);

export function heightOf(s: GameState): number {
  return s.phase === 'summit' ? SUMMIT_HEIGHT : heightAt(s, s.index);
}

/** 0 at the first level, 1 at the last. */
export const closenessOf = (s: GameState): number => s.index / Math.max(1, s.levels.length - 1);

import { ATTEMPTS, HAY_PER_LEVEL, HELP_COUNT, MAX_LIVES, ledgeInCamp, newGame, reduce } from './state';
import type { GameState } from './state';
import type { Level } from './types';

/** The part of browser storage the game needs. */
export interface Store {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const KEY = 'one-quiet-sunset';
const VERSION = 2;
/** Saved before there were lives. */
const WITHOUT_LIVES = 1;

/** The state as it should come back: a won level is behind, a fall is over. */
function settled(s: GameState): GameState {
  if (s.phase === 'disaster') return reduce(s, { type: 'continue' });
  if (s.phase !== 'success') return s;
  const next = reduce(s, { type: 'continue' });
  return next.phase === 'summit' ? { ...s, phase: 'playing', verdict: undefined } : next;
}

export function clearSave(store: Store): void {
  try {
    store.removeItem(KEY);
  } catch {
    // Storage is optional: the game just cannot be continued later.
  }
}

/** True if the store already holds this climb further on, as when an old tab wakes. */
function isBehind(store: Store, s: GameState): boolean {
  const kept = loadGame(store, s.levels);
  return kept !== undefined && kept.steps > s.steps && kept.levels.every((l, i) => l.id === s.levels[i]?.id);
}

export function saveGame(store: Store, state: GameState): void {
  if (state.phase === 'summit') return clearSave(store);
  const s = settled(state);
  if (isBehind(store, s)) return;
  const { index, hayUsed, hayLeftTotal, disasters, timerOn, stumbled, passed, helpsLeft, helpsTaken, helped } = s;
  const { lives, tries, steps, campPassed, campHay, geared } = s;
  const ids = s.levels.map((l) => l.id);
  const data = { v: VERSION, ids, index, hayUsed, hayLeftTotal, disasters, timerOn, stumbled, passed, helpsLeft, helpsTaken, helped, lives, tries, steps, campPassed, campHay, geared, rest: s.phase === 'break' };
  try {
    store.setItem(KEY, JSON.stringify(data));
  } catch {
    // Full or blocked storage must never interrupt the climb.
  }
}

type Data = Readonly<Record<string, unknown>>;

const isCount = (x: unknown, max: number): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= max;
const isFlag = (x: unknown): x is boolean => typeof x === 'boolean';
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every((t) => typeof t === 'string');

function levelsOf(ids: unknown, pool: readonly Level[]): readonly Level[] | undefined {
  if (!isTexts(ids) || ids.length === 0 || new Set(ids).size !== ids.length) return undefined;
  const levels = ids.map((id) => pool.find((l) => l.id === id));
  return levels.every((l): l is Level => l !== undefined) ? levels : undefined;
}

/** An older save gets every life, and a fair guess at what its camp began with. */
function upgraded(s: GameState): GameState {
  const campPassed = Math.max(0, s.passed - ledgeInCamp(s));
  return { ...s, campPassed, campHay: Math.min(s.hayLeftTotal, campPassed * HAY_PER_LEVEL) };
}

function withLives(s: GameState, data: Data): GameState | undefined {
  const { lives, tries, steps, campPassed, campHay, geared = false, rest = false } = data;
  if (!isCount(lives, MAX_LIVES) || lives === 0 || !isCount(tries, ATTEMPTS - 1)) return undefined;
  if (!isCount(steps, Number.MAX_SAFE_INTEGER) || !isCount(campPassed, s.passed)) return undefined;
  if (!isCount(campHay, Math.min(s.hayLeftTotal, campPassed * HAY_PER_LEVEL))) return undefined;
  if (!isFlag(geared) || !isFlag(rest)) return undefined;
  return { ...s, lives, tries, steps, campPassed, campHay, geared, phase: rest ? 'break' : s.phase };
}

/** Anyone can edit browser storage, so every value is checked. */
function restore(data: Data, pool: readonly Level[]): GameState | undefined {
  const { index, hayUsed, hayLeftTotal, disasters, timerOn, stumbled, passed, helpsLeft, helpsTaken, helped } = data;
  const levels = levelsOf(data['ids'], pool);
  const isOld = data['v'] === WITHOUT_LIVES;
  if ((data['v'] !== VERSION && !isOld) || !levels || !isCount(index, levels.length - 1)) return undefined;
  if (!isCount(hayUsed, HAY_PER_LEVEL) || !isCount(passed, index) || !isCount(hayLeftTotal, passed * HAY_PER_LEVEL)) return undefined;
  if (!isTexts(disasters) || !isFlag(timerOn) || !isFlag(stumbled)) return undefined;
  if (!isCount(helpsLeft, HELP_COUNT) || !isFlag(helpsTaken) || !isFlag(helped)) return undefined;
  const s = { ...newGame(levels, timerOn), index, hayUsed, hayLeftTotal, disasters, stumbled, passed, helpsLeft, helpsTaken, helped };
  return isOld ? upgraded(s) : withLives(s, data);
}

export function loadGame(store: Store, pool: readonly Level[]): GameState | undefined {
  try {
    const data: unknown = JSON.parse(store.getItem(KEY) ?? 'null');
    return typeof data === 'object' && data !== null && !Array.isArray(data) ? restore(data as Data, pool) : undefined;
  } catch {
    // Unreadable saves are the same as none.
    return undefined;
  }
}

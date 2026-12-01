import type { GameState } from '../game/state';
import type { Pose } from './goat';

export const USUAL_MOODS: readonly Pose[] = ['sigh', 'eyeroll'];
export const SPECIAL_MOODS: readonly Pose[] = ['whistle', 'cover', 'hide', 'stare'];
const EVERY = 8;
const FIRST = 2;

/** Differs from climb to climb, but not from one look to the next. */
function seedOf({ levels }: GameState): number {
  return levels.slice(0, FIRST + 1).reduce((sum, l) => sum * 3 + (l.id.codePointAt(1) ?? 0), 0);
}

/** How Pixel takes the page. Mostly the usual way, and now and then in a special one. */
export function moodFor(s: GameState): Pose {
  const seed = seedOf(s);
  const turn = s.index - FIRST - (seed % (EVERY - FIRST));
  const isSpecial = turn >= 0 && turn % EVERY === 0;
  const list = isSpecial ? SPECIAL_MOODS : USUAL_MOODS;
  const at = isSpecial ? turn / EVERY + seed : s.index;
  return list[at % list.length] ?? 'sigh';
}

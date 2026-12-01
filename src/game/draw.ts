import type { Level } from './types';

/** Returns a number from 0 up to, but not including, 1. */
export type Rng = () => number;

const GENTLE_COUNT = 3;

export function shuffle<T>(xs: readonly T[], rng: Rng): readonly T[] {
  const keyed = xs.map((x) => ({ x, key: rng() }));
  // Reversing first keeps a constant rng from returning the input order.
  return [...keyed].reverse().sort((a, b) => a.key - b.key).map(({ x }) => x);
}

/** One long path through every camp: its gentle levels first, then its steep ones, each group shuffled. */
export function drawClimb(camps: readonly (readonly Level[])[], rng: Rng): readonly Level[] {
  return camps.flatMap((camp) => [
    ...shuffle(camp.slice(0, GENTLE_COUNT), rng),
    ...shuffle(camp.slice(GENTLE_COUNT), rng),
  ]);
}

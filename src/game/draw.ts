import type { Level } from './types';

/** Returns a number from 0 up to, but not including, 1. */
export type Rng = () => number;

const GENTLE_COUNT = 3;

function pick<T>(xs: readonly T[], rng: Rng): T {
  const chosen = xs[Math.floor(rng() * xs.length)];
  if (chosen === undefined) throw new Error('No valid pair of levels');
  return chosen;
}

/** One gentle level, then one steep level of a different type. */
export function drawCamp(levels: readonly Level[], rng: Rng): readonly [Level, Level] {
  const gentle = pick(levels.slice(0, GENTLE_COUNT), rng);
  const steep = pick(
    levels.slice(GENTLE_COUNT).filter((l) => l.type !== gentle.type),
    rng,
  );
  return [gentle, steep];
}

export function shuffle<T>(xs: readonly T[], rng: Rng): readonly T[] {
  const keyed = xs.map((x) => ({ x, key: rng() }));
  // Reversing first keeps a constant rng from returning the input order.
  return [...keyed].reverse().sort((a, b) => a.key - b.key).map(({ x }) => x);
}

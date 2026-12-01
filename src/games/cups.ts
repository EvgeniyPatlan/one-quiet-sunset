import type { Rng } from '../game/draw';

export type Swap = readonly [number, number];

const SWAPS: readonly Swap[] = [[0, 1], [1, 2], [0, 2]];

/** The place of the cup that hides the pebble. */
export const newCups = (rng: Rng): number => Math.floor(rng() * SWAPS.length);

export const swaps = (count: number, rng: Rng): readonly Swap[] =>
  Array.from({ length: count }, () => SWAPS[Math.floor(rng() * SWAPS.length)] ?? [0, 1]);

export function applySwap(place: number, [a, b]: Swap): number {
  if (place === a) return b;
  return place === b ? a : place;
}

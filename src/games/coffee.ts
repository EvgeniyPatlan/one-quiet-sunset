import type { Rng } from '../game/draw';

export interface Target {
  readonly from: number;
  readonly to: number;
}

const TARGET_WIDTH = 0.22;
const EDGE = 0.15;

/** Where the marker is, from 0 to 1 and back once per swing. */
export function markerAt(seconds: number, swing: number): number {
  const part = (seconds % swing) / swing;
  return part <= 0.5 ? part * 2 : 2 - part * 2;
}

export function newTarget(rng: Rng): Target {
  const from = EDGE + rng() * (1 - 2 * EDGE - TARGET_WIDTH);
  return { from, to: from + TARGET_WIDTH };
}

export const isPerfect = (place: number, { from, to }: Target): boolean => place >= from && place <= to;

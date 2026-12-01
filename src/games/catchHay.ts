import type { Rng } from '../game/draw';
import { LONGEST_STEP } from './campfire';

export const BALES = 12;
const NEEDED = 8;
export const FIELD_WIDTH = 360;
export const FIELD_HEIGHT = 220;
const EDGE = 30;
const CATCH_Y = 178;
const REACH = 34;
const FALL = 95;
const BASKET_SPEED = 250;
const BETWEEN = 105;

export interface Bale {
  readonly x: number;
  readonly y: number;
  readonly done: boolean;
  readonly caught: boolean;
}

export interface Catch {
  readonly x: number;
  readonly bales: readonly Bale[];
  readonly caught: number;
  readonly over: boolean;
  readonly won: boolean;
}

export function newCatch(rng: Rng): Catch {
  const bales = Array.from({ length: BALES }, (_, i): Bale => ({
    x: EDGE + rng() * (FIELD_WIDTH - 2 * EDGE),
    y: -20 - i * BETWEEN,
    done: false,
    caught: false,
  }));
  return { x: FIELD_WIDTH / 2, bales, caught: 0, over: false, won: false };
}

function drop(bale: Bale, dt: number, basket: number): Bale {
  if (bale.done) return bale;
  const y = bale.y + FALL * dt;
  if (y < CATCH_Y) return { ...bale, y };
  const caught = Math.abs(bale.x - basket) <= REACH;
  return { ...bale, y, done: caught || y > FIELD_HEIGHT, caught };
}

/** `way` is -1 for left, 1 for right and 0 for standing still. */
export function stepCatch(s: Catch, seconds: number, way: number): Catch {
  if (s.over) return s;
  const dt = Math.min(seconds, LONGEST_STEP);
  const x = Math.min(FIELD_WIDTH - EDGE, Math.max(EDGE, s.x + way * BASKET_SPEED * dt));
  const bales = s.bales.map((b) => drop(b, dt, x));
  const caught = bales.filter((b) => b.caught).length;
  const over = bales.every((b) => b.done);
  return { x, bales, caught, over, won: over && caught >= NEEDED };
}

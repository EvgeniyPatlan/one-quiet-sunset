import type { Rng } from '../game/draw';

export const JUMPS = 8;
const FIRST_FIRE = 420;
const GAP_LEAST = 190;
const GAP_SPREAD = 110;
export const GOAT_X = 70;
const HALF_WIDTH = 18;
const FLAME_HEIGHT = 26;
const SPEED = 150;
const JUMP = 300;
const GRAVITY = 900;
const MAX_BURNS = 2;
/** A hidden tab must not fast-forward the game. */
export const LONGEST_STEP = 0.05;

export interface Fire {
  readonly x: number;
  readonly burned: boolean;
  readonly passed: boolean;
}

export interface Campfire {
  readonly fires: readonly Fire[];
  /** Height above the ground, and how fast it grows. */
  readonly height: number;
  readonly rise: number;
  readonly burns: number;
  readonly over: boolean;
  readonly won: boolean;
}

export function newCampfire(rng: Rng): Campfire {
  let x = FIRST_FIRE;
  const fires = Array.from({ length: JUMPS }, (): Fire => {
    const fire = { x, burned: false, passed: false };
    x += GAP_LEAST + rng() * GAP_SPREAD;
    return fire;
  });
  return { fires, height: 0, rise: 0, burns: 0, over: false, won: false };
}

function moveFire(fire: Fire, dt: number, height: number): Fire {
  const x = fire.x - SPEED * dt;
  const burned = fire.burned || (Math.abs(x - GOAT_X) < HALF_WIDTH && height < FLAME_HEIGHT);
  return { x, burned, passed: fire.passed || x < GOAT_X - HALF_WIDTH };
}

export function stepCampfire(s: Campfire, seconds: number, jump: boolean): Campfire {
  if (s.over) return s;
  const dt = Math.min(seconds, LONGEST_STEP);
  const rise = jump && s.height === 0 ? JUMP : s.rise;
  const height = Math.max(0, s.height + rise * dt);
  const fires = s.fires.map((f) => moveFire(f, dt, height));
  const burns = fires.filter((f) => f.burned).length;
  const over = fires.every((f) => f.passed);
  return { fires, height, rise: height === 0 ? 0 : rise - GRAVITY * dt, burns, over, won: over && burns <= MAX_BURNS };
}

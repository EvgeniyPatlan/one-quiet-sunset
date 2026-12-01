import type { CampId, Level } from './types';

/** Returns a number from 0 up to, but not including, 1. */
export type Rng = () => number;

export function shuffle<T>(xs: readonly T[], rng: Rng): readonly T[] {
  const keyed = xs.map((x) => ({ x, key: rng() }));
  // Reversing first keeps a constant rng from returning the input order.
  return [...keyed].reverse().sort((a, b) => a.key - b.key).map(({ x }) => x);
}

export const LENGTHS = [2, 4, 6] as const;

/** What the player wants to climb. */
export interface Choice {
  readonly perCamp: (typeof LENGTHS)[number];
  readonly camps: readonly CampId[];
}

const ALL_CAMPS: readonly CampId[] = ['linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey', 'cloud'];

export const CHOICE: Choice = { perCamp: 4, camps: ALL_CAMPS };

/** Where the steep levels of a camp begin. */
const halfOf = (levels: readonly Level[]): number => Math.floor(levels.length / 2);

const isSql = (l: Level): boolean => l.answer.kind === 'sql';

/** If the camp has real SQL levels and none was drawn, one takes the place of a drawn level as steep as itself. */
function withSql(drawn: readonly Level[], levels: readonly Level[], rng: Rng): readonly Level[] {
  const [sql] = drawn.some(isSql) ? [] : shuffle(levels.filter(isSql), rng);
  if (!sql) return drawn;
  const isGentle = (l: Level): boolean => levels.indexOf(l) < halfOf(levels);
  const place = drawn.findIndex((l) => isGentle(l) === isGentle(sql));
  return drawn.map((l, i) => (i === place ? sql : l));
}

/** The chosen camps in climbing order. In each, gentle levels first, then steep ones, drawn at random. */
export function drawRoute(pool: Readonly<Record<CampId, readonly Level[]>>, { perCamp, camps }: Choice, rng: Rng): readonly Level[] {
  const wanted = ALL_CAMPS.filter((camp) => camps.length === 0 || camps.includes(camp));
  return wanted.flatMap((camp) => {
    const levels = pool[camp];
    const half = halfOf(levels);
    const gentle = shuffle(levels.slice(0, half), rng).slice(0, Math.ceil(perCamp / 2));
    const steep = shuffle(levels.slice(half), rng).slice(0, Math.floor(perCamp / 2));
    return withSql([...gentle, ...steep], levels, rng);
  });
}

/** The choice a climb was drawn from, as near as its levels tell. */
export function choiceOf(levels: readonly Level[]): Choice {
  const camps = ALL_CAMPS.filter((camp) => levels.some((l) => l.camp === camp));
  const average = levels.length / Math.max(1, camps.length);
  const perCamp = LENGTHS.find((n) => n >= average) ?? 6;
  return { perCamp, camps };
}

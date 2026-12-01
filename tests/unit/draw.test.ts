import type { Level } from '../../src/game/types';
import { CAMPS, LEVELS } from '../../src/content';
import { CHOICE, LENGTHS, drawRoute, shuffle } from '../../src/game/draw';

function seeded(seed: number): () => number {
  let n = seed;
  return () => ((n = (n * 9301 + 49297) % 233280) / 233280);
}

const camps = Object.values(CAMPS);
const climbs = Array.from({ length: 100 }, (_, seed) => drawRoute(CAMPS, { ...CHOICE, perCamp: 6 }, seeded(seed * 37)));

test('the longest climb has six different levels of each camp, in camp order', () => {
  for (const climb of climbs) {
    expect(climb).toHaveLength(42);
    expect(new Set(climb.map((l) => l.id)).size).toBe(42);
    expect([...new Set(climb.map((l) => l.camp))]).toEqual(Object.keys(CAMPS));
  }
});

test('in each camp gentle levels come before steep ones', () => {
  for (const climb of climbs) {
    camps.forEach((camp, i) => {
      const places = climb.slice(i * 6, i * 6 + 6).map((l) => camp.indexOf(l));
      expect(places.slice(0, 3).every((n) => n >= 0 && n < camp.length / 2)).toBe(true);
      expect(places.slice(3).every((n) => n >= camp.length / 2)).toBe(true);
    });
  }
});

test('over many climbs every level turns up', () => {
  expect(new Set(climbs.flat().map((l) => l.id)).size).toBe(LEVELS.length);
});

test('climbs differ', () => {
  expect(new Set(climbs.map((c) => c.map((l) => l.id).join())).size).toBeGreaterThan(50);
});

test('shuffle keeps the members and leaves its input alone', () => {
  const input = Object.freeze([1, 2, 3, 4, 5]);
  expect([...shuffle(input, Math.random)].sort()).toEqual([1, 2, 3, 4, 5]);
  expect(shuffle(input, () => 0)).not.toEqual(input);
});

const isSql = (l: Level): boolean => l.answer.kind === 'sql';

test.each(LENGTHS)('a climb of %i per camp with Postgres Cliffs always has a real SQL level', (perCamp) => {
  const some = Array.from({ length: 300 }, (_, seed) => drawRoute(CAMPS, { ...CHOICE, perCamp }, seeded(seed * 37)));
  for (const climb of some) {
    const cliffs = climb.filter((l) => l.camp === 'postgres');
    expect(cliffs.some(isSql)).toBe(true);
    expect(new Set(cliffs.map((l) => l.id)).size).toBe(perCamp);
    const places = cliffs.map((l) => CAMPS.postgres.indexOf(l) < CAMPS.postgres.length / 2);
    expect(places).toEqual(Array.from({ length: perCamp }, (_, i) => i < perCamp / 2));
  }
  const shown = new Set(some.flat().filter(isSql).map((l) => l.id));
  expect(shown.size).toBe(CAMPS.postgres.filter(isSql).length);
  expect(some.flat().some((l) => l.camp === 'postgres' && !isSql(l))).toBe(true);
});

test('a camp without real SQL levels, or a climb without Postgres Cliffs, needs none', () => {
  expect(drawRoute(CAMPS, { perCamp: 2, camps: ['mysql'] }, seeded(1)).some(isSql)).toBe(false);
  const plain = { ...CAMPS, postgres: CAMPS.postgres.filter((l) => !isSql(l)).slice(0, 20) };
  expect(drawRoute(plain, { perCamp: 4, camps: ['postgres'] }, seeded(1))).toHaveLength(4);
});

const cliffs = CAMPS.postgres;
const pool = (postgres: readonly Level[]) => ({ ...CAMPS, postgres });
const onlyCliffs = { perCamp: 2, camps: ['postgres'] } as const;
const sqlLevels = cliffs.filter(isSql);
const plainLevels = cliffs.filter((l) => !isSql(l));

test('a draw that already holds a real SQL level is left as drawn', () => {
  expect(drawRoute(pool(sqlLevels.slice(0, 2)), onlyCliffs, seeded(1))).toEqual(sqlLevels.slice(0, 2));
});

test('a camp without real SQL levels is left as drawn', () => {
  expect(drawRoute(pool(plainLevels.slice(0, 2)), onlyCliffs, seeded(1))).toEqual(plainLevels.slice(0, 2));
});

test.each([0, 1, 2, 3, 4])('a pool of five keeps its steepness with the real SQL level in place %i', (place) => {
  const five = plainLevels.slice(0, 5).map((l, i) => (i === place ? sqlLevels[0]! : l));
  for (let seed = 0; seed < 30; seed++) {
    const [gentle, steep] = drawRoute(pool(five), onlyCliffs, seeded(seed * 37));
    expect([gentle, steep].includes(sqlLevels[0])).toBe(true);
    expect(five.indexOf(gentle!) < 2 && five.indexOf(steep!) >= 2).toBe(true);
  }
});

test('a constant rng still gives a whole route with real SQL', () => {
  const route = drawRoute(CAMPS, CHOICE, () => 0.5);
  expect(new Set(route).size).toBe(28);
  expect(route.some(isSql)).toBe(true);
});

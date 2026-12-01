import { CAMPS, LEVELS } from '../../src/content';
import { CHOICE, drawRoute, shuffle } from '../../src/game/draw';

function seeded(seed: number): () => number {
  let n = seed;
  return () => ((n = (n * 9301 + 49297) % 233280) / 233280);
}

const camps = Object.values(CAMPS);
const climbs = Array.from({ length: 100 }, (_, seed) => drawRoute(CAMPS, { ...CHOICE, perCamp: 6 }, seeded(seed * 37)));

test('a climb is one long path through every level, once each', () => {
  for (const climb of climbs) {
    expect(climb).toHaveLength(42);
    expect(new Set(climb.map((l) => l.id)).size).toBe(LEVELS.length);
  }
});

test('camps come in order, and gentle levels before steep ones', () => {
  for (const climb of climbs) {
    camps.forEach((camp, i) => {
      const ids = climb.slice(i * 6, i * 6 + 6).map((l) => l.id);
      expect([...ids.slice(0, 3)].sort()).toEqual(camp.slice(0, 3).map((l) => l.id));
      expect([...ids.slice(3)].sort()).toEqual(camp.slice(3).map((l) => l.id));
    });
  }
});

test('climbs differ', () => {
  expect(new Set(climbs.map((c) => c.map((l) => l.id).join())).size).toBeGreaterThan(50);
});

test('shuffle keeps the members and leaves its input alone', () => {
  const input = Object.freeze([1, 2, 3, 4, 5]);
  expect([...shuffle(input, Math.random)].sort()).toEqual([1, 2, 3, 4, 5]);
  expect(shuffle(input, () => 0)).not.toEqual(input);
});

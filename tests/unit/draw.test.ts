import { MYSQL_LEVELS } from '../../src/content/mysql';
import { CAMPS } from '../../src/content';
import { drawCamp, drawClimb, shuffle } from '../../src/game/draw';

const draws = Array.from({ length: 500 }, () => drawCamp(MYSQL_LEVELS, Math.random));

test('first level is gentle and second is steep', () => {
  for (const [gentle, steep] of draws) {
    expect(['M1', 'M2', 'M3']).toContain(gentle.id);
    expect(['M4', 'M5', 'M6']).toContain(steep.id);
  }
});

test('the two levels differ in type', () => {
  for (const [gentle, steep] of draws) expect(gentle.type).not.toBe(steep.type);
});

test('every level can appear', () => {
  expect([...new Set(draws.flat().map((l) => l.id))].sort()).toEqual(['M1', 'M2', 'M3', 'M4', 'M5', 'M6']);
});

test('a steep level of the same type is never drawn', () => {
  const camp = MYSQL_LEVELS.map((l, i) => ({ ...l, type: i === 5 ? ('Panic' as const) : ('Fix' as const) }));
  for (const n of [0, 0.5, 0.999]) expect(drawCamp(camp, () => n)[1].id).toBe('M6');
});

test('a camp with no valid pair is rejected', () => {
  const camp = MYSQL_LEVELS.map((l) => ({ ...l, type: 'Fix' as const }));
  expect(() => drawCamp(camp, Math.random)).toThrow('No valid pair of levels');
});

test('shuffle keeps the members and leaves its input alone', () => {
  const input = Object.freeze([1, 2, 3, 4, 5]);
  expect([...shuffle(input, Math.random)].sort()).toEqual([1, 2, 3, 4, 5]);
  expect(shuffle(input, () => 0)).not.toEqual(input);
});

function seeded(seed: number): () => number {
  let n = seed;
  return () => ((n = (n * 9301 + 49297) % 233280) / 233280);
}

test('a climb is MySQL then Postgres, varied inside each camp, with real SQL', () => {
  const camps = [CAMPS.mysql!, CAMPS.postgres!];
  const climbs = Array.from({ length: 200 }, (_, seed) => drawClimb(camps, seeded(seed)));
  for (const climb of climbs) {
    expect(climb.map((l) => l.camp)).toEqual(['mysql', 'mysql', 'postgres', 'postgres']);
    expect(climb[0]!.type).not.toBe(climb[1]!.type);
    expect(climb[2]!.type).not.toBe(climb[3]!.type);
    expect(climb.some((l) => l.answer.kind === 'sql')).toBe(true);
  }
  const seen = new Set(climbs.flat().map((l) => l.id));
  expect([...seen].sort()).toEqual([...camps.flat().map((l) => l.id)].sort());
});

test('a climb that can never have SQL is refused', () => {
  expect(() => drawClimb([CAMPS.mysql!], seeded(1))).toThrow('No climb');
});

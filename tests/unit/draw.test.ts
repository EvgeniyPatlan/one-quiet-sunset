import { MYSQL_LEVELS } from '../../src/content/mysql';
import { drawCamp, shuffle } from '../../src/game/draw';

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

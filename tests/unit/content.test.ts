import { readFileSync } from 'node:fs';
import { CAMPS, LEVELS } from '../../src/content';
import { MYSQL_LEVELS } from './fixtures';
import type { Level } from '../../src/game/types';

test('camp has M1 to M6', () => {
  expect(MYSQL_LEVELS.map((l) => l.id)).toEqual(['M1', 'M2', 'M3', 'M4', 'M5', 'M6']);
});

test('each choice has exactly one right option', () => {
  for (const l of LEVELS) {
    if (l.answer.kind === 'choice') expect(l.answer.options.filter((o) => !o.disaster)).toHaveLength(1);
  }
});

test('M1 accepts both condition orders', () => {
  const a = MYSQL_LEVELS[0]!.answer;
  expect(a.kind === 'pieces' && a.accepted).toEqual([
    ["created_at >= '2026-11-30'", 'AND', "created_at < '2026-12-01'"],
    ["created_at < '2026-12-01'", 'AND', "created_at >= '2026-11-30'"],
  ]);
});

test('no decoy is part of an accepted answer', () => {
  for (const l of LEVELS) {
    if (l.answer.kind !== 'pieces') continue;
    for (const d of l.answer.decoys) expect(l.answer.accepted.flat()).not.toContain(d);
  }
});

test('complete camps have their six levels in order, and every id is unique', () => {
  expect(Object.keys(CAMPS)).toEqual(['linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey', 'cloud']);
  for (const [i, camp] of Object.values(CAMPS).entries()) {
    const numbers = camp.map((l) => Number(l.id.slice(1)));
    expect(camp.every((l) => l.id[0] === 'LNMGPVC'[i])).toBe(true);
    expect([...numbers].sort((a, b) => a - b)).toEqual(numbers.map((_, n) => n + 1));
    // The first half is gentle: it holds 1 to 3 and 7 to 9, and never 4 to 6 or 10 to 12.
    const gentle = numbers.slice(0, numbers.length / 2);
    expect(numbers.length % 2).toBe(0);
    expect([1, 2, 3, 7, 8, 9].every((n) => gentle.includes(n))).toBe(true);
    expect([4, 5, 6, 10, 11, 12].some((n) => gentle.includes(n))).toBe(false);
    // Panic is never gentle.
    expect(camp.slice(0, numbers.length / 2).some((l) => l.type === 'Panic')).toBe(false);
  }
  expect(LEVELS.length).toBeGreaterThanOrEqual(84);
  expect(new Set(LEVELS.map((l) => l.name)).size).toBe(LEVELS.length);
  expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
});

test('each level knows its camp', () => {
  const letters = { L: 'linux', N: 'network', M: 'mysql', G: 'mongo', P: 'postgres', V: 'valkey', C: 'cloud' } as const;
  for (const l of LEVELS) expect(l.camp).toBe(letters[l.id[0] as keyof typeof letters]);
});

test('each command level accepts its own reference', () => {
  const commands = LEVELS.flatMap((l) => (l.answer.kind === 'command' ? [l.answer] : []));
  expect(commands).toHaveLength(5);
  for (const a of commands) expect(a.check(a.reference)).toBe('right');
});

const flat = (text: string): string => text.replace(/[`*]/g, '').replace(/\s+/g, ' ').toLowerCase();
const scenario = flat(readFileSync('docs/scenario.md', 'utf8'));

function disastersOf({ answer }: Level): readonly string[] {
  if (answer.kind === 'choice') return answer.options.flatMap((o) => (o.disaster ? [o.disaster] : []));
  return [answer.disaster];
}

function copyOf(l: Level): readonly string[] {
  // A query shown in its own block is called "This query" in the scene.
  const scene = l.scene.replace(/^This query /, '');
  const lines = [l.name, scene, l.code, l.task, l.reason, ...l.hay, l.success, ...disastersOf(l)];
  const { answer } = l;
  const parts =
    answer.kind === 'order' ? answer.steps
    : answer.kind === 'match' ? answer.pairs.flat()
    : answer.kind === 'pieces' ? [...answer.accepted.flat(), ...answer.decoys]
    : answer.kind === 'choice' ? answer.options.map((o) => o.text)
    : answer.kind === 'command' || answer.kind === 'sql' ? [answer.reference]
    : [];
  return [...lines, ...parts].filter((line): line is string => line !== undefined);
}

const fresh = LEVELS.filter((l) => l.camp !== 'mysql' || Number(l.id.slice(1)) > 6);
test.each(fresh.map((l) => [l.id, l] as const))('%s is told in the words of the scenario', (_, level) => {
  for (const line of copyOf(level)) expect(scenario).toContain(flat(line));
});

test('camps that have grown hold forty-two levels each', () => {
  for (const id of ['linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey'] as const) {
    expect(CAMPS[id]).toHaveLength(42);
  }
});

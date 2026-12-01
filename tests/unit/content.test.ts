import { MYSQL_LEVELS } from '../../src/content/mysql';

test('camp has M1 to M6', () => {
  expect(MYSQL_LEVELS.map((l) => l.id)).toEqual(['M1', 'M2', 'M3', 'M4', 'M5', 'M6']);
});

test('each choice has exactly one right option', () => {
  for (const l of MYSQL_LEVELS) {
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
  for (const l of MYSQL_LEVELS) {
    if (l.answer.kind !== 'pieces') continue;
    for (const d of l.answer.decoys) expect(l.answer.accepted.flat()).not.toContain(d);
  }
});

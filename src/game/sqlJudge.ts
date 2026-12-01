import { UI } from '../content/ui';
import { failure } from './check';
import type { Again, Verdict } from './check';
import { plainText } from './text';
import type { Answer, Level, Row } from './types';

export type SqlOutcome =
  /** `rows` may be cut short; `count` is the full number. */
  | { readonly kind: 'rows'; readonly columns: number; readonly count: number; readonly rows: readonly Row[] }
  | { readonly kind: 'error'; readonly message: string }
  | { readonly kind: 'timeout' }
  | { readonly kind: 'unavailable' };

/** Rows as sorted text, so they can be compared whatever their order. JSON keeps NULL apart from 'NULL'. */
const sorted = (rows: readonly Row[]): readonly string[] => rows.map((row) => JSON.stringify(row)).sort();

function sameRows(a: readonly Row[], b: readonly Row[]): boolean {
  const [x, y] = [sorted(a), sorted(b)];
  return x.length === y.length && x.every((row, i) => row === y[i]);
}

/** In wider results only neighbouring columns are searched, which stays cheap. */
const WIDEST = 12;

/** Every run of `width` neighbouring columns. */
function windows(columns: number, width: number): readonly (readonly number[])[] {
  return Array.from({ length: Math.max(0, columns - width + 1) }, (_, from) =>
    Array.from({ length: width }, (_, i) => from + i),
  );
}

/** Every way to keep `width` of the columns, in their order. */
function keeps(columns: number, width: number, from = 0): readonly (readonly number[])[] {
  if (width === 0) return [[]];
  const firsts = Array.from({ length: Math.max(0, columns - from - width + 1) }, (_, i) => from + i);
  return firsts.flatMap((first) => keeps(columns, width - 1, first + 1).map((rest) => [first, ...rest]));
}

/** True if some of the columns, in their order, hold exactly the expected rows. */
function hidesRows(rows: readonly Row[], columns: number, expected: readonly Row[]): boolean {
  const width = expected[0]?.length ?? 0;
  const choices = columns > WIDEST ? windows(columns, width) : keeps(columns, width);
  return choices.some((kept) =>
    sameRows(rows.map((row) => kept.map((i) => row[i] ?? null)), expected),
  );
}

/** SQL with case and spacing evened out, except inside quotes. */
function evenSql(sql: string): string {
  const parts = plainText(sql).trim().replace(/\s*;$/, '').split(/('[^']*'|"[^"]*")/);
  return parts
    .map((part, i) => (i % 2 === 1 ? part : part.toLowerCase().replace(/\s+/g, ' ').replace(/ ?([=(),.]) ?/g, '$1')))
    .join('');
}

type SqlAnswer = Extract<Answer, { kind: 'sql' }>;

function judgeRows(level: Level, answer: SqlAnswer, o: Extract<SqlOutcome, { kind: 'rows' }>): Verdict | Again {
  const { rows: expected, almost, disaster } = answer;
  if (o.columns === 0) return { again: UI.noRows };
  if (o.count !== expected.length) return failure(level, disaster);
  if (sameRows(o.rows, expected)) return { ok: true };
  if (almost && sameRows(o.rows, almost)) return { again: UI.wrongColumn };
  return hidesRows(o.rows, o.columns, expected) ? { again: UI.extraColumns } : failure(level, disaster);
}

export function judgeSql(level: Level, text: string, o: SqlOutcome): Verdict | Again {
  const { answer } = level;
  if (answer.kind !== 'sql') throw new Error('Not a SQL level');
  switch (o.kind) {
    case 'rows':
      return judgeRows(level, answer, o);
    case 'error':
      return { again: UI.sqlError(o.message) };
    case 'timeout':
      return { again: UI.sqlTimeout };
    case 'unavailable':
      return evenSql(text) === evenSql(answer.reference) ? { ok: true } : { again: UI.sqlUnavailable(answer.reference) };
  }
}

import { PGlite } from '@electric-sql/pglite';
import type { SqlOutcome } from '../game/sqlJudge';
import { plainText } from '../game/text';
import type { Row } from '../game/types';
import { SEED } from './seed';

export interface Sandbox {
  run(sql: string): Promise<SqlOutcome>;
}

const MAX_ROWS = 100;

/** The pretend activity table must also answer to its full name. */
const REAL_ACTIVITY = /\bpg_catalog\s*\.\s*pg_stat_activity\b/gi;

const asText = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));

/** A fresh in-memory Postgres with the level data. Meant for one query. */
export async function openSandbox(): Promise<Sandbox> {
  const db = await PGlite.create();
  await db.exec(SEED);
  return {
    async run(sql) {
      try {
        const result = await db.query<unknown[]>(plainText(sql).replace(REAL_ACTIVITY, 'pg_stat_activity'), [], { rowMode: 'array' });
        const rows: readonly Row[] = result.rows.slice(0, MAX_ROWS).map((row) => row.map(asText));
        return { kind: 'rows', columns: result.fields.length, count: result.rows.length, rows };
      } catch (e) {
        return { kind: 'error', message: e instanceof Error ? e.message : String(e) };
      }
    },
  };
}

import type { SqlOutcome } from '../game/sqlJudge';

export interface ToWorker {
  readonly sql: string;
}

/** "ready" once seeded, "running" just before the query, then the outcome. */
export type FromWorker = 'ready' | 'running' | SqlOutcome;

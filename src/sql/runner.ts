import type { SqlOutcome } from '../game/sqlJudge';
import type { FromWorker, ToWorker } from './protocol';

export interface SqlRunner {
  /** Starts a sandbox ahead of time. */
  warm(): void;
  /** Stops a sandbox that is not needed for now. */
  rest(): void;
  /** True when a query would start at once. */
  isReady(): boolean;
  run(sql: string): Promise<SqlOutcome>;
  destroy(): void;
}

/** A query has this long, startup not included. */
export const QUERY_MS = 3000;
export const START_MS = 60000;

interface Lane {
  readonly worker: Worker;
  readonly state: 'starting' | 'ready' | 'failed';
}

const UNAVAILABLE: SqlOutcome = { kind: 'unavailable' };

/** Runs one query in one worker and always stops the worker afterwards. */
function runIn({ worker, state }: Lane, sql: string, onStart: (stop: () => void) => void): Promise<SqlOutcome> {
  return new Promise((resolve) => {
    let timer: ReturnType<typeof setTimeout>;
    const finish = (outcome: SqlOutcome): void => {
      clearTimeout(timer);
      worker.onmessage = null;
      worker.onerror = null;
      worker.terminate();
      resolve(outcome);
    };
    const send = (): void => worker.postMessage({ sql } satisfies ToWorker);
    timer = setTimeout(() => finish(UNAVAILABLE), START_MS);
    worker.onerror = (e) => {
      e.preventDefault();
      finish(UNAVAILABLE);
    };
    worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      if (data === 'ready') send();
      else if (data === 'running') {
        clearTimeout(timer);
        timer = setTimeout(() => finish({ kind: 'timeout' }), QUERY_MS);
      } else finish(data);
    };
    onStart(() => finish(UNAVAILABLE));
    if (state === 'ready') send();
  });
}

export function createRunner(makeWorker: () => Worker): SqlRunner {
  let spare: Lane | undefined;
  let stops: readonly (() => void)[] = [];
  let destroyed = false;

  const warm = (): void => {
    if (destroyed || (spare && spare.state !== 'failed')) return;
    try {
      const worker = makeWorker();
      const become = (state: Lane['state']): void => {
        if (spare?.worker !== worker) return;
        spare = { worker, state };
        if (state === 'failed') worker.terminate();
      };
      spare = { worker, state: 'starting' };
      worker.onmessage = ({ data }: MessageEvent<FromWorker>) => become(data === 'ready' ? 'ready' : 'failed');
      worker.onerror = (e) => {
        e.preventDefault();
        become('failed');
      };
    } catch {
      // No workers in this browser: run() reports it as unavailable.
      spare = undefined;
    }
  };

  const run = async (sql: string): Promise<SqlOutcome> => {
    warm();
    const lane = spare;
    if (!lane || destroyed) return UNAVAILABLE;
    spare = undefined;
    let mine: (() => void) | undefined;
    const outcome = await runIn(lane, sql, (stop) => {
      mine = stop;
      stops = [...stops, stop];
    });
    stops = stops.filter((stop) => stop !== mine);
    if (outcome.kind !== 'unavailable') warm();
    return outcome;
  };

  const rest = (): void => {
    spare?.worker.terminate();
    spare = undefined;
  };

  const destroy = (): void => {
    destroyed = true;
    rest();
    stops.forEach((stop) => stop());
  };

  return { warm, rest, isReady: () => spare?.state === 'ready', run, destroy };
}

export const browserRunner = (): SqlRunner =>
  createRunner(() => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }));

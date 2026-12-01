import { createRunner, QUERY_MS, START_MS } from '../../src/sql/runner';
import type { FromWorker } from '../../src/sql/protocol';

class FakeWorker {
  readonly sent: unknown[] = [];
  terminated = false;
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  postMessage(m: unknown): void { this.sent.push(m); }
  terminate(): void { this.terminated = true; }
  say(data: FromWorker): void { this.onmessage?.({ data } as MessageEvent); }
  fail(): void { this.onerror?.({ preventDefault: () => undefined } as ErrorEvent); }
}

let made: FakeWorker[];
const runner = () => createRunner(() => {
  const w = new FakeWorker();
  made.push(w);
  return w as unknown as Worker;
});
const ROWS = { kind: 'rows', columns: 1, count: 1, rows: [['1']] } as const;

beforeEach(() => { made = []; vi.useFakeTimers(); });
afterEach(() => vi.useRealTimers());

test('warming makes one spare, once', () => {
  const r = runner();
  r.warm();
  r.warm();
  expect(made).toHaveLength(1);
});

test('a run uses the spare, stops it and warms another', async () => {
  const r = runner();
  r.warm();
  made[0]!.say('ready');
  const result = r.run('SELECT 1');
  expect(made[0]!.sent).toEqual([{ sql: 'SELECT 1' }]);
  made[0]!.say('running');
  made[0]!.say(ROWS);
  expect(await result).toEqual(ROWS);
  expect(made[0]!.terminated).toBe(true);
  expect(made).toHaveLength(2);
  void r.run('SELECT 2');
  expect(made[1]!.sent).toEqual([]);
  made[1]!.say('ready');
  expect(made[1]!.sent).toEqual([{ sql: 'SELECT 2' }]);
});

test('a slow start does not use up the query time', async () => {
  const r = runner();
  const result = r.run('SELECT 1');
  vi.advanceTimersByTime(START_MS - 1);
  made[0]!.say('ready');
  made[0]!.say('running');
  vi.advanceTimersByTime(QUERY_MS - 1);
  made[0]!.say(ROWS);
  expect(await result).toEqual(ROWS);
});

test('a query is stopped at three seconds', async () => {
  const r = runner();
  const result = r.run('SELECT pg_sleep(60)');
  made[0]!.say('ready');
  made[0]!.say('running');
  vi.advanceTimersByTime(QUERY_MS);
  expect(await result).toEqual({ kind: 'timeout' });
  expect(made[0]!.terminated).toBe(true);
  expect(QUERY_MS).toBe(3000);
  expect(START_MS).toBe(60000);
});

test('a start that never ends, or fails, is unavailable', async () => {
  const r = runner();
  const slow = r.run('SELECT 1');
  vi.advanceTimersByTime(START_MS);
  expect(await slow).toEqual({ kind: 'unavailable' });
  const broken = r.run('SELECT 1');
  made.at(-1)!.fail();
  expect(await broken).toEqual({ kind: 'unavailable' });
});

test('a spare that failed while waiting is replaced at the next run', async () => {
  const r = runner();
  r.warm();
  made[0]!.fail();
  expect(made).toHaveLength(1);
  expect(made[0]!.terminated).toBe(true);
  const result = r.run('SELECT 1');
  expect(made).toHaveLength(2);
  made[1]!.say('ready');
  made[1]!.say(ROWS);
  expect(await result).toEqual(ROWS);
});

test('a worker that cannot be made is unavailable', async () => {
  const r = createRunner(() => { throw new Error('no workers here'); });
  r.warm();
  expect(await r.run('SELECT 1')).toEqual({ kind: 'unavailable' });
});

test('a failed start is not retried until asked, so nothing loops', async () => {
  const r = runner();
  const result = r.run('SELECT 1');
  made[0]!.fail();
  await result;
  expect(made).toHaveLength(1);
});

test('rest stops the spare, and the next run starts a new one', async () => {
  const r = runner();
  r.warm();
  r.rest();
  expect(made[0]!.terminated).toBe(true);
  const result = r.run('SELECT 1');
  expect(made).toHaveLength(2);
  made[1]!.say('ready');
  made[1]!.say(ROWS);
  expect(await result).toEqual(ROWS);
});

test('it can say whether a query would start at once', () => {
  const r = runner();
  expect(r.isReady()).toBe(false);
  r.warm();
  expect(r.isReady()).toBe(false);
  made[0]!.say('ready');
  expect(r.isReady()).toBe(true);
  r.rest();
  expect(r.isReady()).toBe(false);
});

test('destroy stops everything and settles a waiting run', async () => {
  const r = runner();
  const result = r.run('SELECT 1');
  r.destroy();
  expect(await result).toEqual({ kind: 'unavailable' });
  expect(made.every((w) => w.terminated)).toBe(true);
  r.warm();
  expect(await r.run('SELECT 1')).toEqual({ kind: 'unavailable' });
  expect(made).toHaveLength(1);
  expect(vi.getTimerCount()).toBe(0);
});

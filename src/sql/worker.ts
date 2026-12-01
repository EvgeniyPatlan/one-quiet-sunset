import type { FromWorker, ToWorker } from './protocol';
import { openSandbox } from './sandbox';

const say = (message: FromWorker): void => self.postMessage(message);

// A missing file can break Postgres outside any call we are waiting for.
self.addEventListener('unhandledrejection', (e) => {
  e.preventDefault();
  say({ kind: 'unavailable' });
});

async function start(): Promise<void> {
  try {
    const sandbox = await openSandbox();
    self.addEventListener('message', async (e: MessageEvent<ToWorker>) => {
      say('running');
      say(await sandbox.run(e.data.sql));
    });
    say('ready');
  } catch {
    // The main thread tells the player and falls back to the reference answer.
    say({ kind: 'unavailable' });
  }
}

void start();

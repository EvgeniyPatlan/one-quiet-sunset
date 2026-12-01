import { thirtyMinutes } from '../game/commands';
import type { Level } from '../game/types';

export const VALKEY_LEVELS: readonly Level[] = [
  {
    id: 'V1',
    camp: 'valkey',
    name: 'The Great Freeze',
    type: 'Quick',
    scene: 'Someone ran KEYS * on production. The wind stops mid-gust.',
    task: 'What walks the keys without blocking everyone for one long command?',
    answer: {
      kind: 'choice',
      options: [
        { text: 'SCAN' },
        {
          text: 'FLUSHALL',
          disaster: 'Fewer keys now. Zero.',
        },
        {
          text: 'KEYS **',
          disaster: 'Twice the stars, same eternity.',
        },
      ],
    },
    reason: "A blocking full-key walk stalls every client, and deleting the data isn't a search.",
    hay: ['Small steps.', 'It hands you a cursor.'],
    success: 'Zip: "Hello! Have we met?" "Yes, but in batches."',
  },
  {
    id: 'V2',
    camp: 'valkey',
    name: 'A Thirty-Minute Memory',
    type: 'Write',
    scene: 'Session keys never leave.',
    task: 'Set session:goat to hay, expiring after 30 minutes, in one command.',
    answer: {
      kind: 'command',
      check: thirtyMinutes,
      reference: 'SET session:goat hay EX 1800',
      disaster: 'The session moves in permanently and reviews the furniture.',
    },
    reason: 'The value and its expiry must be set together, in the right unit.',
    hay: ['Thirty minutes in seconds.', 'SET key value EX ...'],
    success: 'Zip: "I\'ll remember you for 1,800 seconds. That\'s a personal best!"',
  },
  {
    id: 'V3',
    camp: 'valkey',
    name: 'No Room in the Nest',
    type: 'Detective',
    scene: "A pure cache. Writes fail: OOM command not allowed when used memory > 'maxmemory'. Policy: noeviction.",
    task: 'Pick the setting that suits a cache.',
    answer: {
      kind: 'choice',
      options: [
        { text: 'An eviction policy such as allkeys-lru, sized to the workload' },
        {
          text: 'Remove the memory limit',
          disaster: 'The nest eats the branch, then the tree.',
        },
        {
          text: 'Delete random server files',
          disaster: 'The nest is no longer the issue.',
        },
      ],
    },
    reason: 'noeviction refuses writes at the limit; a cache can afford to drop old entries.',
    hay: ['It was told never to throw anything out.', 'Least recently used can go first.'],
    success: 'Out goes a 2019 banner. Nobody calls.',
  },
  {
    id: 'V4',
    camp: 'valkey',
    name: 'One Bell, One Goat',
    type: 'Build',
    scene: 'Two goats ring the same bell because each checked first, then rang.',
    task: "Build one command that takes lock:bell only if it's free, with the token goat42 and a 5-second limit.",
    answer: {
      kind: 'pieces',
      accepted: [
        ['SET', 'lock:bell', 'goat42', 'NX', 'PX 5000'],
        ['SET', 'lock:bell', 'goat42', 'PX 5000', 'NX'],
      ],
      decoys: ['XX', 'GET', 'PERSIST'],
      disaster: 'DONG. Also DONG. Checking and taking must be one step.',
    },
    hay: ['Only if it does Not eXist.', 'Milliseconds use PX.'],
    success: 'One dong. Dignified. Release only if the token is still yours.',
  },
  {
    id: 'V5',
    camp: 'valkey',
    name: 'The Right Nest',
    type: 'Build',
    scene: 'Four jobs, four nests.',
    task: 'Match them.',
    answer: {
      kind: 'match',
      pairs: [
        ['leaderboard', 'sorted set'],
        ['event log with consumer groups', 'stream'],
        ['rough count of unique visitors', 'HyperLogLog'],
        ['goat profile fields', 'hash'],
      ],
      disaster: "The leaderboard hatches. It's not supposed to do that.",
    },
    reason: 'Pick the structure whose built-in operations match the job.',
    hay: ['Scores like to be sorted.', 'The strange name counts roughly. Consumer groups belong to streams.'],
    success: 'Zip: "O(log N)! That\'s my cousin!"',
  },
  {
    id: 'V6',
    camp: 'valkey',
    name: 'Stampede',
    type: 'Panic',
    scene: 'Ten thousand hot keys expire in the same second. Every request stampedes to the database.',
    task: 'Pick the lasting fix.',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Spread expirations with random jitter and let one worker rebuild each key' },
        {
          text: 'FLUSHALL to start clean',
          disaster: 'A bigger stampede, now with a drumline.',
        },
        {
          text: 'Make every key expire at midnight',
          disaster: 'Scheduled stampede. Snacks provided.',
        },
      ],
    },
    reason: 'Keys expiring together make every client rebuild together.',
    hay: ['They all left at once.', 'Random timing, one rebuilder.'],
    success: 'The herd becomes a queue. The queue becomes a picnic.',
  },
];

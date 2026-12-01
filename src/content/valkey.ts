import { thirtyMinutes } from '../game/commands';
import type { Level } from '../game/types';

export const VALKEY_LEVELS: readonly Level[] = [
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
];

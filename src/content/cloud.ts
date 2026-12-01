import { lastWords } from '../game/commands';
import type { Level } from '../game/types';

export const CLOUD_LEVELS: readonly Level[] = [
  {
    id: 'C3',
    camp: 'cloud',
    name: 'Last Words',
    type: 'Write',
    scene: 'Pod goat-db-0 is in CrashLoopBackOff. Its new container has no useful logs yet.',
    task: 'Show the logs of the previous container.',
    answer: {
      kind: 'command',
      check: lastWords,
      reference: 'kubectl logs goat-db-0 --previous',
      disaster: 'The pod restarts to avoid your question.',
    },
    reason: 'A restarted container starts a new log; the crash is in the earlier one.',
    hay: ['Ask the one that died.', 'kubectl logs can look back.'],
    success: 'Its last words: "config file not fo".',
  },
  {
    id: 'C5',
    camp: 'cloud',
    name: 'The Restore Nobody Tried',
    type: 'Order',
    scene: 'Someone dropped a table at 14:07. Point-in-time backups exist.',
    task: 'Arrange the steps.',
    answer: {
      kind: 'order',
      steps: [
        'choose a time just before the drop',
        'restore to a new instance',
        'check the restored data',
        'copy the table back or switch the app',
      ],
      disaster: 'The goat restores over production and drops everything since breakfast.',
    },
    reason: 'Restoring over production destroys good data and evidence.',
    hay: ["Don't overwrite your only evidence.", 'New place, look, then move.'],
    success: 'The table is back. Nobody admits to 14:07.',
  },
];

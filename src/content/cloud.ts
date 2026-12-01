import { lastWords } from '../game/commands';
import type { Level } from '../game/types';

export const CLOUD_LEVELS: readonly Level[] = [
  {
    id: 'C1',
    camp: 'cloud',
    name: 'The Open Gate',
    type: 'Fix',
    scene: 'The database firewall allows port 5432 from 0.0.0.0/0. Strangers wave.',
    task: 'Build the new rule.',
    answer: {
      kind: 'pieces',
      accepted: [
        ['allow', 'tcp 5432', 'from app-security-group'],
        ['allow', 'from app-security-group', 'tcp 5432'],
      ],
      decoys: ['from 0.0.0.0/0', 'all ports', 'from anywhere (temporary)'],
      disaster: 'The strangers bring strangers. "Temporary" turns six this spring.',
    },
    reason: 'Only the app needs this port, so only the app should reach it.',
    hay: ['Who actually needs in?', 'Name the app, not the planet.'],
    success: 'The internet leaves, disappointed.',
  },
  {
    id: 'C2',
    camp: 'cloud',
    name: 'The Bill',
    type: 'Detective',
    scene: 'Compute $400, storage $200, cross-zone traffic $9,000. The app and its database chat constantly from different zones.',
    task: 'Where do you look first?',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Keep the chatty traffic in one zone where availability needs allow, and reduce round trips' },
        {
          text: 'Buy a smaller database',
          disaster: "Saves $40 and everyone's calm.",
        },
        {
          text: 'Stop reading the bill',
          disaster: 'The bill learns to knock.',
        },
      ],
    },
    reason: 'Cross-zone traffic is billed per byte, and it dwarfs everything else here.',
    hay: ['Biggest number first.', 'They pay to talk across the valley.'],
    success: 'Cumulus: "That conversation would have been nine thousand dollars."',
  },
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
    id: 'C4',
    camp: 'cloud',
    name: 'Fast Until Lunch',
    type: 'Detective',
    scene: "A burstable disk is quick for a while each morning, then crawls. Queries haven't changed.",
    task: 'What do you check?',
    answer: {
      kind: 'choice',
      options: [
        { text: "The burst-credit balance and the disk's baseline performance" },
        {
          text: 'The query text, one letter at a time',
          disaster: 'The goat finds a typo in a comment.',
        },
        {
          text: 'The moon phase',
          disaster: 'Full, like the I/O queue.',
        },
      ],
    },
    reason: 'Burstable disks fall to their baseline when credits are spent.',
    hay: ['It starts the day rich.', 'Credits run out; the baseline remains.'],
    success: 'Provisioned properly. The disk stops living paycheck to paycheck.',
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
  {
    id: 'C6',
    camp: 'cloud',
    name: 'Zone Down',
    type: 'Panic',
    scene: "The primary's zone goes dark. A synchronous standby is healthy in another zone.",
    task: 'Pick the safest move.',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Make sure the old primary is fenced off, then promote the standby' },
        {
          text: 'Promote now and leave the old one reachable',
          disaster: 'Two primaries return, each with a crown and different data.',
        },
        {
          text: 'Wait for the status page',
          disaster: "It's green. It's hosted in the zone.",
        },
      ],
    },
    reason: 'Two writable primaries diverge. Fencing prevents that.',
    hay: ['One crown only.', 'Fence, then promote.'],
    success: 'Cumulus: "Failover complete. That\'ll be... no. This one\'s free."',
  },
];

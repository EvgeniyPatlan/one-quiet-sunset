import { ghostLog } from '../game/commands';
import type { Level } from '../game/types';

export const LINUX_LEVELS: readonly Level[] = [
  {
    id: 'L2',
    camp: 'linux',
    name: 'Ghost Log',
    type: 'Detective',
    scene: 'df says full, du finds almost nothing. Yesterday someone deleted a huge log of a running database.',
    task: 'Type a command that lists deleted files still held open.',
    answer: {
      kind: 'command',
      check: ghostLog,
      reference: 'lsof +L1',
      disaster: 'A ghost log sits on the goat. A deleted file keeps its space until the last process closes it.',
    },
    hay: ["It's gone from the folder but not from the process.", 'lsof can filter by link count below 1.'],
    success: 'The process reopens its log. The ghost leaves 90 GB behind.',
  },
  {
    id: 'L5',
    camp: 'linux',
    name: 'Grow the Burrow',
    type: 'Order',
    scene: 'A logical volume is full. The volume group has free space.',
    task: 'Arrange the steps.',
    answer: {
      kind: 'order',
      steps: [
        'check free space with vgs',
        'lvextend the volume',
        'grow the filesystem (xfs_growfs or resize2fs)',
        'confirm with df -h',
      ],
      disaster: "The burrow grows on the outside only. The filesystem can't use space the volume doesn't have yet.",
    },
    reason: 'Each step needs the one before it: space, then volume, then filesystem, then proof.',
    hay: ['Measure, then dig.', 'The box grows before its contents.'],
    success: 'Ms. Daemon has a guest room for the first time since boot.',
  },
];

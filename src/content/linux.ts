import { ghostLog } from '../game/commands';
import type { Level } from '../game/types';

export const LINUX_LEVELS: readonly Level[] = [
  {
    id: 'L1',
    camp: 'linux',
    name: 'The Full Empty Disk',
    type: 'Detective',
    scene: 'A burrow is stuffed with tiny envelopes. "No space left on device," but df -h shows 40% used.',
    task: 'What do you check next?',
    answer: {
      kind: 'choice',
      options: [
        { text: 'df -i' },
        {
          text: 'free -h',
          disaster: "The goat counts RAM while envelopes rain. Memory isn't disk space.",
        },
        {
          text: 'chmod -R 777 /',
          disaster: 'Every animal can now edit the goat. Permissions were not the problem.',
        },
      ],
    },
    hay: ['A disk can run out of something besides bytes.', 'Every file needs one, even tiny files.'],
    success: 'Four million session files. Inodes exhausted, and so is the badger.',
  },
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
    id: 'L3',
    camp: 'linux',
    name: 'Busy Doing Nothing',
    type: 'Quick',
    scene: 'Load average 64 on 8 cores, CPU almost idle, dozens of processes in state D.',
    task: 'What is the likeliest cause?',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Processes are stuck waiting on storage I/O' },
        {
          text: 'The CPU is too slow',
          disaster: 'The goat installs a faster CPU; it idles faster.',
        },
        {
          text: 'Too many users logged in',
          disaster: "The goat evicts everyone, including itself. Logins don't put processes in D.",
        },
      ],
    },
    reason: 'Load counts processes waiting on uninterruptible I/O, so it can be high while the CPU idles.',
    hay: ['Linux load counts more than running processes.', 'D means uninterruptible sleep.'],
    success: 'The storage path wakes up, yawns, and serves 64 requests.',
  },
  {
    id: 'L4',
    camp: 'linux',
    name: 'Who Killed the Database?',
    type: 'Write',
    scene: 'The database vanished at 03:12. No error in its own log.',
    task: "Build a command that finds the kernel's confession.",
    answer: {
      kind: 'pieces',
      accepted: [
        ['journalctl', '-k', '|', 'grep -i "killed process"'],
      ],
      decoys: ['-f', 'rm', 'tail -n 1'],
      disaster: 'The goat interrogates a fern. The OOM killer reports in the kernel log.',
    },
    hay: ['The kernel did it. Ask the kernel.', 'Kernel messages first, filter second.'],
    success: 'The OOM killer: "It was using memory. In a memory."',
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
  {
    id: 'L6',
    camp: 'linux',
    name: 'Too Many Open Files',
    type: 'Panic',
    scene: 'The database under systemd logs "Too many open files" and doors slam across the valley.',
    task: 'Pick the lasting fix.',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Raise LimitNOFILE for the service, daemon-reload, restart it' },
        {
          text: 'ulimit -n in your own shell',
          disaster: "The goat's shell is free! The service isn't in it.",
        },
        {
          text: 'Delete some data files',
          disaster: 'The doors stop slamming because the house is gone. Never do this.',
        },
      ],
    },
    reason: "A service's limits are set where the service is defined, and data files aren't the limit.",
    hay: ['Whose limit is it?', 'systemd sets limits per service.'],
    success: 'Doors open. All 65,536 of them. Drafty, but correct.',
  },
];

import { hungryGoats } from '../game/commands';
import type { Level } from '../game/types';

export const MONGO_LEVELS: readonly Level[] = [
  {
    id: 'G2',
    camp: 'mongo',
    name: 'Hungry Goats',
    type: 'Write',
    scene: 'The collection goats has a number field hay.',
    task: 'Find goats with hay over 10.',
    answer: {
      kind: 'command',
      check: hungryGoats,
      reference: 'db.goats.find({hay: {$gt: 10}})',
      disaster: "A moose is returned. It's not even in the collection.",
    },
    reason: 'The filter needs the right field, the right operator and the right number.',
    hay: ['Find, with a condition inside a condition.', 'The operator is $gt.'],
    success: 'Six goats found. They know what they ate.',
  },
];

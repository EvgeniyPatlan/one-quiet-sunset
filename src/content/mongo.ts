import { hungryGoats } from '../game/commands';
import type { Level } from '../game/types';

export const MONGO_LEVELS: readonly Level[] = [
  {
    id: 'G1',
    camp: 'mongo',
    name: 'What the Tree Told You',
    type: 'Quick',
    scene: 'explain shows COLLSCAN, 4,000,000 documents examined, 3 returned.',
    task: 'What does it say?',
    answer: {
      kind: 'choice',
      options: [
        { text: 'No useful index was used, so the whole collection was read' },
        {
          text: 'The collection is damaged',
          disaster: "The goat glues bark back on. Scanning isn't damage.",
        },
        {
          text: 'Sharding is on fire',
          disaster: "There's no sharding here. Or fire. Yet.",
        },
      ],
    },
    reason: 'COLLSCAN describes how the data was read, not its health.',
    hay: ['Four million looks, three finds.', 'COLL is short for collection.'],
    success: 'Fern: "I introduced myself to every tree. They were lovely."',
  },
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
  {
    id: 'G3',
    camp: 'mongo',
    name: 'The Endless Scroll',
    type: 'Detective',
    scene: 'One herd document appends every bleat to an array. Today updates fail: document too large.',
    task: 'Pick the lasting design.',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Store bleats in their own collection, or in bounded buckets' },
        {
          text: 'Give the field a shorter name',
          disaster: 'Buys eleven bleats.',
        },
        {
          text: 'Ask the goats to be quiet',
          disaster: 'The support ticket is closed as "won\'t fix".',
        },
      ],
    },
    reason: 'An array that grows without limit always reaches the document limit eventually.',
    hay: ['Some lists never stop growing.', 'A document stops at 16 MB.'],
    success: 'The bleats move out. They have a herd reunion every query.',
  },
  {
    id: 'G4',
    camp: 'mongo',
    name: 'Build the Trail Index',
    type: 'Build',
    scene: 'The query filters status: "open", filters age by a range, and sorts by created newest first.',
    task: 'Arrange the index fields by the usual guideline.',
    answer: {
      kind: 'pieces',
      accepted: [
        ['status: 1', 'created: -1', 'age: 1'],
      ],
      decoys: [],
      disaster: 'The trees read too many pages or sort themselves in memory, with feelings. Equality, sort, range avoids both.',
    },
    hay: ['Think E, S, R.', 'Equality, then sort, then range.'],
    success: 'The forest lines up by height. Fern is disturbed by the order.',
  },
  {
    id: 'G5',
    camp: 'mongo',
    name: 'The Hat Incident',
    type: 'Fix',
    scene: 'db.goats.replaceOne({_id: 1}, {hat: "red"}) ran. Goat 1 is now only a hat.',
    task: 'Build what should have run.',
    answer: {
      kind: 'pieces',
      accepted: [
        ['db.goats.updateOne(', '{_id: 1},', '{$set: {hat: "red"}}', ')'],
      ],
      decoys: ['db.goats.deleteOne(', '{hat: "red"}', '{$unset: {hat: ""}}'],
      disaster: 'The goat and the hat part ways. Replace swaps the whole document; $set changes one field.',
    },
    hay: ['Change one thing, keep the goat.', 'An operator beginning with $s.'],
    success: 'Restored from backup, the goat keeps the hat.',
  },
  {
    id: 'G6',
    camp: 'mongo',
    name: 'The Lonely Secondary',
    type: 'Panic',
    scene: 'Two of three replica-set members are down. The survivor is secondary and refuses writes.',
    task: "Both hosts are repairable in minutes. What's safest?",
    answer: {
      kind: 'choice',
      options: [
        { text: "Bring back at least one member so there's a majority to elect a primary" },
        {
          text: 'Force a one-member config right now',
          disaster: "Two thrones, one stool, and a pile of rolled-back writes. That's a last resort.",
        },
        {
          text: "Delete the survivor's data so it resyncs",
          disaster: 'From whom?',
        },
      ],
    },
    reason: 'Electing a primary needs a majority; forcing one risks rolled-back writes.',
    hay: ["One vote of three isn't a majority.", 'Friends first, force last.'],
    success: 'Election held. Two votes. Landslide.',
  },
];

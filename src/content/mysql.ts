import type { Level } from '../game/types';

export const MYSQL_LEVELS: readonly Level[] = [
  {
    id: 'M1',
    camp: 'mysql',
    name: 'The Index Nobody Used',
    type: 'Fix',
    scene: 'This query takes nine minutes, ignoring the index on created_at.',
    code: "SELECT * FROM orders WHERE DATE(created_at) = '2026-11-30'",
    task: 'Rebuild the condition so the index can be used.',
    answer: {
      kind: 'pieces',
      accepted: [
        ["created_at >= '2026-11-30'", 'AND', "created_at < '2026-12-01'"],
        ["created_at < '2026-12-01'", 'AND', "created_at >= '2026-11-30'"],
      ],
      decoys: ['YEAR(created_at) = 2026', 'OR', "created_at LIKE '2026-11-30%'"],
      disaster:
        'The goat reads every order ever placed, aloud. The index helps when the column stands bare and the range covers exactly one day.',
    },
    hay: ['Leave the column bare.', 'A day has a start and a next day.'],
    success: 'Nine minutes to nine milliseconds. The goat had already ordered lunch.',
  },
  {
    id: 'M2',
    camp: 'mysql',
    name: "Yesterday's Lake",
    type: 'Quick',
    scene: 'A row-based replica falls hours behind after a huge UPDATE on a table with no primary key.',
    task: 'What should the table get?',
    answer: {
      kind: 'choice',
      options: [
        { text: 'A primary key' },
        { text: 'A longer name', disaster: 'The replica now lags more descriptively.' },
        { text: 'More triggers', disaster: 'Each ripple makes two more ripples.' },
      ],
    },
    reason: 'Row events must find each row on the replica, which is slow without a suitable key.',
    hay: ['The replica has to find each changed row.', 'Without a key, finding a row can mean scanning.'],
    success: 'Gill: "It knows it\'s Monday! Is it Monday?"',
  },
  {
    id: 'M3',
    camp: 'mysql',
    name: 'Phone Number Trouble',
    type: 'Fix',
    scene: 'phone is an indexed VARCHAR. This condition scans the whole lake.',
    code: 'WHERE phone = 5551234',
    task: 'Rebuild the condition.',
    answer: {
      kind: 'pieces',
      accepted: [
        ['WHERE', 'phone', '=', "'5551234'"],
        ['WHERE', "'5551234'", '=', 'phone'],
      ],
      decoys: ['5551234', 'phone + 0', "LIKE '%5551234%'"],
      disaster: 'The goat does maths on every fish.',
    },
    reason:
      "A number against a string column converts every row, and a leading wildcard can't use the index either.",
    hay: ['Compare like with like.', 'The number forces every string to be converted.'],
    success: 'Two quote marks save the lake. They ask for a raise.',
  },
  {
    id: 'M4',
    camp: 'mysql',
    name: 'Hay Champions',
    type: 'Write',
    scene: 'The festival needs the top goat by hay in each herd, from goats(name, herd, hay). No ties.',
    task: 'Assemble the query (MySQL 8).',
    answer: {
      kind: 'pieces',
      accepted: [
        [
          'SELECT name, herd, hay FROM (SELECT name, herd, hay,',
          'ROW_NUMBER() OVER (',
          'PARTITION BY herd',
          'ORDER BY hay DESC)',
          'AS place FROM goats) ranked',
          'WHERE place = 1',
        ],
      ],
      decoys: ['GROUP BY name', 'ORDER BY hay ASC)', 'LIMIT 1'],
      disaster: 'The hungriest goat wins everything, including the trophy, which is hay.',
    },
    reason: 'Number the rows inside each herd, highest hay first, then keep the first.',
    hay: ['Restart the counting for each herd.', 'Number first, filter outside.'],
    success: 'Three champions. One ate the podium.',
  },
  {
    id: 'M5',
    camp: 'mysql',
    name: 'The Stuck Renovation',
    type: 'Detective',
    scene:
      'ALTER TABLE shows "Waiting for table metadata lock". Every new query on that table queues behind it.',
    task: 'What next?',
    answer: {
      kind: 'choice',
      options: [
        {
          text: 'Find the open transaction holding the metadata lock and end it, or cancel the ALTER and retry later',
        },
        { text: 'Run the ALTER again', disaster: "Now two builders wait for each other's tea break." },
        { text: 'Increase the buffer pool', disaster: 'The queue is now waiting in a nicer room.' },
      ],
    },
    reason: 'The ALTER needs an exclusive metadata lock that an open transaction is blocking.',
    hay: [
      'Someone left without closing their transaction.',
      'performance_schema.metadata_locks knows.',
    ],
    success: 'Someone typed BEGIN on Friday and went kayaking.',
  },
  {
    id: 'M6',
    camp: 'mysql',
    name: 'Flooded with Binlogs',
    type: 'Panic',
    scene: 'The disk is 99% full of binary logs. One replica still needs the newest ones.',
    task: 'Pick the safest move.',
    answer: {
      kind: 'choice',
      options: [
        {
          text: 'Check what the replicas still need, archive anything recovery needs, then PURGE BINARY LOGS TO the oldest file still needed (it keeps that file)',
        },
        {
          text: 'rm binlog.*',
          disaster: 'The replica opens its mouth for the next log and receives lake water.',
        },
        {
          text: 'RESET BINARY LOGS AND GTIDS',
          disaster: "All logs are gone, along with the replica's trust.",
        },
      ],
    },
    reason: 'Deleting or resetting binlogs blindly can break replicas and recovery.',
    hay: ["Ask who's still reading.", 'MySQL has its own broom.'],
    success: 'The lake drains to a sensible level. Gill breathes. Otters must.',
  },
];

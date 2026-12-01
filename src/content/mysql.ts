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
    id: 'M7',
    camp: 'mysql',
    name: 'The Missing Goat',
    type: 'Quick',
    scene: 'Saving a goat emoji into a utf8mb3 column fails: "Incorrect string value".',
    task: 'What does the column need?',
    answer: {
      kind: 'choice',
      options: [
        { text: 'The character set utf8mb4' },
        {
          text: 'A longer VARCHAR',
          disaster: 'More room for three-byte letters. The emoji still needs four.',
        },
        {
          text: 'A BLOB for every text',
          disaster: 'It stores. It can no longer be searched like text. Gill cries.',
        },
      ],
    },
    reason: 'utf8mb3 stores at most three bytes per character, and the goat emoji needs four.',
    hay: ['The emoji needs four bytes.', 'mb3 has three. Count one more.'],
    success: 'The goat emoji is saved. It looks nothing like Pixel.',
  },
  {
    id: 'M8',
    camp: 'mysql',
    name: 'The Right Pair',
    type: 'Build',
    scene: 'The query filters one herd and sorts by date of birth: WHERE herd = ? ORDER BY born.',
    task: 'Build an index that serves both.',
    answer: {
      kind: 'pieces',
      accepted: [
        ['CREATE INDEX ix_herd_born', 'ON goats', '(herd, born)'],
      ],
      decoys: ['(born, herd)', '(herd)', 'ON herd'],
      disaster: 'The lake sorts every goat by hand. There are many goats and few hands.',
    },
    reason: 'With herd fixed by equality, the index already holds its rows in the order of born.',
    hay: ['The equality comes first.', 'Filter, then order.'],
    success: 'No more filesort. The otters had grown fond of it.',
  },
  {
    id: 'M9',
    camp: 'mysql',
    name: 'Page Fifty Thousand',
    type: 'Fix',
    scene: 'The last id on the previous page was 1000000. The next page skips a million rows every time.',
    code: 'SELECT * FROM orders ORDER BY id LIMIT 20 OFFSET 1000000',
    task: 'Rebuild it so nothing is skipped.',
    answer: {
      kind: 'pieces',
      accepted: [
        ['WHERE id > 1000000', 'ORDER BY id', 'LIMIT 20'],
      ],
      decoys: ['OFFSET 1000000', 'ORDER BY RAND()', 'LIMIT 1000020'],
      disaster: 'The goat counts to a million again, aloud, for twenty rows.',
    },
    reason: 'OFFSET reads and throws away every skipped row. A condition on the key starts in the right place.',
    hay: ['Remember where you stopped.', 'Start after the last id instead of counting.'],
    success: 'Twenty rows. The other million sleep through it.',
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
  {
    id: 'M10',
    camp: 'mysql',
    name: 'After You. No, After You',
    type: 'Detective',
    scene: 'Error 1213: deadlock found. One transaction updates account A, then B. Another updates B, then A.',
    task: 'What is the lasting fix?',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Lock the rows in the same order everywhere, and retry when a deadlock still happens' },
        {
          text: 'Raise innodb_lock_wait_timeout',
          disaster: 'Nothing changes. A detected deadlock never waits for the timeout.',
        },
        {
          text: 'Remove the transactions',
          disaster: 'Fewer deadlocks. Also no more correct balances.',
        },
      ],
    },
    reason: 'Opposite lock orders create a cycle, and the same order prevents it.',
    hay: ['They meet in the doorway.', 'Everybody goes through the same door first.'],
    success: 'Both leave through the door. One even says thanks.',
  },
  {
    id: 'M11',
    camp: 'mysql',
    name: 'A Calm Switchover',
    type: 'Order',
    scene: 'The primary moves to new hardware tonight. A replica is ready and all clients can be moved.',
    task: 'Arrange a planned switchover.',
    answer: {
      kind: 'order',
      steps: [
        'stop writes on the old primary',
        'wait until the replica has applied everything',
        'allow writes on the replica',
        'point the apps at it',
      ],
      disaster: 'The apps arrive before the data. They write history on both sides of the lake.',
    },
    reason: 'If both servers accept writes, or the replica is behind, data is lost or splits. If the apps arrive before writes are allowed, their writes fail.',
    hay: ['No new writes, then catch up.', 'Never two writable servers. And open the door before the guests arrive.'],
    success: 'Gill did not panic once. Gill is panicking about that.',
  },
  {
    id: 'M12',
    camp: 'mysql',
    name: 'DELETE, Enter, Oh',
    type: 'Panic',
    scene: 'A DELETE without WHERE has just been committed. There is a backup from last night and all binary logs since.',
    task: 'Pick the way back.',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Restore the backup on another server, replay the binary logs up to just before the DELETE, and copy the rows back' },
        {
          text: 'Type ROLLBACK',
          disaster: 'ROLLBACK arrives on time for the next mistake. This one is committed.',
        },
        {
          text: 'Restore over production',
          disaster: 'The rows are back. Everything since last night is not.',
        },
      ],
    },
    reason: 'Binary logs let a restored copy move forward to a chosen point.',
    hay: ['Yesterday plus everything until the mistake.', 'Do it beside production, not on top of it.'],
    success: 'The rows are home. The WHERE clause sends its regards.',
  },
];

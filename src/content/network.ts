import { knock } from '../game/commands';
import type { Level } from '../game/types';

export const NETWORK_LEVELS: readonly Level[] = [
  {
    id: 'N1',
    camp: 'network',
    name: 'Cross in Order',
    type: 'Order',
    scene: "The app can't reach the database by name.",
    task: 'Arrange the checks from the ground up.',
    answer: {
      kind: 'order',
      steps: [
        'does the name resolve',
        'is there a route to the address',
        'is the port open',
        'does the login work',
      ],
      disaster: 'The goat argues about passwords with a host that does not exist.',
    },
    reason: 'Each check only means something once the one below it passes.',
    hay: ["You can't knock before finding the house.", 'Name, road, door, key.'],
    success: 'Troll: "200 OK. Pass."',
  },
  {
    id: 'N2',
    camp: 'network',
    name: 'Refused or Ignored?',
    type: 'Quick',
    scene: 'One door says "connection refused" at once. Another says nothing until "timed out".',
    task: 'What does the silent one suggest?',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Packets are probably being dropped, for example by a firewall' },
        {
          text: 'Wrong password',
          disaster: 'The goat shouts passwords into a canyon. A login happens after connecting.',
        },
        {
          text: 'The database is there and healthy',
          disaster: "The goat waits politely for nine years. Silence doesn't show that.",
        },
      ],
    },
    hay: ['A refusal is at least a reply.', 'Who throws letters away without replying?'],
    success: 'Troll: "I was dropping those. Company policy."',
  },
  {
    id: 'N3',
    camp: 'network',
    name: 'Small Yes, Big No',
    type: 'Detective',
    scene: 'Over the new VPN, login and SELECT 1 work. Large results hang forever.',
    task: 'What do you suspect?',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Packet size (MTU) along the path, with "too big" messages blocked' },
        {
          text: 'A missing index',
          disaster: 'The goat indexes the bridge. The query runs fine locally.',
        },
        {
          text: 'Wrong DNS',
          disaster: 'The goat renames the bridge. Login worked, so the name does too.',
        },
      ],
    },
    hay: ['Small goats cross. Big goats get stuck.', 'Tunnels make the gap smaller.'],
    success: 'MTU lowered. The big goat squeezes through.',
  },
  {
    id: 'N4',
    camp: 'network',
    name: 'Knock on 5432',
    type: 'Write',
    scene: 'Nobody knows whether the Postgres port on db.goat is open.',
    task: 'Type a command that tests it.',
    answer: {
      kind: 'command',
      check: knock,
      reference: 'nc -zv db.goat 5432',
      disaster: 'The goat knocks on 5433. A confused mole answers.',
    },
    reason: 'The test must try a connection to that host on that exact port.',
    hay: ['A tiny cat can knock.', 'nc, scan only, verbose, host, port.'],
    success: 'Knock knock. "Who\'s there?" "SYN." "SYN who?" The troll weeps with joy.',
  },
  {
    id: 'N5',
    camp: 'network',
    name: 'The Forwarding Address',
    type: 'Fix',
    scene: 'After failover to db2.goat. clients still visit dead db1. The record was',
    code: 'db.goat. 86400 IN CNAME db1.goat.',
    task: 'Build the corrected record, ready for a faster next failover.',
    answer: {
      kind: 'pieces',
      accepted: [
        ['db.goat.', '30', 'IN CNAME', 'db2.goat.'],
      ],
      decoys: ['86400', 'IN MX', 'db1.goat.'],
      disaster: 'The mail goat delivers to yesterday. Caches keep an answer for its whole TTL.',
    },
    hay: ['Two things are wrong.', 'New target, and a short memory.'],
    success: "It was DNS. It is always DNS. Today's clients still wait out the old TTL, sulking.",
  },
  {
    id: 'N6',
    camp: 'network',
    name: 'The Expired Stamp',
    type: 'Panic',
    scene: "03:00. The server's TLS certificate just expired and clients reject it.",
    task: 'Pick the fix.',
    answer: {
      kind: 'choice',
      options: [
        { text: 'Install a renewed certificate, reload, and add an expiry alert' },
        {
          text: 'Turn off certificate checks in every client',
          disaster: 'A wolf in a server costume says hello.',
        },
        {
          text: 'Set the server clock back a year',
          disaster: "The clients' clocks disagree, and replication sends birthday cards.",
        },
      ],
    },
    reason: 'Clients are right to distrust it. Hiding the problem removes the protection.',
    hay: ['Old stamp? New stamp.', "And don't be surprised next year."],
    success: 'Troll: "Handshake accepted. Firm grip."',
  },
];

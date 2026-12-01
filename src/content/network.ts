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
];

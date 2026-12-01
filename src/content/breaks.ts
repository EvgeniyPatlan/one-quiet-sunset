import type { CampId } from '../game/types';

export type GameId = 'campfire' | 'maze' | 'cups' | 'ticTacToe' | 'coffee' | 'catchHay';

export interface CampBreak {
  readonly game: GameId;
  readonly ad: string;
  readonly title: string;
  readonly how: string;
  readonly won: string;
  readonly lost: string;
}

/** The products are invented. */
const CAMPS: Readonly<Record<Exclude<CampId, 'cloud'>, CampBreak>> = {
  linux: {
    game: 'campfire',
    ad: 'This climb is sponsored by Index. Because you forgot one.',
    title: 'Jump the campfire',
    how: 'Jump over eight campfires. Press Jump, the space bar or the arrow up. Two singed hooves are allowed.',
    won: 'Not a hair singed. Well, not many.',
    lost: 'Pixel smells like toast. It is not a bad smell.',
  },
  network: {
    game: 'maze',
    ad: 'Lost packets? Try Packet Doormat. They wipe their feet and come back.',
    title: 'Find the toilet',
    how: 'It is dark, and it is urgent. Walk with the arrow keys or the arrow buttons.',
    won: 'Just in time. Nobody speaks of this again.',
    lost: 'There was a bush. Nobody speaks of this again.',
  },
  mysql: {
    game: 'cups',
    ad: 'New: Decaf Queries. They run all night, so you do not have to.',
    title: 'Where is the pebble?',
    how: "Gill hides a pebble under a cup and swaps the cups. Three rounds. Find it twice. Gill can't watch either.",
    won: 'Gill is amazed. Gill is amazed by most things.',
    lost: 'The pebble was behind your ear. It always is.',
  },
  mongo: {
    game: 'ticTacToe',
    ad: 'Schema Spray: one puff, and nobody asks what is inside.',
    title: 'Tic-tac-moss',
    how: 'Three in a row wins. You play X and start. Fern plays O when it remembers the rules.',
    won: 'Fern congratulates you on your lovely circle.',
    lost: 'Fern is not sure who won, but there is cake.',
  },
  postgres: {
    game: 'coffee',
    ad: 'VACUUM deluxe: now with a tiny broom and real feelings.',
    title: 'The perfect coffee',
    how: 'Grind, heat and pour. Press Stop when the marker is in the orange part. Two out of three is a good cup.',
    won: 'Crag: "See page 1,822. This coffee is mentioned."',
    lost: 'Crag drinks it without a word. A very long without-a-word.',
  },
  valkey: {
    game: 'catchHay',
    ad: 'Forget-Me-Yes: the memory tonic. What was it for again?',
    title: 'Catch the hay',
    how: 'Zip drops hay and forgets to mention it. Catch eight of twelve bales. Hold an arrow key or an arrow button.',
    won: 'Zip: "You caught something! Was it mine?"',
    lost: 'The hay is on the ground, where hay usually lives.',
  },
};

export const BREAKS = {
  ...CAMPS,
  adLabel: 'Ad break',
  play: 'Play',
  again: 'Play again',
  skip: 'Skip the game',
  on: 'Climb on',
  lifeBack: 'One life is back.',
  livesFull: 'Pixel already has all its lives, so this one was for fun.',
  restDone: 'Resting counts too. Nothing is lost.',
  jump: 'Jump',
  stop: 'Stop',
  jumped: (passed: number, all: number, burns: number): string => `Fires: ${passed} of ${all}. Singed: ${burns}.`,
  caught: (caught: number, left: number): string => `Caught: ${caught}. Still to come: ${left}.`,
  arrows: { up: 'Up', down: 'Down', left: 'Left', right: 'Right' },
  mazeLabel: 'A dark maze',
  here: (x: number, y: number): string => `Pixel is in column ${x}, row ${y}.`,
  openWays: (ways: readonly string[]): string => `Open ways: ${ways.join(', ')}.`,
  cup: ['Left cup', 'Middle cup', 'Right cup'],
  cupsWatch: (place: string): string => `The pebble goes under the ${place.toLowerCase()}. Watch.`,
  cupsSwap: (a: string, b: string): string => `${a} and ${b.toLowerCase()} swap.`,
  cupsAsk: 'Where is the pebble?',
  cupsRound: (found: boolean, score: number): string => `${found ? 'Found it!' : 'Not there.'} Found so far: ${score}.`,
  cupsNext: 'Next round',
  square: (n: number, mark: string): string => `Square ${n}: ${mark}`,
  empty: 'empty',
  coffeeSteps: ['Grind', 'Heat', 'Pour'],
  coffeeDone: (step: string, perfect: boolean): string => `${step}: ${perfect ? 'perfect' : 'interesting'}.`,
} as const;

export const breakFor = (camp: CampId): CampBreak | undefined => (camp === 'cloud' ? undefined : CAMPS[camp]);

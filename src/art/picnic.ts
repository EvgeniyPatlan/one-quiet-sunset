import type { CampId } from '../game/types';
import { KEEPERS, MARMOT } from './keepers';

export type Spread = 0 | 1 | 2 | 3;

/** Nothing, or up to a third, two thirds or all of the hay left. */
export function spreadOf(hayLeft: number, hayMost: number): Spread {
  if (hayLeft <= 0) return 0;
  return Math.min(3, Math.ceil((hayLeft * 3) / hayMost)) as Spread;
}

/** Where guests sit, down the slope to Pixel's right. Feet touch the path. */
const SEATS: readonly (readonly [x: number, y: number])[] = [
  [618, 662], [671, 690], [724, 709], [777, 721], [830, 729], [883, 732], [936, 734], [989, 736],
];
const SIZE = 0.36;
const KEEPER_WIDTH = 190;
const KEEPER_HEIGHT = 208;
const ARRIVE_EVERY_MS = 420;

function guest(name: string, art: string, i: number, arriving: boolean): string {
  const [x, y] = SEATS[i] ?? [0, 0];
  const left = Math.round(x - (KEEPER_WIDTH * SIZE) / 2);
  const top = Math.round(y - KEEPER_HEIGHT * SIZE);
  const look = arriving ? ' class="arriving"' : '';
  return (
    `<g data-guest="${name}"${look} style="animation-delay: ${i * ARRIVE_EVERY_MS}ms">` +
    `<g transform="translate(${left} ${top}) scale(${SIZE})">${art}</g></g>`
  );
}

const food = (body: string): string => `<g data-part="food">${body}</g>`;
const apple = (x: number, y: number): string =>
  food(`<circle cx="${x}" cy="${y}" r="7" fill="#d9532f"/><path d="M${x} ${y - 7} q2 -6 6 -6" fill="none" stroke="#5a3f2c" stroke-width="2"/>`);
const cheese = (x: number, y: number): string => food(`<path d="M${x - 12} ${y + 7} L${x + 12} ${y + 7} L${x + 12} ${y - 7}Z" fill="#f0c65a"/>`);
const bread = (x: number, y: number): string => food(`<ellipse cx="${x}" cy="${y}" rx="15" ry="8" fill="#c98f4e"/>`);
const pie = (x: number, y: number): string =>
  food(`<path d="M${x - 16} ${y + 8} L${x - 12} ${y - 2} H${x + 12} L${x + 16} ${y + 8}Z" fill="#e0a45c"/><ellipse cx="${x}" cy="${y - 2}" rx="14" ry="5" fill="#a8503a"/>`);

const FOOD: readonly string[] = [
  bread(540, 642), apple(512, 644), cheese(566, 644), apple(528, 630), pie(552, 628), bread(508, 630),
  cheese(532, 616), apple(556, 612), pie(514, 616), apple(540, 602),
];
const FOOD_SHOWN: readonly number[] = [1, 3, 6, 10];

/** The keepers of the camps climbed, Old Marmot, and what there is to eat. */
export function picnicScene(camps: readonly CampId[], spread: Spread, arriving = true): string {
  const keepers = camps.map((camp) => [camp, KEEPERS[camp]] as const);
  const guests = [...keepers, ['marmot', MARMOT] as const];
  return (
    '<ellipse cx="538" cy="650" rx="58" ry="10" fill="#b23b4c"/>' +
    FOOD.slice(0, FOOD_SHOWN[spread]).join('') +
    guests.map(([name, art], i) => guest(name, art, i, arriving)).join('')
  );
}

import { UI } from '../content/ui';
import { SUMMIT_HEIGHT } from '../game/state';
import type { CampId } from '../game/types';
import { goatInner } from './goat';

type Point = readonly [x: number, y: number];

/** The seven camps, then the summit. Kept left, where no panel covers them, and low enough for phones. */
const STOPS: readonly Point[] = [
  [76, 706], [236, 668], [404, 608], [300, 544], [452, 486], [356, 434], [454, 382], [430, 318],
];
const LAST = STOPS.length - 1;
const STEPS_PER_STOP = 24;
const stop = (i: number): Point => STOPS[Math.min(Math.max(i, 0), LAST)] ?? [0, 0];

/** A smooth curve through the stops. 0 is the first camp, 7 the summit. */
export function pointAt(place: number): Point {
  const i = Math.min(Math.floor(place), LAST - 1);
  const t = place - i;
  const [a, b, c, d] = [stop(i - 1), stop(i), stop(i + 1), stop(i + 2)];
  const along = (k: 0 | 1): number =>
    0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t ** 2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
  return [Math.round(along(0) * 10) / 10, Math.round(along(1) * 10) / 10];
}

/** Points from one place on the road to another, for drawing and walking. */
export function pointsBetween(from: number, to: number): readonly Point[] {
  const count = Math.max(2, Math.ceil((to - from) * STEPS_PER_STOP) + 1);
  return Array.from({ length: count }, (_, i) => pointAt(from + ((to - from) * i) / (count - 1)));
}

const line = (from: number, to: number): string => `M${pointsBetween(from, to).map((p) => p.join(' ')).join(' L')}`;

const SKIES: Readonly<Record<CampId, string>> = {
  linux: '#e6c3c0', network: '#cfe4ea', mysql: '#c3e2ea', mongo: '#a9daf0', postgres: '#f3dca8', valkey: '#f7c47c', cloud: '#e49aae',
};

/** Below this the road is flat, and a label beside it would lie on it. */
const FLAT_FROM = 640;
/** Labels left of here point left, where the slope leaves room. */
const LEFT_UNTIL = 370;

function tentLabel(x: number, y: number, place: number): string {
  if (place === 0) return `<text x="${x - 40}" y="${y + 30}" class="place-name">`;
  if (y > FLAT_FROM) return `<text x="${x - 30}" y="${y - 30}" class="place-name">`;
  if (x <= LEFT_UNTIL) return `<text x="${x - 24}" y="${y + 2}" text-anchor="end" class="place-name">`;
  return `<text x="${x + 24}" y="${y + 2}" class="place-name on-right">`;
}

function tent({ camp, place }: CampPlace, reached: boolean): string {
  const [x, y] = pointAt(place);
  return (
    `<g data-camp="${camp}" data-reached="${reached}"><path d="M${x - 16} ${y + 6} L${x} ${y - 20} L${x + 16} ${y + 6}Z" fill="${reached ? '#e8663d' : '#cdbcae'}" stroke="#14354a" stroke-width="2.5"/>` +
    `<path d="M${x - 5} ${y + 6} L${x} ${y - 6} L${x + 5} ${y + 6}Z" fill="#14354a"/>${tentLabel(x, y, place)}${UI.camps[camp].name}</text></g>`
  );
}

const [SUMMIT_X, SUMMIT_Y] = stop(LAST);
const MOUNTAIN =
  '<path d="M-90 740 L70 420 L240 740Z M520 740 L720 380 L930 740Z M740 740 L930 440 L1130 740Z" fill="#b9a2c6"/>' +
  `<path d="M${SUMMIT_X} ${SUMMIT_Y - 24} L130 740 H800Z" fill="#9a86b4"/>` +
  `<path d="M${SUMMIT_X} ${SUMMIT_Y - 24} L800 740 H560 L500 490Z" fill="#8774a4"/>` +
  `<path d="M${SUMMIT_X} ${SUMMIT_Y - 24} L${SUMMIT_X + 55} ${SUMMIT_Y + 38} L${SUMMIT_X + 34} ${SUMMIT_Y + 34} L${SUMMIT_X + 12} ${SUMMIT_Y + 54} L${SUMMIT_X - 12} ${SUMMIT_Y + 36} L${SUMMIT_X - 41} ${SUMMIT_Y + 50}Z" fill="#fff6e8"/>` +
  '<path d="M-10 690 Q160 640 420 700 Q760 730 1210 680 V760 H-10Z" fill="#86a27a"/><path d="M-10 728 Q300 700 640 736 Q920 756 1210 720 V760 H-10Z" fill="#557d5c"/>';

const FLAG =
  `<path d="M${SUMMIT_X} ${SUMMIT_Y - 18} V${SUMMIT_Y - 52}" stroke="#14354a" stroke-width="4"/><path d="M${SUMMIT_X} ${SUMMIT_Y - 52} L${SUMMIT_X + 26} ${SUMMIT_Y - 43} L${SUMMIT_X} ${SUMMIT_Y - 34}Z" fill="#e8663d"/>` +
  `<text x="${SUMMIT_X - 14}" y="${SUMMIT_Y - 34}" text-anchor="end" class="place-name">${UI.summit} ${UI.height(SUMMIT_HEIGHT)}</text>`;

const SIGN_HALF = 52;
/** Above this, the sign hangs below Pixel, so phones do not cut it off. */
const SIGN_BELOW_FROM = 350;

function sign([x, y]: Point, height: string): string {
  // Near the left edge the sign moves inward.
  const shift = Math.max(0, SIGN_HALF + 8 - x);
  const below = y < SIGN_BELOW_FROM;
  const top = below ? 10 : -100;
  const tail = below ? '' : '<path d="M-8 -69 H8 L0 -60Z" fill="#14354a"/>';
  return (
    `<g transform="translate(${shift} 0)"><rect x="${-SIGN_HALF}" y="${top}" width="${SIGN_HALF * 2}" height="32" rx="9" fill="#14354a"/>` +
    `${tail}<text x="0" y="${top + 23}" text-anchor="middle" class="hiker-height">${height}</text></g>`
  );
}

/** Pixel and the height, drawn around the point where Pixel stands. */
/** Hovers above Pixel, who hangs from its rope. */
const HELICOPTER =
  '<g data-part="helicopter" transform="translate(0 -50) scale(0.55) translate(0 56)"><path d="M4 -108 V-56" stroke="#14354a" stroke-width="3"/><path d="M40 -138 L104 -152 L110 -170 L118 -168 L116 -140 L40 -118Z" fill="#c0392b"/>' +
  '<path d="M-46 -132 Q-40 -166 4 -166 Q52 -164 54 -130 Q44 -108 2 -108 Q-38 -108 -46 -132Z" fill="#e8663d"/><path d="M-44 -134 Q-38 -158 -8 -160 V-132Z" fill="#cfeaf5"/>' +
  '<path d="M-34 -98 H44 M-18 -108 V-98 M26 -108 V-98" stroke="#14354a" stroke-width="4" stroke-linecap="round"/><path d="M4 -166 V-180" stroke="#14354a" stroke-width="5"/>' +
  '<ellipse class="rotor" cx="4" cy="-181" rx="86" ry="5" fill="#14354a" opacity="0.55"/><circle class="rotor" cx="114" cy="-160" r="13" fill="#14354a" opacity="0.45"/></g>';

function hiker(at: Point, { height, geared, lifted }: Walk): string {
  return (
    `<g data-part="hiker" transform="translate(${at[0]} ${at[1]})">${lifted ? HELICOPTER : sign(at, height)}` +
    `${lifted ? '' : '<ellipse cx="0" cy="2" rx="24" ry="5" fill="#14354a" opacity="0.25"/>'}<g transform="translate(-33 -58) scale(0.25)">${goatInner('happy', geared)}</g></g>`
  );
}

export interface CampPlace {
  readonly camp: CampId;
  readonly place: number;
}

export interface Walk {
  readonly camp: CampId;
  readonly camps: readonly CampPlace[];
  readonly from: number;
  readonly to: number;
  readonly height: string;
  readonly geared?: boolean;
  /** Carried by air: no road is walked. */
  readonly lifted?: boolean;
}

/** The whole road, with the part just climbed. */
export function routeScene(walk: Walk): string {
  const { camp, camps, from, to, height, lifted } = walk;
  return (
    `<svg role="img" aria-label="${UI.route(height, UI.height(SUMMIT_HEIGHT))}" viewBox="0 0 1200 750" xmlns="http://www.w3.org/2000/svg">` +
    `<rect width="1200" height="750" fill="${SKIES[camp]}"/><circle cx="640" cy="330" r="38" fill="#ffe9ae"/>` +
    MOUNTAIN +
    `<path d="${line(0, LAST)}" fill="none" stroke="#fff6e8" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 13"/>` +
    (from > 0 ? `<path d="${line(0, from)}" fill="none" stroke="#e8663d" stroke-width="7" stroke-linecap="round"/>` : '') +
    (lifted ? '' : `<path class="walked" pathLength="1" d="${line(from, to)}" fill="none" stroke="#e8663d" stroke-width="7" stroke-linecap="round"/>`) +
    camps.map((c) => tent(c, c.place <= to)).join('') +
    FLAG +
    hiker(pointAt(to), walk) +
    '</svg>'
  );
}

const cloud = (x: number, y: number, size: number): string =>
  `<g transform="translate(${x} ${y}) scale(${size})"><ellipse cx="0" cy="0" rx="70" ry="20"/><ellipse cx="-22" cy="-14" rx="34" ry="22"/><ellipse cx="24" cy="-18" rx="42" ry="28"/></g>`;

/** Three clouds at two speeds. They drift to and fro, so there is no moment when one jumps. */
export const clouds = (fill: string): string =>
  `<g fill="${fill}" opacity="0.75"><g class="drift-slow">${cloud(150, 130, 1)}${cloud(930, 92, 1.1)}</g><g class="drift-fast">${cloud(520, 268, 0.7)}</g></g>`;

type Place = readonly [x: number, y: number];

/** Small birds far away, each a step behind the one before. */
export const birds = (places: readonly Place[]): string =>
  `<g fill="none" stroke="#14354a" stroke-width="3" stroke-linecap="round" opacity="0.65">${places
    .map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="bird" style="animation-delay: ${-i * 700}ms" d="M-12 0 Q-6 -8 0 0 Q6 -8 12 0"/></g>`)
    .join('')}</g>`;

const WIDTH = 1200;
const HEIGHT = 750;
/** Steps that never line up, so the flakes look scattered but are the same in every picture. */
const STEP_X = 463;
const STEP_Y = 289;
const FALL_SECONDS = 13;

/** Flakes start anywhere in the picture and fall through it in their own time. */
export function snow(count: number): string {
  const flakes = Array.from({ length: count }, (_, i) => {
    const x = (90 + i * STEP_X) % WIDTH;
    const y = (40 + i * STEP_Y) % HEIGHT;
    const style = `--up: ${-y - 20}px; --down: ${HEIGHT + 20 - y}px; animation-duration: ${FALL_SECONDS + (i % 5)}s; animation-delay: ${-i * 1.7}s`;
    return `<circle class="snow" style="${style}" cx="${x}" cy="${y}" r="${4 + (i % 3)}"/>`;
  });
  return `<g fill="#fff" opacity="0.85">${flakes.join('')}</g>`;
}

const ripple = (name: string, d: string): string => `<path class="${name}" d="${d}" stroke="#8cc9e0" stroke-width="5" stroke-linecap="round"/>`;

/** Two rows of light on the water, moving against each other. */
export const ripples = (): string =>
  ripple('ripple', 'M430 620 H520 M450 702 H540 M850 640 H940') + ripple('ripple back', 'M600 660 H670 M900 700 H1000 M720 612 H790');

/** Part of a drawing that turns, stretches or shifts around one point. The class says how. */
export const movable = (name: string, [x, y]: readonly [number, number], inner: string): string =>
  `<g transform="translate(${x} ${y})"><g class="${name}"><g transform="translate(${-x} ${-y})">${inner}</g></g></g>`;

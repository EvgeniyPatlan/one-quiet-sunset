import { readFileSync } from 'node:fs';
import { campScene } from '../../src/art/camps';
import { dawnScene, sunsetScene } from '../../src/art/scenes';
import { birds, clouds, snow } from '../../src/art/nature';
import type { CampId } from '../../src/game/types';

const CAMPS = ['linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey', 'cloud'] as const;
const parse = (svg: string) => new DOMParser().parseFromString(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), 'image/svg+xml');
const living = (svg: string, name: string): number => svg.split(`class="${name}`).length - 1;

const OWN: Readonly<Record<CampId, string>> = {
  linux: 'lamp', network: 'swing', mysql: 'ripple', mongo: 'tree', postgres: 'bird', valkey: 'bird', cloud: 'snow',
};

test.each(CAMPS)('%s lives: clouds drift, and something of its own moves', (camp) => {
  for (const ledge of [0, 1] as const) {
    const svg = campScene(camp, ledge);
    expect(parse(svg).querySelector('parsererror')).toBeNull();
    expect(living(svg, 'drift-')).toBeGreaterThanOrEqual(2);
    expect(living(svg, OWN[camp])).toBeGreaterThan(0);
  }
});

test('snow falls only near the top', () => {
  for (const camp of CAMPS) expect(living(campScene(camp, 0), 'snow') > 0).toBe(camp === 'cloud');
});

test('no picture has too many moving parts for a phone', () => {
  for (const camp of CAMPS) {
    const moving = campScene(camp, 0).match(/class="(drift-|lamp|swing|ripple|tree|bird|snow|keeper|glow)/g) ?? [];
    expect(moving.length).toBeLessThanOrEqual(32);
  }
});

test('pictures are the same every time', () => {
  for (const camp of CAMPS) expect(campScene(camp, 0, 0.4)).toBe(campScene(camp, 0, 0.4));
  expect(snow(5)).toBe(snow(5));
  expect(clouds('#fff')).not.toBe(clouds('#eee'));
  expect(birds([[1, 2]])).toContain('bird');
});

test('without motion the snow is spread over the picture, not piled up', () => {
  const ys = [...snow(16).matchAll(/cy="(\d+)"/g)].map((m) => Number(m[1]));
  expect(ys).toHaveLength(16);
  expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(500);
});

test('stars twinkle before dawn and at the sunset, and the sun glows', () => {
  expect(living(dawnScene(), 'star')).toBeGreaterThan(3);
  expect(living(sunsetScene(0, 2), 'star')).toBeGreaterThan(3);
  expect(living(sunsetScene(0, 2), 'glow')).toBe(1);
});

describe('the animation rules', () => {
  const css = readFileSync('src/style.css', 'utf8');
  const drawn = [...CAMPS.map((c) => campScene(c, 0)), dawnScene(), sunsetScene(0, 2)].join('');

  test.each(['drift-slow', 'drift-fast', 'glow', 'lamp', 'swing', 'tree', 'bird', 'ripple', 'star', 'snow', 'keeper'])('%s is drawn, and moves by keyframes that exist', (name) => {
    expect(drawn).toContain(`class="${name}`);
    const rule = new RegExp(`\\.${name} \\{ animation: ([a-z-]+)`).exec(css);
    expect(rule, name).not.toBeNull();
    expect(css).toContain(`@keyframes ${rule![1]} {`);
  });

  test('a scene under the map is not drawn at all', () => {
    expect(css).toMatch(/\.stage\.mapping \.scene \{ display: none; \}/);
  });
});

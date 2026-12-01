import type { CampId } from '../game/types';
import { KEEPERS } from './keepers';
import { cliffsScene, farMountain, lakeScene, ledgeLand, mountain } from './scenes';
import type { LandColors } from './scenes';
import { movable } from './movable';
import { birds, clouds, snow } from './nature';

interface Look {
  readonly skies: readonly [string, string];
  readonly sun: string;
  readonly far: string;
  readonly main: string;
  readonly near: string;
  readonly land: LandColors;
  /** Everything between the far mountain and Pixel's ledge. */
  readonly middle: string;
  readonly clouds: string;
  /** What falls or flies in front of the mountain. */
  readonly air?: string;
}

const path = (d: string, fill: string): string => `<path d="${d}" fill="${fill}"/>`;
const tree = (x: number, y: number, r: number, fill: string): string =>
  movable('tree', [x, y + r + 50], standing(x, y, r, fill));
const standing = (x: number, y: number, r: number, fill: string): string =>
  `<rect x="${x - 9}" y="${y}" width="18" height="${r + 50}" fill="#5a3f2c"/><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const pine = (x: number, y: number, h: number, fill: string): string =>
  movable(
    'tree slow',
    [x, y + h + 28],
    `<rect x="${x - 8}" y="${y + h - 8}" width="16" height="36" fill="#5a3f2c"/>` + path(`M${x} ${y} L${x + h * 0.36} ${y + h} H${x - h * 0.36}Z`, fill),
  );

const LOOKS: Readonly<Partial<Record<CampId, Look>>> = {
  linux: {
    skies: ['#e6c3c0', '#f0cdb8'],
    sun: '#ffe2a0',
    far: '#c4a9c4',
    main: '#9a86b4',
    near: '#8a76a6',
    land: { rock: '#5a3f2c', top: '#6f9a66' },
    middle:
      path('M0 470 Q320 400 640 452 Q900 410 1200 462 V750 H0Z', '#7fa074') +
      path('M0 640 Q260 540 560 590 Q860 640 1200 580 V750 H0Z', '#4c7a58') +
      '<circle cx="640" cy="592" r="56" fill="#5a3f2c"/><circle class="lamp" cx="640" cy="592" r="42" fill="#ffd27a"/>',
    clouds: '#fbe6dc',
    air: birds([[560, 330], [596, 318], [628, 334]]),
  },
  network: {
    skies: ['#bfe0ea', '#cde6e6'],
    sun: '#ffe9ae',
    far: '#b3d3df',
    main: '#8fb9cc',
    near: '#7aa7bd',
    land: { rock: '#4f6f86', top: '#6fa95c' },
    middle:
      path('M0 470 L200 440 L420 476 L700 452 L1200 480 V620 H0Z', '#9cc4d2') +
      path('M1200 540 L800 548 L760 750 H1200Z', '#4f6f86') +
      path('M1200 540 L800 548 L796 580 H1200Z', '#6fa95c') +
      '<g class="swing"><path d="M360 590 Q580 690 810 556" fill="none" stroke="#7b4f3a" stroke-width="20"/>' +
      '<path d="M360 520 Q580 620 810 486 M420 548 V612 M500 576 V640 M580 582 V644 M660 566 V630 M740 530 V596" fill="none" stroke="#7b4f3a" stroke-width="7"/></g>',
    clouds: '#ffffff',
  },
  mongo: {
    skies: ['#8fd0f0', '#a3d8ee'],
    sun: '#fff0c4',
    far: '#9cc9de',
    main: '#78b0cc',
    near: '#689fbc',
    land: { rock: '#3f5a3a', top: '#6fa95c' },
    middle:
      path('M0 480 Q400 430 800 468 Q1000 486 1200 452 V750 H0Z', '#6fa95c') +
      pine(470, 400, 170, '#33663f') +
      tree(690, 450, 66, '#467f45') +
      pine(820, 380, 200, '#2f5c45') +
      tree(1000, 470, 80, '#5d8f4e') +
      pine(1130, 420, 170, '#33663f') +
      path('M0 660 Q300 600 620 640 Q900 670 1200 620 V750 H0Z', '#4f8548'),
    clouds: '#ffffff',
  },
  valkey: {
    skies: ['#f7bd6a', '#f5ad62'],
    sun: '#fff0c4',
    far: '#e3a568',
    main: '#d18d58',
    near: '#bd7850',
    land: { rock: '#7a3f3c', top: '#c99a5b' },
    middle:
      path('M0 600 L90 470 L180 560 L300 440 L420 560 L520 460 L650 590 L780 440 L900 580 L1020 470 L1200 590 V750 H0Z', '#a9604e') +
      path('M0 700 L200 620 L430 690 L640 610 L860 690 L1200 620 V750 H0Z', '#8a4f4a') +
      '<ellipse cx="600" cy="640" rx="104" ry="26" fill="#5a3f2c"/><ellipse cx="600" cy="632" rx="84" ry="16" fill="#7b5a3c"/>',
    clouds: '#fde3b4',
    air: birds([[150, 300], [188, 286], [232, 304], [620, 250]]),
  },
  cloud: {
    skies: ['#d9789a', '#e28a94'],
    sun: '#ffe2c4',
    far: '#c9719a',
    main: '#b0628f',
    near: '#9c5585',
    land: { rock: '#7d4a74', top: '#f3c9c9' },
    middle:
      path('M0 520 Q80 440 190 490 Q300 400 430 488 Q560 410 680 490 Q820 420 930 486 Q1060 430 1200 500 V750 H0Z', '#f0b7b8') +
      path('M0 640 Q120 560 260 620 Q420 540 560 616 Q720 550 860 620 Q1020 560 1200 630 V750 H0Z', '#fbe0dc') +
      path('M0 720 Q160 660 340 706 Q540 650 720 704 Q940 660 1200 712 V750 H0Z', '#c989a6'),
    clouds: '#fbe0dc',
    air: snow(16),
  },
};

const keeper = (camp: CampId): string =>
  `<g transform="translate(${camp === 'linux' ? 520 : 500} ${camp === 'linux' ? 520 : 500}) scale(0.82)"><g class="keeper">${KEEPERS[camp]}</g></g>`;

function landscape(camp: CampId, look: Look, ledge: 0 | 1, closeness: number): string {
  return (
    '<svg aria-hidden="true" viewBox="0 0 1200 750">' +
    `<rect width="1200" height="750" fill="${look.skies[ledge]}"/><circle class="glow" cx="650" cy="${150 - ledge * 30}" r="46" fill="${look.sun}"/>` +
    clouds(look.clouds) +
    farMountain(
      closeness, 500, 500,
      mountain('390,330 490,500 290,500', look.far) +
        mountain('620,340 735,500 515,500', look.far) +
        mountain('500,200 672,500 328,500', look.main) +
        path('M500 200 L522 238 L508 234 L498 246 L488 230 L479 236Z', '#fff8ea') +
        mountain('430,298 551,500 315,500', look.near),
    ) +
    look.middle +
    (look.air ?? '') +
    keeper(camp) +
    ledgeLand(ledge, look.land) +
    '</svg>'
  );
}

/** Closeness goes from 0, far from the mountain, to 1. */
export function campScene(camp: CampId, ledge: 0 | 1, closeness = 0): string {
  if (camp === 'mysql') return lakeScene(ledge, closeness);
  if (camp === 'postgres') return cliffsScene(ledge, keeper(camp), closeness);
  const look = LOOKS[camp];
  if (!look) throw new Error(`No picture for ${camp}`);
  return landscape(camp, look, ledge, closeness);
}

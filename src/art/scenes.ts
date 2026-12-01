import { GOAT_AT_PEACE } from './goat';

const mountain = (points: string, fill: string): string => `<polygon data-part="mountain" points="${points}" fill="${fill}"/>`;

const LEDGE_RISE = 130;

const OTTER =
  '<g transform="translate(500 560)"><ellipse cx="62" cy="92" rx="72" ry="16" fill="#8cc9e0"/>' +
  '<path d="M14 92 Q16 50 62 48 Q108 50 110 92Z" fill="#8d5f47"/><circle cx="34" cy="10" r="9" fill="#7b4f3a"/><circle cx="90" cy="10" r="9" fill="#7b4f3a"/>' +
  '<path d="M24 34 Q26 0 62 0 Q98 2 100 36 Q98 70 62 72 Q26 70 24 34Z" fill="#8d5f47"/><ellipse cx="62" cy="54" rx="23" ry="15" fill="#e9cfae"/>' +
  '<circle cx="46" cy="30" r="9" fill="#fff"/><circle cx="78" cy="30" r="9" fill="#fff"/><circle cx="46" cy="32" r="3" fill="#14354a"/><circle cx="78" cy="32" r="3" fill="#14354a"/>' +
  '<ellipse cx="62" cy="46" rx="6" ry="4" fill="#14354a"/><path d="M50 62 q6 -6 12 0 q6 6 12 0" fill="none" stroke="#14354a" stroke-width="3"/></g>';

const SKIES = [
  { sky: '#bfe0ea', sun: '#ffe2a0', sunY: 150 },
  { sky: '#d4e3d6', sun: '#ffd27a', sunY: 110 },
] as const;

function ledgeLand(ledge: 0 | 1): string {
  const up = ledge * LEDGE_RISE;
  const y = (n: number): number => n - up;
  return (
    `<path d="M0 ${y(560)} L150 ${y(552)} L320 ${y(566)} L392 ${y(594)} L362 ${y(640)} L378 ${y(700)} L350 ${y(750)} L372 750 H0Z" fill="#1d4f73"/>` +
    `<path d="M0 ${y(560)} L150 ${y(552)} L320 ${y(566)} L392 ${y(594)} L320 ${y(606)} L150 ${y(592)} L0 ${y(598)}Z" fill="#6fa95c"/>`
  );
}

/** MySQL Lake. The second ledge is higher and the light a step warmer. */
export function lakeScene(ledge: 0 | 1): string {
  const { sky, sun, sunY } = SKIES[ledge];
  return (
    '<svg aria-hidden="true" viewBox="0 0 1200 750">' +
    `<rect width="1200" height="750" fill="${sky}"/><circle cx="650" cy="${sunY}" r="46" fill="${sun}"/>` +
    mountain('390,330 480,462 300,462', '#a9cfdd') +
    mountain('620,340 735,462 515,462', '#a9cfdd') +
    mountain('500,200 652,462 348,462', '#7fb3ca') +
    '<path d="M500 200 L522 238 L508 234 L498 246 L488 230 L479 236Z" fill="#fff"/>' +
    mountain('430,298 541,462 325,462', '#6ba3bd') +
    '<path d="M0 450 L110 390 L260 420 L420 400 L560 424 L760 396 L980 430 L1200 390 V750 H0Z" fill="#5c9fb8"/>' +
    '<path d="M0 560 Q380 520 760 556 Q980 576 1200 548 V750 H0Z" fill="#2f7fa6"/>' +
    '<path d="M430 620 H520 M600 660 H670 M450 702 H540 M760 640 H850 M900 700 H1000" stroke="#8cc9e0" stroke-width="5" stroke-linecap="round"/>' +
    OTTER +
    ledgeLand(ledge) +
    '</svg>'
  );
}

const PATH_LIGHTS: readonly (readonly [number, number])[] = [
  [60, 728], [95, 716], [130, 706], [160, 692], [185, 674], [208, 656], [560, 656],
  [592, 672], [626, 690], [660, 706], [700, 716], [745, 726], [795, 734], [850, 738],
];

function lightsMarkup(count: number): string {
  return Array.from({ length: Math.min(count, PATH_LIGHTS.length) }, (_, i) => {
    const [x, y] = PATH_LIGHTS[Math.floor(((i + 0.9) * PATH_LIGHTS.length) / Math.min(count, PATH_LIGHTS.length))] ?? [0, 0];
    return `<circle data-part="light" cx="${x}" cy="${y}" r="6" fill="#ffd98a"/>`;
  }).join('');
}

const BALES_PER_ROW = 3;

function balesMarkup(count: number): string {
  return Array.from({ length: count }, (_, i) => {
    const x = 190 + (i % BALES_PER_ROW) * 46;
    const y = 606 - Math.floor(i / BALES_PER_ROW) * 30;
    return (
      `<g data-part="bale" transform="translate(${x} ${y})"><rect width="44" height="29" rx="5" fill="#e6b650"/>` +
      '<path d="M0 10 H44 M0 20 H44" stroke="#a8772a" stroke-width="4"/></g>'
    );
  }).join('');
}

const STARS =
  '<g fill="#fff4e2"><circle cx="90" cy="70" r="3"/><circle cx="220" cy="130" r="2"/><circle cx="330" cy="50" r="3"/>' +
  '<circle cx="860" cy="60" r="3"/><circle cx="990" cy="134" r="2"/><circle cx="1110" cy="56" r="3"/></g>';

const FAR_RANGE =
  mountain('508,490 588,578 428,578', '#8f5f9c') +
  '<path d="M508 490 L588 578 H522 L500 524Z" fill="#b27aa8"/>' +
  mountain('572,450 662,578 482,578', '#74508f') +
  '<path d="M572 450 L662 578 H590 L562 504Z" fill="#9a6aa6"/>' +
  mountain('1080,486 1160,590 1000,590', '#8f5f9c') +
  '<path d="M1080 486 L1160 590 H1098 L1072 528Z" fill="#b27aa8"/>' +
  mountain('972,472 1056,578 884,578', '#74508f') +
  '<path d="M972 472 L1056 578 H990 L962 520Z" fill="#9a6aa6"/>' +
  mountain('750,250 940,578 560,578', '#5a3f9e') +
  '<path d="M750 250 L940 578 H806 L742 420 L762 350Z" fill="#8a62bd"/>' +
  '<path d="M750 250 L785 310 L764 302 L748 322 L734 300 L718 306Z" fill="#fff1e0"/>' +
  mountain('640,400 760,578 530,578', '#43307c') +
  '<path d="M640 400 L760 578 H672 L630 480Z" fill="#6c4ba6"/>' +
  mountain('832,496 900,578 764,578', '#3a2a6c') +
  '<path d="M832 496 L900 578 H848 L826 530Z" fill="#5d4196"/>';

/** The ending: one light per level passed, one bale per unused hay. */
export function sunsetScene(hayLeft: number, lights: number): string {
  return (
    '<svg role="img" aria-label="Pixel sits on the summit, seen from behind, watching a full sun come out from a snow-tipped mountain" viewBox="0 0 1200 750">' +
    '<rect width="1200" height="750" fill="#3c3766"/>' +
    '<path d="M0 190 Q300 160 600 188 Q900 216 1200 180 V750 H0Z" fill="#6f4a80"/>' +
    '<path d="M0 290 Q280 262 600 288 Q920 316 1200 278 V750 H0Z" fill="#b65c7c"/>' +
    '<path d="M0 390 Q320 358 640 386 Q940 410 1200 376 V750 H0Z" fill="#e98061"/>' +
    '<path d="M0 490 Q300 466 600 486 Q900 506 1200 478 V750 H0Z" fill="#ffb765"/>' +
    STARS +
    '<circle cx="900" cy="334" r="124" fill="#f7a868"/><circle data-part="sun" cx="900" cy="334" r="88" fill="#ffe9ae"/>' +
    FAR_RANGE +
    '<path d="M0 560 L120 520 L260 576 L400 540 L500 578 H960 L1060 530 L1200 570 V750 H0Z" fill="#9a4f73"/>' +
    '<path d="M0 640 L160 604 L340 636 L560 612 L760 644 L960 606 L1200 640 V750 H0Z" fill="#673b68"/>' +
    '<path d="M0 750 L40 716 L130 690 L200 640 L280 628 L520 630 L590 652 L680 700 L800 728 L1200 744 V750Z" fill="#2e2850"/>' +
    '<path d="M200 640 L280 628 L520 630 L590 652 L500 644 L300 642Z" fill="#7d6a4e"/>' +
    lightsMarkup(lights) +
    balesMarkup(hayLeft) +
    `<g data-part="pixel" transform="translate(300 402)">${GOAT_AT_PEACE}</g></svg>`
  );
}

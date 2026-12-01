import type { CampId } from '../game/types';

// Drawn over the picture. Pixel's head is near 287,413, its pager at 295,488 and its feet at 564.
const HAY =
  '<g transform="translate(312 524)"><g class="hay-pile"><rect x="0" y="14" width="70" height="46" rx="7" fill="#e0ad4a"/><path d="M0 28 H70 M0 44 H70" stroke="#a8772a" stroke-width="5"/><rect x="14" y="-24" width="62" height="42" rx="7" fill="#f0c65a"/><path d="M14 -10 H76 M14 5 H76" stroke="#a8772a" stroke-width="5"/></g></g>';
const ZZZ =
  '<g class="zzz" font-family="Baloo 2, sans-serif" font-weight="800" fill="#14354a"><text x="352" y="370" font-size="34">z</text><text x="378" y="338" font-size="44">z</text><text x="410" y="298" font-size="56">z</text></g>';
const CAMERA =
  '<g transform="translate(520 430)"><path d="M0 60 L-34 150 M0 60 L34 150 M0 60 V150" stroke="#5a3f2c" stroke-width="8" stroke-linecap="round"/><rect x="-46" y="0" width="92" height="62" rx="10" fill="#14354a"/><rect x="-18" y="-14" width="36" height="18" rx="5" fill="#14354a"/><circle cx="-16" cy="31" r="20" fill="#8cc9e0" stroke="#fff" stroke-width="5"/><circle cx="32" cy="14" r="5" fill="#e8663d"/></g>';
const FRAME =
  '<g class="photo"><path fill-rule="evenodd" d="M60 290 H430 V610 H60Z M82 312 V560 H408 V312Z" fill="#fff"/><text x="245" y="594" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="26" fill="#14354a">1 new alert</text></g>';
const FLYING_PAGER =
  '<g class="thrown"><rect x="278" y="476" width="34" height="25" rx="5" fill="#14354a"/><rect x="284" y="481" width="22" height="8" fill="#ff8b6b"/></g>';
const CLOUDLET =
  '<g class="mat"><ellipse cx="214" cy="586" rx="130" ry="17" fill="#14354a" opacity="0.18"/></g><g class="om" font-family="Baloo 2, sans-serif" font-weight="800" fill="#7a4a30"><text x="352" y="352" font-size="36">ommm</text></g>';
const CAKE =
  '<g transform="translate(276 500)"><path d="M0 40 H110 V84 H0Z" fill="#f3b9ad"/><path d="M0 40 Q14 58 28 42 Q42 60 56 42 Q70 60 84 42 Q98 58 110 40 V30 H0Z" fill="#fff"/><path d="M-10 84 H120 V94 H-10Z" fill="#cddae2"/><rect x="51" y="2" width="9" height="30" fill="#e8663d"/><g class="flame"><path d="M55 -20 Q68 -4 55 4 Q42 -4 55 -20Z" fill="#ffd27a"/></g><g class="smoke" fill="#fff"><circle cx="55" cy="-14" r="7"/><circle cx="64" cy="-32" r="10"/></g></g>';

const PROPS: Readonly<Record<Exclude<CampId, 'cloud'>, string>> = {
  linux: HAY,
  network: ZZZ,
  mysql: CAMERA + FRAME,
  mongo: FLYING_PAGER,
  postgres: CLOUDLET,
  valkey: CAKE,
};

export const propsFor = (camp: CampId): string =>
  `<svg aria-hidden="true" class="props" viewBox="0 0 1200 750">${camp === 'cloud' ? '' : PROPS[camp]}</svg>`;

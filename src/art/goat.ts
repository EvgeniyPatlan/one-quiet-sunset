import type { GameState } from '../game/state';

export type Pose = 'ready' | 'happy' | 'confused' | 'paged' | 'sigh' | 'eyeroll' | 'whistle' | 'cover' | 'hide' | 'stare' | 'asleep' | 'headbutt' | 'tumble' | 'peace';

const INK = '#14354a';
/** Part of a drawing that turns or stretches around one point. The class says how. */
const movable = (name: string, [x, y]: readonly [number, number], inner: string): string =>
  `<g transform="translate(${x} ${y})"><g class="${name}"><g transform="translate(${-x} ${-y})">${inner}</g></g></g>`;

const LEGS =
  '<rect x="60" y="180" width="24" height="54" rx="8" fill="#cddae2"/><rect x="174" y="180" width="24" height="54" rx="8" fill="#cddae2"/>';
const SPLAYED_LEGS =
  '<rect x="60" y="180" width="24" height="54" rx="8" fill="#cddae2" transform="rotate(24 72 190)"/><rect x="174" y="180" width="24" height="54" rx="8" fill="#cddae2" transform="rotate(-26 186 190)"/>';
const BODY = movable('breath', [124, 212], '<path d="M30 140 Q24 84 90 86 Q160 78 204 104 Q236 130 222 172 Q206 212 124 212 Q38 212 30 140Z" fill="#fff"/>');
const TAIL = movable('tail', [34, 120], '<path d="M22 128 Q-10 110 4 88 Q28 96 38 114Z" fill="#fff"/>');
const HORNS = '<path d="M176 40 Q152 8 126 14 Q146 24 152 48Z M214 36 Q222 0 250 2 Q234 16 236 42Z" fill="#c99a5b"/>';
const FACE = '<path d="M146 74 Q148 30 198 30 Q246 32 248 78 Q250 130 198 136 Q144 130 146 74Z" fill="#e9f0f4"/>';
const COLLAR = '<path d="M152 122 Q196 158 244 118 L246 130 Q196 170 152 134Z" fill="#e8663d"/>';

/** The left ear, then the right one. */
function ears(d: string): string {
  // No lookbehind in the pattern: older iPhones refuse the whole script because of it.
  const [left = '', right = ''] = d.split('Z ');
  const ear = (path: string): string => `<path d="${path}Z" fill="#f3b9ad"/>`;
  return movable('ear-left', [154, 70], ear(left)) + movable('ear-right', [240, 66], ear(right.replace('Z', '')));
}
const eyes = (inner: string): string => movable('eyes', [199, 76], inner);

const line = (d: string, color = INK): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
const eye = (cx: number, rx = 9, ry = 12): string =>
  `<ellipse cx="${cx}" cy="76" rx="${rx}" ry="${ry}" fill="${INK}"/><circle cx="${cx + 3}" cy="72" r="3" fill="#fff"/>`;
const pager = (screen: string): string =>
  `<g data-part="pager"><rect x="188" y="146" width="34" height="25" rx="5" fill="${INK}"/><rect x="194" y="151" width="22" height="8" fill="${screen}"/></g>`;

const EARS_OUT = 'M150 62 Q116 46 104 62 Q126 82 156 80Z M240 58 Q276 40 290 58 Q266 80 240 76Z';
const EARS_MIXED = 'M150 62 Q116 40 104 52 Q122 80 156 80Z M240 58 Q258 84 252 112 Q232 94 236 72Z';
const EARS_UP = 'M152 64 Q128 30 136 10 Q160 26 166 50Z M232 50 Q238 24 262 12 Q268 38 244 64Z';
const EARS_DOWN = 'M150 66 Q118 84 112 110 Q138 112 158 84Z M240 64 Q272 82 280 108 Q254 112 236 84Z';
const EARS_WILD = 'M150 62 Q128 24 108 30 Q116 66 152 82Z M240 58 Q272 20 288 34 Q274 70 242 78Z';

const CALM_SCREEN = '#ffd27a';

interface Look {
  readonly ears: string;
  readonly face: string;
  readonly screen?: string;
  readonly legs?: string;
  readonly headTurn?: string;
  readonly turn?: string;
  readonly extra?: string;
}

const LOOKS: Record<Exclude<Pose, 'peace'>, Look> = {
  ready: { ears: EARS_OUT, face: eyes(eye(178) + eye(222)) + line('M186 110 Q200 118 214 110') },
  happy: {
    ears: EARS_OUT,
    face: line('M166 76 Q178 60 190 76 M208 76 Q220 60 232 76') + `<path d="M180 104 Q198 126 218 104Z" fill="${INK}"/>`,
  },
  confused: {
    ears: EARS_MIXED,
    headTurn: 'rotate(14 198 84)',
    face: eyes(eye(178) + eye(220, 6, 8)) + line('M184 112 Q194 104 202 112 Q210 118 218 110'),
  },
  paged: {
    ears: EARS_UP,
    screen: '#ff8b6b',
    face: eyes(eye(178, 13, 16) + eye(220, 13, 16)) + `<ellipse cx="199" cy="114" rx="8" ry="10" fill="${INK}"/>`,
    extra: line('M234 152 l20 -8 M236 164 h22 M176 152 l-18 -8 M176 164 h-20', '#e8663d'),
  },
  // Half-closed eyes, a flat mouth and a small cloud of breath.
  sigh: {
    ears: EARS_DOWN,
    headTurn: 'rotate(7 198 110)',
    face:
      eyes(eye(178) + eye(222)) +
      '<path d="M164 58 H192 V75 H164Z M208 58 H236 V75 H208Z" fill="#e9f0f4"/>' +
      line('M166 76 H190 M210 76 H234') +
      line('M188 116 Q200 108 212 116'),
    extra: '<g class="puff" fill="#fff" opacity="0.9"><circle cx="268" cy="126" r="9"/><circle cx="284" cy="120" r="12"/><circle cx="300" cy="126" r="8"/></g>',
  },
  // Looking up at nothing in particular.
  eyeroll: {
    ears: EARS_MIXED,
    headTurn: 'rotate(-6 198 110)',
    face:
      eyes(
        '<circle cx="178" cy="76" r="14" fill="#fff"/><circle cx="222" cy="76" r="14" fill="#fff"/>' +
          `<g class="pupils"><circle cx="182" cy="67" r="6" fill="${INK}"/><circle cx="226" cy="67" r="6" fill="${INK}"/></g>`,
      ) + line('M164 58 L190 62 M210 62 L236 58') + line('M188 114 H214'),
  },
  // Looking away and whistling, as if nothing had buzzed.
  whistle: {
    ears: EARS_OUT,
    headTurn: 'rotate(-9 198 110)',
    face: eyes(line('M164 78 Q177 66 190 78 M208 78 Q221 66 234 78')) + `<circle cx="206" cy="112" r="8" fill="${INK}"/><circle cx="206" cy="112" r="3.5" fill="#e9f0f4"/>`,
    extra:
      '<g class="notes" fill="#14354a"><path d="M268 84 V58 L288 52 V78" fill="none" stroke="#14354a" stroke-width="4"/><ellipse cx="263" cy="85" rx="7" ry="5"/><ellipse cx="283" cy="79" rx="7" ry="5"/><path d="M300 44 V20" stroke="#14354a" stroke-width="4"/><ellipse cx="295" cy="45" rx="7" ry="5"/></g>',
  },
  // Both front hooves pressed on the ears.
  cover: {
    ears: EARS_DOWN,
    face:
      eyes(line('M164 70 L190 80 M234 70 L208 80')) + line('M184 116 Q191 108 198 116 Q205 124 214 114') +
      '<g fill="#fff" stroke="#cddae2" stroke-width="4"><path d="M120 190 Q96 130 128 74 Q152 70 154 92 Q134 130 148 178Z"/><path d="M236 182 Q272 138 264 78 Q244 66 234 90 Q246 126 214 170Z"/></g><path d="M124 92 Q134 64 152 74 L154 92Z M268 92 Q262 64 242 72 L236 90Z" fill="#8a97a3"/>',
  },
  // Only the horns and the eyes are left above the rock.
  hide: {
    ears: EARS_UP,
    face: eyes(eye(178, 11, 13) + eye(222, 11, 13)),
    extra: '<path d="M-14 236 Q-6 150 50 140 Q96 98 160 104 Q232 92 268 126 Q306 150 300 236Z" fill="#7d8a94"/><path d="M50 140 Q96 98 160 104 Q232 92 268 126 Q230 120 190 130 Q120 120 50 140Z" fill="#99a5ae"/><path d="M70 190 L96 176 M196 170 L226 182 M140 214 L160 206" stroke="#5d6973" stroke-width="5" stroke-linecap="round"/>',
  },
  // Straight at the player.
  stare: {
    ears: EARS_DOWN,
    face:
      eyes(
        '<circle cx="176" cy="76" r="17" fill="#fff" stroke="#14354a" stroke-width="3"/><circle cx="224" cy="76" r="17" fill="#fff" stroke="#14354a" stroke-width="3"/>' +
          `<circle cx="176" cy="77" r="5" fill="${INK}"/><circle cx="224" cy="77" r="5" fill="${INK}"/>`,
      ) + line('M184 116 H216'),
  },
  asleep: {
    ears: EARS_DOWN,
    headTurn: 'rotate(10 198 120)',
    face: eyes(line('M166 78 Q178 88 190 78 M208 78 Q220 88 232 78')) + line('M190 112 Q199 118 208 112'),
  },
  headbutt: {
    ears: EARS_WILD,
    headTurn: 'rotate(38 190 110)',
    face:
      line('M166 64 L190 74 M230 64 L208 74') +
      `<circle cx="182" cy="82" r="6" fill="${INK}"/><circle cx="216" cy="82" r="6" fill="${INK}"/>` +
      line('M186 112 H212'),
    extra: line('M276 40 l20 -16 M288 70 h22', CALM_SCREEN),
  },
  tumble: {
    ears: EARS_WILD,
    legs: SPLAYED_LEGS,
    turn: 'rotate(158 135 120)',
    face:
      line('M170 68 l16 16 M186 68 l-16 16 M212 68 l16 16 M228 68 l-16 16') +
      `<ellipse cx="199" cy="112" rx="12" ry="9" fill="${INK}"/>`,
  },
};

const LABELS: Record<Pose, string> = {
  ready: 'Pixel, a small round white goat, ready to climb',
  happy: 'Pixel smiling',
  confused: 'Pixel tilting its head, confused',
  paged: 'Pixel wide-eyed, the pager buzzing',
  sigh: 'Pixel sighing at the pager',
  eyeroll: 'Pixel rolling its eyes at the pager',
  whistle: 'Pixel whistling as if nothing had happened',
  cover: 'Pixel covering its ears',
  hide: 'Pixel hiding behind a rock',
  stare: 'Pixel staring straight at you',
  asleep: 'Pixel asleep',
  headbutt: 'Pixel charging head first',
  tumble: 'Pixel upside down after a fall',
  peace: 'Pixel seen from behind, at peace, the pager gone',
};

/** Pixel from behind, sitting. Feet are at y = 236. */
export const GOAT_AT_PEACE =
  '<path d="M60 236 Q30 108 125 104 Q220 108 190 236Z" fill="#fff1e0"/>' +
  '<path d="M50 236 Q52 206 84 212 Q100 222 98 236Z M152 236 Q152 218 168 212 Q198 208 200 236Z" fill="#e2c4bd"/>' +
  '<path d="M108 216 Q106 190 125 188 Q144 190 142 216 Q126 228 108 216Z" fill="#fff"/>' +
  '<g transform="rotate(9 125 110)"><path d="M104 24 Q88 -8 62 0 Q82 10 86 36Z M146 24 Q162 -8 188 0 Q168 10 164 36Z" fill="#a8743f"/>' +
  '<path d="M82 56 Q44 58 40 80 Q66 92 86 74Z M168 56 Q206 58 210 80 Q184 92 164 74Z" fill="#e2c4bd"/>' +
  '<path d="M76 68 Q78 18 125 18 Q172 18 174 68 Q174 116 125 120 Q76 116 76 68Z" fill="#fff1e0"/></g>' +
  '<path d="M82 106 Q125 138 168 106 L170 118 Q125 150 80 118Z" fill="#d9532f"/>';

/** A yellow cap with a lamp. The horns stay outside. */
const CAP =
  '<g data-part="gear"><path d="M150 58 Q152 12 198 12 Q244 12 246 58 Q198 40 150 58Z" fill="#ffd02e"/><path d="M146 60 Q198 38 250 60 Q252 68 246 68 Q198 48 150 68 Q144 68 146 60Z" fill="#e0a800"/>' +
  '<path d="M190 14 Q198 10 206 14 L204 42 H192Z" fill="#e0a800"/><circle cx="198" cy="36" r="9" fill="#14354a"/><circle cx="198" cy="36" r="5.5" fill="#fff6c8"/></g>';
/** A harness, a coil of rope and an ice axe. */
const PACK =
  '<g data-part="gear"><path d="M112 88 Q96 150 118 210 M34 150 Q110 168 160 142" fill="none" stroke="#c0392b" stroke-width="8"/>' +
  '<path d="M52 196 L112 70" stroke="#8a5a2b" stroke-width="8" stroke-linecap="round"/><path d="M88 62 Q116 56 140 80 L128 82 Q114 72 96 78Z" fill="#8fa3b0"/><path d="M48 204 L56 190 L60 194Z" fill="#8fa3b0"/>' +
  '<g fill="none" stroke="#e8663d" stroke-width="6"><ellipse cx="78" cy="148" rx="26" ry="32"/><ellipse cx="78" cy="148" rx="18" ry="24"/></g><path d="M62 120 H94 M66 178 H90" stroke="#ffd27a" stroke-width="7" stroke-linecap="round"/>' +
  '<rect x="122" y="152" width="14" height="22" rx="7" fill="none" stroke="#8fa3b0" stroke-width="5"/></g>';
/** The cap seen from behind, tilted like the head. */
const CAP_BEHIND =
  '<g data-part="gear" transform="rotate(9 125 110)"><path d="M78 56 Q80 8 125 8 Q170 8 172 56 Q125 66 78 56Z" fill="#ffd02e"/><path d="M76 54 Q125 68 174 54 V63 Q125 77 76 63Z" fill="#e0a800"/></g>' +
  '<g data-part="gear"><path d="M78 150 Q125 178 172 150" fill="none" stroke="#c0392b" stroke-width="7"/><g fill="none" stroke="#e8663d" stroke-width="6"><ellipse cx="166" cy="178" rx="18" ry="24"/><ellipse cx="166" cy="178" rx="11" ry="16"/></g></g>';

function drawing(look: Look, geared: boolean): string {
  const cap = geared ? CAP : '';
  const head = `<g transform="${look.headTurn ?? 'rotate(0)'}">${HORNS}${ears(look.ears)}${FACE}${look.face}${cap}</g>`;
  const all = TAIL + (look.legs ?? LEGS) + BODY + (geared ? PACK : '') + head + COLLAR + pager(look.screen ?? CALM_SCREEN) + (look.extra ?? '');
  return `<g transform="${look.turn ?? 'rotate(0)'}">${all}</g>`;
}

/** The drawing without its frame, with feet at y = 234. */
export const goatInner = (pose: Pose, geared = false): string =>
  pose === 'peace' ? GOAT_AT_PEACE + (geared ? CAP_BEHIND : '') : drawing(LOOKS[pose], geared);

export function goatSvg(pose: Pose, geared = false): string {
  const inner = goatInner(pose, geared);
  return `<svg role="img" aria-label="${LABELS[pose]}" viewBox="-20 -10 330 260">${inner}</svg>`;
}

export function poseFor(s: GameState): Pose {
  if (s.phase === 'summit') return 'peace';
  if (s.phase === 'success') return 'happy';
  if (s.phase === 'disaster') return 'tumble';
  if (s.stumbled) return 'confused';
  return s.faints > 0 ? 'paged' : 'ready';
}

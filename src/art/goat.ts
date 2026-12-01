import type { GameState } from '../game/state';

export type Pose = 'ready' | 'happy' | 'confused' | 'paged' | 'headbutt' | 'tumble' | 'peace';

const INK = '#14354a';
const LEGS =
  '<rect x="60" y="180" width="24" height="54" rx="8" fill="#cddae2"/><rect x="174" y="180" width="24" height="54" rx="8" fill="#cddae2"/>';
const SPLAYED_LEGS =
  '<rect x="60" y="180" width="24" height="54" rx="8" fill="#cddae2" transform="rotate(24 72 190)"/><rect x="174" y="180" width="24" height="54" rx="8" fill="#cddae2" transform="rotate(-26 186 190)"/>';
const BODY = '<path d="M30 140 Q24 84 90 86 Q160 78 204 104 Q236 130 222 172 Q206 212 124 212 Q38 212 30 140Z" fill="#fff"/>';
const TAIL = '<path d="M22 128 Q-10 110 4 88 Q28 96 38 114Z" fill="#fff"/>';
const HORNS = '<path d="M176 40 Q152 8 126 14 Q146 24 152 48Z M214 36 Q222 0 250 2 Q234 16 236 42Z" fill="#c99a5b"/>';
const FACE = '<path d="M146 74 Q148 30 198 30 Q246 32 248 78 Q250 130 198 136 Q144 130 146 74Z" fill="#e9f0f4"/>';
const COLLAR = '<path d="M152 122 Q196 158 244 118 L246 130 Q196 170 152 134Z" fill="#e8663d"/>';

const ears = (d: string): string => `<path d="${d}" fill="#f3b9ad"/>`;
const line = (d: string, color = INK): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
const eye = (cx: number, rx = 9, ry = 12): string =>
  `<ellipse cx="${cx}" cy="76" rx="${rx}" ry="${ry}" fill="${INK}"/><circle cx="${cx + 3}" cy="72" r="3" fill="#fff"/>`;
const pager = (screen: string): string =>
  `<g data-part="pager"><rect x="188" y="146" width="34" height="25" rx="5" fill="${INK}"/><rect x="194" y="151" width="22" height="8" fill="${screen}"/></g>`;

const EARS_OUT = 'M150 62 Q116 46 104 62 Q126 82 156 80Z M240 58 Q276 40 290 58 Q266 80 240 76Z';
const EARS_MIXED = 'M150 62 Q116 40 104 52 Q122 80 156 80Z M240 58 Q258 84 252 112 Q232 94 236 72Z';
const EARS_UP = 'M152 64 Q128 30 136 10 Q160 26 166 50Z M232 50 Q238 24 262 12 Q268 38 244 64Z';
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
  ready: { ears: EARS_OUT, face: eye(178) + eye(222) + line('M186 110 Q200 118 214 110') },
  happy: {
    ears: EARS_OUT,
    face: line('M166 76 Q178 60 190 76 M208 76 Q220 60 232 76') + `<path d="M180 104 Q198 126 218 104Z" fill="${INK}"/>`,
  },
  confused: {
    ears: EARS_MIXED,
    headTurn: 'rotate(14 198 84)',
    face: eye(178) + eye(220, 6, 8) + line('M184 112 Q194 104 202 112 Q210 118 218 110'),
  },
  paged: {
    ears: EARS_UP,
    screen: '#ff8b6b',
    face: eye(178, 13, 16) + eye(220, 13, 16) + `<ellipse cx="199" cy="114" rx="8" ry="10" fill="${INK}"/>`,
    extra: line('M234 152 l20 -8 M236 164 h22 M176 152 l-18 -8 M176 164 h-20', '#e8663d'),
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

function drawing(look: Look): string {
  const head = `<g transform="${look.headTurn ?? 'rotate(0)'}">${HORNS}${ears(look.ears)}${FACE}${look.face}</g>`;
  const all = TAIL + (look.legs ?? LEGS) + BODY + head + COLLAR + pager(look.screen ?? CALM_SCREEN) + (look.extra ?? '');
  return `<g transform="${look.turn ?? 'rotate(0)'}">${all}</g>`;
}

/** The drawing without its frame, with feet at y = 234. */
export const goatInner = (pose: Pose): string => (pose === 'peace' ? GOAT_AT_PEACE : drawing(LOOKS[pose]));

export function goatSvg(pose: Pose): string {
  const inner = goatInner(pose);
  return `<svg role="img" aria-label="${LABELS[pose]}" viewBox="-20 -10 330 260">${inner}</svg>`;
}

export function poseFor(s: GameState): Pose {
  if (s.phase === 'summit') return 'peace';
  if (s.phase === 'success') return 'happy';
  if (s.phase === 'disaster') return 'tumble';
  if (s.stumbled) return 'confused';
  return s.faints > 0 ? 'paged' : 'ready';
}

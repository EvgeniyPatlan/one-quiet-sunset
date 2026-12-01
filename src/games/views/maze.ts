import { goatInner } from '../../art/goat';
import { BREAKS } from '../../content/breaks';
import { el } from '../../ui/dom';
import { canMove, isOut, makeMaze, move } from '../maze';
import type { Cell, Direction, Maze } from '../maze';
import type { MiniGame } from '../types';
import { field, part, pressButton, tell, teller } from './parts';

const SIZE = 40;
const KEYS: Readonly<Record<string, Direction>> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const FACES: readonly (readonly [Direction, string])[] = [['left', '←'], ['up', '↑'], ['down', '↓'], ['right', '→']];
const DARK = { near: '0', seen: '0.55', far: '0.94' } as const;

function cells({ width, height }: Maze): readonly Cell[] {
  return Array.from({ length: width * height }, (_, i) => ({ x: i % width, y: Math.floor(i / width) }));
}

function walls(maze: Maze): string {
  const lines = cells(maze).flatMap((at) => {
    const [x, y] = [at.x * SIZE, at.y * SIZE];
    return [
      ...(canMove(maze, at, 'right') ? [] : [`M${x + SIZE} ${y} V${y + SIZE}`]),
      ...(canMove(maze, at, 'down') ? [] : [`M${x} ${y + SIZE} H${x + SIZE}`]),
    ];
  });
  return `<path d="${lines.join(' ')}" stroke="#ffd27a" stroke-width="4" stroke-linecap="round"/>`;
}

export const mazeGame: MiniGame = ({ rng, end }) => {
  const maze = makeMaze(rng);
  let at: Cell = { x: 0, y: 0 };
  let seen: ReadonlySet<string> = new Set();
  let over = false;
  const [w, h] = [maze.width * SIZE, maze.height * SIZE];
  const picture = field(
    w, h, BREAKS.mazeLabel,
    `<rect width="${w}" height="${h}" fill="#4c6478"/>${walls(maze)}<g transform="translate(${w - SIZE + 6} ${h - SIZE + 6})"><rect width="28" height="28" rx="5" fill="#fff"/><text x="14" y="20" text-anchor="middle" font-size="14" font-weight="800" fill="#14354a">WC</text></g>` +
      cells(maze).map(({ x, y }) => `<rect data-game="dark-${x}-${y}" x="${x * SIZE}" y="${y * SIZE}" width="${SIZE}" height="${SIZE}" fill="#14182c"/>`).join('') +
      `<circle data-game="lamp" cx="${w - SIZE / 2}" cy="${h - SIZE / 2}" r="5" fill="#ffd27a"/><g data-game="goat"><g transform="translate(-16 -15) scale(0.125)">${goatInner('paged')}</g></g>`,
  );
  const telling = teller();

  const draw = (): void => {
    part(picture, 'goat').setAttribute('transform', `translate(${at.x * SIZE + SIZE / 2} ${at.y * SIZE + SIZE / 2})`);
    for (const { x, y } of cells(maze)) {
      const near = Math.abs(x - at.x) + Math.abs(y - at.y) <= 1;
      const dark = near ? DARK.near : seen.has(`${x},${y}`) ? DARK.seen : DARK.far;
      part(picture, `dark-${x}-${y}`).setAttribute('opacity', dark);
    }
    const ways = (['up', 'down', 'left', 'right'] as const).filter((d) => canMove(maze, at, d)).map((d) => BREAKS.arrows[d].toLowerCase());
    tell(telling, `${BREAKS.here(at.x + 1, at.y + 1)} ${BREAKS.openWays(ways)}`);
  };
  const go = (d: Direction): void => {
    if (over) return;
    at = move(maze, at, d);
    seen = new Set([...seen, `${at.x},${at.y}`]);
    draw();
    over = isOut(maze, at);
    if (over) end(true);
  };

  const buttons = FACES.map(([d, face]) =>
    pressButton({ label: BREAKS.arrows[d], key: `go-${d}`, face, className: 'arrow', onDown: () => go(d) }),
  );
  const node = el('div', { class: 'mini-game', 'data-at': '0,0' }, [picture, telling, el('div', { class: 'arrows' }, buttons)]);
  node.addEventListener('keydown', (e) => {
    const d = KEYS[e.key];
    if (!d) return;
    e.preventDefault();
    go(d);
  });
  draw();
  return { node, start: () => buttons[3]?.focus(), destroy: () => undefined };
};

import { goatSvg, poseFor } from '../art/goat';
import type { Pose } from '../art/goat';
import { campScene } from '../art/camps';
import { UI } from '../content/ui';
import { closenessOf, currentLevel, heightOf, ledgeInCamp } from '../game/state';
import type { GameState } from '../game/state';
import type { CampId } from '../game/types';
import { drawingNode, el } from './dom';
import { LIFT_MS, liftView, routeView } from './routeView';

export interface Stage {
  readonly node: HTMLElement;
  update(s: GameState): void;
  /** Shows Pixel being carried from another level to this one. */
  lift(s: GameState, fromIndex: number): void;
  destroy(): void;
}

const ledgeOf = (s: GameState): 0 | 1 => (ledgeInCamp(s) % 2 === 0 ? 0 : 1);

const TAPS = 5;
const TAP_WINDOW_MS = 3000;

/** Calls back after several quick taps. */
function onQuickTaps(node: HTMLElement, callback: () => void): void {
  let taps: readonly number[] = [];
  node.addEventListener('click', () => {
    const now = performance.now();
    taps = [...taps.filter((t) => now - t < TAP_WINDOW_MS), now];
    if (taps.length < TAPS) return;
    taps = [];
    callback();
  });
}

/** The picture beside the question. Redraws only what changed, so nothing flickers. */
export function createStage(onTapped: () => void): Stage {
  const height = el('span', { class: 'badge' });
  const scene = el('div', { class: 'scene' });
  const goat = el('div', { class: 'goat', 'data-part': 'goat' });
  const bubble = el('p', { class: 'bubble' });
  const campName = el('span', { class: 'badge dark' });
  const world = el('div', { class: 'world' }, [scene, goat]);
  const node = el('div', { class: 'stage' }, [
    world,
    el('div', { class: 'badges' }, [campName, height]),
    bubble,
  ]);
  onQuickTaps(goat, onTapped);
  let pose: Pose | undefined;
  let ledge: 0 | 1 | undefined;
  let camp: CampId | undefined;
  let closeness = 0;
  let map: HTMLElement | undefined;

  let landing: ReturnType<typeof setTimeout> | undefined;
  let geared = false;

  const showMap = (next: HTMLElement | undefined): void => {
    clearTimeout(landing);
    landing = undefined;
    map?.remove();
    map = next;
    if (map) world.append(map);
    node.classList.toggle('mapping', map !== undefined);
  };

  const showRoad = (s: GameState): void => {
    const won = s.phase === 'success';
    const inAir = landing !== undefined;
    // A flight ends by itself, unless the player already fixed something or fell.
    if (inAir ? s.phase === 'playing' || s.phase === 'checking' : won === (map !== undefined)) return;
    showMap(won ? routeView(s) : undefined);
  };

  const lift = (s: GameState, fromIndex: number): void => {
    showMap(liftView(s, fromIndex));
    landing = setTimeout(() => showMap(undefined), LIFT_MS);
  };

  const update = (s: GameState): void => {
    height.textContent = UI.height(heightOf(s));
    const here = currentLevel(s).camp;
    bubble.hidden = ledgeInCamp(s) > 0;
    if (ledge !== ledgeOf(s) || camp !== here || closeness !== closenessOf(s)) {
      const climbed = ledge !== undefined;
      closeness = closenessOf(s);
      ledge = ledgeOf(s);
      camp = here;
      campName.textContent = UI.camps[here].name;
      bubble.textContent = UI.camps[here].arrival;
      scene.replaceChildren(drawingNode(campScene(here, ledge, closeness)));
      node.dataset['ledge'] = String(ledge);
      goat.classList.toggle('arrive', climbed);
    }
    showRoad(s);
    if (pose !== poseFor(s) || geared !== s.geared) {
      pose = poseFor(s);
      geared = s.geared;
      goat.dataset['pose'] = pose;
      goat.replaceChildren(drawingNode(goatSvg(pose, geared)));
    }
  };
  return { node, update, lift, destroy: () => clearTimeout(landing) };
}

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
  /** The pager buzzes, and Pixel is not pleased. */
  page(s: GameState, onBuzz: () => void): void;
  destroy(): void;
}

const ledgeOf = (s: GameState): 0 | 1 => (ledgeInCamp(s) % 2 === 0 ? 0 : 1);

/** How long Pixel takes to arrive, then to be startled, then to be annoyed. */
export const PAGE_TIMES = { arrive: 800, buzz: 1000, mood: 1500 } as const;
const MOODS: readonly Pose[] = ['sigh', 'eyeroll'];

const prefersStill = (): boolean => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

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
  let mood: Pose | undefined;
  let latest: GameState | undefined;
  let pageTimer: ReturnType<typeof setTimeout> | undefined;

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

  /** A mood only lasts while Pixel would otherwise just stand there. */
  const showPose = (s: GameState): void => {
    const usual = poseFor(s);
    if (usual !== 'ready') calm();
    const next = mood ?? usual;
    if (pose === next && geared === s.geared) return;
    pose = next;
    geared = s.geared;
    goat.dataset['pose'] = pose;
    goat.replaceChildren(drawingNode(goatSvg(pose, geared)));
  };

  const calm = (): void => {
    clearTimeout(pageTimer);
    pageTimer = undefined;
    mood = undefined;
  };

  const page = (s: GameState, onBuzz: () => void): void => {
    calm();
    if (prefersStill()) return onBuzz();
    const steps: readonly (readonly [number, Pose | undefined])[] = [
      [PAGE_TIMES.arrive, 'paged'],
      [PAGE_TIMES.buzz, MOODS[s.index % MOODS.length]],
      [PAGE_TIMES.mood, undefined],
    ];
    const run = ([step, ...rest]: typeof steps): void => {
      if (!step) return;
      pageTimer = setTimeout(() => {
        mood = step[1];
        if (mood === 'paged') onBuzz();
        // Otherwise Pixel would hop again when it gets back to work.
        goat.classList.remove('arrive');
        showPose(latest ?? s);
        run(rest);
      }, step[0]);
    };
    run(steps);
  };

  const update = (s: GameState): void => {
    latest = s;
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
    showPose(s);
  };
  const destroy = (): void => {
    clearTimeout(landing);
    calm();
  };
  return { node, update, lift, page, destroy };
}

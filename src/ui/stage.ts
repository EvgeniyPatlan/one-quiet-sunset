import { goatSvg, poseFor } from '../art/goat';
import type { Pose } from '../art/goat';
import { cliffsScene, lakeScene } from '../art/scenes';
import { UI } from '../content/ui';
import { currentLevel, heightOf, ledgeInCamp } from '../game/state';
import type { GameState } from '../game/state';
import type { CampId } from '../game/types';
import { drawingNode, el } from './dom';

export interface Stage {
  readonly node: HTMLElement;
  update(s: GameState): void;
}

const ledgeOf = (s: GameState): 0 | 1 => (ledgeInCamp(s) % 2 === 0 ? 0 : 1);

/** Camps without a picture yet borrow the lake. */
const sceneOf = (camp: CampId, ledge: 0 | 1): string => (camp === 'postgres' ? cliffsScene(ledge) : lakeScene(ledge));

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
  const node = el('div', { class: 'stage' }, [
    el('div', { class: 'world' }, [scene, goat]),
    el('div', { class: 'badges' }, [campName, height]),
    bubble,
  ]);
  onQuickTaps(goat, onTapped);
  let pose: Pose | undefined;
  let ledge: 0 | 1 | undefined;
  let camp: CampId | undefined;

  const update = (s: GameState): void => {
    height.textContent = UI.height(heightOf(s));
    const here = currentLevel(s).camp;
    bubble.hidden = ledgeInCamp(s) > 0;
    if (ledge !== ledgeOf(s) || camp !== here) {
      const climbed = ledge !== undefined;
      ledge = ledgeOf(s);
      camp = here;
      campName.textContent = UI.camps[here].name;
      bubble.textContent = UI.camps[here].arrival;
      scene.replaceChildren(drawingNode(sceneOf(here, ledge)));
      node.dataset['ledge'] = String(ledge);
      goat.classList.toggle('arrive', climbed);
    }
    if (pose !== poseFor(s)) {
      pose = poseFor(s);
      goat.dataset['pose'] = pose;
      goat.replaceChildren(drawingNode(goatSvg(pose)));
    }
  };
  return { node, update };
}

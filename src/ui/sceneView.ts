import { campScene } from '../art/camps';
import { goatSvg } from '../art/goat';
import { propsFor } from '../art/props';
import { SCENES, sceneFor } from '../content/pagerScenes';
import type { Beat } from '../content/pagerScenes';
import type { CampId } from '../game/types';
import type { SoundName } from '../sound/sound';
import { button, drawingNode, el } from './dom';
import { prefersStill } from './still';
import { picture } from './storyView';

interface SceneOptions {
  readonly camp: CampId;
  readonly geared: boolean;
  readonly play: (name: SoundName) => void;
  readonly onDone: () => void;
}

export interface SceneView {
  readonly nodes: readonly HTMLElement[];
  start(): void;
  destroy(): void;
}

/** A few seconds of Pixel's life, interrupted. It ends by itself and waits for the player. */
export function sceneView({ camp, geared, play, onDone }: SceneOptions): SceneView | undefined {
  const scene = sceneFor(camp);
  if (!scene) return undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const first = scene.beats[0];
  const stage = picture(first?.pose ?? 'ready', campScene(camp, 0, 0.5), geared);
  stage.classList.add('scene-stage');
  stage.dataset['camp'] = camp;
  stage.querySelector('.world')?.append(drawingNode(propsFor(camp)));
  const goat = stage.querySelector<HTMLElement>('.goat');
  const told = el('div', { class: 'told', 'aria-live': 'polite' });

  const act = ({ pose, say, buzz, act: next }: Beat): void => {
    if (goat && pose && goat.dataset['pose'] !== pose) {
      goat.dataset['pose'] = pose;
      goat.replaceChildren(drawingNode(goatSvg(pose, geared)));
    }
    if (next) stage.dataset['act'] = next;
    if (say) told.append(el('p', {}, [say]));
    if (buzz) play('buzz');
  };
  const run = (beats: readonly Beat[], now: number): void => {
    const [beat, ...rest] = beats;
    if (!beat) return;
    if (beat.at > now) {
      timer = setTimeout(() => run(beats, beat.at), beat.at - now);
      return;
    }
    act(beat);
    run(rest, now);
  };
  const destroy = (): void => clearTimeout(timer);
  const leave = (): void => {
    destroy();
    onDone();
  };
  const panel = el('section', { class: 'panel' }, [
    el('h1', { tabindex: '-1', 'data-key': 'heading' }, [scene.title]),
    told,
    button({ label: SCENES.next, key: 'next', className: 'primary', onPress: leave }),
  ]);
  const start = (): void => {
    if (prefersStill()) scene.beats.forEach((b) => act(b));
    else run(scene.beats, 0);
  };
  return { nodes: [stage, panel], start, destroy };
}

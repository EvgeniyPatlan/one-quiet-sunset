import type { Pose } from '../art/goat';
import type { CampId } from '../game/types';

export interface Beat {
  /** Milliseconds from the start. */
  readonly at: number;
  readonly pose?: Pose;
  readonly say?: string;
  readonly buzz?: boolean;
  /** Names what the props should do from now on. */
  readonly act?: string;
}

export interface PagerScene {
  readonly title: string;
  readonly beats: readonly Beat[];
}

const CAMPS: Readonly<Record<Exclude<CampId, 'cloud'>, PagerScene>> = {
  linux: {
    title: 'Lunch',
    beats: [
      { at: 0, pose: 'happy', say: 'Fresh hay. Warm sun. Nobody needs anything.', act: 'serve' },
      { at: 2200, pose: 'paged', say: 'Pager: "Hi!"', buzz: true, act: 'drop' },
      { at: 3800, pose: 'sigh', say: 'Pager: "That was all. I just wanted to say hi."' },
    ],
  },
  network: {
    title: 'A short nap',
    beats: [
      { at: 0, pose: 'asleep', say: 'Pixel has found the only quiet spot on the bridge.', act: 'doze' },
      { at: 2400, pose: 'paged', say: 'Pager: "Are you asleep?"', buzz: true, act: 'wake' },
      { at: 4000, pose: 'eyeroll', say: 'Pager: "Good. Then this can wait."' },
    ],
  },
  mysql: {
    title: 'A photo for the family',
    beats: [
      { at: 0, pose: 'happy', say: 'Gill counts. Gill is not good at counting. "Three! Two! Seven!"', act: 'pose' },
      { at: 2400, pose: 'paged', say: 'Pager: "Smile! You have 1 new alert."', buzz: true, act: 'click' },
      { at: 4200, pose: 'stare', say: 'The family loves the photo. It is now on every mug.' },
    ],
  },
  mongo: {
    title: 'Out of sight',
    beats: [
      { at: 0, pose: 'ready', say: 'Pixel looks at the pager. Pixel looks at the forest.' },
      { at: 1600, pose: 'headbutt', say: 'Pixel has an idea.', act: 'throw' },
      { at: 3000, pose: 'happy', say: 'Silence.' },
      { at: 4600, pose: 'paged', say: 'Pager: "Delivery failed. Retrying."', buzz: true, act: 'return' },
      { at: 6200, pose: 'sigh', say: 'It brought a friend request.' },
    ],
  },
  postgres: {
    title: 'Inner peace',
    beats: [
      { at: 0, pose: 'asleep', say: 'Breathe in. Breathe out. Let go of all locks.', act: 'float' },
      { at: 2600, pose: 'paged', say: 'Pager: "Your calm is below the threshold."', buzz: true, act: 'land' },
      { at: 4200, pose: 'cover', say: 'Pager: "It is still falling. Shall I page someone?"' },
    ],
  },
  valkey: {
    title: 'Happy birthday, Pixel',
    beats: [
      { at: 0, pose: 'happy', say: 'Zip remembered! Zip forgot what, but there is a cake.', act: 'cake' },
      { at: 2400, pose: 'paged', say: 'Pager: "Happy birthday! I got you an alert."', buzz: true, act: 'blow' },
      { at: 4200, pose: 'whistle', say: 'Pixel has decided not to have heard that.' },
    ],
  },
};

export const SCENES = { ...CAMPS, next: 'Continue' } as const;

export const sceneFor = (camp: CampId): PagerScene | undefined => (camp === 'cloud' ? undefined : CAMPS[camp]);

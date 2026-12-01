import '@fontsource/baloo-2/latin-500.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import './style.css';
import { CAMPS, LEVELS } from './content';
import { forcedLevels } from './dev';
import { CHOICE, drawRoute } from './game/draw';
import type { Choice } from './game/draw';
import { browserSound } from './sound/sound';
import { browserRunner } from './sql/runner';
import { mountApp } from './ui/app';

const root = document.getElementById('app');
if (!root) throw new Error('Missing #app element');
const route = (choice: Choice) => drawRoute(CAMPS, choice, Math.random);
const forced = import.meta.env.DEV ? forcedLevels(location.search, LEVELS) : undefined;
// Chosen levels start at once, unless the story is asked for too.
const story = !forced || new URLSearchParams(location.search).has('story');

/** Browsers can refuse even to look at storage. */
function browserStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

const storage = story ? browserStorage() : undefined;
mountApp(root, {
  levels: forced ?? route(CHOICE),
  pool: LEVELS,
  rng: Math.random,
  route: forced ? undefined : route,
  runner: browserRunner(),
  sound: browserSound(storage),
  storage,
  story,
  breaks: story,
});

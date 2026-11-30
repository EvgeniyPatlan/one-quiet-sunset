import { shuffle } from '../game/draw';
import type { Rng } from '../game/draw';
import { currentLevel, newGame, reduce } from '../game/state';
import type { Action, GameState, Phase } from '../game/state';
import type { Level } from '../game/types';
import { el } from './dom';
import { levelView, updateTimer } from './levelView';
import type { Draft } from './levelView';
import { createStage } from './stage';
import { summitView } from './summitView';

export interface AppOptions {
  readonly levels: readonly Level[];
  readonly rng: Rng;
  /** Levels for the next climb. Without it, the same levels are climbed again. */
  readonly redraw?: () => readonly Level[];
}

export interface AppHandle {
  getState(): GameState;
  dispatch(a: Action): void;
  destroy(): void;
}

const TICK_MS = 1000;

function newDraft({ answer }: Level, rng: Rng): Draft {
  if (answer.kind === 'choice') {
    const texts = answer.options.map((o) => o.text);
    return { order: [], texts, shown: shuffle(texts.map((_, i) => i), rng) };
  }
  const texts = shuffle([...(answer.accepted[0] ?? []), ...answer.decoys], rng);
  return { order: [], texts, shown: [] };
}

const RESULT_FOCUS: Partial<Record<Phase, string>> = { disaster: 'status', success: 'status', summit: 'summit' };

function focusKey(root: HTMLElement, key: string | undefined): void {
  if (!key) return;
  const target = [...root.querySelectorAll<HTMLElement>('[data-key]')].find((n) => n.dataset['key'] === key);
  target?.focus();
}

function focusedKey(root: HTMLElement): string | undefined {
  const active = document.activeElement;
  return active instanceof HTMLElement && root.contains(active) ? active.dataset['key'] : undefined;
}

export function mountApp(root: HTMLElement, { levels, rng, redraw }: AppOptions): AppHandle {
  let state = newGame(levels);
  let draft = newDraft(currentLevel(state), rng);
  let stage = createStage();
  let panel = el('section');

  const renderPanel = (): void => {
    const next = levelView({ state, draft, dispatch, setDraft });
    panel.replaceWith(next);
    panel = next;
    stage.update(state);
  };

  const showGame = (): void => {
    stage = createStage();
    root.replaceChildren(el('main', { class: 'game' }, [stage.node, panel]));
    renderPanel();
  };

  const climbAgain = (): void => {
    state = newGame(redraw?.() ?? levels);
    draft = newDraft(currentLevel(state), rng);
    showGame();
    focusKey(root, 'heading');
  };

  const setDraft = (next: Draft): void => {
    const key = focusedKey(root);
    draft = next;
    renderPanel();
    focusKey(root, key);
  };

  const show = (before: GameState): void => {
    const key = focusedKey(root);
    if (state.phase === 'summit') root.replaceChildren(summitView(state, climbAgain));
    else renderPanel();
    if (state.phase === before.phase) focusKey(root, key);
    else focusKey(root, RESULT_FOCUS[state.phase] ?? 'heading');
  };

  const dispatch = (action: Action): void => {
    const before = state;
    state = reduce(before, action);
    if (state === before) return;
    if (action.type === 'tick') {
      updateTimer(root, state);
      stage.update(state);
      return;
    }
    if (state.index !== before.index) draft = newDraft(currentLevel(state), rng);
    show(before);
  };

  const timer = setInterval(() => dispatch({ type: 'tick' }), TICK_MS);
  showGame();
  return { getState: () => state, dispatch, destroy: () => clearInterval(timer) };
}

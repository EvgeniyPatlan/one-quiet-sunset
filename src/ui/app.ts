import { shuffle } from '../game/draw';
import type { Rng } from '../game/draw';
import { currentLevel, hints, newGame, reduce } from '../game/state';
import type { Action, GameState, Phase } from '../game/state';
import type { Level } from '../game/types';
import { el } from './dom';
import { levelView, updateTimer } from './levelView';
import type { Draft } from './levelView';
import { UI } from '../content/ui';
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
  if (answer.kind !== 'pieces') return { order: [], texts: [], shown: [] };
  const texts = shuffle([...(answer.accepted[0] ?? []), ...answer.decoys], rng);
  return { order: [], texts, shown: [] };
}

/** The draft with the right answer put in. */
function solvedDraft(draft: Draft, { answer }: Level): Draft {
  if (answer.kind === 'choice') return { ...draft, choice: answer.options.findIndex((o) => !o.disaster) };
  if (answer.kind !== 'pieces') return draft;
  const order = (answer.accepted[0] ?? []).map((piece) => draft.texts.indexOf(piece));
  return { ...draft, order };
}

const RESULT_FOCUS: Partial<Record<Phase, string>> = { disaster: 'status', success: 'status', summit: 'summit' };

/** What a screen reader should hear after an action, if anything. */
function announcement(action: Action, s: GameState): string | undefined {
  if (action.type === 'hay') return hints(s).at(-1);
  if (action.type === 'help') return UI.helpGiven;
  return action.type === 'cheat' && s.notice ? UI.notices[s.notice] : undefined;
}

function focusKey(root: HTMLElement, key: string | undefined, options?: FocusOptions): void {
  if (!key) return;
  const target = [...root.querySelectorAll<HTMLElement>('[data-key]')].find((n) => n.dataset['key'] === key);
  target?.focus(options);
}

function focusedKey(root: HTMLElement): string | undefined {
  const active = document.activeElement;
  return active instanceof HTMLElement && root.contains(active) ? active.dataset['key'] : undefined;
}

/** Moves focus to a new screen and shows it from the top, picture first. */
function openAtTop(root: HTMLElement, key: string): void {
  focusKey(root, key, { preventScroll: true });
  window.scrollTo(0, 0);
}

export function mountApp(root: HTMLElement, { levels, rng, redraw }: AppOptions): AppHandle {
  let state = newGame(levels);
  let draft = newDraft(currentLevel(state), rng);
  let codeOpen = false;
  const openCode = (): void => {
    if (state.phase !== 'playing') return;
    codeOpen = true;
    renderPanel();
    focusKey(root, 'code');
  };
  let stage = createStage(openCode);
  let panel = el('section');
  const view = el('div');
  // Stays in place for the whole game, so screen readers notice each new hint.
  const announcer = el('div', { class: 'sr-only', 'aria-live': 'polite', 'data-part': 'announcer' });
  root.replaceChildren(view, announcer);

  const renderPanel = (): void => {
    const next = levelView({ state, draft, codeOpen, dispatch, setDraft });
    panel.replaceWith(next);
    panel = next;
    stage.update(state);
  };

  const showGame = (): void => {
    codeOpen = false;
    stage = createStage(openCode);
    view.replaceChildren(el('main', { class: 'game' }, [stage.node, panel]));
    renderPanel();
  };

  const climbAgain = (): void => {
    state = newGame(redraw?.() ?? levels, state.timerOn);
    draft = newDraft(currentLevel(state), rng);
    showGame();
    openAtTop(root, 'heading');
  };

  const setDraft = (next: Draft): void => {
    const key = focusedKey(root);
    draft = next;
    renderPanel();
    focusKey(root, key);
  };

  const show = (before: GameState): void => {
    const key = focusedKey(root);
    if (state.phase === 'summit') view.replaceChildren(summitView(state, climbAgain));
    else renderPanel();
    if (state.phase === before.phase) focusKey(root, key);
    else if (state.phase === 'summit' || state.index !== before.index) openAtTop(root, RESULT_FOCUS[state.phase] ?? 'heading');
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
    if (action.type === 'help') draft = solvedDraft(draft, currentLevel(state));
    const spoken = announcement(action, state);
    if (spoken !== undefined) announcer.textContent = spoken;
    show(before);
  };

  const timer = setInterval(() => dispatch({ type: 'tick' }), TICK_MS);
  showGame();
  return { getState: () => state, dispatch, destroy: () => clearInterval(timer) };
}

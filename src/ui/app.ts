import { UI } from '../content/ui';
import { shuffle } from '../game/draw';
import type { Rng } from '../game/draw';
import { currentLevel, heightOf, newGame, reduce } from '../game/state';
import type { Action, GameState } from '../game/state';
import type { Level } from '../game/types';
import { el } from './dom';
import { levelView, updateTimer } from './levelView';
import type { Draft } from './levelView';

export interface AppOptions {
  readonly levels: readonly Level[];
  readonly rng: Rng;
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

function badges(s: GameState): HTMLElement {
  return el('div', { class: 'badges' }, [
    el('span', { class: 'badge dark' }, [UI.camp]),
    el('span', { class: 'badge' }, [UI.height(heightOf(s))]),
  ]);
}

function restoreFocus(root: HTMLElement, key: string | undefined, resultShown: boolean): void {
  const wanted = resultShown ? 'status' : key;
  if (!wanted) return;
  const target = [...root.querySelectorAll<HTMLElement>('[data-key]')].find((n) => n.dataset['key'] === wanted);
  target?.focus();
}

export function mountApp(root: HTMLElement, { levels, rng }: AppOptions): AppHandle {
  let state = newGame(levels);
  let draft = newDraft(currentLevel(state), rng);

  const focusedKey = (): string | undefined => {
    const active = document.activeElement;
    return active instanceof HTMLElement && root.contains(active) ? active.dataset['key'] : undefined;
  };

  const render = (phaseChanged: boolean): void => {
    const key = focusedKey();
    const stage = el('div', { class: 'stage' }, [badges(state)]);
    root.replaceChildren(el('main', { class: 'game' }, [stage, levelView({ state, draft, dispatch, setDraft })]));
    restoreFocus(root, key, phaseChanged && (state.phase === 'disaster' || state.phase === 'success'));
  };

  const setDraft = (next: Draft): void => {
    draft = next;
    render(false);
  };

  const dispatch = (action: Action): void => {
    const before = state;
    state = reduce(before, action);
    if (state === before) return;
    if (action.type === 'tick') {
      updateTimer(root, state);
      return;
    }
    if (state.index !== before.index) draft = newDraft(currentLevel(state), rng);
    render(state.phase !== before.phase);
  };

  const timer = setInterval(() => dispatch({ type: 'tick' }), TICK_MS);
  render(false);
  return { getState: () => state, dispatch, destroy: () => clearInterval(timer) };
}

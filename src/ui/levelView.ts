import { UI } from '../content/ui';
import { HAY_PER_LEVEL, PANIC_SECONDS, currentLevel, hints } from '../game/state';
import type { Action, GameState } from '../game/state';
import type { Submission } from '../game/check';
import type { Level } from '../game/types';
import { codeView } from './codeView';
import { choiceView } from './choice';
import { button, el } from './dom';
import { piecesView } from './pieces';
import type { Order } from './pieces';

/** What the player has put together but not submitted, and the order things are shown in. */
export interface Draft {
  readonly order: Order;
  readonly choice?: number;
  readonly texts: readonly string[];
  readonly shown: readonly number[];
}

export interface LevelProps {
  readonly state: GameState;
  readonly draft: Draft;
  readonly codeOpen: boolean;
  readonly dispatch: (a: Action) => void;
  readonly setDraft: (d: Draft) => void;
}

function submissionOf(level: Level, draft: Draft): Submission | undefined {
  if (level.answer.kind === 'choice') {
    return draft.choice === undefined ? undefined : { kind: 'choice', index: draft.choice };
  }
  if (draft.order.length === 0) return undefined;
  return { kind: 'pieces', pieces: draft.order.map((id) => draft.texts[id] ?? '') };
}

function answerView(level: Level, { draft, setDraft }: LevelProps): HTMLElement {
  if (level.answer.kind === 'pieces') {
    return piecesView({ texts: draft.texts, order: draft.order, onChange: (order) => setDraft({ ...draft, order }) });
  }
  return choiceView({
    texts: draft.texts,
    order: draft.shown,
    chosen: draft.choice,
    onChoose: (choice) => setDraft({ ...draft, choice }),
  });
}

/** Redraws only the timer, so a tick never disturbs focus. */
export function updateTimer(panel: HTMLElement, s: GameState): void {
  const seconds = panel.querySelector<HTMLElement>('[data-part="seconds"]');
  const bar = panel.querySelector<HTMLElement>('[data-part="bar"]');
  const faint = panel.querySelector<HTMLElement>('[data-part="faint"]');
  if (seconds) seconds.textContent = s.timerOn ? UI.seconds(s.secondsLeft) : UI.timerStopped;
  if (bar) bar.style.width = `${(s.secondsLeft / PANIC_SECONDS) * 100}%`;
  const message = s.faints > 0 ? UI.fainted : '';
  if (faint && faint.textContent !== message) faint.textContent = message;
}

function timerView(s: GameState, dispatch: LevelProps['dispatch']): HTMLElement {
  return el('div', { class: 'timer' }, [
    el('span', { 'data-part': 'seconds' }),
    el('span', { class: 'track', 'aria-hidden': 'true' }, [el('span', { class: 'bar', 'data-part': 'bar' })]),
    button({
      label: s.timerOn ? UI.timerOff : UI.timerOn,
      key: 'timer',
      className: 'quiet',
      onPress: () => dispatch({ type: 'toggleTimer' }),
    }),
    el('span', { class: 'faint', 'data-part': 'faint', 'aria-live': 'polite' }),
  ]);
}

function resultView({ state, dispatch }: LevelProps, level: Level): HTMLElement {
  const won = state.phase === 'success';
  const lines =
    state.verdict && !state.verdict.ok
      ? [state.verdict.disaster, ...(state.verdict.reason ? [state.verdict.reason] : [])]
      : [level.success];
  return el('div', { class: `result ${won ? 'won' : 'lost'}` }, [
    el('div', { role: 'status', tabindex: '-1', 'data-key': 'status' }, lines.map((l) => el('p', {}, [l]))),
    button({
      label: won ? UI.climb : UI.retry,
      key: 'continue',
      className: 'primary',
      onPress: () => dispatch({ type: 'continue' }),
    }),
  ]);
}

function controlsView(props: LevelProps, level: Level): HTMLElement {
  const { state, draft, dispatch } = props;
  const submission = submissionOf(level, draft);
  const left = HAY_PER_LEVEL - state.hayUsed;
  const help = button({
    label: UI.help(state.helpsLeft),
    key: 'help',
    className: 'hay',
    spent: state.helped || state.helpsLeft === 0,
    onPress: () => dispatch({ type: 'help' }),
  });
  return el('div', { class: 'controls' }, [
    button({
      label: UI.hay(left),
      key: 'hay',
      className: 'hay',
      spent: left === 0,
      onPress: () => dispatch({ type: 'hay' }),
    }),
    ...(state.helpsTaken ? [help] : []),
    button({
      label: UI.submit,
      key: 'submit',
      className: 'primary',
      disabled: !submission,
      onPress: () => submission && dispatch({ type: 'submit', submission }),
    }),
  ]);
}

function hintsView(s: GameState): HTMLElement[] {
  const lines = hints(s);
  if (lines.length === 0) return [];
  return [
    el('div', { class: 'hints' }, [
      el('h2', {}, [UI.hintsTitle]),
      el('ul', {}, lines.map((line) => el('li', {}, [line]))),
    ]),
  ];
}

export function levelView(props: LevelProps): HTMLElement {
  const { state, dispatch } = props;
  const level = currentLevel(state);
  const playing = state.phase === 'playing';
  const panel = el('section', { class: 'panel' }, [
    el('h1', { tabindex: '-1', 'data-key': 'heading' }, [level.name]),
    el('p', {}, [level.scene]),
    ...(level.code ? [el('pre', {}, [level.code])] : []),
    el('p', { class: 'task' }, [level.task]),
    ...(playing && level.type === 'Panic' ? [timerView(state, dispatch)] : []),
    ...(playing ? [answerView(level, props), ...hintsView(state), controlsView(props, level), ...(props.codeOpen ? [codeView(state, (code) => dispatch({ type: 'cheat', code }))] : [])] : [resultView(props, level)]),
  ]);
  updateTimer(panel, state);
  return panel;
}

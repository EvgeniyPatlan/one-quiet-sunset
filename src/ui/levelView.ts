import { UI } from '../content/ui';
import { ATTEMPTS, HAY_PER_LEVEL, PANIC_SECONDS, currentLevel, hints } from '../game/state';
import type { Action, GameState } from '../game/state';
import type { Level } from '../game/types';
import { codeView } from './codeView';
import { choiceView } from './choice';
import { button, el } from './dom';
import { submissionOf } from './draft';
import type { Draft } from './draft';
import { matchView } from './match';
import { piecesView } from './pieces';
import { PLACE_ID, trailView } from './trail';
import { typingView } from './typing';

const WARNING_ID = 'hay-warning';

export interface LevelProps {
  readonly state: GameState;
  readonly draft: Draft;
  readonly codeOpen: boolean;
  readonly dispatch: (a: Action) => void;
  readonly setDraft: (d: Draft) => void;
  /** Remembers typed text without a redraw, which would disturb the caret. */
  readonly setText: (text: string) => void;
  readonly submit: () => void;
  /** Shown while an answer is being checked. */
  readonly waiting: string;
  readonly stopWaiting: () => void;
  /** What the Pager has to say once this level is won. */
  readonly pagerLine?: string;
}

function answerView(level: Level, props: LevelProps): HTMLElement {
  const { draft, setDraft } = props;
  const { answer } = level;
  switch (answer.kind) {
    case 'choice':
      return choiceView({
        texts: draft.texts,
        order: draft.shown,
        chosen: draft.choice,
        onChoose: (choice) => setDraft({ ...draft, choice }),
      });
    case 'pieces':
    case 'order':
      return piecesView({
        texts: draft.texts,
        order: draft.order,
        steps: answer.kind === 'order',
        onChange: (order) => setDraft({ ...draft, order }),
      });
    case 'match':
      return matchView({ lefts: answer.pairs.map(([left]) => left), draft, onChange: setDraft });
    case 'command':
    case 'sql':
      return typingView({
        text: draft.text,
        several: answer.kind === 'sql',
        readOnly: props.state.phase === 'checking',
        onText: props.setText,
        onSubmit: props.submit,
      });
  }
}

/** Allows submitting once the answer is complete, without a redraw. */
export function updateSubmit(panel: HTMLElement, level: Level, draft: Draft): void {
  const node = panel.querySelector<HTMLButtonElement>('[data-key="submit"]');
  if (node) node.disabled = !submissionOf(level, draft);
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

/** What a wrong answer cost. */
function costLine(s: GameState, level: Level): string {
  if (s.lives === 0) return UI.livesGone(UI.camps[level.camp].name);
  return s.tries >= ATTEMPTS ? UI.lifeLost(s.lives) : UI.attempts(ATTEMPTS - s.tries);
}

function resultView({ state, dispatch, pagerLine }: LevelProps, level: Level): HTMLElement {
  const won = state.phase === 'success';
  const extra = won ? undefined : costLine(state, level);
  const again = state.lives === 0 ? UI.backToCamp : UI.retry;
  const lines =
    state.verdict && !state.verdict.ok
      ? [state.verdict.disaster, ...(state.verdict.reason ? [state.verdict.reason] : [])]
      : [level.success];
  return el('div', { class: `result ${won ? 'won' : 'lost'}` }, [
    el('div', { role: 'status', tabindex: '-1', 'data-key': 'status' }, [
      ...lines.map((l) => el('p', {}, [l])),
      ...(extra ? [el('p', { class: 'cost' }, [extra])] : []),
      ...(won && pagerLine ? [el('p', { class: 'pager-line' }, [pagerLine])] : []),
    ]),
    button({
      label: won ? UI.climb : again,
      key: 'continue',
      className: 'primary',
      onPress: () => dispatch({ type: 'continue' }),
    }),
  ]);
}

function controlsView(props: LevelProps, level: Level): HTMLElement {
  const { state, draft, dispatch } = props;
  const left = HAY_PER_LEVEL - state.hayUsed;
  // Marked as used rather than disabled, so focus stays put while Postgres thinks.
  const checking = state.phase === 'checking';
  const help = button({
    label: UI.help(state.helpsLeft),
    key: 'help',
    className: 'hay',
    spent: checking || state.helped || state.helpsLeft === 0,
    onPress: () => dispatch({ type: 'help' }),
  });
  return el('div', { class: 'controls' }, [
    button({
      label: UI.hay(left),
      key: 'hay',
      className: 'hay',
      describedBy: left === 1 ? WARNING_ID : undefined,
      spent: checking || left === 0,
      onPress: () => dispatch({ type: 'hay' }),
    }),
    ...(state.helpsTaken ? [help] : []),
    button({
      label: UI.submit,
      key: 'submit',
      className: 'primary',
      disabled: !submissionOf(level, draft),
      spent: checking,
      onPress: props.submit,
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

function playingView(props: LevelProps, level: Level): HTMLElement[] {
  const { state, dispatch } = props;
  return [
    answerView(level, props),
    ...(state.phase === 'checking' ? [el('p', { class: 'again-note' }, [props.waiting]), button({ label: UI.stopWaiting, key: 'stop-waiting', className: 'quiet', onPress: props.stopWaiting })] : []),
    ...(state.again === undefined ? [] : [el('p', { class: 'again-note' }, [state.again])]),
    ...hintsView(state),
    el('p', { class: 'attempts' }, [UI.attempts(ATTEMPTS - state.tries)]),
    ...(state.hayUsed === HAY_PER_LEVEL - 1 ? [el('p', { class: 'again-note', id: WARNING_ID }, [UI.hayWarning])] : []),
    controlsView(props, level),
    ...(state.notice ? [el('p', { class: 'notice' }, [UI.notices[state.notice]])] : []),
    ...(props.codeOpen ? [codeView((code) => dispatch({ type: 'cheat', code }))] : []),
  ];
}

export function levelView(props: LevelProps): HTMLElement {
  const { state, dispatch } = props;
  const level = currentLevel(state);
  const playing = state.phase === 'playing' || state.phase === 'checking';
  const panel = el('section', { class: 'panel' }, [
    trailView(state),
    el('h1', { tabindex: '-1', 'data-key': 'heading', 'aria-describedby': PLACE_ID }, [level.name]),
    el('p', {}, [level.scene]),
    ...(level.code ? [el('pre', {}, [level.code])] : []),
    el('p', { class: 'task' }, [level.task]),
    ...(playing && level.type === 'Panic' ? [timerView(state, dispatch)] : []),
    ...(playing ? playingView(props, level) : [resultView(props, level)]),
  ]);
  updateTimer(panel, state);
  return panel;
}

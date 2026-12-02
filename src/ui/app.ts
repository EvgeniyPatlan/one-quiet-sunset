import type { Rng } from '../game/draw';
import { HAY_PER_LEVEL, currentLevel, hints, newGame, reduce } from '../game/state';
import type { Action, GameState, Phase } from '../game/state';
import { clearSave, loadGame, saveGame } from '../game/save';
import type { Store } from '../game/save';
import { judgeSql } from '../game/sqlJudge';
import type { SqlOutcome } from '../game/sqlJudge';
import type { Level } from '../game/types';
import { STORY } from '../content/story';
import { CHOICE, choiceOf, shuffle } from '../game/draw';
import type { Choice } from '../game/draw';
import { soundFor } from '../sound/sound';
import type { Sound, SoundName } from '../sound/sound';
import type { SqlRunner } from '../sql/runner';
import { el } from './dom';
import { newDraft, solvedDraft, submissionOf } from './draft';
import type { Draft } from './draft';
import { levelView, updateSubmit, updateTimer } from './levelView';
import { UI } from '../content/ui';
import { createStage } from './stage';
import { breakView } from './breakView';
import type { BreakView } from './breakView';
import { flightView } from './flightView';
import { gearView } from './gearView';
import type { FlightView } from './flightView';
import { companyOf, introView, lastAlertView, picnicView, resumeView, routeView } from './storyView';
import type { RouteSetting } from './storyView';
import { soundButton } from './soundButton';
import { summitView } from './summitView';

export interface AppOptions {
  readonly levels: readonly Level[];
  readonly rng: Rng;
  /** Levels for the next climb. Without it, the same levels are climbed again. */
  readonly redraw?: () => readonly Level[];
  /** Draws the levels of a route the player has chosen. */
  readonly route?: (choice: Choice) => readonly Level[];
  /** Runs SQL. Without it, only reference answers pass. */
  readonly runner?: SqlRunner;
  /** Tells the story: the opening, the Pager between levels and its last alert. */
  readonly story?: boolean;
  /** Where a climb is kept, and the levels a kept climb may use. */
  readonly storage?: Store;
  readonly pool?: readonly Level[];
  readonly sound?: Sound;
  /** Offers a small game after each camp. */
  readonly breaks?: boolean;
}

export interface AppHandle {
  getState(): GameState;
  dispatch(a: Action): void;
  destroy(): void;
}

const TICK_MS = 1000;
const BEEP_MS = 30000;
/** What counts as the player's own action for starting audio. */
const WAKING_EVENTS = ['click', 'touchend', 'keydown'] as const;

const RESULT_FOCUS: Partial<Record<Phase, string>> = { disaster: 'status', success: 'status', summit: 'summit' };

/** A hint, with the warning before the costly bale and the price after it. The result speaks for itself. */
function hayLine(s: GameState): string | undefined {
  const hint = hints(s).at(-1);
  if (s.phase !== 'playing') return undefined;
  if (s.hayUsed === HAY_PER_LEVEL - 1) return `${hint} ${UI.hayWarning}`;
  return s.hayUsed === HAY_PER_LEVEL ? `${hint}. ${UI.hayCost(s.lives)}` : hint;
}

/** What a screen reader should hear after an action, if anything. */
function announcement(action: Action, s: GameState): string | undefined {
  if (s.phase === 'checking') return undefined;
  if (action.type === 'submit' || action.type === 'judged') return s.again;
  if (action.type === 'hay') return hayLine(s);
  if (action.type === 'help') return UI.helpGiven;
  return action.type === 'cheat' && s.notice ? UI.notices[s.notice] : undefined;
}

function focusKey(root: HTMLElement, key: string | undefined, options?: FocusOptions): void {
  if (!key) return;
  const target = [...root.querySelectorAll<HTMLElement>('[data-key]')].find((n) => n.dataset['key'] === key);
  target?.focus(options);
}

interface Field {
  readonly key?: string;
  readonly caret: readonly [number, number];
  readonly height: string;
}

/** Where the player is: the focused control, and the caret and size of each text field. */
interface Place {
  readonly key?: string;
  readonly fields: readonly Field[];
}

const fieldsIn = (root: HTMLElement): readonly (HTMLInputElement | HTMLTextAreaElement)[] => [
  ...root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea'),
];

function placeIn(root: HTMLElement): Place {
  const active = document.activeElement;
  const key = active instanceof HTMLElement && root.contains(active) ? active.dataset['key'] : undefined;
  const fields = fieldsIn(root).map((f): Field => ({
    key: f.dataset['key'],
    caret: [f.selectionStart ?? 0, f.selectionEnd ?? 0],
    height: f.style.height,
  }));
  return { key, fields };
}

/** Fields first: in some browsers, setting a caret takes the focus. */
function restorePlace(root: HTMLElement, { key, fields }: Place): void {
  for (const field of fieldsIn(root)) {
    const old = fields.find((f) => f.key === field.dataset['key']);
    if (!old) continue;
    field.setSelectionRange(...old.caret);
    field.style.height = old.height;
  }
  focusKey(root, key);
}

/** A line that repeats the last one gets an invisible change, so it is heard again. */
function announce(node: HTMLElement, line: string): void {
  node.textContent = node.textContent === line ? `${line}\u00a0` : line;
}

/** Moves focus to a new screen and shows it from the top, picture first. */
function openAtTop(root: HTMLElement, key: string): void {
  focusKey(root, key, { preventScroll: true });
  window.scrollTo(0, 0);
}

/** Never fails: a runner that breaks counts as unavailable. */
async function runSql(runner: SqlRunner | undefined, sql: string): Promise<SqlOutcome> {
  try {
    return (await runner?.run(sql)) ?? { kind: 'unavailable' };
  } catch {
    return { kind: 'unavailable' };
  }
}

/** Postgres is a large download, so it starts well ahead, but not before it is needed at all. */
const SQL_AHEAD = 12;
const needsSql = ({ levels, index }: GameState): boolean =>
  levels.slice(index, index + SQL_AHEAD).some((l) => l.answer.kind === 'sql');

/** Waiting for Postgres keeps focus where it is. Coming back goes to the text. */
function focusFor(before: GameState, s: GameState): 'same' | 'top' | string {
  if (s.index !== before.index) return 'top';
  if (before.phase === 'break') return 'top';
  if (s.phase === 'checking' || s.phase === before.phase) return 'same';
  if (s.phase === 'summit') return 'top';
  return RESULT_FOCUS[s.phase] ?? (before.phase === 'checking' ? 'text' : 'heading');
}

export function mountApp(root: HTMLElement, { levels, rng, redraw, route, runner, story = false, storage, pool = levels, sound, breaks = false }: AppOptions): AppHandle {
  let state: GameState = { ...newGame(levels), breaks };
  let draft = newDraft(currentLevel(state), rng);
  let codeOpen = false;
  let destroyed = false;
  let reading = false;
  let choice = CHOICE;
  let waiting: string = UI.checking;
  let rest: BreakView | undefined;
  let flight: FlightView | undefined;
  let gearing: FlightView | undefined;
  // Set when the player starts over, so the first action replaces the kept climb.
  let startingOver = false;
  let beep: ReturnType<typeof setTimeout> | undefined;
  let pagerLines = shuffle(STORY.pagerLines, rng);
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
  root.replaceChildren(view, ...(sound ? [soundButton(sound)] : []), announcer);

  const pagerLine = (): string | undefined => {
    const line = pagerLines[state.index % pagerLines.length];
    return story && line && state.index < state.levels.length - 1 ? STORY.pager(line) : undefined;
  };

  const renderPanel = (): void => {
    const next = levelView({ state, draft, codeOpen, dispatch, setDraft, setText, submit, waiting, stopWaiting, pagerLine: pagerLine() });
    panel.replaceWith(next);
    panel = next;
    stage.update(state);
  };

  const endBreak = (): void => {
    rest?.destroy();
    rest = undefined;
  };

  /** Rest in the camp that was just finished. A camp without a game is left at once. */
  const showBreak = (): void => {
    const camp = state.levels[state.index - 1]?.camp;
    const { lives, geared } = state;
    const onDone = (won: boolean): void => dispatch({ type: 'rest', won });
    const play = (name: SoundName): void => sound?.play(name);
    rest = camp && breakView({ camp, lives, geared, rng, play, onDone });
    if (!rest) return onDone(false);
    stage.destroy();
    view.replaceChildren(rest.node);
    rest.start();
  };

  const showGame = (): void => {
    codeOpen = false;
    stage.destroy();
    stage = createStage(openCode);
    view.replaceChildren(el('main', { class: 'game' }, [stage.node, panel]));
    renderPanel();
  };

  const warm = (): void => {
    if (needsSql(state)) runner?.warm();
    else runner?.rest();
  };

  /** A new question: the pager buzzes. */
  const page = (): void => {
    stage.page(state, () => sound?.play('buzz'));
  };

  const climbAgain = (): void => {
    clearTimeout(beep);
    startingOver = true;
    state = { ...newGame(route?.(choice) ?? redraw?.() ?? levels, state.timerOn, state.run), breaks };
    pagerLines = shuffle(STORY.pagerLines, rng);
    warm();
    draft = newDraft(currentLevel(state), rng);
    showGame();
    openAtTop(root, 'heading');
    page();
  };

  const setDraft = (next: Draft): void => {
    const place = placeIn(root);
    draft = next;
    renderPanel();
    restorePlace(root, place);
  };

  const setText = (text: string): void => {
    draft = { ...draft, text };
    updateSubmit(panel, currentLevel(state), draft);
  };

  const submit = (): void => {
    const submission = submissionOf(currentLevel(state), draft);
    waiting = !runner || runner.isReady() ? UI.checking : UI.loading;
    if (submission) dispatch({ type: 'submit', submission });
  };

  /** The query may go on, but its result no longer counts. */
  const stopWaiting = (): void => dispatch({ type: 'judged', run: state.run, result: { again: UI.stoppedWaiting } });

  const askPostgres = async (sql: string): Promise<void> => {
    const { run } = state;
    const level = currentLevel(state);
    const outcome = await runSql(runner, sql);
    if (!destroyed) dispatch({ type: 'judged', run, result: judgeSql(level, sql, outcome) });
  };

  const showSunset = (): void => {
    clearTimeout(beep);
    view.replaceChildren(summitView(state, climbAgain, story ? companyOf(state, false) : '', route && changeRoute));
    sound?.play('sunset');
    if (!story) return;
    beep = setTimeout(() => {
      const line = view.querySelector('[data-part="beep"]');
      if (line) line.textContent = STORY.summit.beep;
      sound?.play('distant');
    }, BEEP_MS);
  };

  const watchSunset = (): void => {
    showSunset();
    openAtTop(root, 'summit');
  };

  const showPicnic = (): void => {
    view.replaceChildren(picnicView(state, watchSunset));
    openAtTop(root, 'summit');
  };

  /** Through the air first, then the summit. */
  const showFlight = (fromIndex: number): void => {
    stage.destroy();
    flight = flightView(state, fromIndex, () => {
      flight = undefined;
      showSummit();
      openAtTop(root, 'summit');
    });
    view.replaceChildren(flight.node);
  };

  /** The gear goes on, then Pixel runs up the road to the last level. */
  const showGear = (fromIndex: number): void => {
    stage.destroy();
    gearing = gearView(state, fromIndex, () => {
      gearing = undefined;
      showGame();
      openAtTop(root, 'heading');
      page();
    });
    view.replaceChildren(gearing.node);
    openAtTop(root, 'gear-heading');
  };

  /** Anything that happens while the gear goes on ends it at once. */
  const endGear = (): void => {
    if (!gearing) return;
    gearing.destroy();
    gearing = undefined;
    showGame();
  };

  const showSummit = (): void => {
    stage.destroy();
    if (!story) return showSunset();
    sound?.play('page');
    view.replaceChildren(lastAlertView(state, showPicnic, () => sound?.play('fly')));
  };

  const show = (before: GameState, gearUp: boolean): void => {
    endGear();
    if (gearUp) return showGear(before.index);
    const place = placeIn(root);
    if (before.phase === 'break') {
      endBreak();
      showGame();
    } else if (state.phase === 'break') showBreak();
    else if (state.phase !== 'summit') renderPanel();
    else if (before.phase !== 'summit' && state.notice === 'lift') showFlight(before.index);
    else if (before.phase !== 'summit') showSummit();
    const target = focusFor(before, state);
    if (target === 'same') restorePlace(root, place);
    else if (target === 'top') openAtTop(root, RESULT_FOCUS[state.phase] ?? 'heading');
    else focusKey(root, target);
    if (target === 'top' && state.phase === 'playing') page();
  };

  const keep = (): void => {
    if (!storage) return;
    if (startingOver) clearSave(storage);
    startingOver = false;
    saveGame(storage, state);
  };

  const dispatch = (action: Action): void => {
    if (reading) return;
    // The clock waits while Pixel gears up and runs to the last level.
    if (gearing && action.type === 'tick') return;
    const before = state;
    state = reduce(before, action);
    if (state === before) return;
    const heard = soundFor(before, state, action);
    if (heard) sound?.play(heard);
    if (action.type === 'tick') {
      updateTimer(root, state);
      stage.update(state);
      return;
    }
    keep();
    if (state.index !== before.index) {
      draft = newDraft(currentLevel(state), rng);
      warm();
    }
    if (action.type === 'help') draft = solvedDraft(draft, currentLevel(state));
    const known = action.type === 'cheat' && state.notice !== 'unknown';
    if (known) codeOpen = false;
    const spoken = state.phase === 'checking' ? waiting : announcement(action, state);
    if (spoken !== undefined) announce(announcer, spoken);
    const gearUp = known && state.notice === 'gear';
    show(before, gearUp);
    if (known && !gearUp && state.index === before.index) focusKey(root, state.helpsTaken ? 'help' : 'heading');
    if (action.type === 'submit' && action.submission.kind === 'sql') void askPostgres(action.submission.text);
  };

  const unlock = (): void => sound?.unlock();
  WAKING_EVENTS.forEach((e) => document.addEventListener(e, unlock, { capture: true }));
  const timer = setInterval(() => dispatch({ type: 'tick' }), TICK_MS);
  const destroy = (): void => {
    destroyed = true;
    clearInterval(timer);
    clearTimeout(beep);
    endBreak();
    flight?.destroy();
    gearing?.destroy();
    stage.destroy();
    WAKING_EVENTS.forEach((e) => document.removeEventListener(e, unlock, { capture: true }));
    runner?.destroy();
  };
  const start = (): void => {
    reading = false;
    if (state.phase === 'break') showBreak();
    else {
      showGame();
      page();
    }
    openAtTop(root, 'heading');
  };
  const routeSetting = (): RouteSetting | undefined =>
    route && {
      choice,
      onChange: (next) => {
        choice = next;
      },
    };

  /** The route is drawn only now, when the choice is final. */
  const climbChosen = (): void => {
    reading = false;
    climbAgain();
  };

  const changeRoute = (): void => {
    const setting = routeSetting();
    if (!setting) return;
    clearTimeout(beep);
    reading = true;
    view.replaceChildren(routeView(setting, climbChosen));
    openAtTop(root, 'heading');
  };

  const begin = (): void => {
    warm();
    view.replaceChildren(
      introView({ alerts: levels.length, route: routeSetting(), onStart: route ? climbChosen : start, onLook: () => sound?.play('page') }),
    );
  };

  const resume = (saved: GameState): void => {
    state = { ...saved, breaks };
    choice = choiceOf(saved.levels);
    const level = currentLevel(state);
    const fresh = newDraft(level, rng);
    draft = state.helped ? solvedDraft(fresh, level) : fresh;
    warm();
    start();
  };

  const saved = story && storage ? loadGame(storage, pool) : undefined;
  reading = story;
  if (saved) {
    view.replaceChildren(
      resumeView(saved, () => resume(saved), () => {
        startingOver = true;
        begin();
        openAtTop(root, 'heading');
      }),
    );
  } else if (story) begin();
  else {
    warm();
    showGame();
  }
  return { getState: () => state, dispatch, destroy };
}

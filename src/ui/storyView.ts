import { goatSvg } from '../art/goat';
import type { Pose } from '../art/goat';
import { picnicScene, spreadOf } from '../art/picnic';
import { dawnScene, sunsetScene } from '../art/scenes';
import { STORY } from '../content/story';
import type { GameState } from '../game/state';
import { HAY_PER_LEVEL, currentLevel, heightOf } from '../game/state';
import { UI } from '../content/ui';
import type { Choice } from '../game/draw';
import { button, drawingNode, el } from './dom';
import { questionsIn, routeChooser } from './routeChooser';

const PAGER =
  '<svg aria-hidden="true" viewBox="0 0 32 24"><rect width="32" height="24" rx="5" fill="#14354a"/><rect x="6" y="5" width="20" height="7" fill="#ffd27a"/></svg>';

/** Pixel on the lower ledge of some place. */
export function picture(pose: Pose, scene = dawnScene(), geared = false): HTMLElement {
  return el('div', { class: 'stage', 'data-ledge': '0' }, [
    el('div', { class: 'world' }, [
      el('div', { class: 'scene' }, [drawingNode(scene)]),
      el('div', { class: 'goat', 'data-pose': pose }, [drawingNode(goatSvg(pose, geared))]),
    ]),
  ]);
}

/** What was just said, where focus goes next, so it is read out. */
const spoken = (...lines: readonly string[]): HTMLElement =>
  el('div', { tabindex: '-1', 'data-key': 'story' }, lines.map((l) => el('p', {}, [l])));

const focusStory = (node: HTMLElement): void => node.querySelector<HTMLElement>('[data-key="story"]')?.focus();

/** Where the player chooses the route. Without it, the climb is given. */
export interface RouteSetting {
  readonly choice: Choice;
  readonly onChange: (choice: Choice) => void;
}

interface IntroOptions {
  readonly alerts: number;
  readonly route?: RouteSetting;
  readonly onStart: () => void;
  readonly onLook: () => void;
}

/** The start button, with the chooser above it when there is something to choose. */
function startParts(route: RouteSetting | undefined, onStart: () => void, onCount: (n: number) => void): HTMLElement[] {
  const start = button({ label: STORY.start, key: 'start', className: 'primary', onPress: onStart });
  if (!route) return [start];
  const chooser = routeChooser({
    choice: route.choice,
    onChange: (choice) => {
      start.disabled = questionsIn(choice) === 0;
      onCount(questionsIn(choice));
      route.onChange(choice);
    },
  });
  return [chooser, start];
}

/** Only the route, for players who know the story. */
export function routeView(route: RouteSetting, onStart: () => void): HTMLElement {
  return el('main', { class: 'game intro' }, [
    picture('ready'),
    el('section', { class: 'panel' }, [
      el('h1', { tabindex: '-1', 'data-key': 'heading' }, [STORY.route.title]),
      ...startParts(route, onStart, () => undefined),
    ]),
  ]);
}

/** The opening: one alert, then rather more. */
export function introView({ alerts, route, onStart, onLook }: IntroOptions): HTMLElement {
  const node = el('main', { class: 'game intro' });
  const second = (): void => {
    const said = spoken(STORY.looked, STORY.pager(STORY.correction(route ? questionsIn(route.choice) : alerts)));
    const recount = (n: number): void => {
      const line = said.lastElementChild;
      if (line && n > 0) line.textContent = STORY.pager(STORY.correction(n));
    };
    const panel = el('section', { class: 'panel' }, [
      el('h1', {}, [STORY.title]),
      said,
      el('h2', {}, [STORY.rulesTitle]),
      el('ul', { class: 'rules' }, STORY.rules.map((rule) => el('li', {}, [rule]))),
      ...startParts(route, onStart, recount),
    ]);
    onLook();
    node.replaceChildren(picture('paged'), panel);
    focusStory(node);
    window.scrollTo(0, 0);
  };
  const skip = (): void => {
    if (!route) return onStart();
    node.replaceChildren(...routeView(route, onStart).childNodes);
    node.querySelector<HTMLElement>('[data-key="heading"]')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  const first = el('section', { class: 'panel' }, [
    el('h1', { tabindex: '-1', 'data-key': 'heading' }, [STORY.title]),
    el('p', {}, [STORY.premise]),
    el('p', { class: 'task' }, [STORY.pager(STORY.alert)]),
    el('div', { class: 'controls' }, [
      button({ label: STORY.skip, key: 'skip', className: 'quiet', onPress: skip }),
      button({ label: STORY.look, key: 'look', className: 'primary', onPress: second }),
    ]),
  ]);
  node.append(picture('ready'), first);
  return node;
}

/** Someone came back in the middle of a climb. */
export function resumeView(saved: GameState, onResume: () => void, onAnew: () => void): HTMLElement {
  const camp = UI.camps[currentLevel(saved).camp].name;
  const line = STORY.waiting(camp, UI.height(heightOf(saved)), saved.passed, saved.levels.length);
  return el('main', { class: 'game intro' }, [
    picture('ready'),
    el('section', { class: 'panel' }, [
      el('h1', { tabindex: '-1', 'data-key': 'heading' }, [STORY.title]),
      el('p', {}, [line]),
      el('div', { class: 'controls' }, [
        button({ label: STORY.anew, key: 'anew', className: 'quiet', onPress: onAnew }),
        button({ label: STORY.resume, key: 'resume', className: 'primary', onPress: onResume }),
      ]),
    ]),
  ]);
}

/** The last alert. Every answer is the right one. */
export function lastAlertView(s: GameState, onSilence: () => void, onFly: () => void): HTMLElement {
  const { summit } = STORY;
  const pager = el('div', { class: 'last-pager', 'data-part': 'pager' }, [drawingNode(PAGER)]);
  const card = el('section', { class: 'card', tabindex: '-1', 'data-key': 'summit' });
  const answer = (reply: string, flies: boolean): void => {
    pager.classList.toggle('flies', flies);
    if (flies) onFly();
    card.replaceChildren(
      el('h1', {}, [summit.title]),
      spoken(reply),
      button({ label: summit.silence, key: 'silence', className: 'again', onPress: onSilence }),
    );
    focusStory(card);
  };
  const choices = summit.choices.map(({ label, reply, flies }) =>
    button({ label, key: label, className: 'again', onPress: () => answer(reply, flies) }),
  );
  card.append(
    el('h1', {}, [summit.title]),
    el('p', {}, [summit.intro]),
    el('p', {}, [STORY.pager(summit.alert)]),
    el('div', { class: 'choices' }, choices),
  );
  return el('main', { class: 'summit' }, [
    el('div', { class: 'world' }, [drawingNode(sunsetScene(s.hayLeftTotal, s.passed, '', s.geared)), pager]),
    card,
  ]);
}

const spreadFor = (s: GameState) => spreadOf(s.hayLeftTotal, s.levels.length * HAY_PER_LEVEL);

/** The keepers on the summit, arriving or already there. */
export const companyOf = (s: GameState, arriving: boolean): string =>
  picnicScene([...new Set(s.levels.map((l) => l.camp))], spreadFor(s), arriving);

/** Silence, and a picnic. The lights wait for the sunset. */
export function picnicView(s: GameState, onWatch: () => void): HTMLElement {
  return el('main', { class: 'summit' }, [
    el('div', { class: 'world' }, [drawingNode(sunsetScene(s.hayLeftTotal, 0, companyOf(s, true), s.geared))]),
    el('section', { class: 'card', tabindex: '-1', 'data-key': 'summit' }, [
      el('h1', {}, [STORY.picnic.title]),
      el('p', {}, [STORY.picnic.arrive]),
      el('p', {}, [STORY.picnic.spreads[spreadFor(s)]]),
      button({ label: STORY.summit.watch, key: 'watch', className: 'again', onPress: onWatch }),
    ]),
  ]);
}

import { readFileSync } from 'node:fs';
import { LEVELS } from '../../src/content';
import { STORY } from '../../src/content/story';
import type { SqlRunner } from '../../src/sql/runner';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;
const climb = ['M2', 'M6', 'P2', 'P4'].map(byId);
const RIGHT = { type: 'submit', submission: { kind: 'choice', index: 0 } } as const;
const NEXT = { type: 'continue' } as const;

let root: HTMLElement;
let app: AppHandle;
function mount(levels = climb, story = true, runner?: SqlRunner): void {
  root = document.createElement('div');
  document.body.replaceChildren(root);
  app = mountApp(root, { levels, rng: () => 0.5, story, runner });
}
const labels = (): string[] => [...root.querySelectorAll('button')].map((b) => b.textContent ?? '');
function press(...names: string[]): void {
  for (const name of names) {
    const found = [...root.querySelectorAll('button')].find((b) => b.textContent === name);
    if (!found) throw new Error(`No button "${name}" among: ${labels().join(' | ')}`);
    found.click();
  }
}
const toSummit = (): void => {
  for (let i = 0; i < app.getState().levels.length; i++) {
    app.dispatch(RIGHT);
    app.dispatch(NEXT);
  }
};
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  app.destroy();
  vi.useRealTimers();
});

describe('intro', () => {
  test('one alert becomes as many as there are levels', () => {
    mount();
    expect(root.querySelector('h1')!.textContent).toBe('One Quiet Sunset');
    expect(root.textContent).toContain('Good morning! 1 alert.');
    expect(root.textContent).not.toContain('Correction');
    press(STORY.look);
    expect(root.textContent).toContain('Correction. 4.');
    expect(root.textContent).toContain(STORY.rules[2]);
    expect(document.activeElement?.textContent).toContain('Correction. 4.');
    press(STORY.start);
    expect(root.querySelector('h1')!.textContent).toBe(climb[0]!.name);
    expect(document.activeElement).toBe(root.querySelector('h1'));
  });

  test('it can be skipped', () => {
    mount();
    press(STORY.skip);
    expect(root.querySelector('h1')!.textContent).toBe(climb[0]!.name);
  });

  test('no clock runs during it', () => {
    mount([byId('M6')]);
    vi.advanceTimersByTime(40000);
    expect(app.getState()).toMatchObject({ secondsLeft: 30, faints: 0 });
    press(STORY.skip);
    vi.advanceTimersByTime(2000);
    expect(app.getState().secondsLeft).toBe(28);
  });

  test('Postgres warms up while the player reads', () => {
    let warmed = 0;
    const runner: SqlRunner = { isReady: () => true, warm: () => { warmed++; }, rest: () => undefined, run: () => new Promise(() => undefined), destroy: () => undefined };
    mount([byId('P1')], true, runner);
    expect(warmed).toBe(1);
  });

  test('without the story the game starts at once', () => {
    mount(climb, false);
    expect(root.querySelector('h1')!.textContent).toBe(climb[0]!.name);
  });
});

describe('the Pager between levels', () => {
  const line = () => root.querySelector('.pager-line')?.textContent;

  test('says something new after each level, but not after the last', () => {
    mount();
    press(STORY.skip);
    const said: (string | null | undefined)[] = [];
    for (let i = 0; i < 4; i++) {
      app.dispatch(RIGHT);
      said.push(line());
      app.dispatch({ type: 'toggleTimer' });
      expect(line() ?? undefined).toBe(said.at(-1) ?? undefined);
      app.dispatch(NEXT);
    }
    expect(new Set(said.slice(0, 3)).size).toBe(3);
    for (const s of said.slice(0, 3)) expect(STORY.pagerLines.map(STORY.pager)).toContain(s);
    expect(said[3]).toBeUndefined();
  });

  test('stays quiet after a wrong answer', () => {
    mount();
    press(STORY.skip);
    app.dispatch({ type: 'submit', submission: { kind: 'choice', index: 1 } });
    expect(line()).toBeUndefined();
  });

  test('never runs out in a long climb', () => {
    mount(Array.from({ length: 14 }, () => byId('M2')));
    press(STORY.skip);
    for (let i = 0; i < 13; i++) {
      app.dispatch(RIGHT);
      expect(line()).toBeTruthy();
      app.dispatch(NEXT);
    }
  });
});

describe('summit', () => {
  test.each(STORY.summit.choices.map((c) => [c.label, c.reply] as const))('%s leads on to the sunset', (label, reply) => {
    mount();
    press(STORY.skip);
    toSummit();
    expect(root.textContent).toContain(STORY.summit.alert);
    expect(root.textContent).not.toContain('incidents fixed');
    press(label);
    expect(root.textContent).toContain(reply);
    expect(root.querySelector('h1')!.textContent).toBe(STORY.summit.title);
    expect(document.activeElement?.textContent).toContain(reply);
    press(STORY.summit.silence, STORY.summit.watch);
    expect(root.textContent).toContain('4 incidents fixed. 0 pages.');
    expect(document.activeElement).toBe(root.querySelector('.card'));
  });

  test('only a headbutt sends the Pager flying', () => {
    mount();
    press(STORY.skip);
    toSummit();
    expect(root.querySelector('[data-part="pager"]')!.classList.contains('flies')).toBe(false);
    press('Headbutt');
    expect(root.querySelector('[data-part="pager"]')!.classList.contains('flies')).toBe(true);
  });

  test('a distant beep comes after 30 quiet seconds, once', () => {
    mount();
    press(STORY.skip);
    toSummit();
    press('Escalate', STORY.summit.silence, STORY.summit.watch);
    vi.advanceTimersByTime(29000);
    expect(root.textContent).not.toContain(STORY.summit.beep);
    vi.advanceTimersByTime(1000);
    expect(root.textContent).toContain(STORY.summit.beep);
    vi.advanceTimersByTime(60000);
    expect(root.textContent!.split(STORY.summit.beep)).toHaveLength(2);
  });

  test('climbing again skips the intro and takes the beep away', () => {
    mount();
    press(STORY.skip);
    toSummit();
    press('Acknowledge', STORY.summit.silence, STORY.summit.watch, 'Climb again');
    expect(root.querySelector('h1')!.textContent).toBe(climb[0]!.name);
    vi.advanceTimersByTime(10000);
    toSummit();
    press('Acknowledge', STORY.summit.silence, STORY.summit.watch);
    vi.advanceTimersByTime(25000);
    expect(root.textContent).not.toContain(STORY.summit.beep);
    vi.advanceTimersByTime(5000);
    expect(root.textContent).toContain(STORY.summit.beep);
  });

  test('nothing sent to the game during the intro counts', () => {
    mount();
    const before = app.getState();
    app.dispatch({ type: 'hay' });
    app.dispatch(RIGHT);
    expect(app.getState()).toBe(before);
    expect(root.querySelector('[data-part="announcer"]')!.textContent).toBe('');
  });

  test('a stray action at the sunset does not bring the alert back', () => {
    mount();
    press(STORY.skip);
    toSummit();
    press('Acknowledge', STORY.summit.silence, STORY.summit.watch);
    app.dispatch({ type: 'toggleTimer' });
    expect(root.textContent).toContain('4 incidents fixed.');
  });

  test('destroying the game leaves no beep waiting', () => {
    mount();
    press(STORY.skip);
    toSummit();
    press('Acknowledge', STORY.summit.silence, STORY.summit.watch);
    app.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });
});

test('the story is told in the words of the scenario', () => {
  const flat = (s: string): string => s.replace(/[*"]/g, '').replace(/\s+/g, ' ').toLowerCase();
  const scenario = flat(readFileSync('docs/scenario.md', 'utf8'));
  const { summit } = STORY;
  for (const l of [STORY.alert, ...STORY.pagerLines, summit.alert, summit.beep, ...summit.choices.map((c) => c.said)]) {
    expect(scenario).toContain(flat(l));
  }
});

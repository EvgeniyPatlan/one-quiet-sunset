import { LEVELS } from '../../src/content';
import { SIX_EACH } from './fixtures';
import { STORY } from '../../src/content/story';
import { UI } from '../../src/content/ui';
import { campScene } from '../../src/art/camps';
import { sunsetScene } from '../../src/art/scenes';
import { CAMPS } from '../../src/content';
import type { CampId } from '../../src/game/types';
import type { Store } from '../../src/game/save';
import type { SqlRunner } from '../../src/sql/runner';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;
const RIGHT = { type: 'submit', submission: { kind: 'choice', index: 0 } } as const;
const NEXT = { type: 'continue' } as const;
const CLIMB = ['M2', 'P2', 'P4'].map(byId);

let root: HTMLElement;
let app: AppHandle;
afterEach(() => app?.destroy());

function store(): Store & { text: string | null } {
  return {
    text: null,
    getItem() { return this.text; },
    setItem(_, v) { this.text = v; },
    removeItem() { this.text = null; },
  };
}
function mount(levels: typeof LEVELS, options: { storage?: Store; runner?: SqlRunner; story?: boolean } = {}): void {
  root = document.createElement('div');
  document.body.replaceChildren(root);
  app = mountApp(root, { levels, rng: () => 0.5, pool: LEVELS, ...options });
}
const labels = (): string[] => [...root.querySelectorAll('button')].map((b) => b.textContent ?? '');
function press(...names: string[]): void {
  for (const name of names) {
    const found = [...root.querySelectorAll('button')].find((b) => b.textContent === name);
    if (!found) throw new Error(`No button "${name}" among: ${labels().join(' | ')}`);
    found.click();
  }
}
const heading = () => root.querySelector('h1')!.textContent;

test('the trail has one step per level, in camp groups, and shows where Pixel is', () => {
  mount(SIX_EACH);
  expect(root.querySelectorAll('.trail [data-step]')).toHaveLength(42);
  expect(root.querySelectorAll('.trail [data-camp]')).toHaveLength(7);
  expect(root.textContent).toContain(UI.place(1, 42));
  app.dispatch({ type: 'cheat', code: 'nope' });
  expect(root.querySelectorAll('[data-step="here"]')).toHaveLength(1);
});

test('the trail fills as levels are won', () => {
  mount(CLIMB);
  app.dispatch(RIGHT);
  app.dispatch(NEXT);
  const steps = [...root.querySelectorAll<HTMLElement>('[data-step]')].map((n) => n.dataset['step']);
  expect(steps).toEqual(['done', 'here', 'ahead']);
  expect(root.textContent).toContain(UI.place(2, 3));
});

const camps = Object.keys(CAMPS) as CampId[];
test('every camp has its own picture with two ledges and the far mountain', () => {
  const pictures = camps.flatMap((c) => [campScene(c, 0), campScene(c, 1)]);
  expect(new Set(pictures).size).toBe(14);
  for (const p of pictures) {
    expect(p).toContain('data-part="mountain"');
    expect(new DOMParser().parseFromString(p, 'image/svg+xml').querySelector('parsererror')).toBeNull();
  }
});

test('the sunset holds a whole climb: every light, and a pile of hay that fits', () => {
  const node = new DOMParser().parseFromString(sunsetScene(126, 42), 'image/svg+xml');
  expect(node.querySelectorAll('[data-part="light"]')).toHaveLength(42);
  const tops = [...node.querySelectorAll('[data-part="bale"]')].map((b) => Number(/ (-?\d+)\)/.exec(b.getAttribute('transform')!)![1]));
  expect(tops.length).toBeGreaterThan(12);
  expect(Math.min(...tops)).toBeGreaterThan(360);
  const count = (hay: number): number => sunsetScene(hay, 1).split('data-part="bale"').length - 1;
  expect([0, 4, 12].map(count)).toEqual([0, 4, 12]);
  expect(count(60)).toBeGreaterThan(count(12));
  expect(count(126)).toBeGreaterThan(count(60));
});

test('Postgres waits until its camp is near', () => {
  let warmed = 0;
  const runner: SqlRunner = { isReady: () => true, warm: () => { warmed++; }, rest: () => undefined, run: () => new Promise(() => undefined), destroy: () => undefined };
  const choices = LEVELS.filter((l) => l.answer.kind === 'choice').slice(0, 13);
  mount([...choices, byId('P1')], { runner });
  expect(warmed).toBe(0);
  app.dispatch(RIGHT);
  app.dispatch(NEXT);
  expect(warmed).toBe(0);
  app.dispatch(RIGHT);
  app.dispatch(NEXT);
  expect(warmed).toBe(1);
});

test('Postgres is put away once no level ahead needs it', () => {
  let rested = 0;
  const runner: SqlRunner = { isReady: () => true, warm: () => undefined, rest: () => { rested++; }, run: () => new Promise(() => undefined), destroy: () => undefined };
  mount(['P2', 'P1'].map(byId), { runner });
  expect(rested).toBe(0);
  app.destroy();
  mount(['M2', 'P2'].map(byId), { runner });
  app.dispatch(RIGHT);
  app.dispatch(NEXT);
  expect(rested).toBeGreaterThan(0);
});

test('the heading says where on the path the player is', () => {
  mount(CLIMB);
  const id = root.querySelector('h1')!.getAttribute('aria-describedby')!;
  expect(root.querySelector(`#${id}`)!.textContent).toBe(UI.place(1, 3));
});

describe('coming back', () => {
  test('a saved climb can be continued', () => {
    const storage = store();
    mount(CLIMB, { storage, story: true });
    press(STORY.skip);
    app.dispatch(RIGHT);
    app.dispatch(NEXT);
    app.destroy();
    mount([...CLIMB].reverse(), { storage, story: true });
    expect(root.textContent).toContain(STORY.waiting('Postgres Cliffs', '1,400 m', 1, 3));
    press(STORY.resume);
    expect(heading()).toBe(CLIMB[1]!.name);
    expect(document.activeElement).toBe(root.querySelector('h1'));
    expect(app.getState().levels.map((l) => l.id)).toEqual(CLIMB.map((l) => l.id));
  });

  test('a new climb can be chosen instead, and looking does not lose the old one', () => {
    const storage = store();
    mount(CLIMB, { storage, story: true });
    press(STORY.skip);
    app.dispatch(RIGHT);
    app.destroy();
    const kept = storage.text;
    mount(CLIMB, { storage, story: true });
    press(STORY.anew);
    expect(root.textContent).toContain(STORY.premise);
    expect(storage.text).toBe(kept);
    press(STORY.skip);
    expect(heading()).toBe(CLIMB[0]!.name);
    app.dispatch({ type: 'hay' });
    expect(storage.text).not.toBe(kept);
  });

  test('an answer already filled in is still filled in', () => {
    const storage = store();
    mount(CLIMB, { storage, story: true });
    press(STORY.skip);
    app.dispatch({ type: 'hay' });
    storage.text = JSON.stringify({ ...JSON.parse(storage.text!), helpsTaken: true, helpsLeft: 9, helped: true });
    app.destroy();
    mount(CLIMB, { storage, story: true });
    press(STORY.resume, 'Try the fix');
    expect(app.getState().phase).toBe('success');
  });

  test('without a save the story starts as usual, and nothing is saved just by reading', () => {
    const storage = store();
    mount(CLIMB, { storage, story: true });
    expect(labels()).not.toContain(STORY.resume);
    press(STORY.skip);
    expect(storage.text).toBeNull();
  });

  test('after the summit there is nothing to continue', () => {
    const storage = store();
    mount(CLIMB, { storage, story: true });
    press(STORY.skip);
    for (const _ of CLIMB) { app.dispatch(RIGHT); app.dispatch(NEXT); }
    expect(storage.text).toBeNull();
  });
});

import { CAMPS, LEVELS } from '../../src/content';
import { STORY } from '../../src/content/story';
import { CHOICE, LENGTHS, choiceOf, drawRoute } from '../../src/game/draw';
import type { Choice } from '../../src/game/draw';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';

function seeded(seed: number): () => number {
  let n = seed;
  return () => ((n = (n * 9301 + 49297) % 233280) / 233280);
}

test.each(LENGTHS)('a route of %i per camp takes that many from each chosen camp, gentle ones first', (perCamp) => {
  for (let seed = 0; seed < 40; seed++) {
    const route = drawRoute(CAMPS, { perCamp, camps: ['mysql', 'cloud', 'linux'] }, seeded(seed));
    expect(route).toHaveLength(perCamp * 3);
    expect([...new Set(route.map((l) => l.camp))]).toEqual(['linux', 'mysql', 'cloud']);
    expect(new Set(route.map((l) => l.id)).size).toBe(route.length);
    for (const camp of ['linux', 'mysql', 'cloud'] as const) {
      const steep = route.filter((l) => l.camp === camp).map((l) => CAMPS[camp].indexOf(l) >= CAMPS[camp].length / 2);
      expect(steep.filter(Boolean)).toHaveLength(Math.floor(perCamp / 2));
      expect(steep).toEqual([...steep].sort((a, b) => Number(a) - Number(b)));
    }
  }
});

test('a shorter route differs from climb to climb', () => {
  const ids = Array.from({ length: 30 }, (_, seed) => drawRoute(CAMPS, { ...CHOICE, perCamp: 2 }, seeded(seed * 7)).map((l) => l.id).sort().join());
  expect(new Set(ids).size).toBeGreaterThan(15);
});

test('the route of a climb can be told from its levels', () => {
  for (const perCamp of LENGTHS) {
    const choice: Choice = { perCamp, camps: ['linux', 'valkey'] };
    expect(choiceOf(drawRoute(CAMPS, choice, seeded(3)))).toEqual(choice);
  }
  expect(choiceOf(LEVELS.slice(0, 1))).toEqual({ perCamp: 2, camps: ['linux'] });
});

test('no camp chosen means every camp, so there is always a route', () => {
  expect(new Set(drawRoute(CAMPS, { perCamp: 2, camps: [] }, seeded(1)).map((l) => l.camp)).size).toBe(7);
});

describe('on screen', () => {
  let root: HTMLElement;
  let app: AppHandle;
  let asked: Choice[];
  const labels = () => [...root.querySelectorAll('button')].map((b) => b.textContent ?? '');
  const press = (...names: string[]): void => {
    for (const name of names) {
      const found = [...root.querySelectorAll('button')].find((b) => b.textContent === name);
      if (!found) throw new Error(`No button "${name}" among: ${labels().join(' | ')}`);
      found.click();
    }
  };
  const box = (label: string): HTMLInputElement => [...root.querySelectorAll('label')].find((l) => l.textContent!.includes(label))!.querySelector('input')!;
  beforeEach(() => {
    asked = [];
    root = document.createElement('div');
    document.body.replaceChildren(root);
    const route = (choice: Choice) => {
      asked.push(choice);
      return drawRoute(CAMPS, choice, () => 0.5);
    };
    app = mountApp(root, { levels: route(CHOICE), pool: LEVELS, rng: () => 0.5, story: true, route });
    asked = [];
  });
  afterEach(() => app.destroy());

  test('the usual route is all camps and the middle length', () => {
    press(STORY.look);
    expect(root.textContent).toContain('Correction. 28.');
    expect(root.querySelectorAll('input[type="checkbox"]:checked')).toHaveLength(7);
    press(STORY.start);
    expect(app.getState().levels).toHaveLength(28);
  });

  test('length and camps change the count at once, and the climb', () => {
    press(STORY.look);
    box('Short').click();
    expect(root.textContent).toContain('Correction. 14.');
    for (const camp of ['Linux Valley', 'Network Bridge', 'Cloud Pass']) box(camp).click();
    expect(root.textContent).toContain('Correction. 8.');
    expect(root.textContent).toContain(STORY.route.total(8));
    press(STORY.start);
    expect(asked.at(-1)).toEqual({ perCamp: 2, camps: ['mysql', 'mongo', 'postgres', 'valkey'] });
    expect(app.getState().levels.map((l) => l.camp)).toEqual(['mysql', 'mysql', 'mongo', 'mongo', 'postgres', 'postgres', 'valkey', 'valkey']);
  });

  test('a climb needs at least one camp', () => {
    press(STORY.look);
    for (const input of root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')) input.click();
    const start = [...root.querySelectorAll('button')].find((b) => b.textContent === STORY.start)!;
    expect(start.disabled).toBe(true);
    expect(root.textContent).toContain(STORY.route.none);
    box('MySQL Lake').click();
    expect(start.disabled).toBe(false);
  });

  test('skipping the story still lets the player choose', () => {
    press(STORY.skip);
    expect(root.textContent).not.toContain('Correction');
    expect(root.querySelector('h1')!.textContent).toBe(STORY.route.title);
    expect(document.activeElement).toBe(root.querySelector('h1'));
    box('Long').click();
    press(STORY.start);
    expect(app.getState().levels).toHaveLength(42);
  });

  test('after the sunset the same route can be climbed again, or another one chosen', () => {
    press(STORY.skip);
    box('Short').click();
    for (const camp of ['Linux Valley', 'Network Bridge', 'Mongo Forest', 'Postgres Cliffs', 'Valkey Ridge', 'Cloud Pass']) box(camp).click();
    press(STORY.start);
    const finish = (): void => {
      for (const level of app.getState().levels) {
        const a = level.answer;
        app.dispatch({ type: 'submit', submission: a.kind === 'choice' ? { kind: 'choice', index: 0 } : { kind: 'pieces', pieces: a.kind === 'pieces' ? a.accepted[0]! : [] } });
        app.dispatch({ type: 'continue' });
      }
      press('Acknowledge', STORY.summit.silence, STORY.summit.watch);
    };
    finish();
    press('Climb again');
    expect(app.getState().levels.map((l) => l.camp)).toEqual(['mysql', 'mysql']);
    finish();
    press(STORY.route.change);
    expect(root.querySelector('h1')!.textContent).toBe(STORY.route.title);
    expect(box('Short').checked).toBe(true);
    expect(box('MySQL Lake').checked).toBe(true);
    expect(box('Cloud Pass').checked).toBe(false);
  });
});

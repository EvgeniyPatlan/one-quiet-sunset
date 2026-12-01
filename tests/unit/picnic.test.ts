import { LEVELS } from '../../src/content';
import { STORY } from '../../src/content/story';
import { picnicScene, spreadOf } from '../../src/art/picnic';
import { sunsetScene } from '../../src/art/scenes';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;
const RIGHT = { type: 'submit', submission: { kind: 'choice', index: 0 } } as const;
const NEXT = { type: 'continue' } as const;
const parse = (svg: string) => new DOMParser().parseFromString(svg, 'image/svg+xml');

test('the more hay, the bigger the spread, and none means sharing', () => {
  expect(spreadOf(0, 126)).toBe(0);
  expect(spreadOf(1, 126)).toBe(1);
  expect(spreadOf(42, 126)).toBe(1);
  expect(spreadOf(43, 126)).toBe(2);
  expect(spreadOf(85, 126)).toBe(3);
  expect(spreadOf(126, 126)).toBe(3);
  const food = ([0, 1, 2, 3] as const).map((s) => parse(`<svg xmlns="http://www.w3.org/2000/svg">${picnicScene([], s)}</svg>`).querySelectorAll('[data-part="food"]').length);
  expect(food[0]).toBeGreaterThan(0);
  for (const i of [1, 2, 3]) expect(food[i]!).toBeGreaterThan(food[i - 1]!);
  expect(STORY.picnic.spreads).toHaveLength(4);
});

test('keepers of the camps climbed arrive one by one, with Old Marmot last', () => {
  const svg = parse(sunsetScene(0, 2, picnicScene(['linux', 'mysql'], 0)));
  expect(svg.querySelector('parsererror')).toBeNull();
  const guests = [...svg.querySelectorAll<SVGElement>('[data-guest]')];
  expect(guests.map((g) => g.getAttribute('data-guest'))).toEqual(['linux', 'mysql', 'marmot']);
  const delays = guests.map((g) => parseInt(/(\d+)ms/.exec(g.getAttribute('style') ?? '')![1]!, 10));
  expect(delays).toEqual([...delays].sort((a, b) => a - b));
  expect(new Set(delays).size).toBe(3);
});

describe('on the summit', () => {
  let root: HTMLElement;
  let app: AppHandle;
  const press = (...names: string[]): void => {
    for (const name of names) [...root.querySelectorAll('button')].find((b) => b.textContent === name)!.click();
  };
  beforeEach(() => {
    root = document.createElement('div');
    document.body.replaceChildren(root);
    app = mountApp(root, { levels: ['M2', 'P2'].map(byId), rng: () => 0.5, story: true });
    press(STORY.skip);
    app.dispatch({ type: 'hay' });
    for (let i = 0; i < 2; i++) { app.dispatch(RIGHT); app.dispatch(NEXT); }
  });
  afterEach(() => app.destroy());

  test('silence comes after the last alert, then the sunset', () => {
    press('Acknowledge');
    expect(root.querySelector('[data-guest]')).toBeNull();
    press(STORY.summit.silence);
    expect(root.querySelector('h1')!.textContent).toBe(STORY.picnic.title);
    expect(root.textContent).toContain(STORY.picnic.spreads[3]);
    expect(document.activeElement).toBe(root.querySelector('.card'));
    expect(root.querySelectorAll('[data-guest]')).toHaveLength(3);
    expect(root.querySelectorAll('[data-part="light"]')).toHaveLength(0);
    press(STORY.summit.watch);
    expect(root.textContent).toContain('2 incidents fixed.');
    expect(root.querySelectorAll('[data-guest]')).toHaveLength(3);
    expect(root.querySelectorAll('[data-part="light"]')).toHaveLength(2);
  });

  test('keepers who have arrived do not arrive again at the sunset', () => {
    press('Escalate', STORY.summit.silence);
    expect(root.querySelector('.arriving')).not.toBeNull();
    press(STORY.summit.watch);
    expect(root.querySelector('.arriving')).toBeNull();
  });
});

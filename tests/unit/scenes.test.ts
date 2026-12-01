import { LEVELS } from '../../src/content';
import { SIX_EACH } from './fixtures';
import { BREAKS } from '../../src/content/breaks';
import { SCENES, sceneFor } from '../../src/content/pagerScenes';
import { goatSvg } from '../../src/art/goat';
import { moodFor, SPECIAL_MOODS, USUAL_MOODS } from '../../src/art/moods';
import { propsFor } from '../../src/art/props';
import { newGame } from '../../src/game/state';
import type { SoundName } from '../../src/sound/sound';
import { breakView } from '../../src/ui/breakView';
import { sceneView } from '../../src/ui/sceneView';

const CAMPS = ['linux', 'network', 'mysql', 'mongo', 'postgres', 'valkey'] as const;
const parse = (svg: string) => new DOMParser().parseFromString(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), 'image/svg+xml');

describe('moods', () => {
  const moods = SIX_EACH.map((_, index) => moodFor({ ...newGame(SIX_EACH), index }));

  test('a special mood comes now and then, never twice in a row', () => {
    const special = moods.map((m) => SPECIAL_MOODS.includes(m));
    const count = special.filter(Boolean).length;
    expect(count).toBeGreaterThanOrEqual(4);
    expect(count).toBeLessThanOrEqual(7);
    special.forEach((s, i) => i > 0 && expect(s && special[i - 1]).toBe(false));
  });

  test('a long climb shows every mood', () => {
    expect(new Set(moods)).toEqual(new Set([...USUAL_MOODS, ...SPECIAL_MOODS]));
  });

  test('short climbs and any place in them have a mood', () => {
    for (const levels of [LEVELS.slice(0, 1), LEVELS.slice(5, 7), LEVELS.slice(30)]) {
      for (let index = 0; index < levels.length; index++) {
        expect([...USUAL_MOODS, ...SPECIAL_MOODS]).toContain(moodFor({ ...newGame(levels), index }));
      }
    }
  });

  test('the first question is never a special one, and climbs differ', () => {
    expect(USUAL_MOODS).toContain(moods[0]);
    const other = newGame([...SIX_EACH.slice(0, 3)].reverse().concat(SIX_EACH.slice(3)));
    expect(SIX_EACH.map((_, index) => moodFor({ ...other, index }))).not.toEqual(moods);
  });

  test('every mood is a drawing of its own with a label of its own', () => {
    const all = [...USUAL_MOODS, ...SPECIAL_MOODS, 'asleep'] as const;
    expect(new Set(all.map((m) => goatSvg(m))).size).toBe(all.length);
    for (const m of all) {
      expect(parse(goatSvg(m, true)).querySelector('parsererror')).toBeNull();
      expect(goatSvg(m)).toMatch(/aria-label="Pixel/);
    }
  });
});

describe('pager scenes', () => {
  test('each camp with a game has its own short scene', () => {
    expect(new Set(CAMPS.map((c) => SCENES[c].title)).size).toBe(6);
    for (const c of CAMPS) {
      const times = SCENES[c].beats.map((b) => b.at);
      expect(times[0]).toBe(0);
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(times.at(-1)).toBeGreaterThanOrEqual(3000);
      expect(times.at(-1)).toBeLessThanOrEqual(7000);
      expect(SCENES[c].beats.some((b) => b.buzz)).toBe(true);
      expect(parse(propsFor(c)).querySelector('parsererror')).toBeNull();
    }
    expect(sceneFor('cloud')).toBeUndefined();
  });

  let sounds: SoundName[];
  let done: number;
  const play = (camp: (typeof CAMPS)[number]) => {
    sounds = [];
    done = 0;
    const view = sceneView({ camp, geared: false, play: (n) => sounds.push(n), onDone: () => { done++; } })!;
    document.body.replaceChildren(...view.nodes);
    view.start();
    return view;
  };
  const goat = () => document.querySelector<HTMLElement>('.goat')!.dataset['pose'];
  const still = (on: boolean) => vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: on } as MediaQueryList);
  beforeEach(() => {
    vi.useFakeTimers();
    still(false);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  test.each(CAMPS)('%s plays its beats, buzzes, ends by itself and waits for the player', (camp) => {
    const view = play(camp);
    for (const [i, beat] of SCENES[camp].beats.entries()) {
      vi.advanceTimersByTime(beat.at - (SCENES[camp].beats[i - 1]?.at ?? 0));
      if (beat.pose) expect(goat()).toBe(beat.pose);
      if (beat.say) expect(document.body.textContent).toContain(beat.say);
    }
    expect(sounds.filter((s) => s === 'buzz')).toHaveLength(SCENES[camp].beats.filter((b) => b.buzz).length);
    expect(vi.getTimerCount()).toBe(0);
    expect(done).toBe(0);
    view.destroy();
  });

  test('it can be left at any moment', () => {
    play('linux');
    vi.advanceTimersByTime(200);
    [...document.querySelectorAll('button')].find((b) => b.textContent === SCENES.next)!.click();
    expect(done).toBe(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  test('with reduced motion the whole story is there at once', () => {
    still(true);
    play('network');
    for (const beat of SCENES.network.beats) if (beat.say) expect(document.body.textContent).toContain(beat.say);
    expect(vi.getTimerCount()).toBe(0);
  });

  test('a double press on Continue does not skip the game', () => {
    let left = 0;
    const view = breakView({ camp: 'mysql', lives: 5, geared: false, rng: () => 0.5, play: () => undefined, onDone: () => { left++; } })!;
    document.body.replaceChildren(view.node);
    view.start();
    const find = (label: string) => [...view.node.querySelectorAll('button')].find((b) => b.textContent === label)!;
    find(SCENES.next).click();
    const second = new MouseEvent('click', { bubbles: true, detail: 2 });
    find(BREAKS.skip).dispatchEvent(second);
    expect(left).toBe(0);
    find(BREAKS.skip).click();
    expect(left).toBe(1);
  });

  test('a break starts with the scene, then offers the game', () => {
    const view = breakView({ camp: 'mysql', lives: 5, geared: false, rng: () => 0.5, play: () => undefined, onDone: () => undefined })!;
    document.body.replaceChildren(view.node);
    view.start();
    expect(view.node.querySelector('h1')!.textContent).toBe(SCENES.mysql.title);
    expect(view.node.textContent).not.toContain(BREAKS.mysql.ad);
    [...view.node.querySelectorAll('button')].find((b) => b.textContent === SCENES.next)!.click();
    expect(view.node.textContent).toContain(BREAKS.mysql.ad);
    expect(document.activeElement).toBe(view.node.querySelector('h1'));
    expect(vi.getTimerCount()).toBe(0);
  });
});

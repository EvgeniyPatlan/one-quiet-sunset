import { LEVELS } from '../../src/content';
import { STORY } from '../../src/content/story';
import { UI } from '../../src/content/ui';
import { createSound, soundFor, TUNES } from '../../src/sound/sound';
import type { Sound, SoundName } from '../../src/sound/sound';
import { newGame, reduce } from '../../src/game/state';
import type { Action } from '../../src/game/state';
import type { Store } from '../../src/game/save';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';

const byId = (id: string) => LEVELS.find((l) => l.id === id)!;
const RIGHT: Action = { type: 'submit', submission: { kind: 'choice', index: 0 } };
const WRONG: Action = { type: 'submit', submission: { kind: 'choice', index: 1 } };
const NEXT: Action = { type: 'continue' };

function store(): Store & { values: Map<string, string> } {
  const values = new Map<string, string>();
  return {
    values,
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => void values.set(k, v),
    removeItem: (k) => void values.delete(k),
  };
}

function fakeContext() {
  const started: number[] = [];
  const woken: number[] = [];
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
  const context = {
    currentTime: 0,
    state: 'running' as string,
    close: vi.fn(() => Promise.resolve()),
    destination: {},
    resume: vi.fn(() => Promise.resolve()),
    createOscillator: () => ({ type: 'sine', frequency: param(), connect: vi.fn(), start: (t: number) => started.push(t), stop: vi.fn() }),
    sampleRate: 44100,
    createBuffer: vi.fn(() => ({})),
    createBufferSource: () => ({ buffer: null, connect: vi.fn(), start: () => woken.push(1) }),
    createGain: () => ({ gain: param(), connect: vi.fn() }),
  };
  return { started, woken, make: vi.fn(() => context as unknown as AudioContext), context };
}

test('sound is on from the start, but no audio is made before there is something to hear', () => {
  const { make, started } = fakeContext();
  const sound = createSound(make, store());
  expect(sound.isOn()).toBe(true);
  expect(make).not.toHaveBeenCalled();
  sound.play('win');
  expect(started).toHaveLength(TUNES.win.length);
  expect(make).toHaveBeenCalledTimes(1);
});

test('switching off is remembered, and so is switching on again', () => {
  const { make, started } = fakeContext();
  const kept = store();
  const sound = createSound(make, kept);
  sound.toggle();
  sound.play('fall');
  expect(started).toEqual([]);
  expect(createSound(make, kept).isOn()).toBe(false);
  sound.toggle();
  expect(createSound(make, kept).isOn()).toBe(true);
});

test.each(['suspended', 'interrupted'])('%s audio is woken first, so notes are not piled up on a stopped clock', async (stopped) => {
  const { make, started, context } = fakeContext();
  const sound = createSound(make, store());
  context.state = stopped;
  let wake = (): void => undefined;
  context.resume = vi.fn(() => new Promise<void>((r) => { wake = r; }));
  sound.play('win');
  expect(started).toEqual([]);
  context.state = 'running';
  wake();
  await Promise.resolve();
  expect(started).toHaveLength(TUNES.win.length);
});

test.each(['suspended', 'interrupted'])('a tap wakes %s audio at once, inside the tap, as iPhones need', (stopped) => {
  const { make, woken, context } = fakeContext();
  const sound = createSound(make, store());
  context.state = stopped;
  sound.unlock();
  expect(context.resume).toHaveBeenCalledTimes(1);
  expect(woken).toHaveLength(1);
  context.state = 'running';
  sound.unlock();
  expect(woken).toHaveLength(1);
  expect(make).toHaveBeenCalledTimes(1);
});

test('a tap makes no audio when sound is off, and never breaks without audio', () => {
  const { make } = fakeContext();
  const sound = createSound(make, store());
  sound.toggle();
  sound.unlock();
  expect(make).not.toHaveBeenCalled();
  expect(() => createSound(() => { throw new Error('no audio'); }, store()).unlock()).not.toThrow();
});

test('a phone that needs a second to wake still plays', async () => {
  const { make, started, context } = fakeContext();
  const sound = createSound(make, store());
  context.state = 'suspended';
  let wake = (): void => undefined;
  context.resume = vi.fn(() => new Promise<void>((r) => { wake = r; }));
  const now = vi.spyOn(performance, 'now').mockReturnValue(0);
  sound.play('page');
  now.mockReturnValue(1200);
  wake();
  await Promise.resolve();
  now.mockRestore();
  expect(started).toHaveLength(TUNES.page.length);
});

test('a sound that could not wake in time is dropped', async () => {
  const { make, started, context } = fakeContext();
  const sound = createSound(make, store());
  context.state = 'suspended';
  let wake = (): void => undefined;
  context.resume = vi.fn(() => new Promise<void>((r) => { wake = r; }));
  const now = vi.spyOn(performance, 'now').mockReturnValue(0);
  sound.play('faint');
  now.mockReturnValue(5000);
  wake();
  await Promise.resolve();
  now.mockRestore();
  expect(started).toEqual([]);
});

test('switching off silences what is still ringing', () => {
  const { make, context } = fakeContext();
  const sound = createSound(make, store());
  sound.play('sunset');
  sound.toggle();
  expect(context.close).toHaveBeenCalled();
  sound.toggle();
  sound.play('win');
  expect(make).toHaveBeenCalledTimes(2);
});

test('every tune is short and quiet', () => {
  for (const notes of Object.values(TUNES)) {
    for (const n of notes) {
      expect(n.volume).toBeLessThanOrEqual(0.12);
      expect(n.at + n.length).toBeLessThan(4);
    }
  }
});

test('a browser without audio or storage stays silent and does not break', () => {
  const broken: Store = {
    getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); }, removeItem: () => { throw new Error('no'); },
  };
  const sound = createSound(() => { throw new Error('no audio'); }, broken);
  expect(() => { sound.play('win'); sound.toggle(); }).not.toThrow();
  expect(sound.isOn()).toBe(false);
});

test('what happened decides the sound', () => {
  const s = newGame(['M2', 'M6'].map(byId));
  const after = (a: Action) => soundFor(s, reduce(s, a), a);
  expect(after(RIGHT)).toBe('win');
  expect(after(WRONG)).toBe('fall');
  expect(after({ type: 'hay' })).toBe('munch');
  expect(after({ type: 'toggleTimer' })).toBeUndefined();
  const panic = newGame([byId('M6')]);
  const last = { ...panic, secondsLeft: 1 };
  expect(soundFor(last, reduce(last, { type: 'tick' }), { type: 'tick' })).toBe('faint');
  expect(soundFor(panic, reduce(panic, { type: 'tick' }), { type: 'tick' })).toBeUndefined();
});

describe('in the game', () => {
  let root: HTMLElement;
  let app: AppHandle;
  let played: SoundName[];
  let unlocks: number;
  const press = (...names: string[]): void => {
    for (const name of names) [...root.querySelectorAll('button')].find((b) => b.textContent === name)!.click();
  };
  const toggle = () => root.querySelector<HTMLButtonElement>('[data-key="sound"]');
  function mount(withSound = true): void {
    let on = false;
    played = [];
    unlocks = 0;
    const sound: Sound = { isOn: () => on, toggle: () => { on = !on; }, play: (n) => { played.push(n); }, unlock: () => { unlocks++; } };
    root = document.createElement('div');
    document.body.replaceChildren(root);
    app = mountApp(root, { levels: ['M2', 'P2'].map(byId), rng: () => 0.5, story: true, sound: withSound ? sound : undefined });
  }
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { app.destroy(); vi.useRealTimers(); });

  test('the story and the climb are heard', () => {
    mount();
    press(STORY.look, STORY.start);
    app.dispatch(WRONG);
    app.dispatch(NEXT);
    app.dispatch(RIGHT);
    app.dispatch(NEXT);
    app.dispatch(RIGHT);
    app.dispatch(NEXT);
    press('Headbutt', STORY.summit.silence, STORY.summit.watch);
    vi.advanceTimersByTime(30000);
    expect(played).toEqual(['page', 'buzz', 'fall', 'win', 'buzz', 'win', 'page', 'fly', 'sunset', 'distant']);
  });

  test('the button says what it is and whether it is on, and stays through every screen', () => {
    mount();
    expect(toggle()!.getAttribute('aria-label')).toBe(UI.sound);
    expect(toggle()!.getAttribute('aria-pressed')).toBe('false');
    toggle()!.click();
    expect(toggle()!.getAttribute('aria-pressed')).toBe('true');
    press(STORY.skip);
    expect(toggle()).not.toBeNull();
  });

  test('every tap and key wakes the audio, until the game is over', () => {
    mount();
    press(STORY.look);
    expect(unlocks).toBe(1);
    root.dispatchEvent(new Event('touchend', { bubbles: true }));
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(unlocks).toBe(3);
    app.destroy();
    root.dispatchEvent(new Event('touchend', { bubbles: true }));
    expect(unlocks).toBe(3);
  });

  test('without sound there is no button', () => {
    mount(false);
    expect(toggle()).toBeNull();
  });
});

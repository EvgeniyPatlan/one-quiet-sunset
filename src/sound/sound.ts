import type { Action, GameState } from '../game/state';
import type { Store } from '../game/save';

export type SoundName = 'win' | 'fall' | 'buzz' | 'life' | 'lift' | 'munch' | 'faint' | 'page' | 'fly' | 'sunset' | 'distant';

interface Note {
  readonly pitch: number;
  /** A note that slides ends here. */
  readonly to?: number;
  readonly at: number;
  readonly length: number;
  readonly volume: number;
  readonly wave: OscillatorType;
}

const note = (pitch: number, at: number, length: number, volume = 0.1, wave: OscillatorType = 'triangle', to?: number): Note => ({
  pitch, at, length, volume, wave, to,
});

/** All sounds are made from these notes, so there is nothing to download. Pitch in Hz, time in seconds. */
export const TUNES: Readonly<Record<SoundName, readonly Note[]>> = {
  win: [note(523, 0, 0.14), note(659, 0.1, 0.14), note(784, 0.2, 0.28)],
  fall: [note(420, 0, 0.5, 0.1, 'triangle', 90), note(80, 0.5, 0.16, 0.12, 'sine')],
  life: [note(392, 0, 0.18), note(330, 0.2, 0.18), note(262, 0.4, 0.18), note(196, 0.6, 0.5, 0.1, 'triangle', 98)],
  lift: Array.from({ length: 22 }, (_, i) => note(i % 2 ? 70 : 88, i * 0.15, 0.09, 0.07, 'square', 50)),
  buzz: [0, 0.14, 0.28].map((at) => note(130, at, 0.09, 0.04, 'square', 120)),
  munch: [note(190, 0, 0.05, 0.06, 'square', 120), note(170, 0.11, 0.05, 0.06, 'square', 110), note(190, 0.22, 0.05, 0.06, 'square', 120)],
  faint: [note(500, 0, 0.35, 0.08, 'sine', 180), note(180, 0.35, 0.3, 0.06, 'sine', 120)],
  page: [note(988, 0, 0.09, 0.05, 'square'), note(988, 0.16, 0.09, 0.05, 'square'), note(1319, 0.32, 0.16, 0.05, 'square')],
  fly: [note(300, 0, 0.5, 0.08, 'sine', 1200), note(1200, 0.5, 0.9, 0.05, 'sine', 150)],
  sunset: [note(262, 0, 3, 0.07, 'sine'), note(330, 0.35, 2.8, 0.06, 'sine'), note(392, 0.7, 2.6, 0.06, 'sine'), note(523, 1.1, 2.4, 0.05, 'sine')],
  distant: [note(988, 0, 0.1, 0.012, 'sine')],
};

export interface Sound {
  isOn(): boolean;
  toggle(): void;
  play(name: SoundName): void;
  /** Call inside a tap or key press: iPhones allow audio to start only there. */
  unlock(): void;
}

const KEY = 'one-quiet-sunset-sound';
const ATTACK = 0.015;
const SILENCE = 0.0001;

function playNote(context: AudioContext, n: Note): void {
  const start = context.currentTime + n.at;
  const end = start + n.length;
  const source = context.createOscillator();
  const volume = context.createGain();
  source.type = n.wave;
  source.frequency.setValueAtTime(n.pitch, start);
  if (n.to !== undefined) source.frequency.exponentialRampToValueAtTime(n.to, end);
  volume.gain.setValueAtTime(SILENCE, start);
  volume.gain.linearRampToValueAtTime(n.volume, start + ATTACK);
  volume.gain.exponentialRampToValueAtTime(SILENCE, end);
  source.connect(volume);
  volume.connect(context.destination);
  source.start(start);
  source.stop(end);
}

/** On, unless the player has switched it off. */
function startsOn(store: Store | undefined): boolean {
  try {
    return store?.getItem(KEY) !== 'off';
  } catch {
    // Blocked storage: the player can still switch sound off for this visit.
    return true;
  }
}

/** A sound that wakes later than this is about something already over. */
const STALE_MS = 1500;

/** Starting an empty sound inside the tap is what makes iPhones let audio through. */
function wake(context: AudioContext): Promise<void> {
  const resumed = context.resume();
  const empty = context.createBufferSource();
  empty.buffer = context.createBuffer(1, 1, context.sampleRate);
  empty.connect(context.destination);
  empty.start(0);
  return resumed;
}

/** A stopped clock would pile every note up, so the audio wakes first. Phone calls also stop it. */
async function playWhenAwake(context: AudioContext, name: SoundName, isWanted: () => boolean): Promise<void> {
  if (context.state !== 'running') {
    const asked = performance.now();
    await wake(context);
    if (performance.now() - asked > STALE_MS || !isWanted()) return;
  }
  TUNES[name].forEach((n) => playNote(context, n));
}

export function createSound(makeContext: () => AudioContext, store?: Store): Sound {
  let on = startsOn(store);
  let context: AudioContext | undefined;
  const hush = (): void => {
    const ringing = context;
    context = undefined;
    ringing?.close().catch(() => undefined);
  };
  return {
    isOn: () => on,
    toggle() {
      on = !on;
      if (!on) hush();
      try {
        store?.setItem(KEY, on ? 'on' : 'off');
      } catch {
        // The choice lasts for this visit only.
      }
    },
    unlock() {
      if (!on) return;
      try {
        const waking = (context ??= makeContext());
        if (waking.state !== 'running') wake(waking).catch(() => undefined);
      } catch {
        // This browser cannot make audio at all.
      }
    },
    play(name) {
      if (!on) return;
      try {
        const playing = (context ??= makeContext());
        // No audio, or no permission yet: the game is complete without it.
        playWhenAwake(playing, name, () => context === playing).catch(() => undefined);
      } catch {
        // This browser cannot make audio at all.
      }
    },
  };
}

export const browserSound = (store?: Store): Sound => createSound(() => new AudioContext(), store);

/** What the player should hear after an action. */
export function soundFor(before: GameState, s: GameState, a: Action): SoundName | undefined {
  if (a.type === 'cheat' && s.notice === 'lift') return 'lift';
  if (s.faints > before.faints) return 'faint';
  if (s.lives < before.lives) return 'life';
  if (a.type === 'hay') return 'munch';
  if (a.type === 'rest') return a.won ? 'win' : undefined;
  if (s.phase === before.phase) return undefined;
  if (s.phase === 'success') return 'win';
  return s.phase === 'disaster' ? 'fall' : undefined;
}

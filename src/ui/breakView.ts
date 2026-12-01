import { campScene } from '../art/camps';
import { BREAKS, breakFor } from '../content/breaks';
import type { Rng } from '../game/draw';
import { MAX_LIVES } from '../game/state';
import type { CampId } from '../game/types';
import { GAMES } from '../games';
import type { RunningGame } from '../games/types';
import { button, el } from './dom';
import { picture } from './storyView';

interface BreakOptions {
  readonly camp: CampId;
  readonly lives: number;
  readonly geared: boolean;
  readonly rng: Rng;
  readonly onDone: (won: boolean) => void;
}

export interface BreakView {
  readonly node: HTMLElement;
  destroy(): void;
}

const isCalm = (): boolean => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** An ad, a small game and a result. Undefined for a camp without a game. */
export function breakView({ camp, lives, geared, rng, onDone }: BreakOptions): BreakView | undefined {
  const about = breakFor(camp);
  if (!about) return undefined;
  let game: RunningGame | undefined;
  const leave = (won: boolean): void => {
    stop();
    onDone(won);
  };
  const stop = (): void => {
    node.classList.remove('playing');
    game?.destroy();
    game?.node.remove();
    game = undefined;
  };
  /** Keys reach the game wherever it was tapped, and a held key presses nothing twice. */
  const hold = (node: HTMLElement): void => {
    node.tabIndex = -1;
    node.addEventListener('pointerdown', (e) => {
      if (!(e.target instanceof Element) || !e.target.closest('button')) node.focus({ preventScroll: true });
    });
    node.addEventListener('keydown', (e) => {
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
    });
  };
  const panel = el('section', { class: 'panel break' });
  const heading = (): HTMLElement => el('h1', { tabindex: '-1', 'data-key': 'heading' }, [about.title]);
  const skip = (): HTMLElement => button({ label: BREAKS.skip, key: 'skip-game', className: 'quiet', onPress: () => leave(false) });
  const playButton = (label: string): HTMLElement => button({ label, key: 'play', className: 'primary', onPress: play });

  const finish = (won: boolean): void => {
    stop();
    const life = lives < MAX_LIVES ? BREAKS.lifeBack : BREAKS.livesFull;
    const result = el('div', { tabindex: '-1', role: 'status' }, [
      el('p', {}, [won ? about.won : about.lost]),
      el('p', { class: 'cost' }, [won ? life : BREAKS.restDone]),
    ]);
    const on = button({ label: BREAKS.on, key: 'continue', className: 'primary', onPress: () => leave(won) });
    const again = won ? [] : [button({ label: BREAKS.again, key: 'again', className: 'quiet', onPress: play })];
    panel.replaceChildren(heading(), result, el('div', { class: 'controls' }, [...again, on]));
    result.focus();
  };
  const play = (): void => {
    stop();
    game = GAMES[about.game]({ rng, calm: isCalm(), end: finish });
    hold(game.node);
    panel.replaceChildren(heading(), el('p', { class: 'how' }, [about.how]), game.node, skip());
    node.classList.add('playing');
    window.scrollTo(0, 0);
    game.start();
  };

  const node = el('main', { class: 'game' }, [picture('happy', campScene(camp, 0, 0.5), geared), panel]);
  panel.append(
    el('aside', { class: 'ad', 'aria-label': BREAKS.adLabel }, [el('b', {}, [BREAKS.adLabel]), el('p', {}, [about.ad])]),
    heading(),
    el('p', {}, [about.how]),
    el('div', { class: 'controls' }, [skip(), playButton(BREAKS.play)]),
  );
  return { node, destroy: stop };
}

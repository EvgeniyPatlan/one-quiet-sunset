import type { Submission } from '../game/check';
import { shuffle } from '../game/draw';
import type { Rng } from '../game/draw';
import type { Level } from '../game/types';
import type { Order } from './pieces';

/** What the player has put together but not submitted, and the order things are shown in. */
export interface Draft {
  readonly order: Order;
  readonly choice?: number;
  readonly texts: readonly string[];
  readonly shown: readonly number[];
  /** Matching: the text put in each row. */
  readonly picks: readonly (number | undefined)[];
  /** Matching: the row the next text goes to. */
  readonly row?: number;
  readonly text: string;
}

const EMPTY: Draft = { order: [], texts: [], shown: [], picks: [], text: '' };

function mixedUp(steps: readonly string[], rng: Rng): readonly string[] {
  const mixed = shuffle(steps, rng);
  const [first, ...rest] = mixed;
  return first !== undefined && mixed.every((step, i) => step === steps[i]) ? [...rest, first] : mixed;
}

export function newDraft({ answer, code }: Level, rng: Rng): Draft {
  switch (answer.kind) {
    case 'choice': {
      const texts = answer.options.map((o) => o.text);
      return { ...EMPTY, texts, shown: shuffle(texts.map((_, i) => i), rng) };
    }
    case 'pieces':
      return { ...EMPTY, texts: shuffle([...(answer.accepted[0] ?? []), ...answer.decoys], rng) };
    case 'order':
      return { ...EMPTY, texts: mixedUp(answer.steps, rng) };
    case 'match':
      return {
        ...EMPTY,
        texts: shuffle(answer.pairs.map(([, right]) => right), rng),
        picks: answer.pairs.map(() => undefined),
      };
    case 'command':
      return EMPTY;
    case 'sql':
      // A query to fix is there to be edited. A query to write has no code.
      return { ...EMPTY, text: code ?? '' };
  }
}

/** The draft with the right answer put in. */
export function solvedDraft(draft: Draft, { answer }: Level): Draft {
  const idOf = (text: string): number => draft.texts.indexOf(text);
  switch (answer.kind) {
    case 'choice':
      return { ...draft, choice: answer.options.findIndex((o) => !o.disaster) };
    case 'pieces':
      return { ...draft, order: (answer.accepted[0] ?? []).map(idOf) };
    case 'order':
      return { ...draft, order: answer.steps.map(idOf) };
    case 'match':
      return { ...draft, picks: answer.pairs.map(([, right]) => idOf(right)), row: undefined };
    case 'command':
    case 'sql':
      return { ...draft, text: answer.reference };
  }
}

/** Undefined until there is something complete to check. */
export function submissionOf({ answer }: Level, draft: Draft): Submission | undefined {
  const placed = draft.order.map((id) => draft.texts[id] ?? '');
  switch (answer.kind) {
    case 'choice':
      return draft.choice === undefined ? undefined : { kind: 'choice', index: draft.choice };
    case 'pieces':
      return placed.length === 0 ? undefined : { kind: 'pieces', pieces: placed };
    case 'order':
      return placed.length < answer.steps.length ? undefined : { kind: 'order', steps: placed };
    case 'match': {
      if (draft.picks.includes(undefined)) return undefined;
      return { kind: 'match', rights: draft.picks.map((id) => draft.texts[id ?? -1] ?? '') };
    }
    case 'command':
    case 'sql':
      return draft.text.trim() === '' ? undefined : { kind: answer.kind, text: draft.text };
  }
}

/** Puts a text in a row, or in the first empty one. It leaves any other row it was in. */
export function placePick(picks: Draft['picks'], row: number | undefined, id: number): Draft['picks'] {
  const target = row ?? picks.indexOf(undefined);
  if (target < 0) return picks;
  return picks.map((pick, i) => {
    if (i === target) return id;
    return pick === id ? undefined : pick;
  });
}

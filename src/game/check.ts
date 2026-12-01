import { UI } from '../content/ui';
import type { Answer, Level } from './types';

export type Submission =
  | { readonly kind: 'choice'; readonly index: number }
  | { readonly kind: 'pieces'; readonly pieces: readonly string[] }
  | { readonly kind: 'order'; readonly steps: readonly string[] }
  | { readonly kind: 'match'; readonly rights: readonly string[] }
  | { readonly kind: 'command'; readonly text: string }
  | { readonly kind: 'sql'; readonly text: string };

export type Verdict =
  | { readonly ok: true }
  | { readonly ok: false; readonly disaster: string; readonly reason?: string };

/** Neither right nor wrong: the player just tries again. */
export interface Again {
  readonly ok?: undefined;
  readonly again: string;
}

const MISMATCH = 'Submission does not match level';

const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((item, i) => item === b[i]);

export function failure(level: Level, disaster: string): Verdict {
  return level.reason ? { ok: false, disaster, reason: level.reason } : { ok: false, disaster };
}

const verdictOf = (right: boolean, level: Level, disaster: string): Verdict =>
  right ? { ok: true } : failure(level, disaster);

function checkChoice(level: Level, answer: Extract<Answer, { kind: 'choice' }>, index: number): Verdict {
  const option = answer.options[index];
  if (!option) throw new Error(MISMATCH);
  return option.disaster ? failure(level, option.disaster) : { ok: true };
}

function checkCommand(level: Level, answer: Extract<Answer, { kind: 'command' }>, text: string): Verdict | Again {
  const result = answer.check(text);
  return result === 'unknown' ? { again: UI.unknownCommand } : verdictOf(result === 'right', level, answer.disaster);
}

/** Checks everything except SQL, which has to be run first. */
export function checkAnswer(level: Level, s: Submission): Verdict | Again {
  const { answer } = level;
  if (answer.kind === 'choice' && s.kind === 'choice') return checkChoice(level, answer, s.index);
  if (answer.kind === 'pieces' && s.kind === 'pieces') {
    return verdictOf(answer.accepted.some((accepted) => sameList(accepted, s.pieces)), level, answer.disaster);
  }
  if (answer.kind === 'order' && s.kind === 'order') return verdictOf(sameList(answer.steps, s.steps), level, answer.disaster);
  if (answer.kind === 'match' && s.kind === 'match') {
    return verdictOf(sameList(answer.pairs.map(([, right]) => right), s.rights), level, answer.disaster);
  }
  if (answer.kind === 'command' && s.kind === 'command') return checkCommand(level, answer, s.text);
  throw new Error(MISMATCH);
}

export function answerText({ answer }: Level): string {
  switch (answer.kind) {
    case 'choice':
      return answer.options.find((o) => !o.disaster)?.text ?? '';
    case 'pieces':
      return (answer.accepted[0] ?? []).join(' ');
    case 'order':
      return answer.steps.join(' → ');
    case 'match':
      return answer.pairs.map((pair) => pair.join(' → ')).join('; ');
    case 'command':
    case 'sql':
      return answer.reference;
  }
}

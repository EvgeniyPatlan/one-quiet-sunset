import type { Level } from './types';

export type Submission =
  | { readonly kind: 'choice'; readonly index: number }
  | { readonly kind: 'pieces'; readonly pieces: readonly string[] };

export type Verdict =
  | { readonly ok: true }
  | { readonly ok: false; readonly disaster: string; readonly reason?: string };

const MISMATCH = 'Submission does not match level';

const samePieces = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((piece, i) => piece === b[i]);

function failure(level: Level, disaster: string): Verdict {
  return level.reason ? { ok: false, disaster, reason: level.reason } : { ok: false, disaster };
}

export function checkAnswer(level: Level, s: Submission): Verdict {
  const { answer } = level;
  if (answer.kind === 'choice' && s.kind === 'choice') {
    const option = answer.options[s.index];
    if (!option) throw new Error(MISMATCH);
    return option.disaster ? failure(level, option.disaster) : { ok: true };
  }
  if (answer.kind === 'pieces' && s.kind === 'pieces') {
    const right = answer.accepted.some((accepted) => samePieces(accepted, s.pieces));
    return right ? { ok: true } : failure(level, answer.disaster);
  }
  throw new Error(MISMATCH);
}

export function answerText({ answer }: Level): string {
  if (answer.kind === 'pieces') return (answer.accepted[0] ?? []).join(' ');
  return answer.options.find((o) => !o.disaster)?.text ?? '';
}

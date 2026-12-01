export interface OptionSpec {
  /** Short options without a value, as letters. */
  readonly flags?: string;
  /** Short options with a value, as letters. */
  readonly valued?: string;
  readonly longFlags?: readonly string[];
  readonly longValued?: readonly string[];
}

export interface ParsedOptions {
  readonly options: ReadonlyMap<string, string>;
  readonly args: readonly string[];
}

/** Options found in one word, and whether the next word was used up as a value. */
interface Found {
  readonly pairs: readonly (readonly [string, string])[];
  readonly usedNext: boolean;
}

function readLong(word: string, next: string | undefined, spec: OptionSpec): Found | undefined {
  const [name = '', ...rest] = word.slice(2).split('=');
  const value = rest.length > 0 ? rest.join('=') : undefined;
  if (spec.longFlags?.includes(name)) return { pairs: [[name, value ?? 'true']], usedNext: false };
  if (!spec.longValued?.includes(name)) return undefined;
  if (value !== undefined) return { pairs: [[name, value]], usedNext: false };
  return next === undefined ? undefined : { pairs: [[name, next]], usedNext: true };
}

function readShort(word: string, next: string | undefined, spec: OptionSpec): Found | undefined {
  let pairs: readonly (readonly [string, string])[] = [];
  for (const [at, letter] of [...word.slice(1)].entries()) {
    if (spec.flags?.includes(letter)) {
      const value = /^=(.+)$/.exec(word.slice(at + 2))?.[1];
      if (value !== undefined) return { pairs: [...pairs, [letter, value]], usedNext: false };
      pairs = [...pairs, [letter, 'true']];
      continue;
    }
    if (!spec.valued?.includes(letter)) return undefined;
    const joined = word.slice(at + 2).replace(/^=/, '');
    if (joined) return { pairs: [...pairs, [letter, joined]], usedNext: false };
    return next === undefined ? undefined : { pairs: [...pairs, [letter, next]], usedNext: true };
  }
  return { pairs, usedNext: false };
}

/** Undefined when the command uses an option the spec does not list. */
export function parseOptions(words: readonly string[], spec: OptionSpec): ParsedOptions | undefined {
  let pairs: Found['pairs'] = [];
  let args: readonly string[] = [];
  for (let i = 0; i < words.length; i++) {
    const word = words[i] ?? '';
    if (!/^-./.test(word)) {
      args = [...args, word];
      continue;
    }
    const found = word.startsWith('--') ? readLong(word, words[i + 1], spec) : readShort(word, words[i + 1], spec);
    if (!found) return undefined;
    pairs = [...pairs, ...found.pairs];
    if (found.usedNext) i++;
  }
  return { options: new Map(pairs), args };
}

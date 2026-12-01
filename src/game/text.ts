/** Undoes what phone keyboards do to quotes and dashes. Keeps line breaks, which SQL comments need. */
export function plainText(raw: string): string {
  return raw
    .replace(/[‘’‚‛]/g, "'")
    .replace(/[“”„‟]/g, '"')
    .replace(/—/g, '--')
    .replace(/[‐-–−]/g, '-')
    .replace(/[  ]/g, ' ');
}

export function commandText(raw: string): string {
  return plainText(raw).replace(/\s+/g, ' ').trim().replace(/\s*;$/, '');
}

const TOKEN = /\s*(?:(\|)|((?:"[^"]*"|'[^']*'|[^\s|"'()])+))/y;

/** Splits a command into words, one list for each part of a pipeline. Undefined when a quote is left open or a bracket is not quoted. */
export function tokens(text: string): readonly (readonly string[])[] | undefined {
  const source = text.trim();
  const reader = new RegExp(TOKEN);
  let stages: readonly (readonly string[])[] = [[]];
  while (reader.lastIndex < source.length) {
    const found = reader.exec(source);
    if (!found) return undefined;
    const word = found[2];
    if (word === undefined) stages = [...stages, []];
    else {
      const bare = word.replace(/"([^"]*)"|'([^']*)'/g, (_, a?: string, b?: string) => a ?? b ?? '');
      stages = [...stages.slice(0, -1), [...(stages.at(-1) ?? []), bare]];
    }
  }
  return stages;
}

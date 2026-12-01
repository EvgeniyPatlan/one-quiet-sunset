import type { Level } from './game/types';

/** Development helper: "?levels=M1,M6" picks the levels. Any unknown id gives undefined. */
export function forcedLevels(search: string, pool: readonly Level[]): readonly Level[] | undefined {
  const wanted = new URLSearchParams(search).get('levels');
  if (!wanted) return undefined;
  const found = wanted.split(',').map((id) => pool.find((l) => l.id === id));
  return found.every((l): l is Level => l !== undefined) ? found : undefined;
}

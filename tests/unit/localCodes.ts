import { existsSync, readFileSync } from 'node:fs';

export interface Codes {
  readonly helps: string;
  readonly jumps: readonly string[];
}

const FILE = 'codes.local.json';

/** The real codes live in an untracked file. Tests that need them are skipped without it. */
export const localCodes = (): Codes | undefined =>
  existsSync(FILE) ? (JSON.parse(readFileSync(FILE, 'utf8')) as Codes) : undefined;

export type Cheat = 'helps' | 'jump';

/** Codes are kept as fingerprints, so reading this file does not give them away. */
const CODES: ReadonlyMap<number, Cheat> = new Map([
  [2185665923, 'helps'],
  [922751567, 'jump'],
  [1150214142, 'jump'],
]);

/** 32-bit FNV-1a. */
function fingerprint(text: string): number {
  return [...new TextEncoder().encode(text)].reduce((hash, byte) => Math.imul(hash ^ byte, 0x01000193) >>> 0, 0x811c9dc5);
}

export function cheatFor(code: string): Cheat | undefined {
  return CODES.get(fingerprint(code.trim().toUpperCase()));
}

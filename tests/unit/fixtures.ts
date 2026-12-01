import { LEVELS } from '../../src/content';
import type { Level } from '../../src/game/types';

const numberOf = (l: Level): number => Number(l.id.slice(1));

/** The first six levels of each camp, so tests do not change when levels are added. */
export const SIX_EACH: readonly Level[] = LEVELS.filter((l) => numberOf(l) <= 6);
export const MYSQL_LEVELS: readonly Level[] = SIX_EACH.filter((l) => l.camp === 'mysql');

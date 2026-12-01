import type { CampId, Level } from '../game/types';
import { CLOUD_LEVELS } from './cloud';
import { LINUX_LEVELS } from './linux';
import { MONGO_LEVELS } from './mongo';
import { MYSQL_LEVELS } from './mysql';
import { NETWORK_LEVELS } from './network';
import { POSTGRES_LEVELS } from './postgres';
import { VALKEY_LEVELS } from './valkey';

/** Every level that exists, including those of unfinished camps. */
export const LEVELS: readonly Level[] = [
  ...LINUX_LEVELS,
  ...NETWORK_LEVELS,
  ...MYSQL_LEVELS,
  ...MONGO_LEVELS,
  ...POSTGRES_LEVELS,
  ...VALKEY_LEVELS,
  ...CLOUD_LEVELS,
];

/** Complete camps, in climbing order. */
export const CAMPS: Readonly<Partial<Record<CampId, readonly Level[]>>> = {
  mysql: MYSQL_LEVELS,
  postgres: POSTGRES_LEVELS,
};

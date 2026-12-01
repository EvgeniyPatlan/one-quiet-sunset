import type { CampId, Level } from '../game/types';
import { CLOUD_LEVELS } from './cloud';
import { LINUX_LEVELS } from './linux';
import { MONGO_LEVELS } from './mongo';
import { MYSQL_LEVELS } from './mysql';
import { NETWORK_LEVELS } from './network';
import { POSTGRES_LEVELS } from './postgres';
import { VALKEY_LEVELS } from './valkey';

/** The camps in climbing order, with their levels from gentle to steep. */
export const CAMPS: Readonly<Record<CampId, readonly Level[]>> = {
  linux: LINUX_LEVELS,
  network: NETWORK_LEVELS,
  mysql: MYSQL_LEVELS,
  mongo: MONGO_LEVELS,
  postgres: POSTGRES_LEVELS,
  valkey: VALKEY_LEVELS,
  cloud: CLOUD_LEVELS,
};

export const LEVELS: readonly Level[] = Object.values(CAMPS).flat();

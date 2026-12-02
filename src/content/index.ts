import type { CampId, Level } from '../game/types';
import { CLOUD_LEVELS } from './cloud';
import { CLOUD_MORE_GENTLE, CLOUD_MORE_STEEP } from './cloudMore';
import { LINUX_LEVELS } from './linux';
import { LINUX_MORE_GENTLE, LINUX_MORE_STEEP } from './linuxMore';
import { MONGO_LEVELS } from './mongo';
import { MONGO_MORE_GENTLE, MONGO_MORE_STEEP } from './mongoMore';
import { MYSQL_LEVELS } from './mysql';
import { MYSQL_MORE_GENTLE, MYSQL_MORE_STEEP } from './mysqlMore';
import { NETWORK_LEVELS } from './network';
import { NETWORK_MORE_GENTLE, NETWORK_MORE_STEEP } from './networkMore';
import { POSTGRES_LEVELS } from './postgres';
import { POSTGRES_MORE_GENTLE, POSTGRES_MORE_STEEP } from './postgresMore';
import { VALKEY_LEVELS } from './valkey';
import { VALKEY_MORE_GENTLE, VALKEY_MORE_STEEP } from './valkeyMore';

/** Each half of a camp grows on its own: gentle levels first, then steep ones. */
function withMore(levels: readonly Level[], gentle: readonly Level[], steep: readonly Level[]): readonly Level[] {
  const half = levels.length / 2;
  return [...levels.slice(0, half), ...gentle, ...levels.slice(half), ...steep];
}

/** The camps in climbing order, with their levels from gentle to steep. */
export const CAMPS: Readonly<Record<CampId, readonly Level[]>> = {
  linux: withMore(LINUX_LEVELS, LINUX_MORE_GENTLE, LINUX_MORE_STEEP),
  network: withMore(NETWORK_LEVELS, NETWORK_MORE_GENTLE, NETWORK_MORE_STEEP),
  mysql: withMore(MYSQL_LEVELS, MYSQL_MORE_GENTLE, MYSQL_MORE_STEEP),
  mongo: withMore(MONGO_LEVELS, MONGO_MORE_GENTLE, MONGO_MORE_STEEP),
  postgres: withMore(POSTGRES_LEVELS, POSTGRES_MORE_GENTLE, POSTGRES_MORE_STEEP),
  valkey: withMore(VALKEY_LEVELS, VALKEY_MORE_GENTLE, VALKEY_MORE_STEEP),
  cloud: withMore(CLOUD_LEVELS, CLOUD_MORE_GENTLE, CLOUD_MORE_STEEP),
};

export const LEVELS: readonly Level[] = Object.values(CAMPS).flat();

import * as migration_20261112_212559_initial from './20261112_212559_initial';
import * as migration_20261128_184444_modelo_dados from './20261128_184444_modelo_dados';

export const migrations = [
  {
    up: migration_20261112_212559_initial.up,
    down: migration_20261112_212559_initial.down,
    name: '20261112_212559_initial',
  },
  {
    up: migration_20261128_184444_modelo_dados.up,
    down: migration_20261128_184444_modelo_dados.down,
    name: '20261128_184444_modelo_dados'
  },
];

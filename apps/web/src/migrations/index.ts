import * as migration_20261112_212559_initial from './20261112_212559_initial';
import * as migration_20261128_184444_modelo_dados from './20261128_184444_modelo_dados';
import * as migration_20261201_204303_diagnostico_ia from './20261201_204303_diagnostico_ia';
import * as migration_20261202_022128_contactos from './20261202_022128_contactos';
import * as migration_20261209_034554_coordenadas_postgis from './20261209_034554_coordenadas_postgis';

export const migrations = [
  {
    up: migration_20261112_212559_initial.up,
    down: migration_20261112_212559_initial.down,
    name: '20261112_212559_initial',
  },
  {
    up: migration_20261128_184444_modelo_dados.up,
    down: migration_20261128_184444_modelo_dados.down,
    name: '20261128_184444_modelo_dados',
  },
  {
    up: migration_20261201_204303_diagnostico_ia.up,
    down: migration_20261201_204303_diagnostico_ia.down,
    name: '20261201_204303_diagnostico_ia',
  },
  {
    up: migration_20261202_022128_contactos.up,
    down: migration_20261202_022128_contactos.down,
    name: '20261202_022128_contactos',
  },
  {
    up: migration_20261209_034554_coordenadas_postgis.up,
    down: migration_20261209_034554_coordenadas_postgis.down,
    name: '20261209_034554_coordenadas_postgis'
  },
];

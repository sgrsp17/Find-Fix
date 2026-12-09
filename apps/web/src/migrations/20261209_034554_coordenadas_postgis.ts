import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  // O Payload também cria a extensão ao ligar (extensions: ['postgis']); aqui garante-se a ordem.
  await db.execute(sql`
   CREATE EXTENSION IF NOT EXISTS postgis;
   ALTER TABLE "clientes" ADD COLUMN "coordenadas" geometry(Point);
  ALTER TABLE "profissionais" ADD COLUMN "coordenadas" geometry(Point);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "clientes" DROP COLUMN "coordenadas";
  ALTER TABLE "profissionais" DROP COLUMN "coordenadas";`)
}

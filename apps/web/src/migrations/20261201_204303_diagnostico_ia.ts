import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_diagnosticos_estado" AS ENUM('em_curso', 'finalizado', 'cancelado');
  ALTER TABLE "diagnosticos" ADD COLUMN "estado" "enum_diagnosticos_estado" DEFAULT 'em_curso' NOT NULL;
  ALTER TABLE "diagnosticos" ADD COLUMN "local" varchar;
  ALTER TABLE "diagnosticos" ADD COLUMN "sinais" jsonb;
  ALTER TABLE "diagnosticos" ADD COLUMN "questionario" jsonb;
  ALTER TABLE "diagnosticos" ADD COLUMN "resultado" jsonb;
  ALTER TABLE "diagnosticos" ADD COLUMN "profissional_sugerido_id" integer;
  ALTER TABLE "diagnosticos" ADD CONSTRAINT "diagnosticos_profissional_sugerido_id_profissionais_id_fk" FOREIGN KEY ("profissional_sugerido_id") REFERENCES "public"."profissionais"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "diagnosticos_profissional_sugerido_idx" ON "diagnosticos" USING btree ("profissional_sugerido_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "diagnosticos" DROP CONSTRAINT "diagnosticos_profissional_sugerido_id_profissionais_id_fk";
  
  DROP INDEX "diagnosticos_profissional_sugerido_idx";
  ALTER TABLE "diagnosticos" DROP COLUMN "estado";
  ALTER TABLE "diagnosticos" DROP COLUMN "local";
  ALTER TABLE "diagnosticos" DROP COLUMN "sinais";
  ALTER TABLE "diagnosticos" DROP COLUMN "questionario";
  ALTER TABLE "diagnosticos" DROP COLUMN "resultado";
  ALTER TABLE "diagnosticos" DROP COLUMN "profissional_sugerido_id";
  DROP TYPE "public"."enum_diagnosticos_estado";`)
}

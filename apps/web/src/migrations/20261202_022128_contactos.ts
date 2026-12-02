import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_contactos_perfil" AS ENUM('investidor', 'parceiro', 'profissional', 'outro');
  CREATE TABLE "contactos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nome" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"perfil" "enum_contactos_perfil" NOT NULL,
  	"mensagem" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "contactos_id" integer;
  CREATE INDEX "contactos_updated_at_idx" ON "contactos" USING btree ("updated_at");
  CREATE INDEX "contactos_created_at_idx" ON "contactos" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_contactos_fk" FOREIGN KEY ("contactos_id") REFERENCES "public"."contactos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_contactos_id_idx" ON "payload_locked_documents_rels" USING btree ("contactos_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "contactos" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "contactos" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_contactos_fk";
  
  DROP INDEX "payload_locked_documents_rels_contactos_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "contactos_id";
  DROP TYPE "public"."enum_contactos_perfil";`)
}

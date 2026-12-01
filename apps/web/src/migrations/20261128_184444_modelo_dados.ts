import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_profissionais_area_trabalho" AS ENUM('construcao', 'design_interiores');
  CREATE TYPE "public"."enum_marcacoes_estado" AS ENUM('pendente', 'confirmada', 'concluida', 'cancelada');
  CREATE TYPE "public"."enum_diagnosticos_area" AS ENUM('construcao', 'interiores');
  CREATE TYPE "public"."enum_diagnosticos_urgencia" AS ENUM('low', 'medium', 'high');
  CREATE TABLE "profissionais_competencias" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nome" varchar NOT NULL
  );
  
  CREATE TABLE "profissionais_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
  	"publico" boolean DEFAULT false,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar
  );
  
  CREATE TABLE "media_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"clientes_id" integer,
  	"profissionais_id" integer
  );
  
  CREATE TABLE "marcacoes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"servico" varchar NOT NULL,
  	"estado" "enum_marcacoes_estado" DEFAULT 'pendente' NOT NULL,
  	"cliente_id" integer NOT NULL,
  	"profissional_id" integer NOT NULL,
  	"data" timestamp(3) with time zone NOT NULL,
  	"hora" varchar NOT NULL,
  	"localidade" varchar NOT NULL,
  	"morada" varchar,
  	"descricao" varchar,
  	"notas" varchar,
  	"preco_previsto" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "marcacoes_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "portfolio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"profissional_id" integer NOT NULL,
  	"servico_especialidade" varchar NOT NULL,
  	"descricao" varchar,
  	"localidade" varchar,
  	"data_conclusao" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "portfolio_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "avaliacoes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"profissional_id" integer NOT NULL,
  	"cliente_id" integer NOT NULL,
  	"marcacao_id" integer NOT NULL,
  	"classificacao" numeric NOT NULL,
  	"comentario" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "diagnosticos_causas_provaveis" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"descricao" varchar NOT NULL
  );
  
  CREATE TABLE "diagnosticos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"cliente_id" integer NOT NULL,
  	"area" "enum_diagnosticos_area" NOT NULL,
  	"problema_descrito" varchar NOT NULL,
  	"urgencia" "enum_diagnosticos_urgencia",
  	"preco_minimo" numeric,
  	"preco_maximo" numeric,
  	"especialidade_recomendada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "diagnosticos_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "clientes" ADD COLUMN "telemovel" varchar;
  ALTER TABLE "clientes" ADD COLUMN "data_nascimento" timestamp(3) with time zone;
  ALTER TABLE "clientes" ADD COLUMN "nacionalidade" varchar DEFAULT 'Portugal';
  ALTER TABLE "clientes" ADD COLUMN "localidade" varchar;
  ALTER TABLE "clientes" ADD COLUMN "morada" varchar;
  ALTER TABLE "clientes" ADD COLUMN "codigo_postal" varchar;
  ALTER TABLE "clientes" ADD COLUMN "foto_perfil_id" integer;
  ALTER TABLE "profissionais" ADD COLUMN "telemovel" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "data_nascimento" timestamp(3) with time zone;
  ALTER TABLE "profissionais" ADD COLUMN "nacionalidade" varchar DEFAULT 'Portugal';
  ALTER TABLE "profissionais" ADD COLUMN "localizacao" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "foto_perfil_id" integer;
  ALTER TABLE "profissionais" ADD COLUMN "titular" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "nif" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "email_profissional" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "area_trabalho" "enum_profissionais_area_trabalho";
  ALTER TABLE "profissionais" ADD COLUMN "especialidade" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "raio_deslocacao_km" numeric DEFAULT 20;
  ALTER TABLE "profissionais" ADD COLUMN "area_servico" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "morada" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "numero_andar" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "numero_porta" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "codigo_postal" varchar;
  ALTER TABLE "profissionais" ADD COLUMN "verificado" boolean DEFAULT false;
  ALTER TABLE "profissionais" ADD COLUMN "classificacao_media" numeric;
  ALTER TABLE "profissionais" ADD COLUMN "total_avaliacoes" numeric DEFAULT 0;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "marcacoes_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "portfolio_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "avaliacoes_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "diagnosticos_id" integer;
  ALTER TABLE "profissionais_competencias" ADD CONSTRAINT "profissionais_competencias_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."profissionais"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "profissionais_rels" ADD CONSTRAINT "profissionais_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."profissionais"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "profissionais_rels" ADD CONSTRAINT "profissionais_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_clientes_fk" FOREIGN KEY ("clientes_id") REFERENCES "public"."clientes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_profissionais_fk" FOREIGN KEY ("profissionais_id") REFERENCES "public"."profissionais"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "marcacoes" ADD CONSTRAINT "marcacoes_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "marcacoes" ADD CONSTRAINT "marcacoes_profissional_id_profissionais_id_fk" FOREIGN KEY ("profissional_id") REFERENCES "public"."profissionais"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "marcacoes_rels" ADD CONSTRAINT "marcacoes_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."marcacoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "marcacoes_rels" ADD CONSTRAINT "marcacoes_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio" ADD CONSTRAINT "portfolio_profissional_id_profissionais_id_fk" FOREIGN KEY ("profissional_id") REFERENCES "public"."profissionais"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "portfolio_rels" ADD CONSTRAINT "portfolio_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_rels" ADD CONSTRAINT "portfolio_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_profissional_id_profissionais_id_fk" FOREIGN KEY ("profissional_id") REFERENCES "public"."profissionais"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_marcacao_id_marcacoes_id_fk" FOREIGN KEY ("marcacao_id") REFERENCES "public"."marcacoes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "diagnosticos_causas_provaveis" ADD CONSTRAINT "diagnosticos_causas_provaveis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."diagnosticos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "diagnosticos" ADD CONSTRAINT "diagnosticos_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "diagnosticos_rels" ADD CONSTRAINT "diagnosticos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."diagnosticos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "diagnosticos_rels" ADD CONSTRAINT "diagnosticos_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "profissionais_competencias_order_idx" ON "profissionais_competencias" USING btree ("_order");
  CREATE INDEX "profissionais_competencias_parent_id_idx" ON "profissionais_competencias" USING btree ("_parent_id");
  CREATE INDEX "profissionais_rels_order_idx" ON "profissionais_rels" USING btree ("order");
  CREATE INDEX "profissionais_rels_parent_idx" ON "profissionais_rels" USING btree ("parent_id");
  CREATE INDEX "profissionais_rels_path_idx" ON "profissionais_rels" USING btree ("path");
  CREATE INDEX "profissionais_rels_media_id_idx" ON "profissionais_rels" USING btree ("media_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_rels_order_idx" ON "media_rels" USING btree ("order");
  CREATE INDEX "media_rels_parent_idx" ON "media_rels" USING btree ("parent_id");
  CREATE INDEX "media_rels_path_idx" ON "media_rels" USING btree ("path");
  CREATE INDEX "media_rels_clientes_id_idx" ON "media_rels" USING btree ("clientes_id");
  CREATE INDEX "media_rels_profissionais_id_idx" ON "media_rels" USING btree ("profissionais_id");
  CREATE INDEX "marcacoes_cliente_idx" ON "marcacoes" USING btree ("cliente_id");
  CREATE INDEX "marcacoes_profissional_idx" ON "marcacoes" USING btree ("profissional_id");
  CREATE INDEX "marcacoes_updated_at_idx" ON "marcacoes" USING btree ("updated_at");
  CREATE INDEX "marcacoes_created_at_idx" ON "marcacoes" USING btree ("created_at");
  CREATE INDEX "marcacoes_rels_order_idx" ON "marcacoes_rels" USING btree ("order");
  CREATE INDEX "marcacoes_rels_parent_idx" ON "marcacoes_rels" USING btree ("parent_id");
  CREATE INDEX "marcacoes_rels_path_idx" ON "marcacoes_rels" USING btree ("path");
  CREATE INDEX "marcacoes_rels_media_id_idx" ON "marcacoes_rels" USING btree ("media_id");
  CREATE INDEX "portfolio_profissional_idx" ON "portfolio" USING btree ("profissional_id");
  CREATE INDEX "portfolio_updated_at_idx" ON "portfolio" USING btree ("updated_at");
  CREATE INDEX "portfolio_created_at_idx" ON "portfolio" USING btree ("created_at");
  CREATE INDEX "portfolio_rels_order_idx" ON "portfolio_rels" USING btree ("order");
  CREATE INDEX "portfolio_rels_parent_idx" ON "portfolio_rels" USING btree ("parent_id");
  CREATE INDEX "portfolio_rels_path_idx" ON "portfolio_rels" USING btree ("path");
  CREATE INDEX "portfolio_rels_media_id_idx" ON "portfolio_rels" USING btree ("media_id");
  CREATE INDEX "avaliacoes_profissional_idx" ON "avaliacoes" USING btree ("profissional_id");
  CREATE INDEX "avaliacoes_cliente_idx" ON "avaliacoes" USING btree ("cliente_id");
  CREATE UNIQUE INDEX "avaliacoes_marcacao_idx" ON "avaliacoes" USING btree ("marcacao_id");
  CREATE INDEX "avaliacoes_updated_at_idx" ON "avaliacoes" USING btree ("updated_at");
  CREATE INDEX "avaliacoes_created_at_idx" ON "avaliacoes" USING btree ("created_at");
  CREATE INDEX "diagnosticos_causas_provaveis_order_idx" ON "diagnosticos_causas_provaveis" USING btree ("_order");
  CREATE INDEX "diagnosticos_causas_provaveis_parent_id_idx" ON "diagnosticos_causas_provaveis" USING btree ("_parent_id");
  CREATE INDEX "diagnosticos_cliente_idx" ON "diagnosticos" USING btree ("cliente_id");
  CREATE INDEX "diagnosticos_updated_at_idx" ON "diagnosticos" USING btree ("updated_at");
  CREATE INDEX "diagnosticos_created_at_idx" ON "diagnosticos" USING btree ("created_at");
  CREATE INDEX "diagnosticos_rels_order_idx" ON "diagnosticos_rels" USING btree ("order");
  CREATE INDEX "diagnosticos_rels_parent_idx" ON "diagnosticos_rels" USING btree ("parent_id");
  CREATE INDEX "diagnosticos_rels_path_idx" ON "diagnosticos_rels" USING btree ("path");
  CREATE INDEX "diagnosticos_rels_media_id_idx" ON "diagnosticos_rels" USING btree ("media_id");
  ALTER TABLE "clientes" ADD CONSTRAINT "clientes_foto_perfil_id_media_id_fk" FOREIGN KEY ("foto_perfil_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "profissionais" ADD CONSTRAINT "profissionais_foto_perfil_id_media_id_fk" FOREIGN KEY ("foto_perfil_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_marcacoes_fk" FOREIGN KEY ("marcacoes_id") REFERENCES "public"."marcacoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_portfolio_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_avaliacoes_fk" FOREIGN KEY ("avaliacoes_id") REFERENCES "public"."avaliacoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_diagnosticos_fk" FOREIGN KEY ("diagnosticos_id") REFERENCES "public"."diagnosticos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "clientes_foto_perfil_idx" ON "clientes" USING btree ("foto_perfil_id");
  CREATE INDEX "profissionais_foto_perfil_idx" ON "profissionais" USING btree ("foto_perfil_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_marcacoes_id_idx" ON "payload_locked_documents_rels" USING btree ("marcacoes_id");
  CREATE INDEX "payload_locked_documents_rels_portfolio_id_idx" ON "payload_locked_documents_rels" USING btree ("portfolio_id");
  CREATE INDEX "payload_locked_documents_rels_avaliacoes_id_idx" ON "payload_locked_documents_rels" USING btree ("avaliacoes_id");
  CREATE INDEX "payload_locked_documents_rels_diagnosticos_id_idx" ON "payload_locked_documents_rels" USING btree ("diagnosticos_id");`)
}

// O DROP TABLE ... CASCADE já remove as chaves e índices que apontam para essas tabelas;
// o IF EXISTS evita que o rollback falhe ao tentar removê-los outra vez.
export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "profissionais_competencias" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "profissionais_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "media" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "media_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "marcacoes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "marcacoes_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "portfolio" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "portfolio_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "avaliacoes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "diagnosticos_causas_provaveis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "diagnosticos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "diagnosticos_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "profissionais_competencias" CASCADE;
  DROP TABLE "profissionais_rels" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_rels" CASCADE;
  DROP TABLE "marcacoes" CASCADE;
  DROP TABLE "marcacoes_rels" CASCADE;
  DROP TABLE "portfolio" CASCADE;
  DROP TABLE "portfolio_rels" CASCADE;
  DROP TABLE "avaliacoes" CASCADE;
  DROP TABLE "diagnosticos_causas_provaveis" CASCADE;
  DROP TABLE "diagnosticos" CASCADE;
  DROP TABLE "diagnosticos_rels" CASCADE;
  ALTER TABLE "clientes" DROP CONSTRAINT IF EXISTS "clientes_foto_perfil_id_media_id_fk";
  
  ALTER TABLE "profissionais" DROP CONSTRAINT IF EXISTS "profissionais_foto_perfil_id_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_media_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_marcacoes_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_portfolio_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_avaliacoes_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_diagnosticos_fk";
  
  DROP INDEX IF EXISTS "clientes_foto_perfil_idx";
  DROP INDEX IF EXISTS "profissionais_foto_perfil_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_media_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_marcacoes_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_portfolio_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_avaliacoes_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_diagnosticos_id_idx";
  ALTER TABLE "clientes" DROP COLUMN "telemovel";
  ALTER TABLE "clientes" DROP COLUMN "data_nascimento";
  ALTER TABLE "clientes" DROP COLUMN "nacionalidade";
  ALTER TABLE "clientes" DROP COLUMN "localidade";
  ALTER TABLE "clientes" DROP COLUMN "morada";
  ALTER TABLE "clientes" DROP COLUMN "codigo_postal";
  ALTER TABLE "clientes" DROP COLUMN "foto_perfil_id";
  ALTER TABLE "profissionais" DROP COLUMN "telemovel";
  ALTER TABLE "profissionais" DROP COLUMN "data_nascimento";
  ALTER TABLE "profissionais" DROP COLUMN "nacionalidade";
  ALTER TABLE "profissionais" DROP COLUMN "localizacao";
  ALTER TABLE "profissionais" DROP COLUMN "foto_perfil_id";
  ALTER TABLE "profissionais" DROP COLUMN "titular";
  ALTER TABLE "profissionais" DROP COLUMN "nif";
  ALTER TABLE "profissionais" DROP COLUMN "email_profissional";
  ALTER TABLE "profissionais" DROP COLUMN "area_trabalho";
  ALTER TABLE "profissionais" DROP COLUMN "especialidade";
  ALTER TABLE "profissionais" DROP COLUMN "raio_deslocacao_km";
  ALTER TABLE "profissionais" DROP COLUMN "area_servico";
  ALTER TABLE "profissionais" DROP COLUMN "morada";
  ALTER TABLE "profissionais" DROP COLUMN "numero_andar";
  ALTER TABLE "profissionais" DROP COLUMN "numero_porta";
  ALTER TABLE "profissionais" DROP COLUMN "codigo_postal";
  ALTER TABLE "profissionais" DROP COLUMN "verificado";
  ALTER TABLE "profissionais" DROP COLUMN "classificacao_media";
  ALTER TABLE "profissionais" DROP COLUMN "total_avaliacoes";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "media_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "marcacoes_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "portfolio_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "avaliacoes_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "diagnosticos_id";
  DROP TYPE "public"."enum_profissionais_area_trabalho";
  DROP TYPE "public"."enum_marcacoes_estado";
  DROP TYPE "public"."enum_diagnosticos_area";
  DROP TYPE "public"."enum_diagnosticos_urgencia";`)
}

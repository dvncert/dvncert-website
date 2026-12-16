CREATE TABLE "crm_mutabakatlar" (
	"id" serial PRIMARY KEY NOT NULL,
	"cari_id" integer NOT NULL,
	"token" varchar(64) NOT NULL,
	"durum" varchar(12) NOT NULL,
	"ekstre" jsonb NOT NULL,
	"alici" text NOT NULL,
	"gonderen" varchar(160),
	"goruntulenme" timestamp with time zone,
	"yanit_tarihi" timestamp with time zone,
	"yanitlayan" varchar(160),
	"yanit_gorev" varchar(160),
	"yanit_notu" text,
	"incelenme" timestamp with time zone,
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_mutabakatlar_token_unique" UNIQUE("token")
);
--> statement-breakpoint
ALTER TABLE "crm_bildirimler" ADD COLUMN "cari_id" integer;--> statement-breakpoint
ALTER TABLE "crm_evraklar" ADD COLUMN "eposta_tarihi" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "crm_evraklar" ADD COLUMN "eposta_alici" text;--> statement-breakpoint
ALTER TABLE "crm_mutabakatlar" ADD CONSTRAINT "crm_mutabakatlar_cari_id_crm_cariler_id_fk" FOREIGN KEY ("cari_id") REFERENCES "public"."crm_cariler"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "crm_mutabakatlar_cari_idx" ON "crm_mutabakatlar" USING btree ("cari_id");--> statement-breakpoint
ALTER TABLE "crm_bildirimler" ADD CONSTRAINT "crm_bildirimler_cari_id_crm_cariler_id_fk" FOREIGN KEY ("cari_id") REFERENCES "public"."crm_cariler"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- Bu özellikten önce yüklenmiş sertifikalar yapılacaklara düşmesin.
UPDATE "crm_evraklar" SET "eposta_tarihi" = "olusturulma" WHERE "tur" = 'belge' AND "olusturulma" < '2026-12-16 00:00:00+03';

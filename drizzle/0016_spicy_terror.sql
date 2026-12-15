CREATE TABLE "crm_teklifler" (
	"id" serial PRIMARY KEY NOT NULL,
	"no" varchar(30) NOT NULL,
	"revizyon" integer DEFAULT 0 NOT NULL,
	"musteri_id" integer NOT NULL,
	"tur" varchar(12) NOT NULL,
	"durum" varchar(12) DEFAULT 'taslak' NOT NULL,
	"tarih" varchar(10) NOT NULL,
	"gecerlilik" varchar(10) NOT NULL,
	"kalemler" jsonb NOT NULL,
	"detay" jsonb NOT NULL,
	"iskonto" numeric(5, 2) DEFAULT '0' NOT NULL,
	"kdv_orani" integer DEFAULT 20 NOT NULL,
	"odeme" text,
	"sartlar" text,
	"hazirlayan" varchar(160),
	"token" varchar(64) NOT NULL,
	"gonderim_tarihi" timestamp with time zone,
	"yanit_tarihi" timestamp with time zone,
	"yanitlayan" varchar(160),
	"yanit_gorev" varchar(160),
	"yanit_notu" text,
	"islenme" timestamp with time zone,
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL,
	"guncellenme" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_teklifler_no_unique" UNIQUE("no"),
	CONSTRAINT "crm_teklifler_token_unique" UNIQUE("token")
);
--> statement-breakpoint
ALTER TABLE "crm_bildirimler" ADD COLUMN "teklif_id" integer;--> statement-breakpoint
ALTER TABLE "crm_teklifler" ADD CONSTRAINT "crm_teklifler_musteri_id_crm_cariler_id_fk" FOREIGN KEY ("musteri_id") REFERENCES "public"."crm_cariler"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "crm_teklifler_musteri_idx" ON "crm_teklifler" USING btree ("musteri_id");--> statement-breakpoint
ALTER TABLE "crm_bildirimler" ADD CONSTRAINT "crm_bildirimler_teklif_id_crm_teklifler_id_fk" FOREIGN KEY ("teklif_id") REFERENCES "public"."crm_teklifler"("id") ON DELETE set null ON UPDATE no action;
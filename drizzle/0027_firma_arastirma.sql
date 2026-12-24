CREATE TABLE "crm_aday_calismalari" (
	"id" serial PRIMARY KEY NOT NULL,
	"gun" varchar(10) NOT NULL,
	"tur" varchar(10) NOT NULL,
	"sonuc" text NOT NULL,
	"basarili" boolean NOT NULL,
	"maliyet" numeric(10, 4) DEFAULT '0' NOT NULL,
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_adaylar" (
	"id" serial PRIMARY KEY NOT NULL,
	"alan_adi" varchar(255) NOT NULL,
	"web" text NOT NULL,
	"unvan" text NOT NULL,
	"adres" text,
	"email" varchar(255),
	"telefon" varchar(60),
	"sektor" text,
	"urunler" text,
	"belgeler" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"oneriler" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"iletisim_kaynagi" text,
	"durum" varchar(14) DEFAULT 'sirada' NOT NULL,
	"eleme_nedeni" text,
	"deneme" integer DEFAULT 0 NOT NULL,
	"arastirma_gunu" varchar(10),
	"yazilma_tarihi" timestamp with time zone,
	"yazilan_adres" varchar(255),
	"cari_id" integer,
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL,
	"guncellenme" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_adaylar_alan_adi_unique" UNIQUE("alan_adi")
);
--> statement-breakpoint
ALTER TABLE "crm_adaylar" ADD CONSTRAINT "crm_adaylar_cari_id_crm_cariler_id_fk" FOREIGN KEY ("cari_id") REFERENCES "public"."crm_cariler"("id") ON DELETE set null ON UPDATE no action;
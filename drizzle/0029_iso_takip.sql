CREATE TABLE "crm_iso_durum" (
	"id" integer PRIMARY KEY NOT NULL,
	"veri_tarihi" varchar(40) NOT NULL,
	"dosyalar" "bytea" NOT NULL,
	"kontrol" timestamp with time zone,
	"hata" text DEFAULT '' NOT NULL,
	"rapor_gunu" varchar(10) DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_iso_olaylar" (
	"id" serial PRIMARY KEY NOT NULL,
	"gun" varchar(10) NOT NULL,
	"kaynak" varchar(60) NOT NULL,
	"baslik" text NOT NULL,
	"metin" text NOT NULL,
	"url" text NOT NULL,
	"anahtar" text NOT NULL,
	"oncelikli" boolean DEFAULT false NOT NULL,
	"bildirildi" boolean DEFAULT false NOT NULL,
	CONSTRAINT "crm_iso_olaylar_anahtar_unique" UNIQUE("anahtar")
);
--> statement-breakpoint
CREATE TABLE "crm_iso_standartlar" (
	"proje" integer PRIMARY KEY NOT NULL,
	"dosya" varchar(160) NOT NULL,
	"kod" varchar(120) NOT NULL,
	"baslik" text NOT NULL,
	"komite" varchar(60) NOT NULL,
	"asama" varchar(4) NOT NULL,
	"yayin" varchar(10) DEFAULT '' NOT NULL,
	"guncellenme" timestamp with time zone DEFAULT now() NOT NULL
);

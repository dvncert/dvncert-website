CREATE TABLE "crm_faturalar" (
	"parasut_id" varchar(30) PRIMARY KEY NOT NULL,
	"parasut_cari_id" varchar(30) NOT NULL,
	"no" varchar(60),
	"aciklama" text DEFAULT '' NOT NULL,
	"tarih" varchar(10) NOT NULL,
	"vade" varchar(10),
	"para_birimi" varchar(3) DEFAULT 'TRL' NOT NULL,
	"matrah" numeric(14, 2) NOT NULL,
	"kdv" numeric(14, 2) NOT NULL,
	"toplam" numeric(14, 2) NOT NULL,
	"kalan" numeric(14, 2) NOT NULL,
	"odemeler" jsonb NOT NULL,
	"e_belge" varchar(60),
	"evrak_id" integer,
	"pdf_denemesi" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "crm_parasut_cariler" (
	"parasut_id" varchar(30) PRIMARY KEY NOT NULL,
	"ad" text NOT NULL,
	"vergi_dairesi" varchar(120),
	"vergi_no" varchar(20),
	"email" text,
	"telefon" varchar(40),
	"adres" text,
	"otomatik" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "crm_cariler" ADD COLUMN "parasut_id" varchar(30);--> statement-breakpoint
ALTER TABLE "crm_faturalar" ADD CONSTRAINT "crm_faturalar_parasut_cari_id_crm_parasut_cariler_parasut_id_fk" FOREIGN KEY ("parasut_cari_id") REFERENCES "public"."crm_parasut_cariler"("parasut_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_faturalar" ADD CONSTRAINT "crm_faturalar_evrak_id_crm_evraklar_id_fk" FOREIGN KEY ("evrak_id") REFERENCES "public"."crm_evraklar"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "crm_faturalar_cari_idx" ON "crm_faturalar" USING btree ("parasut_cari_id");--> statement-breakpoint
ALTER TABLE "crm_cariler" ADD CONSTRAINT "crm_cariler_parasut_id_unique" UNIQUE("parasut_id");
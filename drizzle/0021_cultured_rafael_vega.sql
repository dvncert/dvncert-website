CREATE TABLE "crm_fatura_kesimleri" (
	"id" serial PRIMARY KEY NOT NULL,
	"cari_id" integer NOT NULL,
	"anahtar" varchar(36) NOT NULL,
	"durum" varchar(12) DEFAULT 'suruyor' NOT NULL,
	"tarih" varchar(10) NOT NULL,
	"vade" varchar(10) NOT NULL,
	"aciklama" text NOT NULL,
	"matrah" numeric(14, 2) NOT NULL,
	"kdv_orani" integer NOT NULL,
	"il" varchar(60) NOT NULL,
	"ilce" varchar(60) NOT NULL,
	"urun_id" varchar(30),
	"senaryo" varchar(12) NOT NULL,
	"parasut_id" varchar(30),
	"resmi_denemesi" timestamp with time zone,
	"is_no" varchar(60),
	"hata" text,
	"kilit" timestamp with time zone,
	"olusturan" varchar(160),
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_fatura_kesimleri_anahtar_unique" UNIQUE("anahtar")
);
--> statement-breakpoint
ALTER TABLE "crm_faturalar" ADD COLUMN "eposta_tarihi" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "crm_faturalar" ADD COLUMN "eposta_alici" text;--> statement-breakpoint
ALTER TABLE "crm_gozetimler" ADD COLUMN "fatura_kesim_id" integer;--> statement-breakpoint
ALTER TABLE "crm_isler" ADD COLUMN "fatura_kesim_id" integer;--> statement-breakpoint
ALTER TABLE "crm_teklifler" ADD COLUMN "fatura_bildirimi" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "crm_teklifler" ADD COLUMN "fatura_kesim_id" integer;--> statement-breakpoint
ALTER TABLE "crm_fatura_kesimleri" ADD CONSTRAINT "crm_fatura_kesimleri_cari_id_crm_cariler_id_fk" FOREIGN KEY ("cari_id") REFERENCES "public"."crm_cariler"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "crm_fatura_kesimleri_cari_idx" ON "crm_fatura_kesimleri" USING btree ("cari_id");--> statement-breakpoint
ALTER TABLE "crm_gozetimler" ADD CONSTRAINT "crm_gozetimler_fatura_kesim_id_crm_fatura_kesimleri_id_fk" FOREIGN KEY ("fatura_kesim_id") REFERENCES "public"."crm_fatura_kesimleri"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_isler" ADD CONSTRAINT "crm_isler_fatura_kesim_id_crm_fatura_kesimleri_id_fk" FOREIGN KEY ("fatura_kesim_id") REFERENCES "public"."crm_fatura_kesimleri"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_teklifler" ADD CONSTRAINT "crm_teklifler_fatura_kesim_id_crm_fatura_kesimleri_id_fk" FOREIGN KEY ("fatura_kesim_id") REFERENCES "public"."crm_fatura_kesimleri"("id") ON DELETE set null ON UPDATE no action;
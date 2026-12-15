CREATE TABLE "crm_bildirimler" (
	"id" serial PRIMARY KEY NOT NULL,
	"is_id" integer,
	"tur" varchar(12) NOT NULL,
	"alici" text NOT NULL,
	"konu" text NOT NULL,
	"basarili" boolean NOT NULL,
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_cari_hareketleri" (
	"id" serial PRIMARY KEY NOT NULL,
	"cari_id" integer NOT NULL,
	"is_id" integer,
	"tur" varchar(12) NOT NULL,
	"tarih" varchar(10) NOT NULL,
	"aciklama" text DEFAULT '' NOT NULL,
	"matrah" numeric(14, 2) NOT NULL,
	"kdv" numeric(14, 2) DEFAULT '0' NOT NULL,
	"toplam" numeric(14, 2) NOT NULL,
	"kaynak" varchar(60),
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_cari_hareketleri_kaynak_unique" UNIQUE("kaynak")
);
--> statement-breakpoint
CREATE TABLE "crm_cariler" (
	"id" serial PRIMARY KEY NOT NULL,
	"tip" varchar(12) NOT NULL,
	"unvan" text NOT NULL,
	"vergi_dairesi" varchar(120),
	"vergi_no" varchar(11),
	"yetkili" varchar(160),
	"telefon" varchar(40),
	"email" varchar(255),
	"adres" text,
	"iban" varchar(40),
	"notlar" text,
	"aktif" boolean DEFAULT true NOT NULL,
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL,
	"guncellenme" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_evrak_parcalari" (
	"evrak_id" integer NOT NULL,
	"sira" integer NOT NULL,
	"veri" "bytea" NOT NULL,
	CONSTRAINT "crm_evrak_parcalari_evrak_id_sira_pk" PRIMARY KEY("evrak_id","sira")
);
--> statement-breakpoint
CREATE TABLE "crm_evraklar" (
	"id" serial PRIMARY KEY NOT NULL,
	"cari_id" integer NOT NULL,
	"is_id" integer,
	"gozetim_id" integer,
	"tur" varchar(20) NOT NULL,
	"ad" text NOT NULL,
	"dosya_adi" varchar(255) NOT NULL,
	"mime" varchar(120) NOT NULL,
	"boyut" integer NOT NULL,
	"tamam" boolean DEFAULT false NOT NULL,
	"yukleyen" varchar(10) NOT NULL,
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_gozetimler" (
	"id" serial PRIMARY KEY NOT NULL,
	"is_id" integer NOT NULL,
	"tur" varchar(12) NOT NULL,
	"sira" integer NOT NULL,
	"planlanan_tarih" varchar(10) NOT NULL,
	"durum" varchar(12) DEFAULT 'bekliyor' NOT NULL,
	"token" varchar(64) NOT NULL,
	"ekip_esik" integer,
	"musteri_esik" integer,
	"bildirim_tarihi" timestamp with time zone,
	"yanit_tarihi" timestamp with time zone,
	"yanit_notu" text,
	"tamamlanma_tarihi" varchar(10),
	"satis_fiyati" numeric(14, 2) DEFAULT '0' NOT NULL,
	"alis_fiyati" numeric(14, 2) DEFAULT '0' NOT NULL,
	"alis_faturali" boolean DEFAULT true NOT NULL,
	"fatura_bildirimi" timestamp with time zone,
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_gozetimler_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "crm_isler" (
	"id" serial PRIMARY KEY NOT NULL,
	"musteri_id" integer NOT NULL,
	"tedarikci_id" integer,
	"standart" text NOT NULL,
	"akreditasyon" varchar(80) DEFAULT '' NOT NULL,
	"kapsam" text,
	"durum" varchar(12) DEFAULT 'acik' NOT NULL,
	"satis_fiyati" numeric(14, 2) DEFAULT '0' NOT NULL,
	"alis_fiyati" numeric(14, 2) DEFAULT '0' NOT NULL,
	"alis_faturali" boolean DEFAULT true NOT NULL,
	"kdv_orani" integer DEFAULT 20 NOT NULL,
	"belge_kurulusu" text,
	"belge_no" varchar(80),
	"belge_tarihi" varchar(10),
	"gecerlilik_tarihi" varchar(10),
	"notlar" text,
	"fatura_bildirimi" timestamp with time zone,
	"olusturulma" timestamp with time zone DEFAULT now() NOT NULL,
	"guncellenme" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_tedarikci_urunleri" (
	"id" serial PRIMARY KEY NOT NULL,
	"tedarikci_id" integer NOT NULL,
	"ad" text NOT NULL,
	"akreditasyon" varchar(80) DEFAULT '' NOT NULL,
	"fiyat" numeric(14, 2) NOT NULL,
	"aktif" boolean DEFAULT true NOT NULL,
	"guncellenme" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "crm_bildirimler" ADD CONSTRAINT "crm_bildirimler_is_id_crm_isler_id_fk" FOREIGN KEY ("is_id") REFERENCES "public"."crm_isler"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_cari_hareketleri" ADD CONSTRAINT "crm_cari_hareketleri_cari_id_crm_cariler_id_fk" FOREIGN KEY ("cari_id") REFERENCES "public"."crm_cariler"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_cari_hareketleri" ADD CONSTRAINT "crm_cari_hareketleri_is_id_crm_isler_id_fk" FOREIGN KEY ("is_id") REFERENCES "public"."crm_isler"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_evrak_parcalari" ADD CONSTRAINT "crm_evrak_parcalari_evrak_id_crm_evraklar_id_fk" FOREIGN KEY ("evrak_id") REFERENCES "public"."crm_evraklar"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_evraklar" ADD CONSTRAINT "crm_evraklar_cari_id_crm_cariler_id_fk" FOREIGN KEY ("cari_id") REFERENCES "public"."crm_cariler"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_evraklar" ADD CONSTRAINT "crm_evraklar_is_id_crm_isler_id_fk" FOREIGN KEY ("is_id") REFERENCES "public"."crm_isler"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_evraklar" ADD CONSTRAINT "crm_evraklar_gozetim_id_crm_gozetimler_id_fk" FOREIGN KEY ("gozetim_id") REFERENCES "public"."crm_gozetimler"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_gozetimler" ADD CONSTRAINT "crm_gozetimler_is_id_crm_isler_id_fk" FOREIGN KEY ("is_id") REFERENCES "public"."crm_isler"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_isler" ADD CONSTRAINT "crm_isler_musteri_id_crm_cariler_id_fk" FOREIGN KEY ("musteri_id") REFERENCES "public"."crm_cariler"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_isler" ADD CONSTRAINT "crm_isler_tedarikci_id_crm_cariler_id_fk" FOREIGN KEY ("tedarikci_id") REFERENCES "public"."crm_cariler"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_tedarikci_urunleri" ADD CONSTRAINT "crm_tedarikci_urunleri_tedarikci_id_crm_cariler_id_fk" FOREIGN KEY ("tedarikci_id") REFERENCES "public"."crm_cariler"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "crm_cari_hareketleri_cari_idx" ON "crm_cari_hareketleri" USING btree ("cari_id");--> statement-breakpoint
CREATE INDEX "crm_evraklar_cari_idx" ON "crm_evraklar" USING btree ("cari_id");--> statement-breakpoint
CREATE INDEX "crm_gozetimler_is_idx" ON "crm_gozetimler" USING btree ("is_id");--> statement-breakpoint
CREATE INDEX "crm_gozetimler_tarih_idx" ON "crm_gozetimler" USING btree ("planlanan_tarih");--> statement-breakpoint
CREATE INDEX "crm_isler_musteri_idx" ON "crm_isler" USING btree ("musteri_id");--> statement-breakpoint
CREATE INDEX "crm_isler_tedarikci_idx" ON "crm_isler" USING btree ("tedarikci_id");
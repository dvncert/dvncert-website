CREATE TABLE "basvuru_dosyalari" (
	"id" serial PRIMARY KEY NOT NULL,
	"basvuru_id" integer,
	"anahtar" varchar(64),
	"ad" text NOT NULL,
	"urun" text,
	"boyut" integer NOT NULL,
	"veri" "bytea" NOT NULL,
	"ip" varchar(45) NOT NULL,
	"tarih" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "basvuru_dosyalari_anahtar_unique" UNIQUE("anahtar")
);
--> statement-breakpoint
ALTER TABLE "basvuru_dosyalari" ADD CONSTRAINT "basvuru_dosyalari_basvuru_id_form_gonderileri_id_fk" FOREIGN KEY ("basvuru_id") REFERENCES "public"."form_gonderileri"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "basvuru_dosya_form_idx" ON "basvuru_dosyalari" USING btree ("basvuru_id");--> statement-breakpoint
CREATE INDEX "basvuru_dosya_ip_idx" ON "basvuru_dosyalari" USING btree ("ip","tarih");
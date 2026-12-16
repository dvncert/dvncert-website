ALTER TABLE "crm_cariler" ADD COLUMN "danisman_id" integer;--> statement-breakpoint
ALTER TABLE "crm_isler" ADD COLUMN "fatura_cari_id" integer;--> statement-breakpoint
ALTER TABLE "crm_cariler" ADD CONSTRAINT "crm_cariler_danisman_id_crm_cariler_id_fk" FOREIGN KEY ("danisman_id") REFERENCES "public"."crm_cariler"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_isler" ADD CONSTRAINT "crm_isler_fatura_cari_id_crm_cariler_id_fk" FOREIGN KEY ("fatura_cari_id") REFERENCES "public"."crm_cariler"("id") ON DELETE no action ON UPDATE no action;
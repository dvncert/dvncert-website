ALTER TABLE "crm_gozetimler" ADD COLUMN "tedarikci_id" integer;--> statement-breakpoint
ALTER TABLE "crm_gozetimler" ADD COLUMN "akreditasyon" varchar(80);--> statement-breakpoint
ALTER TABLE "crm_gozetimler" ADD COLUMN "is_emri_tarihi" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "crm_gozetimler" ADD CONSTRAINT "crm_gozetimler_tedarikci_id_crm_cariler_id_fk" FOREIGN KEY ("tedarikci_id") REFERENCES "public"."crm_cariler"("id") ON DELETE no action ON UPDATE no action;
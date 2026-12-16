ALTER TABLE "crm_bildirimler" ADD COLUMN "saglayici_id" varchar(80);--> statement-breakpoint
ALTER TABLE "crm_bildirimler" ADD COLUMN "teslim" varchar(12);--> statement-breakpoint
ALTER TABLE "crm_bildirimler" ADD COLUMN "teslim_tarihi" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "crm_evraklar" ADD COLUMN "teklif_id" integer;--> statement-breakpoint
ALTER TABLE "crm_teklifler" ADD COLUMN "goruntulenme" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "crm_teklifler" ADD COLUMN "hatirlatma" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "crm_teklifler" ADD COLUMN "evrak_bildirimi" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "crm_evraklar" ADD CONSTRAINT "crm_evraklar_teklif_id_crm_teklifler_id_fk" FOREIGN KEY ("teklif_id") REFERENCES "public"."crm_teklifler"("id") ON DELETE set null ON UPDATE no action;
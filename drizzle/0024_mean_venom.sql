ALTER TABLE "crm_bildirimler" ADD COLUMN "kanal" varchar(10) DEFAULT 'eposta' NOT NULL;--> statement-breakpoint
ALTER TABLE "crm_cariler" ADD COLUMN "whatsapp" varchar(40);
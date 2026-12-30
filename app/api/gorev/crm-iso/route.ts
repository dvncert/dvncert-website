import { handleSchedule } from "@vercel/schedules";
import { isoGunluk } from "@/lib/crm/iso-takip";

export const maxDuration = 300;

/** Vercel Schedules tarafından 08.15 ve 12.15'te (İstanbul) çağrılır; günde bir rapor gider, 12.15 yalnızca sabah raporu gitmediyse gönderir. */
export const POST = handleSchedule(async () => {
  await isoGunluk();
});

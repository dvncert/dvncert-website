import { handleSchedule } from "@vercel/schedules";
import { gunlukHatirlatma } from "@/lib/crm/hatirlatma";

/** Vercel Schedules tarafından her gün 09.00'da (İstanbul) çağrılır — bkz. vercel.json. */
export const POST = handleSchedule(async () => {
  console.log("crm-hatirlatma", await gunlukHatirlatma());
});

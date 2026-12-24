import { handleSchedule } from "@vercel/schedules";
import { adayAyarlari, ajanHazir, gununAdaylari } from "@/lib/crm/aday";
import { raporHakki, raporKaydet, raporUyarisi } from "@/lib/crm/aday-arastirma";
import { adayRaporBildir } from "@/lib/crm/bildirim";
import { bugun } from "@/lib/crm/hesap";

export const maxDuration = 60;

/** Vercel Schedules tarafından her gün 08.00'de (İstanbul) çağrılır (bkz. vercel.json). */
export const POST = handleSchedule(async () => {
  const gun = bugun();
  if (!ajanHazir() || !(await adayAyarlari()).acik || !(await raporHakki(gun))) return;
  await raporKaydet(gun, await adayRaporBildir(gun, await gununAdaylari(gun), await raporUyarisi(gun)));
});

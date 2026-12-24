import { handleSchedule } from "@vercel/schedules";
import { adayAyarlari, ajanHazir, gununAdaylari } from "@/lib/crm/aday";
import { raporHakki, raporKaydet, raporUyarisi } from "@/lib/crm/aday-arastirma";
import { adayRaporBildir } from "@/lib/crm/bildirim";
import { bugun } from "@/lib/crm/hesap";

export const maxDuration = 60;

/** Vercel Schedules tarafından 08.00 ve 23.00'te (İstanbul) çağrılır; günde bir rapor gider, 23.00 yalnızca sabah raporu gitmediyse gönderir. */
export const POST = handleSchedule(async () => {
  const gun = bugun();
  const a = await adayAyarlari();
  if (!ajanHazir(a.yontem) || !a.acik || !(await raporHakki(gun))) return;
  await raporKaydet(gun, await adayRaporBildir(gun, await gununAdaylari(gun), await raporUyarisi(gun)));
});

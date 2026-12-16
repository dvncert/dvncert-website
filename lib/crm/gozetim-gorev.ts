import "server-only";
import { and, lte, ne } from "drizzle-orm";
import { crmGozetimler } from "@/lib/db/schema";
import { dogrudanTedarikci, gozetimTeklifleri } from "./gozetim";
import { bugun, GOZETIM_GORUNME, gunFarki } from "./hesap";
import { gozetimListesi, gunEkle } from "./veri";

export type GozetimGorevi = {
  musteriId: number; unvan: string; standartlar: string[]; isId: number;
  kalan: number;
  /** "12 gün kaldı", "tarihi bugün", "3 gün geçti" */
  sure: string;
  /** Tedarikçi doğrudan yürütüyor; müşteriye biz yazmayız. */
  dogrudan: boolean;
  bildirildi: boolean;
  teklif: { id: number; no: string; durum: string } | null;
};

/** Tarihine 90 günden az kalan, yanıtlanmamış gözetimler; müşteri ve bildirim başına tek satır, en yakını önce. */
export async function gozetimGorevleri(): Promise<GozetimGorevi[]> {
  const gun = bugun();
  const [liste, teklifler] = await Promise.all([gozetimListesi(and(ne(crmGozetimler.durum, "tamamlandi"), lte(crmGozetimler.planlananTarih, gunEkle(gun, GOZETIM_GORUNME)))), gozetimTeklifleri()]);
  const m = new Map<string, GozetimGorevi>();
  for (const { g, is, musteri } of liste) {
    const teklif = teklifler.get(g.id) ?? null, dogrudan = dogrudanTedarikci(is), bildirildi = g.durum === "bildirildi";
    if (g.durum === "onaylandi" || g.durum === "reddedildi") continue;
    const k = [musteri.id, teklif?.id ?? "", dogrudan, bildirildi].join(":"), eski = m.get(k);
    if (eski) {
      eski.standartlar.push(is.standart);
      continue;
    }
    const kalan = gunFarki(gun, g.planlananTarih);
    m.set(k, { musteriId: musteri.id, unvan: musteri.unvan, standartlar: [is.standart], isId: is.id, kalan, sure: kalan < 0 ? `${-kalan} gün geçti` : kalan === 0 ? "tarihi bugün" : `${kalan} gün kaldı`, dogrudan, bildirildi, teklif });
  }
  return [...m.values()];
}

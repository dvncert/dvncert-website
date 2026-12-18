import "server-only";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler, crmGozetimler, crmTeklifler } from "@/lib/db/schema";
import { ayEkle, bugun, dbKurus, gozetimVadesi, kdvHesapla } from "./hesap";
import { teklifDurumu } from "./teklif";

/** Henüz tamamlanmamış, gelire dönmesi beklenen yazılar. */
const BEKLENEN = ["onaylandi", "inceleme", "evrak", "gonderildi"] as const;
export const GELIR_SATIRLARI = [...BEKLENEN, "suredoldu", "taslak", "islendi", "reddedildi"] as const;
export type GelirKodu = (typeof GELIR_SATIRLARI)[number];
export type GelirToplami = { yazi: number; firma: number; matrah: number; kdv: number; toplam: number; alis: number; maliyetsiz: number };
type Parca = { kod: GelirKodu; yaziId: number; musteriId: number; matrah: number; kdv: number; toplam: number; alis: number; maliyetsiz: number };

const topla = (liste: Parca[]): GelirToplami => {
  const t = (f: (p: Parca) => number) => liste.reduce((s, p) => s + f(p), 0);
  return {
    yazi: new Set(liste.map((p) => p.yaziId)).size, firma: new Set(liste.map((p) => p.musteriId)).size,
    matrah: t((p) => p.matrah), kdv: t((p) => p.kdv), toplam: t((p) => p.toplam), alis: t((p) => p.alis), maliyetsiz: t((p) => p.maliyetsiz),
  };
};

/**
 * Gözetim yazılarının gelir özeti (kuruş). Yazı, belge belge sayılır: yalnızca bir belgesi tamamlanan yazının
 * o belgesi gerçekleşene, kalanı beklenene girer. Gerçekleşen ve onaylanmayan yazılar içinde bulunulan yıla aittir.
 */
export async function gozetimGelirleri() {
  const gun = bugun(), yil = gun.slice(0, 4), ilkAy = ayEkle(gun.slice(0, 7), -5);
  const yazilar = await db.select({ t: crmTeklifler, unvan: crmCariler.unvan }).from(crmTeklifler).innerJoin(crmCariler, eq(crmTeklifler.musteriId, crmCariler.id)).where(eq(crmTeklifler.tur, "gozetim"));
  const idler = yazilar.flatMap(({ t }) => t.kalemler.flatMap((k) => (k.gozetimId ? [k.gozetimId] : [])));
  const kayitlar = new Map(idler.length ? (await db.select().from(crmGozetimler).where(inArray(crmGozetimler.id, idler))).map((g) => [g.id, g]) : []);

  const aylar = Array.from({ length: 12 }, (_, i) => ({ ay: ayEkle(ilkAy, i), a: 0, b: 0 }));
  const parcalar: Parca[] = [];
  const odemeler: { id: number; no: string; musteri: string; toplam: number; vade: string; durum: string }[] = [];
  let grafikDisi = 0;
  for (const { t, unvan } of yazilar) {
    const durum = teklifDurumu(t) as GelirKodu;
    const gruplar = new Map<GelirKodu, { matrah: number; alis: number; maliyetsiz: number }>();
    for (const k of t.kalemler) {
      const g = k.gozetimId ? kayitlar.get(k.gozetimId) : undefined;
      // Süresi dolan ya da onaylanmayan yazının belgesi başka yazıyla tamamlanmış olabilir; o gelir buraya yazılmaz.
      const bitti = durum === "islendi" || (durum === "onaylandi" && g?.durum === "tamamlandi");
      const kod: GelirKodu = bitti ? "islendi" : durum;
      // Yenilemenin tutarı yeni işe taşındığı için gözetim kaydında sıfırdır; yazıdaki tutar geçerlidir.
      const kayitli = bitti && g?.durum === "tamamlandi" && g.tur === "gozetim";
      const matrah = kayitli ? dbKurus(g.satisFiyati) : k.fiyat, alis = kayitli ? dbKurus(g.alisFiyati) : (k.alis ?? 0);
      const tarih = bitti ? (g?.tamamlanmaTarihi ?? t.tarih) : (g?.planlananTarih ?? k.planlanan ?? t.gecerlilik);
      if (bitti || (BEKLENEN as readonly string[]).includes(kod)) {
        const ay = aylar.find((x) => x.ay === tarih.slice(0, 7));
        if (ay) ay[bitti ? "a" : "b"] += matrah;
        else if (!bitti) grafikDisi += matrah;
      }
      if (bitti && !tarih.startsWith(yil)) continue;
      if (kod === "reddedildi" && !(t.yanitTarihi?.toISOString() ?? t.tarih).startsWith(yil)) continue;
      const x = gruplar.get(kod) ?? { matrah: 0, alis: 0, maliyetsiz: 0 };
      gruplar.set(kod, { matrah: x.matrah + matrah, alis: x.alis + alis, maliyetsiz: x.maliyetsiz + (!kayitli && k.alis === undefined ? 1 : 0) });
    }
    for (const [kod, x] of gruplar) {
      const h = kdvHesapla(x.matrah, t.kdvOrani);
      parcalar.push({ kod, yaziId: t.id, musteriId: t.musteriId, alis: x.alis, maliyetsiz: x.maliyetsiz, matrah: h.matrah, kdv: h.kdv, toplam: h.toplam });
      if ((BEKLENEN as readonly string[]).includes(kod)) odemeler.push({ id: t.id, no: t.no, musteri: unvan, toplam: h.toplam, vade: gozetimVadesi(t.tarih), durum: kod });
    }
  }
  return {
    yil, aylar, grafikDisi,
    satirlar: GELIR_SATIRLARI.map((kod) => ({ kod, ...topla(parcalar.filter((p) => p.kod === kod)) })),
    beklenen: topla(parcalar.filter((p) => (BEKLENEN as readonly string[]).includes(p.kod))),
    kesin: topla(parcalar.filter((p) => ["onaylandi", "inceleme", "evrak"].includes(p.kod))),
    odemeler: odemeler.sort((a, b) => a.vade.localeCompare(b.vade)),
  };
}
export type GozetimGeliri = Awaited<ReturnType<typeof gozetimGelirleri>>;

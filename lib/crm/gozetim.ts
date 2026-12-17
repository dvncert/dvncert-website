import "server-only";
import { and, eq, inArray, isNull, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler, crmGozetimler, crmIsler, crmTeklifler } from "@/lib/db/schema";
import { faturaBildir } from "./bildirim";
import { parasutHazir } from "./fatura-kes";
import { dbKurus, gozetimAdi, kurusDb } from "./hesap";
import { teklifDurumu, type TeklifKalemi } from "./teklif";
import { cariyeIsle, gozetimListesi } from "./veri";

type Islem = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Cari = typeof crmCariler.$inferSelect;
type Is = typeof crmIsler.$inferSelect;
type Gozetim = typeof crmGozetimler.$inferSelect;

/** Tedarikçinin doğrudan yürüttüğü işte müşteriye biz yazmayız. */
export const dogrudanTedarikci = (is: Is) => is.faturaCariId !== null && is.faturaCariId === is.tedarikciId;

/** Gözetim id → onu içeren, reddedilmemiş ve tamamlanmamış gözetim teklifi. */
export async function gozetimTeklifleri(): Promise<Map<number, { id: number; no: string; durum: string }>> {
  const r = await db
    .select({ id: crmTeklifler.id, no: crmTeklifler.no, durum: crmTeklifler.durum, gecerlilik: crmTeklifler.gecerlilik, islenme: crmTeklifler.islenme, kalemler: crmTeklifler.kalemler })
    .from(crmTeklifler)
    .where(and(eq(crmTeklifler.tur, "gozetim"), ne(crmTeklifler.durum, "reddedildi"), isNull(crmTeklifler.islenme)));
  return new Map(r.flatMap((t) => t.kalemler.flatMap((k) => (k.gozetimId ? [[k.gozetimId, { id: t.id, no: t.no, durum: teklifDurumu(t) }] as const] : []))));
}

export type UygunGozetim = { id: number; bitis: string | null; standart: string; akreditasyon: string; islem: string; tarih: string; alis: number; satis: number; anlasilan: string; tedarikciId: number | null };

/** Müşterinin teklife girebilecek gözetimleri: her belgenin sıradaki işlemi, başka bir açık teklifte değilse. */
export async function uygunGozetimler(musteriId: number, teklifId?: number): Promise<UygunGozetim[]> {
  const [liste, teklifler] = await Promise.all([gozetimListesi(and(eq(crmIsler.musteriId, musteriId), ne(crmGozetimler.durum, "tamamlandi"))), gozetimTeklifleri()]);
  const gorulen = new Set<number>();
  return liste
    .filter(({ is }) => !gorulen.has(is.id) && gorulen.add(is.id))
    .filter(({ g, is }) => !dogrudanTedarikci(is) && g.durum !== "onaylandi" && (teklifler.get(g.id)?.id ?? teklifId) === teklifId)
    .map(({ g, is }) => ({
      id: g.id, bitis: is.gecerlilikTarihi, standart: is.standart, akreditasyon: is.akreditasyon, islem: gozetimAdi(g), tarih: g.planlananTarih, tedarikciId: is.tedarikciId,
      alis: dbKurus(is.alisFiyati), satis: dbKurus(is.satisFiyati),
      anlasilan: /toplam yıllık gözetim bedeli: (.+)/.exec(is.notlar ?? "")?.[1].trim() ?? "",
    }));
}

/** Seçilen gözetimlerin bilgisi formdan değil kayıttan alınır; hata metni dönebilir. */
export async function gozetimKalemleri(kalemler: TeklifKalemi[], musteriId: number, teklifId?: number): Promise<TeklifKalemi[] | string> {
  const uygun = new Map((await uygunGozetimler(musteriId, teklifId)).map((x) => [x.id, x]));
  if (!kalemler.every((k) => uygun.has(k.gozetimId!))) return "Seçilen belgelerden biri başka bir bildirimde ya da gözetimi tamamlanmış. Sayfayı yenileyin.";
  return kalemler
    .map((k) => {
      const x = uygun.get(k.gozetimId!)!;
      return { ...k, ad: x.standart, akreditasyon: x.akreditasyon, islem: x.islem, planlanan: x.tarih, belgeBitis: x.bitis, tedarikciId: x.tedarikciId };
    })
    .sort((a, b) => a.planlanan.localeCompare(b.planlanan));
}

/** Teklifin durumu gözetim kayıtlarına yansır; onayda fiyatlar da yazılır. Tamamlanmış gözetim değişmez. */
export async function gozetimlereYansit(tx: Islem, t: { tur: string; kalemler: TeklifKalemi[] }, durum: "bekliyor" | "bildirildi" | "onaylandi" | "reddedildi", not: string | null = null) {
  if (t.tur !== "gozetim") return;
  const simdi = new Date(), yanit = durum === "onaylandi" || durum === "reddedildi";
  for (const k of t.kalemler) {
    await tx
      .update(crmGozetimler)
      .set({
        durum,
        ...(durum === "bekliyor" ? { bildirimTarihi: null } : durum === "bildirildi" ? { bildirimTarihi: simdi } : {}),
        yanitTarihi: yanit ? simdi : null,
        yanitNotu: yanit ? not : null,
        ...(durum === "onaylandi" ? { satisFiyati: kurusDb(k.fiyat), alisFiyati: kurusDb(k.alis ?? 0) } : {}),
      })
      .where(and(eq(crmGozetimler.id, k.gozetimId!), ne(crmGozetimler.durum, "tamamlandi")));
  }
}

/** Müşteri bağlantısını açar; gözetim teklifiyse gözetimler bildirildi olur. Bu arada yanıtlanan ya da değişen teklife dokunmaz. */
export async function teklifiGonderildiYap(t: typeof crmTeklifler.$inferSelect) {
  await db.transaction(async (tx) => {
    const [y] = await tx
      .update(crmTeklifler)
      .set({ durum: "gonderildi", gonderimTarihi: new Date(), hatirlatma: null })
      .where(and(eq(crmTeklifler.id, t.id), eq(crmTeklifler.durum, t.durum), eq(crmTeklifler.revizyon, t.revizyon)))
      .returning({ id: crmTeklifler.id });
    if (y) await gozetimlereYansit(tx, t, "bildirildi");
  });
}

export async function teklifGozetimleri(kalemler: TeklifKalemi[]) {
  const idler = kalemler.flatMap((k) => (k.gozetimId ? [k.gozetimId] : []));
  return idler.length ? gozetimListesi(inArray(crmGozetimler.id, idler)) : [];
}

/** Onaylı gözetim teklifinin bütün gözetimleri bittiyse teklif kapanır. */
async function teklifiKapat(gozetimId: number) {
  const teklif = (await gozetimTeklifleri()).get(gozetimId);
  if (teklif?.durum !== "onaylandi") return;
  const [t] = await db.select().from(crmTeklifler).where(eq(crmTeklifler.id, teklif.id));
  if ((await teklifGozetimleri(t.kalemler)).every((x) => x.g.durum === "tamamlandi")) await db.update(crmTeklifler).set({ islenme: new Date() }).where(and(eq(crmTeklifler.id, t.id), isNull(crmTeklifler.islenme)));
}

export type GozetimSonucu = { yeniIs: number } | { mesaj: "kaydedildi" | "faturabekliyor" | "belge" | "muhasebe" };

/**
 * Gözetim: tutarlar cariye işlenir; Paraşüt bağlı değilse muhasebeye bildirilir.
 * Yenileme: aynı bilgilerle yeni bir iş açılır; tutarlar o işten yürür. Onaylanmış teklif varsa tutar oradan gelir.
 * Çift tıklamada ikinci istek hiçbir satır güncellemez ve null döner.
 */
export async function gozetimiBitir(
  { g, is, musteri }: { g: Gozetim; is: Is; musteri: Cari },
  p: { tarih: string; satis: number; satisFaturali: boolean; alis: number; alisFaturali: boolean },
): Promise<GozetimSonucu | null> {
  const bitir = and(eq(crmGozetimler.id, g.id), ne(crmGozetimler.durum, "tamamlandi"));
  if (g.tur === "yenileme") {
    const yeniIs = await db.transaction(async (tx) => {
      const [t] = await tx.update(crmGozetimler).set({ durum: "tamamlandi", tamamlanmaTarihi: p.tarih, satisFiyati: "0", alisFiyati: "0" }).where(bitir).returning({ id: crmGozetimler.id });
      if (!t) return null;
      const { musteriId, tedarikciId, faturaCariId, standart, akreditasyon, kapsam, kapsamEn, belgeKurulusu, satisFaturali, alisFaturali, kdvOrani } = is;
      const teklifli = dbKurus(g.satisFiyati) > 0;
      const [y] = await tx
        .insert(crmIsler)
        .values({
          musteriId, tedarikciId, faturaCariId, standart, akreditasyon, kapsam, kapsamEn, belgeKurulusu, satisFaturali, alisFaturali, kdvOrani,
          satisFiyati: teklifli ? g.satisFiyati : is.satisFiyati,
          alisFiyati: teklifli ? g.alisFiyati : is.alisFiyati,
          notlar: `Yenileme (önceki iş no: ${is.id})`,
        })
        .returning({ id: crmIsler.id });
      return y.id;
    });
    if (!yeniIs) return null;
    await teklifiKapat(g.id);
    return { yeniIs };
  }

  const konu = `${is.standart} ${gozetimAdi(g)}`;
  const [bitti] = await db
    .update(crmGozetimler)
    .set({ durum: "tamamlandi", tamamlanmaTarihi: p.tarih, satisFiyati: kurusDb(p.satis), satisFaturali: p.satisFaturali, alisFiyati: kurusDb(p.alis), alisFaturali: p.alisFaturali })
    .where(bitir)
    .returning({ id: crmGozetimler.id });
  if (!bitti) return null;
  const { musteriId, tedarikciId, faturaCariId, kdvOrani } = is;
  await cariyeIsle({ kaynak: `gozetim:${g.id}`, isId: is.id, musteriId, tedarikciId, faturaCariId, kdvOrani, aciklama: konu, ...p });
  await teklifiKapat(g.id);
  if (p.satis === 0 || !p.satisFaturali) return { mesaj: "kaydedildi" };
  if (await parasutHazir()) return { mesaj: "faturabekliyor" };
  const [fatura] = faturaCariId ? await db.select().from(crmCariler).where(eq(crmCariler.id, faturaCariId)) : [musteri];
  const ok = await faturaBildir({ is, musteri, fatura: fatura ?? musteri, konu, tarih: p.tarih, satis: p.satis });
  if (ok) await db.update(crmGozetimler).set({ faturaBildirimi: new Date() }).where(eq(crmGozetimler.id, g.id));
  return { mesaj: ok ? "belge" : "muhasebe" };
}

import "server-only";
import { and, eq, inArray, isNull, ne, notInArray, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariHareketleri, crmCariler, crmGozetimler, crmIsler, crmTeklifler } from "@/lib/db/schema";
import { faturaBildir } from "./bildirim";
import { parasutHazir } from "./fatura-kes";
import { dbKurus, gozetimAdi, KAPALI_GOZETIM, kurusDb } from "./hesap";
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
  const siradakiler = liste.filter(({ is }) => !gorulen.has(is.id) && gorulen.add(is.id));
  // Kapsamı farklı iki belge aynı standarttan olabilir; yazıda belge numarasıyla ayrılır.
  const ad = (is: Is) => (is.belgeNo && siradakiler.some((x) => x.is.id !== is.id && x.is.standart === is.standart && x.is.akreditasyon === is.akreditasyon) ? `${is.standart} (${is.belgeNo})` : is.standart);
  return siradakiler
    .filter(({ g, is }) => !dogrudanTedarikci(is) && g.durum !== "onaylandi" && (teklifler.get(g.id)?.id ?? teklifId) === teklifId)
    .map(({ g, is }) => ({
      id: g.id, bitis: is.gecerlilikTarihi, standart: ad(is), akreditasyon: is.akreditasyon, islem: gozetimAdi(g), tarih: g.planlananTarih, tedarikciId: is.tedarikciId,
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

/** Teklifin durumu gözetim kayıtlarına yansır; onayda fiyatlar da yazılır. Tamamlanmış ya da takipten çıkarılmış gözetim değişmez. */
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
      .where(and(eq(crmGozetimler.id, k.gozetimId!), notInArray(crmGozetimler.durum, KAPALI_GOZETIM)));
  }
  if (durum !== "onaylandi") await gozetimAlisiSil(tx, t.kalemler.flatMap((k) => (k.gozetimId ? [k.gozetimId] : [])));
}

/** İş emriyle tedarikçiye yazılan borcu geri alır; tamamlanmış gözetimin kaydına dokunmaz. */
export async function gozetimAlisiSil(tx: Islem | typeof db, idler: number[]) {
  if (!idler.length) return;
  const acik = await tx.select({ id: crmGozetimler.id }).from(crmGozetimler).where(and(inArray(crmGozetimler.id, idler), ne(crmGozetimler.durum, "tamamlandi")));
  if (acik.length) await tx.delete(crmCariHareketleri).where(inArray(crmCariHareketleri.kaynak, acik.map((g) => `gozetim:${g.id}:alis`)));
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
  const bitir = and(eq(crmGozetimler.id, g.id), notInArray(crmGozetimler.durum, KAPALI_GOZETIM));
  if (g.tur === "yenileme") {
    const yeniIs = await db.transaction(async (tx) => {
      const [t] = await tx.update(crmGozetimler).set({ durum: "tamamlandi", tamamlanmaTarihi: p.tarih, satisFiyati: "0", alisFiyati: "0" }).where(bitir).returning({ id: crmGozetimler.id });
      if (!t) return null;
      const { musteriId, faturaCariId, standart, kapsam, kapsamEn, belgeKurulusu, satisFaturali, alisFaturali, kdvOrani } = is;
      const tedarikciId = g.tedarikciId ?? is.tedarikciId, akreditasyon = g.akreditasyon ?? is.akreditasyon;
      const teklifli = dbKurus(g.satisFiyati) > 0;
      const [y] = await tx
        .insert(crmIsler)
        .values({
          musteriId, tedarikciId, faturaCariId, standart, akreditasyon, kapsam, kapsamEn, belgeKurulusu, satisFaturali, alisFaturali, kdvOrani,
          satisFiyati: teklifli ? g.satisFiyati : is.satisFiyati,
          alisFiyati: teklifli || g.isEmriTarihi ? g.alisFiyati : is.alisFiyati,
          notlar: `Yenileme (önceki iş no: ${is.id})`,
        })
        .returning({ id: crmIsler.id });
      // İş emriyle yazılan tedarikçi borcu yeni işe geçer; belge çıkınca ikinci kez yazılmaz.
      await tx.update(crmCariHareketleri).set({ kaynak: `is:${y.id}:alis`, isId: y.id }).where(eq(crmCariHareketleri.kaynak, `gozetim:${g.id}:alis`));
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
  // Gözetim başka akreditasyonla yapıldıysa belge artık onu taşır; işteki tedarikçi ilk alışa ait olduğu için değişmez.
  if (g.akreditasyon !== null && g.akreditasyon !== is.akreditasyon) await db.update(crmIsler).set({ akreditasyon: g.akreditasyon, guncellenme: new Date() }).where(eq(crmIsler.id, is.id));
  const { musteriId, faturaCariId, kdvOrani } = is, tedarikciId = g.tedarikciId ?? is.tedarikciId;
  await cariyeIsle({ kaynak: `gozetim:${g.id}`, isId: is.id, musteriId, tedarikciId, faturaCariId, kdvOrani, aciklama: konu, ...p });
  await teklifiKapat(g.id);
  if (p.satis === 0 || !p.satisFaturali) return { mesaj: "kaydedildi" };
  if (await parasutHazir()) return { mesaj: "faturabekliyor" };
  const [fatura] = faturaCariId ? await db.select().from(crmCariler).where(eq(crmCariler.id, faturaCariId)) : [musteri];
  const ok = await faturaBildir({ is, musteri, fatura: fatura ?? musteri, konu, tarih: p.tarih, satis: p.satis });
  if (ok) await db.update(crmGozetimler).set({ faturaBildirimi: new Date() }).where(eq(crmGozetimler.id, g.id));
  return { mesaj: ok ? "belge" : "muhasebe" };
}

/**
 * Firma gözetim ya da yenileme istemiyor: seçilen işlerin açık gözetimleri takipten çıkar, bunlara ait yanıtlanmamış yazılar
 * onaylanmadı olarak kapanır. Firmanın başka açık işi kalmadıysa kartı pasife alınır. Belge, fatura ve cari kayıtları değişmez.
 * Yazı onaylanmışsa ya da seçilmeyen bir belgeyi de içeriyorsa hiçbir şey değişmez ve false döner.
 */
export async function takiptenCikar(musteriId: number, isIdleri: number[], not: string): Promise<boolean> {
  return db.transaction(async (tx) => {
    const acik = await tx
      .select({ id: crmGozetimler.id, isId: crmGozetimler.isId })
      .from(crmGozetimler)
      .innerJoin(crmIsler, eq(crmGozetimler.isId, crmIsler.id))
      .where(and(eq(crmIsler.musteriId, musteriId), eq(crmIsler.durum, "belgelendi"), notInArray(crmGozetimler.durum, KAPALI_GOZETIM)));
    const cikan = new Set(acik.filter((x) => isIdleri.includes(x.isId)).map((x) => x.id));
    if (!cikan.size) return false;
    const yazilar = await tx
      .select({ id: crmTeklifler.id, tur: crmTeklifler.tur, durum: crmTeklifler.durum, kalemler: crmTeklifler.kalemler })
      .from(crmTeklifler)
      .where(and(eq(crmTeklifler.musteriId, musteriId), ne(crmTeklifler.durum, "reddedildi"), isNull(crmTeklifler.islenme)))
      .for("update");
    const kapanan = yazilar.filter((t) => t.tur === "gozetim" && t.kalemler.some((k) => cikan.has(k.gozetimId!)));
    if (kapanan.some((t) => !["taslak", "gonderildi"].includes(t.durum) || !t.kalemler.every((k) => cikan.has(k.gozetimId!)))) return false;
    const simdi = new Date();
    if (kapanan.length) await tx.update(crmTeklifler).set({ durum: "reddedildi", yanitTarihi: simdi, yanitNotu: not }).where(inArray(crmTeklifler.id, kapanan.map((t) => t.id)));
    await tx.update(crmGozetimler).set({ durum: "birakildi", yanitTarihi: simdi, yanitNotu: not }).where(inArray(crmGozetimler.id, [...cikan]));
    await gozetimAlisiSil(tx, [...cikan]);
    const acikIs = await tx.$count(crmIsler, and(or(eq(crmIsler.musteriId, musteriId), eq(crmIsler.faturaCariId, musteriId)), eq(crmIsler.durum, "acik")));
    if (acik.length === cikan.size && yazilar.length === kapanan.length && !acikIs) await tx.update(crmCariler).set({ aktif: false, guncellenme: simdi }).where(eq(crmCariler.id, musteriId));
    return true;
  });
}

/** Takipten çıkarılan firmayı geri alır; gözetimler yeniden planlandı olur. */
export async function takibeAl(musteriId: number) {
  await db.transaction(async (tx) => {
    const isler = tx.select({ id: crmIsler.id }).from(crmIsler).where(eq(crmIsler.musteriId, musteriId));
    await tx.update(crmGozetimler).set({ durum: "bekliyor", bildirimTarihi: null, yanitTarihi: null, yanitNotu: null }).where(and(inArray(crmGozetimler.isId, isler), eq(crmGozetimler.durum, "birakildi")));
    await tx.update(crmCariler).set({ aktif: true, guncellenme: new Date() }).where(eq(crmCariler.id, musteriId));
  });
}

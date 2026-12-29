import "server-only";
import { alias } from "drizzle-orm/pg-core";
import { cookies } from "next/headers";
import { and, desc, eq, gte, inArray, isNull, ne, or, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmGozetimler, crmIsler, crmCariler, crmEvraklar, crmTedarikciUrunleri, crmTeklifler } from "@/lib/db/schema";
import { egitimler } from "@/lib/egitimler";
import { farklar, gerekenler } from "./kurulus";
import { gozetimAdi, dbKurus, ZORUNLU_EVRAKLAR } from "./hesap";
import { type Alis, listeMaliyetleri, teklifDurumu, teklifHesapla, type TeklifKalemi, type TeklifTuru } from "./teklif";

export type Teklif = typeof crmTeklifler.$inferSelect;
export type Cari = typeof crmCariler.$inferSelect;

const sorgu = (kosul?: SQL) =>
  db.select({ t: crmTeklifler, musteri: crmCariler }).from(crmTeklifler).innerJoin(crmCariler, eq(crmTeklifler.musteriId, crmCariler.id)).where(kosul).orderBy(desc(crmTeklifler.id));

async function tekKayit(kosul: SQL) {
  const [kayit] = await sorgu(kosul);
  if (!kayit) return null;
  const { t } = kayit;
  if (t.tur !== "gozetim") return kayit;
  const ids = t.kalemler.flatMap(k => k.gozetimId ? [k.gozetimId] : []);
  if (!ids.length) return kayit;
  const g = alias(crmGozetimler, "dongu");
  const rows = await db.select({
    id: crmGozetimler.id, baslangic: crmIsler.belgeTarihi, bitis: crmIsler.gecerlilikTarihi,
    tur: g.tur, sira: g.sira, plan: g.planlananTarih, tamam: g.tamamlanmaTarihi,
  }).from(crmGozetimler)
    .innerJoin(crmIsler, eq(crmIsler.id, crmGozetimler.isId))
    .innerJoin(g, eq(g.isId, crmIsler.id))
    .where(and(inArray(crmGozetimler.id, ids), eq(crmIsler.musteriId, t.musteriId)))
    .orderBy(g.sira);
  for (const k of t.kalemler) {
    const liste = rows.filter(r => r.id === k.gozetimId);
    if (!liste.length) continue;
    if (!t.islenme && k.belgeBitis === undefined) k.belgeBitis = liste[0].bitis;
    k.dongu = [
      { ad: "İlk belgelendirme", tarih: liste[0].baslangic, plan: false },
      ...liste.map(r => ({ ad: gozetimAdi(r), tarih: r.tamam || r.plan, plan: !r.tamam })),
    ];
  }
  return kayit;
}

export async function teklifGetir(id: number) {
  return Number.isInteger(id) && id > 0 && id < 2 ** 31 ? tekKayit(eq(crmTeklifler.id, id)) : null;
}

export async function teklifSatirlari(kosul?: SQL) {
  return (await sorgu(kosul)).map(({ t, musteri }) => ({
    id: t.id,
    no: t.no + (t.revizyon ? ` Rev.${t.revizyon}` : ""),
    tur: t.tur as TeklifTuru,
    musteriId: musteri.id,
    musteri: musteri.unvan,
    konular: t.kalemler.map((k) => k.ad),
    tarih: t.tarih,
    gecerlilik: t.gecerlilik,
    matrah: teklifHesapla(t).matrah,
    durum: teklifDurumu(t),
  }));
}

/** Aynı türdeki son teklifin ödeme koşulu yeni teklife öneri olarak gelir. */
export async function sonOdeme(tur: string): Promise<string> {
  return (await db.select({ o: crmTeklifler.odeme }).from(crmTeklifler).where(eq(crmTeklifler.tur, tur)).orderBy(desc(crmTeklifler.id)).limit(1))[0]?.o ?? "";
}

/** Teklif maliyetinin hesaplandığı tedarikçi fiyatları, en uygunu önce. */
export async function alisListesi(): Promise<Alis[]> {
  const r = await db
    .select({ ad: crmTedarikciUrunleri.ad, akreditasyon: crmTedarikciUrunleri.akreditasyon, fiyat: crmTedarikciUrunleri.fiyat, tedarikciId: crmCariler.id, tedarikci: crmCariler.unvan })
    .from(crmTedarikciUrunleri)
    .innerJoin(crmCariler, eq(crmTedarikciUrunleri.tedarikciId, crmCariler.id))
    .where(eq(crmTedarikciUrunleri.aktif, true));
  return r.map((u) => ({ ...u, fiyat: dbKurus(u.fiyat) })).sort((a, b) => a.fiyat - b.fiyat);
}

/** Listedeki maliyet ve eğitim içeriği formdan değil, kayıtlardan alınır; listede yoksa elle girilen maliyet kalır. */
export async function kalemleriTamamla(tur: string, kalemler: TeklifKalemi[]): Promise<TeklifKalemi[]> {
  if (tur === "egitim") {
    return kalemler.map((k) => {
      const e = egitimler.find((x) => x.slug === k.slug);
      return { ...k, ...(e ? { ad: e.baslik, sure: e.sure, konular: e.konular } : {}) };
    });
  }
  if (tur !== "sistem") return kalemler;
  const maliyetler = listeMaliyetleri(kalemler, await alisListesi());
  return kalemler.map((k, i) => {
    const m = maliyetler[i];
    return m ? { ...k, alis: m.fiyat, tedarikciId: m.tedarikciId } : { ...k, tedarikciId: null };
  });
}

/** Yalnızca bu bağlantıdan ilgili müşteri adına yüklenen tamamlanmış dosyalar. */
export async function teklifEvraklari(teklifId: number, cariId: number) {
  return db
    .select({ id: crmEvraklar.id, tur: crmEvraklar.tur, ad: crmEvraklar.ad, dosyaAdi: crmEvraklar.dosyaAdi, teklifId: crmEvraklar.teklifId, olusturulma: crmEvraklar.olusturulma })
    .from(crmEvraklar)
    .where(and(eq(crmEvraklar.cariId, cariId), eq(crmEvraklar.tamam, true), eq(crmEvraklar.teklifId, teklifId)))
    .orderBy(desc(crmEvraklar.id));
}

/** Gözetim müşterisinin kartında bu bağlantı dışında yüklenmiş resmî evrak yoksa evraklar bu bağlantıdan istenir. İşlenmiş bildirimde istenmez. */
export async function evrakiHicYok(t: Teklif): Promise<boolean> {
  if (t.tur !== "gozetim" || t.islenme) return false;
  const [e] = await db.select({ id: crmEvraklar.id }).from(crmEvraklar).where(and(
    eq(crmEvraklar.cariId, t.musteriId), eq(crmEvraklar.tamam, true), inArray(crmEvraklar.tur, ZORUNLU_EVRAKLAR.map(([tur]) => tur)),
    or(isNull(crmEvraklar.teklifId), ne(crmEvraklar.teklifId, t.id)))).limit(1);
  return !e;
}

/** Karta bu süre içinde yüklenen resmî evrak güncel sayılır (yükleme tarihine göre). */
const EVRAK_GUNCEL_GUN = 180;
/**
 * Bu bağlantı dışında (ekipçe ya da önceki bir teklifte) karta yüklenmiş güncel resmî evrakların türleri; müşteriden yeniden istenmez.
 * Müşteri unvan ya da adres değişikliği bildirdiyse karttakiler eski bilgiyi taşır, hiçbiri sayılmaz.
 */
export async function karttakiEvraklar(t: Teklif, teyit = t.detay.teyit): Promise<Set<string>> {
  if (teyit && farklar(teyit).length) return new Set();
  const sinir = new Date((t.yanitTarihi ?? new Date()).getTime() - EVRAK_GUNCEL_GUN * 86_400_000);
  const r = await db.selectDistinct({ tur: crmEvraklar.tur }).from(crmEvraklar).where(and(
    eq(crmEvraklar.cariId, t.musteriId), eq(crmEvraklar.tamam, true), inArray(crmEvraklar.tur, ZORUNLU_EVRAKLAR.map(([tur]) => tur)),
    gte(crmEvraklar.olusturulma, sinir), or(isNull(crmEvraklar.teklifId), ne(crmEvraklar.teklifId, t.id))));
  return new Set(r.map((e) => e.tur));
}

/** Ekip karta evrak yükleyince: onaylanmış teklifin beklenen evrakı kalmadıysa teklif kontrol adımına geçer. */
export async function evrakTamamsaIncele(musteriId: number) {
  const bekleyen = await db.select().from(crmTeklifler).where(and(eq(crmTeklifler.musteriId, musteriId), eq(crmTeklifler.durum, "evrak"), isNull(crmTeklifler.islenme)));
  for (const t of bekleyen) {
    if (t.detay.kontrolNotu || (await beklenenEvraklar(t)).length) continue;
    await db.update(crmTeklifler).set({ durum: "inceleme" }).where(and(eq(crmTeklifler.id, t.id), eq(crmTeklifler.durum, "evrak"), eq(crmTeklifler.revizyon, t.revizyon)));
  }
}

/** Onay veren müşterinin bu bağlantıdan yüklemesi beklenen, henüz gelmemiş evraklar. */
export async function beklenenEvraklar(t: Teklif): Promise<string[]> {
  if (t.islenme || (t.durum !== "evrak" && t.durum !== "onaylandi")) return [];
  const yuklenen = new Set([...(await teklifEvraklari(t.id, t.musteriId)).map((e) => e.tur), ...(await karttakiEvraklar(t))]);
  return gerekenler(t.tur === "gozetim", t.detay.teyit, await evrakiHicYok(t)).filter(([tur]) => !yuklenen.has(tur)).map(([, ad]) => ad);
}

/** /teklif-onay/{token} token'ı httpOnly çereze alır; token adreste kalmaz. */
export const TEKLIF_CEREZI = "dvn-teklif";

export async function tokenTeklifi(token: string | undefined) {
  if (!token || !/^[a-f0-9]{48}$/.test(token)) return null;
  return tekKayit(eq(crmTeklifler.token, token));
}
export async function cerezTeklifi() {
  return tokenTeklifi((await cookies()).get(TEKLIF_CEREZI)?.value);
}

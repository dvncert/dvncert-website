import "server-only";
import { cookies } from "next/headers";
import { and, asc, desc, eq, gt, gte, inArray, isNotNull, isNull, lt, max, ne, or, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmBildirimler, crmCariHareketleri, crmCariler, crmEvraklar, crmFaturaKesimleri, crmFaturalar, crmGozetimler, crmIsler, crmMutabakatlar } from "@/lib/db/schema";
import { yaziSablonu } from "./ayarlar";
import { ekstreHesapla } from "./ekstre";
import { bugun, dbKurus, epostaListesi, tarihYaz } from "./hesap";
import type { Gonderim } from "./bildirim";
import { gunEkle, muhatap } from "./veri";
import { type AcikFatura, type Degerler, type Yazi, yaziDoldur, type YaziKodu } from "./yazilar";

export type Cari = typeof crmCariler.$inferSelect;

export async function cariGetir(id: number): Promise<Cari | null> {
  return Number.isInteger(id) && id > 0 && id < 2 ** 31 ? ((await db.select().from(crmCariler).where(eq(crmCariler.id, id)))[0] ?? null) : null;
}

/** Gönderim formundaki alanlar; geçersizse hata kodu döner. Test maili yalnızca Ayarlar'daki test adresine gider. */
export function gonderimOku(fd: FormData, denemeEposta: string): Gonderim | "epostalar" | "epostametin" {
  const oku = (ad: string, en: number) => String(fd.get(ad) ?? "").trim().slice(0, en);
  const deneme = fd.get("deneme") === "1";
  const alici = epostaListesi(deneme ? denemeEposta : oku("alici", 255)), cc = deneme ? [] : epostaListesi(oku("cc", 1000));
  if (alici?.length !== 1 || !cc || cc.length > 5) return "epostalar";
  const konu = oku("konu", 200).replace(/\s+/g, " "), metin = oku("metin", 4000);
  return konu && metin ? { alici: alici[0], cc, konu, metin, deneme } : "epostametin";
}

/** Gönderim penceresinde önerilen yazı ve alıcı. */
export async function onerilenYazi(kod: YaziKodu, cari: Cari, degerler: Degerler): Promise<{ yazi: Yazi; alici: string | null; danisman: string | null }> {
  const [sablon, m] = await Promise.all([yaziSablonu(kod), muhatap(cari)]);
  return { yazi: yaziDoldur(sablon, { firma: cari.unvan, yetkili: m.yetkili, ...degerler }, Boolean(m.danisman)), alici: m.email, danisman: m.danisman?.unvan ?? null };
}

/** Bildirimi gönderilebilecek gözetim: belgesi geçerli işin tamamlanmamış gözetimi. */
export async function gozetimGetir(id: number) {
  if (!Number.isInteger(id) || id <= 0 || id >= 2 ** 31) return null;
  const [k] = await db
    .select({ g: crmGozetimler, is: crmIsler, musteri: crmCariler })
    .from(crmGozetimler)
    .innerJoin(crmIsler, eq(crmGozetimler.isId, crmIsler.id))
    .innerJoin(crmCariler, eq(crmIsler.musteriId, crmCariler.id))
    .where(and(eq(crmGozetimler.id, id), eq(crmIsler.durum, "belgelendi"), ne(crmGozetimler.durum, "tamamlandi")));
  return k ?? null;
}

// ---------- Sertifikalar ----------
/** Her işin son yüklenen sertifikası. Tedarikçinin doğrudan yürüttüğü işte müşteriye biz yazmayız. */
export async function sertifikalar(kosul?: SQL) {
  const r = await db
    .select({ e: crmEvraklar, is: crmIsler, unvan: crmCariler.unvan })
    .from(crmEvraklar)
    .innerJoin(crmIsler, eq(crmEvraklar.isId, crmIsler.id))
    .innerJoin(crmCariler, eq(crmIsler.musteriId, crmCariler.id))
    .where(and(eq(crmEvraklar.tur, "belge"), eq(crmEvraklar.tamam, true), eq(crmIsler.durum, "belgelendi"), or(isNull(crmIsler.faturaCariId), isNull(crmIsler.tedarikciId), ne(crmIsler.faturaCariId, crmIsler.tedarikciId)), kosul))
    .orderBy(desc(crmEvraklar.id));
  const gorulen = new Set<number>();
  return r
    .filter((x) => !gorulen.has(x.is.id) && gorulen.add(x.is.id))
    .map(({ e, is, unvan }) => ({
      evrakId: e.id, musteriId: is.musteriId, unvan, standart: is.standart, dosyaAdi: e.dosyaAdi, boyut: e.boyut, epostaTarihi: e.epostaTarihi, epostaAlici: e.epostaAlici,
      ozet: [is.standart, [is.belgeNo && `Belge no: ${is.belgeNo}`, `${tarihYaz(is.belgeTarihi)} – ${tarihYaz(is.gecerlilikTarihi)}`].filter(Boolean).join("\n")] as [string, string],
    }))
    .sort((a, b) => a.evrakId - b.evrakId);
}

/** Sertifikası yüklenmiş ama henüz gönderilmemiş müşteriler; kalan: belgesi beklenen diğer işleri. */
export async function sertifikaBekleyenler() {
  const [liste, acik] = await Promise.all([sertifikalar(), db.select({ id: crmIsler.musteriId }).from(crmIsler).where(eq(crmIsler.durum, "acik"))]);
  const m = new Map<number, { id: number; unvan: string; standartlar: string[]; kalan: number }>();
  for (const x of liste.filter((s) => !s.epostaTarihi)) {
    const k = m.get(x.musteriId) ?? { id: x.musteriId, unvan: x.unvan, standartlar: [], kalan: acik.filter((i) => i.id === x.musteriId).length };
    k.standartlar.push(x.standart);
    m.set(x.musteriId, k);
  }
  return [...m.values()];
}

// ---------- Faturalar ----------
/** CRM'den kesilmiş, PDF'i hazır, müşteriye gönderilmemiş faturalar. */
export const gonderilecekFaturalar = () =>
  db
    .select({ id: crmFaturaKesimleri.id, unvan: crmCariler.unvan, no: crmFaturalar.no })
    .from(crmFaturaKesimleri)
    .innerJoin(crmFaturalar, eq(crmFaturalar.parasutId, crmFaturaKesimleri.parasutId))
    .innerJoin(crmCariler, eq(crmFaturaKesimleri.cariId, crmCariler.id))
    .where(and(eq(crmFaturaKesimleri.durum, "kesildi"), isNotNull(crmFaturalar.evrakId), isNull(crmFaturalar.epostaTarihi)))
    .orderBy(asc(crmFaturaKesimleri.id));

// ---------- Cari ekstre ve mutabakat ----------
export async function cariEkstresi(cariId: number, bas: string, bit: string) {
  const h = await db.select().from(crmCariHareketleri).where(eq(crmCariHareketleri.cariId, cariId)).orderBy(asc(crmCariHareketleri.tarih), asc(crmCariHareketleri.id));
  return ekstreHesapla(h, bas, bit);
}
const mutabakatSorgusu = (kosul?: SQL) => db.select({ m: crmMutabakatlar, cari: crmCariler }).from(crmMutabakatlar).innerJoin(crmCariler, eq(crmMutabakatlar.cariId, crmCariler.id)).where(kosul).orderBy(desc(crmMutabakatlar.id));
export const mutabakatlar = (cariId: number) => mutabakatSorgusu(and(eq(crmMutabakatlar.cariId, cariId), ne(crmMutabakatlar.durum, "deneme")));
export const itirazlar = () => mutabakatSorgusu(and(eq(crmMutabakatlar.durum, "degil"), isNull(crmMutabakatlar.incelenme)));
export async function mutabakatGetir(id: number) {
  return Number.isInteger(id) && id > 0 && id < 2 ** 31 ? ((await mutabakatSorgusu(eq(crmMutabakatlar.id, id)))[0] ?? null) : null;
}

/** /mutabakat/{token} token'ı httpOnly çereze alır; token adreste kalmaz. */
export const MUTABAKAT_CEREZI = "dvn-mutabakat";
export async function tokenMutabakati(token: string | undefined) {
  return token && /^[a-f0-9]{48}$/.test(token) ? ((await mutabakatSorgusu(eq(crmMutabakatlar.token, token)))[0] ?? null) : null;
}
export async function cerezMutabakati() {
  return tokenMutabakati((await cookies()).get(MUTABAKAT_CEREZI)?.value);
}

// ---------- Ödeme hatırlatma ----------
export const HATIRLATMA_ARASI = 6;
export type Geciken = { cari: Cari; faturalar: AcikFatura[]; toplam: number; son: Date | null };

/** Resmileşmiş, vadesi geçmiş ve ödenmemiş faturası olan firmalar, tutara göre büyükten küçüğe. */
export async function odemesiGecikenler(idler?: number[]): Promise<Geciken[]> {
  const r = await db
    .select({ f: crmFaturalar, cari: crmCariler })
    .from(crmFaturalar)
    .innerJoin(crmCariler, eq(crmCariler.parasutId, crmFaturalar.parasutCariId))
    .where(and(gt(crmFaturalar.kalan, "0"), lt(crmFaturalar.vade, bugun()), isNotNull(crmFaturalar.eBelge), idler && inArray(crmCariler.id, idler)))
    .orderBy(asc(crmFaturalar.vade));
  const sonlar = await db.select({ id: crmBildirimler.cariId, t: max(crmBildirimler.olusturulma) }).from(crmBildirimler).where(and(eq(crmBildirimler.tur, "odeme"), eq(crmBildirimler.basarili, true))).groupBy(crmBildirimler.cariId);
  const m = new Map<number, Geciken>();
  for (const { f, cari } of r) {
    const k = m.get(cari.id) ?? { cari, faturalar: [], toplam: 0, son: sonlar.find((s) => s.id === cari.id)?.t ?? null };
    k.faturalar.push({ no: f.no, vade: f.vade!, kalan: dbKurus(f.kalan), paraBirimi: f.paraBirimi });
    k.toplam += dbKurus(f.kalan);
    m.set(cari.id, k);
  }
  return [...m.values()].sort((a, b) => b.toplam - a.toplam);
}

/** İstanbul gününün başlangıcı. */
export const gunBasi = (gun: string) => new Date(`${gun}T00:00:00+03:00`);
/** En son cuma (bugün cumaysa bugün) ve üzerinden geçen gün. */
export function sonCuma(gun: string): { tarih: string; gecen: number } {
  const gecen = (new Date(`${gun}T00:00:00Z`).getUTCDay() + 2) % 7;
  return { tarih: gunEkle(gun, -gecen), gecen };
}
export async function bildirimVar(tur: string, gun: string): Promise<boolean> {
  return (await db.$count(crmBildirimler, and(eq(crmBildirimler.tur, tur), eq(crmBildirimler.basarili, true), gte(crmBildirimler.olusturulma, gunBasi(gun))))) > 0;
}
/** Cumadan pazartesiye kadar, o hafta hiç hatırlatma gönderilmediyse firma sayısı; değilse 0. */
export async function bekleyenHatirlatma(): Promise<number> {
  const { tarih, gecen } = sonCuma(bugun());
  return gecen > 3 || (await bildirimVar("odeme", tarih)) ? 0 : (await odemesiGecikenler()).length;
}

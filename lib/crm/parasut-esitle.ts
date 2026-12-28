import "server-only";
import { createHash } from "node:crypto";
import { and, asc, desc, eq, inArray, isNotNull, isNull, like, lt, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  crmCariHareketleri as h, crmCariler, crmEvraklar, crmEvrakParcalari, crmFaturaKesimleri, crmFaturalar, crmGozetimler, crmIsler, crmParasutCariler, crmTeklifler, siteAyarlari,
} from "@/lib/db/schema";
import { sifrele } from "@/lib/kripto";
import { bugun, dbKurus, EVRAK_MAKS_BAYT, gozetimAdi, kurusDb, PARCA_BAYT, tarihGecerli } from "./hesap";
import { type Kaynak, metin, ParasutHatasi, parasutOku, type Yanit } from "./parasut";
import { firmaAnahtari } from "./parasut-esleme";
import { cariyeIslenir, TEKLIF_TURLERI, teklifHesapla, type TeklifTuru } from "./teklif";
import { cariyeIsle } from "./veri";

const DURUM = "crm.parasutDurum";
export type EsitlemeDurumu = { son: string; hata: string; iade: number };

async function durumYaz(d: EsitlemeDurumu) {
  const deger = JSON.stringify(d);
  await db.insert(siteAyarlari).values({ anahtar: DURUM, deger }).onConflictDoUpdate({ target: siteAyarlari.anahtar, set: { deger, guncellenme: new Date() } });
}
export async function esitlemeDurumu(): Promise<EsitlemeDurumu> {
  const r = (await db.select().from(siteAyarlari).where(eq(siteAyarlari.anahtar, DURUM)))[0];
  return { son: "", hata: "", iade: 0, ...(r ? (JSON.parse(r.deger) as Partial<EsitlemeDurumu>) : {}) };
}
/** Hata, sayfada görünsün diye kaydedilir. */
export async function hatayiYaz(e: unknown): Promise<string> {
  const bilinen = e instanceof ParasutHatasi;
  if (!bilinen) console.error("parasut esitleme", e);
  const hata = bilinen ? e.message : "Eşitleme tamamlanamadı. Yeniden deneyin.";
  await durumYaz({ ...(await esitlemeDurumu()), hata });
  return hata;
}

// ---------- Paraşüt kaydı → CRM kaydı ----------
type Fatura = typeof crmFaturalar.$inferInsert;
type ParasutCari = typeof crmParasutCariler.$inferInsert;
type Islem = Parameters<Parameters<typeof db.transaction>[0]>[0];
const sayi = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const gun = (v: unknown) => (tarihGecerli(metin(v).slice(0, 10)) ? metin(v).slice(0, 10) : null);
const kisa = (v: unknown, n: number) => metin(v).slice(0, n) || null;
export const tekIliski = (k: Kaynak, ad: string) => {
  const d = k.relationships?.[ad]?.data;
  return d && !Array.isArray(d) ? d : null;
};

/** Tutarlar kuruşa, dövizli fatura kendi kuruyla TL'ye çevrilir. */
function faturaCevir(f: Kaynak, ekler: Map<string, Kaynak>): Fatura | null {
  const a = f.attributes;
  const cari = tekIliski(f, "contact");
  const tarih = gun(a.issue_date);
  if (!cari || !tarih) return null;
  const paraBirimi = metin(a.currency).slice(0, 3) || "TRL";
  const kur = paraBirimi === "TRL" ? 1 : sayi(a.exchange_rate) || 1;
  const kurus = (v: unknown) => Math.round(sayi(v) * kur * 100);
  const toplam = kurus(a.net_total);
  const kdv = kurus(a.total_vat) - kurus(a.total_vat_withholding);
  const kalan = Math.min(Math.max(kurus(a.remaining), 0), toplam);
  const liste = f.relationships?.payments?.data;
  const ham = (Array.isArray(liste) ? liste : [])
    .map((x) => ekler.get(`payments:${x.id}`))
    .filter((x) => x !== undefined)
    .map((x) => ({ id: x.id, tarih: gun(x.attributes.date) ?? tarih, tutar: kurus(x.attributes.amount) }))
    .filter((x) => x.tutar > 0);
  // Dövizli faturanın tahsilatı başka para biriminde gelebilir; ödenen toplama oranlanır.
  const hamToplam = ham.reduce((t, x) => t + x.tutar, 0);
  const odemeler = paraBirimi === "TRL" ? ham : ham.map((x) => ({ ...x, tutar: Math.round((x.tutar * (toplam - kalan)) / hamToplam) }));
  const e = tekIliski(f, "active_e_document");
  return {
    parasutId: f.id,
    parasutCariId: cari.id,
    no: kisa(a.invoice_no, 60),
    aciklama: metin(a.description).slice(0, 500),
    tarih,
    vade: gun(a.due_date),
    paraBirimi,
    matrah: kurusDb(toplam - kdv),
    kdv: kurusDb(kdv),
    toplam: kurusDb(toplam),
    kalan: kurusDb(kalan),
    odemeler,
    eBelge: e && ["e_archives", "e_invoices", "e_smms"].includes(e.type) && /^\d+$/.test(e.id) ? `${e.type}/${e.id}` : null,
  };
}

function cariCevir(k: Kaynak): ParasutCari {
  const a = k.attributes;
  const vergiNo = metin(a.tax_number);
  return {
    parasutId: k.id,
    ad: metin(a.name).replace(/\s+/g, " ") || `Paraşüt ${k.id}`,
    vergiDairesi: kisa(a.tax_office, 120),
    // 11 haneli T.C. kimlik numarası alınmaz; yalnızca vergi numarası tutulur.
    vergiNo: /^\d{10}$/.test(vergiNo) ? vergiNo : null,
    email: kisa(a.email, 255),
    telefon: kisa(a.phone, 40),
    adres: [metin(a.address), [metin(a.district), metin(a.city)].filter(Boolean).join("/")].filter(Boolean).join(" ") || null,
  };
}

// CRM'den kalıcı olarak çıkarılan kartları sonraki eşitlemede geri getirme.
// Eşleştirme için ad, iletişim bilgisi veya açık cari numarası saklanmaz.
const haricOnek = "crm.parasut-haric.";
export const aktarimAnahtari = (id: string) =>
  haricOnek + createHash("sha256").update("crm-parasut-contact:" + id).digest("hex");

/** Tüm satış faturalarını okur, kayıtları günceller, kesin eşleşenleri bağlar ve cariyi yeniler. */
export async function faturalariAl(): Promise<number> {
  // Okuma sürerken CRM'den kesilen fatura listede yoktur; silinmiş sanılmasın diye önceki kayıtlar baştan alınır.
  const onceki = (await db.select({ id: crmFaturalar.parasutId }).from(crmFaturalar)).map((x) => x.id);
  const cariler = new Map<string, ParasutCari>();
  const faturalar = new Map<string, Fatura>();
  for (const tur of ["invoice", "export"]) {
    for (let sayfa = 1, son = 1; sayfa <= son; sayfa++) {
      const y = await parasutOku(`sales_invoices?filter[item_type]=${tur}&include=contact,payments,active_e_document&sort=id&page[size]=25&page[number]=${sayfa}`);
      son = y.meta?.total_pages ?? 1;
      const ekler = new Map((y.included ?? []).map((k) => [`${k.type}:${k.id}`, k]));
      for (const k of y.included ?? []) if (k.type === "contacts") cariler.set(k.id, cariCevir(k));
      for (const f of Array.isArray(y.data) ? y.data : []) {
        if (f.attributes.item_type && f.attributes.item_type !== tur) continue;
        const c = faturaCevir(f, ekler);
        if (c && cariler.has(c.parasutCariId)) faturalar.set(c.parasutId, c);
      }
    }
  }
  const iade = (await parasutOku("sales_invoices?filter[item_type]=refund&page[size]=1")).meta?.total_count ?? 0;
  if (!faturalar.size && (await db.$count(crmFaturalar))) throw new ParasutHatasi("Paraşüt hiç fatura döndürmedi. Mevcut kayıtlar korundu, eşitleme durduruldu.");

  await db.transaction(async (t) => {
    await t.execute(sql`select pg_advisory_xact_lock(7302601)`);
    const haric = new Set((await t.select({ anahtar: siteAyarlari.anahtar }).from(siteAyarlari)
      .where(like(siteAyarlari.anahtar, haricOnek + "%"))).map(x => x.anahtar));
    for (const [id, f] of faturalar) {
      if (haric.has(aktarimAnahtari(f.parasutCariId))) faturalar.delete(id);
    }
    const kullanilan = new Set([...faturalar.values()].map((f) => f.parasutCariId));
    for (const c of cariler.values()) {
      if (kullanilan.has(c.parasutId)) await t.insert(crmParasutCariler).values(c).onConflictDoUpdate({ target: crmParasutCariler.parasutId, set: c });
    }
    for (const f of faturalar.values()) await t.insert(crmFaturalar).values(f).onConflictDoUpdate({ target: crmFaturalar.parasutId, set: f });
    // Paraşüt'te silinen ya da iptal edilen faturalar PDF'leriyle birlikte kalkar.
    const gidenler = onceki.filter((id) => !faturalar.has(id));
    if (faturalar.size && gidenler.length) {
      // CRM'den kesilmiş olanların işleri de yeniden faturalanabilir duruma döner.
      await t.delete(crmFaturaKesimleri).where(and(inArray(crmFaturaKesimleri.parasutId, gidenler), eq(crmFaturaKesimleri.durum, "kesildi")));
      const giden = await t.delete(crmFaturalar).where(inArray(crmFaturalar.parasutId, gidenler)).returning({ e: crmFaturalar.evrakId });
      const evraklar = giden.map((g) => g.e).filter((e) => e !== null);
      if (evraklar.length) await t.delete(crmEvraklar).where(inArray(crmEvraklar.id, evraklar));
    }
  });
  await kesinEslesenleriBagla();
  await cariyiYenile();
  await durumYaz({ son: new Date().toISOString(), hata: "", iade });
  return faturalar.size;
}

/** Tek faturayı (contact, payments ve active_e_document ile okunmuş) kaydeder. */
export async function faturayiKaydet(y: Yanit, t: Islem | typeof db = db): Promise<{ parasutId: string; cariParasutId: string } | null> {
  if (Array.isArray(y.data)) return null;
  const f = faturaCevir(y.data, new Map((y.included ?? []).map((k) => [`${k.type}:${k.id}`, k])));
  const cari = (y.included ?? []).find((k) => k.type === "contacts" && k.id === f?.parasutCariId);
  if (!f || !cari) return null;
  if ((await t.select({ anahtar: siteAyarlari.anahtar }).from(siteAyarlari)
    .where(eq(siteAyarlari.anahtar, aktarimAnahtari(f.parasutCariId)))).length) return null;
  const c = cariCevir(cari);
  await t.insert(crmParasutCariler).values(c).onConflictDoUpdate({ target: crmParasutCariler.parasutId, set: c });
  await t.insert(crmFaturalar).values(f).onConflictDoUpdate({ target: crmFaturalar.parasutId, set: f });
  return { parasutId: f.parasutId, cariParasutId: f.parasutCariId };
}

// ---------- Eşleştirme ----------
export async function eslesmeyenFirmalar() {
  const [firmalar, faturalar] = await Promise.all([
    db
      .select({ f: crmParasutCariler })
      .from(crmParasutCariler)
      .leftJoin(crmCariler, eq(crmCariler.parasutId, crmParasutCariler.parasutId))
      .where(isNull(crmCariler.id))
      .orderBy(asc(crmParasutCariler.ad)),
    db
      .select({ id: crmFaturalar.parasutCariId, adet: sql<number>`count(*)::int`, toplam: sql<string>`sum(${crmFaturalar.toplam})`, kalan: sql<string>`sum(${crmFaturalar.kalan})` })
      .from(crmFaturalar)
      .groupBy(crmFaturalar.parasutCariId),
  ]);
  return firmalar.flatMap(({ f }) => {
    const o = faturalar.find((x) => x.id === f.parasutId);
    return o ? [{ ...f, adet: o.adet, toplam: dbKurus(o.toplam), kalan: dbKurus(o.kalan) }] : [];
  });
}

/** Paraşüt'e bağlı olmayan kartlar; komisyon faturası tedarikçiye, bazı faturalar danışmana kesilir. */
export function bagsizKartlar() {
  return db
    .select({ id: crmCariler.id, tip: crmCariler.tip, unvan: crmCariler.unvan, vergiNo: crmCariler.vergiNo })
    .from(crmCariler)
    .where(isNull(crmCariler.parasutId))
    .orderBy(asc(crmCariler.unvan));
}

/** Vergi numarası ya da tam ünvanı tek bir kartla aynı olan firmaları bağlar. */
async function kesinEslesenleriBagla() {
  const [firmalar, musteriler] = await Promise.all([eslesmeyenFirmalar(), bagsizKartlar()]);
  for (const f of firmalar) {
    if (!f.otomatik) continue;
    const ad = firmaAnahtari(f.ad);
    let aday = f.vergiNo ? musteriler.filter((m) => m.vergiNo === f.vergiNo) : [];
    if (!aday.length && firmalar.filter((x) => firmaAnahtari(x.ad) === ad).length === 1) {
      aday = musteriler.filter((m) => firmaAnahtari(m.unvan) === ad && (!m.vergiNo || !f.vergiNo));
    }
    if (aday.length === 1) await eslestir(f.parasutId, aday[0].id);
  }
}

const ilkEposta = (v: string | null) => (v ?? "").toLowerCase().split(/[\s,;]+/).find((x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)) ?? null;

/** Firmayı mevcut karta bağlar; kartta boş olan bilgileri doldurur, dolu olana dokunmaz. */
export async function eslestir(parasutId: string, cariId: number): Promise<boolean> {
  const f = (await db.select().from(crmParasutCariler).where(eq(crmParasutCariler.parasutId, parasutId)))[0];
  const c = (await db.select().from(crmCariler).where(eq(crmCariler.id, cariId)))[0];
  if (!f || !c || c.parasutId) return false;
  try {
    const r = await db
      .update(crmCariler)
      .set({
        parasutId,
        vergiDairesi: c.vergiDairesi ?? f.vergiDairesi,
        vergiNo: c.vergiNo ?? f.vergiNo,
        email: c.email ?? ilkEposta(f.email),
        telefon: c.telefon ?? f.telefon,
        adres: c.adres ?? f.adres,
        guncellenme: new Date(),
      })
      .where(and(eq(crmCariler.id, cariId), isNull(crmCariler.parasutId)))
      .returning({ id: crmCariler.id });
    return r.length === 1;
  } catch {
    return false; // firma bu sırada başka karta bağlandı (benzersizlik kısıtı)
  }
}

/** Seçilen firmalar için yeni müşteri kartı açar. */
export async function firmalariEkle(parasutIdleri: string[]): Promise<number> {
  const liste = (await eslesmeyenFirmalar()).filter((f) => parasutIdleri.includes(f.parasutId));
  if (!liste.length) return 0;
  const r = await db
    .insert(crmCariler)
    .values(liste.map((f) => ({ tip: "musteri", unvan: f.ad, parasutId: f.parasutId, vergiDairesi: f.vergiDairesi, vergiNo: f.vergiNo, email: ilkEposta(f.email), telefon: f.telefon, adres: f.adres })))
    .onConflictDoNothing({ target: crmCariler.parasutId })
    .returning({ id: crmCariler.id });
  return r.length;
}

/** Yanlış eşleşmeyi kaldırır; işlerden ve tekliflerden gelen satış kayıtlarını geri yazar. */
export async function eslesmeyiKaldir(cariId: number) {
  const parasutId = (await db.select({ p: crmCariler.parasutId }).from(crmCariler).where(eq(crmCariler.id, cariId)))[0]?.p;
  if (!parasutId) return;
  await db.transaction(async (t) => {
    await t.update(crmCariler).set({ parasutId: null, guncellenme: new Date() }).where(eq(crmCariler.id, cariId));
    await t.update(crmParasutCariler).set({ otomatik: false }).where(eq(crmParasutCariler.parasutId, parasutId));
    const pdfler = (await t.update(crmFaturalar).set({ pdfDenemesi: null }).where(eq(crmFaturalar.parasutCariId, parasutId)).returning({ e: crmFaturalar.evrakId })).map((x) => x.e).filter((e) => e !== null);
    if (pdfler.length) await t.delete(crmEvraklar).where(inArray(crmEvraklar.id, pdfler));
  });
  await cariyiYenile();

  for (const is of await db.select().from(crmIsler).where(and(or(eq(crmIsler.faturaCariId, cariId), and(isNull(crmIsler.faturaCariId), eq(crmIsler.musteriId, cariId))), eq(crmIsler.durum, "belgelendi")))) {
    const ortak = { isId: is.id, musteriId: is.musteriId, tedarikciId: is.tedarikciId, faturaCariId: is.faturaCariId, kdvOrani: is.kdvOrani };
    if (is.belgeTarihi) {
      await cariyeIsle({
        ...ortak, kaynak: `is:${is.id}`, tarih: is.belgeTarihi, aciklama: [is.standart, is.akreditasyon, "belgelendirme"].filter(Boolean).join(" "),
        satis: dbKurus(is.satisFiyati), satisFaturali: is.satisFaturali, alis: dbKurus(is.alisFiyati), alisFaturali: is.alisFaturali,
      });
    }
    for (const g of await db.select().from(crmGozetimler).where(and(eq(crmGozetimler.isId, is.id), eq(crmGozetimler.durum, "tamamlandi")))) {
      if (!g.tamamlanmaTarihi || (g.tur === "yenileme" && !dbKurus(g.satisFiyati) && !dbKurus(g.alisFiyati))) continue;
      await cariyeIsle({
        ...ortak, tedarikciId: g.tedarikciId ?? is.tedarikciId, kaynak: `gozetim:${g.id}`, tarih: g.tamamlanmaTarihi, aciklama: `${is.standart} ${gozetimAdi(g)}`,
        satis: dbKurus(g.satisFiyati), satisFaturali: g.satisFaturali, alis: dbKurus(g.alisFiyati), alisFaturali: g.alisFaturali,
      });
    }
  }
  for (const t of await db.select().from(crmTeklifler).where(and(eq(crmTeklifler.musteriId, cariId), isNotNull(crmTeklifler.islenme)))) {
    const x = teklifHesapla(t);
    if (!cariyeIslenir(t.tur) || !x.toplam || !t.islenme) continue;
    const tarih = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(t.islenme);
    await db
      .insert(h)
      .values({ cariId, tur: "satis", tarih, aciklama: `${TEKLIF_TURLERI[t.tur as TeklifTuru].ad} (${t.no})`, matrah: kurusDb(x.matrah), kdv: kurusDb(x.kdv), toplam: kurusDb(x.toplam), kaynak: `teklif:${t.id}:satis` })
      .onConflictDoNothing({ target: h.kaynak });
  }
}

/**
 * Bağlı müşterilerin cari kayıtlarını faturalardan baştan yazar. Borç yalnızca faturadan gelir:
 * aynı müşterinin işlerinden gelen satış satırları kaldırılır, yoksa borç iki kez görünürdü.
 * Faturasız satışlar kalır, çünkü Paraşüt'te karşılıkları yoktur.
 */
export async function cariyiYenile() {
  await db.transaction(async (t) => {
    await t.execute(sql`select pg_advisory_xact_lock(7302601)`);
    const liste = await t.select({ f: crmFaturalar, cariId: crmCariler.id }).from(crmFaturalar).innerJoin(crmCariler, eq(crmCariler.parasutId, crmFaturalar.parasutCariId)).orderBy(asc(crmFaturalar.tarih));
    await t.delete(h).where(like(h.kaynak, "parasut:%"));
    await t.delete(h).where(
      and(
        eq(h.tur, "satis"),
        or(like(h.kaynak, "is:%"), like(h.kaynak, "gozetim:%"), like(h.kaynak, "teklif:%")),
        inArray(h.cariId, t.select({ id: crmCariler.id }).from(crmCariler).where(isNotNull(crmCariler.parasutId))),
        sql`case when ${h.kaynak} like 'is:%' then coalesce((select i.satis_faturali from crm_isler i where i.id = split_part(${h.kaynak}, ':', 2)::int), true)
          when ${h.kaynak} like 'gozetim:%' then coalesce((select g.satis_faturali from crm_gozetimler g where g.id = split_part(${h.kaynak}, ':', 2)::int), true)
          else true end`,
      ),
    );
    const satirlar: (typeof h.$inferInsert)[] = [];
    for (const { f, cariId } of liste) {
      const toplam = dbKurus(f.toplam);
      if (!toplam) continue;
      const ad = `Fatura ${f.no ?? "(numarasız)"}`;
      const ekle = (tur: string, tarih: string, aciklama: string, tutar: number, ek: string) =>
        satirlar.push({ cariId, tur, tarih, aciklama, matrah: kurusDb(tutar), kdv: "0", toplam: kurusDb(tutar), kaynak: `parasut:${f.parasutId}:${ek}` });
      satirlar.push({ cariId, tur: "satis", tarih: f.tarih, aciklama: [ad, f.aciklama].filter(Boolean).join(" · "), matrah: f.matrah, kdv: f.kdv, toplam: f.toplam, kaynak: `parasut:${f.parasutId}:satis` });
      for (const o of f.odemeler) ekle("tahsilat", o.tarih, `${ad} tahsilatı`, o.tutar, `odeme:${o.id}`);
      // İade eşleşmesi gibi nakit olmayan kapamalar: bakiye, Paraşüt'teki kalan tutarla aynı olsun.
      const fark = toplam - dbKurus(f.kalan) - f.odemeler.reduce((s, o) => s + o.tutar, 0);
      if (fark) ekle(fark > 0 ? "alacak" : "borc", f.odemeler.at(-1)?.tarih ?? f.tarih, `${ad} mahsup farkı`, Math.abs(fark), "mahsup");
    }
    for (let i = 0; i < satirlar.length; i += 200) await t.insert(h).values(satirlar.slice(i, i + 200));
  });
}

// ---------- PDF ----------
/** Süre dolana kadar eksik fatura PDF'lerini indirir; kalan sayısını döndürür. */
export async function pdfleriAl(sureMs: number): Promise<number> {
  const bitis = Date.now() + sureMs;
  const liste = await db
    .select({ f: crmFaturalar, cariId: crmCariler.id })
    .from(crmFaturalar)
    .innerJoin(crmCariler, eq(crmCariler.parasutId, crmFaturalar.parasutCariId))
    .where(and(isNull(crmFaturalar.evrakId), isNotNull(crmFaturalar.eBelge), or(isNull(crmFaturalar.pdfDenemesi), lt(crmFaturalar.pdfDenemesi, new Date(Date.now() - 3_600_000)))))
    .orderBy(asc(crmFaturalar.tarih));
  let islenen = 0;
  for (const { f, cariId } of liste) {
    if (Date.now() > bitis) break;
    await faturaPdfAl(f, cariId);
    await db.update(crmFaturalar).set({ pdfDenemesi: new Date() }).where(eq(crmFaturalar.parasutId, f.parasutId));
    islenen++;
  }
  return liste.length - islenen;
}

/** Faturanın PDF'ini karta yükler; PDF henüz hazır değilse false döner. */
export async function faturaPdfAl(f: typeof crmFaturalar.$inferSelect, cariId: number): Promise<boolean> {
  if (!f.eBelge) return false;
  const y = await parasutOku(`${f.eBelge}/pdf`).catch((e) => {
    // Tek belgenin sorunu diğerlerini durdurmaz; yetki ve sınır hataları durdurur.
    if (e instanceof ParasutHatasi && [400, 404, 409, 422].includes(e.durum)) return null;
    throw e;
  });
  const url = y && !Array.isArray(y.data) ? metin(y.data?.attributes.url) : "";
  const veri = url ? await pdfIndir(url) : null;
  if (veri) await pdfKaydet(f, cariId, veri);
  return Boolean(veri);
}

async function pdfIndir(url: string): Promise<Buffer | null> {
  try {
    if (process.env.NODE_ENV === "production" && new URL(url).protocol !== "https:") return null;
    const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(30_000) });
    if (!r.ok || Number(r.headers.get("content-length")) > EVRAK_MAKS_BAYT) return null;
    const b = Buffer.from(await r.arrayBuffer());
    return b.length <= EVRAK_MAKS_BAYT && b.subarray(0, 1024).includes("%PDF-") ? b : null;
  } catch (e) {
    console.error("parasut pdf", e instanceof Error ? e.message : e);
    return null;
  }
}

async function pdfKaydet(f: { parasutId: string; parasutCariId: string; no: string | null; tarih: string }, cariId: number, veri: Buffer) {
  const ad = `Fatura ${f.no ?? f.tarih}`;
  await db.transaction(async (t) => {
    // Aynı anda çalışan ikinci eşitleme PDF'i iki kez yazmasın; eşleşme bu sırada kalktıysa da yazılmasın.
    const g = (await t.select({ e: crmFaturalar.evrakId }).from(crmFaturalar).where(eq(crmFaturalar.parasutId, f.parasutId)).for("update"))[0];
    const c = (await t.select({ p: crmCariler.parasutId }).from(crmCariler).where(eq(crmCariler.id, cariId)))[0];
    if (!g || g.e || c?.p !== f.parasutCariId) return;
    const [e] = await t
      .insert(crmEvraklar)
      .values({ cariId, tur: "fatura", ad, dosyaAdi: `${ad.replace(/[\\/:*?"<>|]/g, "-")}.pdf`, mime: "application/pdf", boyut: veri.length, tamam: true, yukleyen: "ekip" })
      .returning({ id: crmEvraklar.id });
    for (let i = 0; i * PARCA_BAYT < veri.length; i++) {
      await t.insert(crmEvrakParcalari).values({ evrakId: e.id, sira: i, veri: sifrele(veri.subarray(i * PARCA_BAYT, (i + 1) * PARCA_BAYT)) });
    }
    await t.update(crmFaturalar).set({ evrakId: e.id }).where(eq(crmFaturalar.parasutId, f.parasutId));
  });
}

// ---------- Ekran ----------
/** Müşterinin faturaları, yeniden eskiye. */
export function cariFaturalari(parasutCariId: string) {
  return db.select().from(crmFaturalar).where(eq(crmFaturalar.parasutCariId, parasutCariId)).orderBy(desc(crmFaturalar.tarih), desc(crmFaturalar.no));
}

export async function parasutOzeti() {
  const adet = sql<number>`count(${crmFaturalar.parasutId})::int`;
  const pdf = sql<number>`count(${crmFaturalar.evrakId})::int`;
  const toplam = sql<string>`coalesce(sum(${crmFaturalar.toplam}), 0)`;
  const kalan = sql<string>`coalesce(sum(${crmFaturalar.kalan}), 0)`;
  const [genel, bagli] = await Promise.all([
    db
      .select({
        adet, pdf, toplam, kalan,
        taslak: sql<number>`count(*) filter (where ${crmFaturalar.eBelge} is null)::int`,
        geciken: sql<string>`coalesce(sum(${crmFaturalar.kalan}) filter (where ${crmFaturalar.vade} < ${bugun()}), 0)`,
      })
      .from(crmFaturalar),
    db
      .select({ id: crmCariler.id, tip: crmCariler.tip, unvan: crmCariler.unvan, parasutAd: crmParasutCariler.ad, adet, pdf, toplam, kalan })
      .from(crmCariler)
      .innerJoin(crmParasutCariler, eq(crmParasutCariler.parasutId, crmCariler.parasutId))
      .leftJoin(crmFaturalar, eq(crmFaturalar.parasutCariId, crmParasutCariler.parasutId))
      .groupBy(crmCariler.id, crmCariler.unvan, crmParasutCariler.ad)
      .orderBy(asc(crmCariler.unvan)),
  ]);
  return { ...genel[0], bagli };
}

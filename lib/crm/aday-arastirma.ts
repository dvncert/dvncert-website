import "server-only";
import { and, count, desc, eq, ilike, inArray, lt, or, sql } from "drizzle-orm";
import type { PgUpdateSetSource } from "drizzle-orm/pg-core";
import { db } from "@/lib/db";
import { crmAdayCalismalari, crmAdaylar, crmCariler } from "@/lib/db/schema";
import { type Aday, type AdayAyarlari, adayAyarlari, BELGELER, retVar } from "./aday";
import { epostaGeciyor, ortusme, unvanOzu } from "./aday-metin";
import { tara } from "./aday-tarama";
import { bugun } from "./hesap";

/**
 * Günlük firma araştırması. Firmalar açık veriden yüklenen havuzdan (durum: havuz) alınır, kendi siteleri yapay zekâ
 * kullanılmadan okunur (aday-tarama.ts). Çıkarılan ünvan, adres ve e-posta okunan sayfaların metninde aranır;
 * bulunamayan firma rapora girmez. Bu modül ücretli bir servis çağırmaz.
 */
/** Aynı anda okunan site ve site başına en uzun süre. */
const TARAMA_PARALEL = 10;
const SITE_SURESI = 20_000;

const kaydet = (gun: string, tur: "kesif" | "arastirma" | "rapor", sonuc: string, basarili: boolean) => db.insert(crmAdayCalismalari).values({ gun, tur, sonuc, basarili });

// ---------- Müşteriler: kayıtlı müşteri aday olarak rapora girmez ----------
const ORTAK_POSTA = new Set(["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "icloud.com", "yandex.com", "hotmail.com.tr", "windowslive.com", "mynet.com", "live.com", "msn.com"]);
async function kayitliMusteriler() {
  const l = await db.select({ unvan: crmCariler.unvan, email: crmCariler.email }).from(crmCariler);
  return {
    unvanlar: new Set(l.map((c) => unvanOzu(c.unvan))),
    alanlar: new Set(l.flatMap((c) => (c.email ?? "").split(/[,;\s]+/)).map((e) => e.split("@")[1]?.toLowerCase()).filter((a) => a && !ORTAK_POSTA.has(a))),
  };
}

// ---------- Firma araştırması ----------
type Bulgu = { unvan: string; adres: string; email: string; telefon: string; urunler: string; uretici: boolean; belgeler: { ad: string; kaynak: string }[]; oneriler: { slug: string; neden: string }[] };
const adresOzu = (u: string) => u.replace(/^https?:\/\/(www\.)?/i, "").replace(/[/?#]+$/, "").toLowerCase();
const standartNo = (m: string) => m.match(/\d{4,5}/)?.[0];

/** Bulguyu okunan sayfalarla karşılaştırır; eksik ya da doğrulanamayan firma elenir. */
export function dogrula(b: Bulgu, sayfalar: { url: string; metin: string }[]): { neden: string } | { neden: null; veri: Pick<Aday, "unvan" | "adres" | "email" | "telefon" | "urunler" | "belgeler" | "oneriler" | "iletisimKaynagi"> } {
  const hepsi = sayfalar.map((s) => s.metin).join("\n");
  const email = b.email.trim().toLowerCase(), unvan = b.unvan.trim(), adres = b.adres.trim();
  if (!hepsi.trim()) return { neden: "Site okunamadı" };
  if (!b.uretici) return { neden: "Üretim ya da belgelendirmeye konu hizmet görünmüyor" };
  if (!unvan || ortusme(unvanOzu(unvan), hepsi) < 0.6) return { neden: "Ünvan sitede doğrulanamadı" };
  if (!adres || ortusme(adres, hepsi) < 0.7) return { neden: "Adres sitede doğrulanamadı" };
  const kaynak = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? sayfalar.find((s) => epostaGeciyor(email, s.metin)) : undefined;
  if (!kaynak) return { neden: "E-posta adresi sitede doğrulanamadı" };
  const belgeler = b.belgeler.filter((x) => {
    const s = sayfalar.find((y) => adresOzu(y.url) === adresOzu(x.kaynak));
    const no = standartNo(x.ad);
    return s && (!s.metin || (no ? s.metin.includes(no) : ortusme(x.ad, s.metin) >= 0.5));
  });
  const varolan = new Set(belgeler.map((x) => standartNo(x.ad)).filter(Boolean));
  const gorulen = new Set<string>();
  const oneriler = b.oneriler.filter((o) => {
    const no = standartNo(o.slug);
    if (gorulen.has(o.slug) || !BELGELER.some((x) => x.slug === o.slug) || (no && varolan.has(no) && !o.slug.includes("gecis"))) return false;
    return gorulen.add(o.slug);
  });
  if (!oneriler.length) return { neden: "Önerilecek ek belge bulunamadı" };
  const telefon = b.telefon.trim().slice(0, 60);
  const rakam = telefon.replace(/\D/g, "").slice(-10);
  return { neden: null, veri: { unvan: unvan.slice(0, 300), adres: adres.slice(0, 500), email, telefon: rakam.length === 10 && hepsi.replace(/\D/g, "").includes(rakam) ? telefon : null, urunler: b.urunler.trim().slice(0, 400), belgeler, oneriler: oneriler.slice(0, 4), iletisimKaynagi: kaynak.url } };
}

/** Doğrulanan firmayı rapora ekler; müşteri ya da ret bildirmiş firma elenir. */
async function sonuclandir(aday: Aday, gun: string, s: ReturnType<typeof dogrula>): Promise<void> {
  const yaz = (v: PgUpdateSetSource<typeof crmAdaylar>) => db.update(crmAdaylar).set({ ...v, guncellenme: new Date() }).where(eq(crmAdaylar.id, aday.id));
  let neden = s.neden;
  if (s.neden === null) {
    const musteri = await kayitliMusteriler();
    if (musteri.unvanlar.has(unvanOzu(s.veri.unvan)) || musteri.alanlar.has(aday.alanAdi)) neden = "CRM'de kayıtlı";
    else if (await retVar(s.veri.email!)) neden = "Bu adres daha önce ret bildirdi";
    else await yaz({ ...s.veri, durum: "yeni", arastirmaGunu: gun });
  }
  if (neden) await yaz({ durum: "elendi", elemeNedeni: neden });
  await kaydet(gun, "arastirma", `${aday.unvan}: ${neden ?? "rapora eklendi"}`, true);
}

/** Site okunamazsa ya da bilgi doğrulanamazsa firma elenir, yeniden denenmez. */
async function arastir(aday: Aday, gun: string): Promise<void> {
  let s: ReturnType<typeof dogrula>;
  try {
    const r = await Promise.race([tara(aday), new Promise<never>((_, ret) => setTimeout(() => ret(new Error("süre")), SITE_SURESI))]);
    s = dogrula(r.bulgu, r.sayfalar);
  } catch {
    s = { neden: "Site okunamadı" };
  }
  await sonuclandir(aday, gun, s);
}

/** Sıradaki firmaları bu çalışmaya ayırır; aynı anda çalışan iki görev aynı firmayı almaz. */
async function ayir(n: number, a: AdayAyarlari): Promise<Aday[]> {
  const eski = sql`now() - interval '10 minutes'`;
  await db.update(crmAdaylar).set({ durum: "sirada" }).where(and(eq(crmAdaylar.durum, "arastiriliyor"), lt(crmAdaylar.guncellenme, eski)));
  await db.update(crmAdaylar).set({ durum: "elendi", elemeNedeni: "Araştırma tamamlanamadı" }).where(and(eq(crmAdaylar.durum, "sirada"), sql`${crmAdaylar.deneme} >= 2`));
  const sec = db.select({ id: crmAdaylar.id }).from(crmAdaylar)
    // Sıra bitince açık veri havuzundan, ayarlardaki sektör ve illere göre firma alınır.
    .where(or(eq(crmAdaylar.durum, "sirada"), and(eq(crmAdaylar.durum, "havuz"), inArray(crmAdaylar.sektor, a.sektorler), or(...a.iller.map((il) => ilike(crmAdaylar.adres, `%${il}%`))))))
    .orderBy(sql`${crmAdaylar.durum} = 'havuz'`, crmAdaylar.id).limit(n).for("update", { skipLocked: true });
  return db.update(crmAdaylar).set({ durum: "arastiriliyor", deneme: sql`${crmAdaylar.deneme} + 1`, guncellenme: new Date() }).where(inArray(crmAdaylar.id, sec)).returning();
}

async function gunDurumu(gun: string) {
  const [hazir, suren] = await Promise.all([
    db.$count(crmAdaylar, eq(crmAdaylar.arastirmaGunu, gun)),
    db.select({ n: count() }).from(crmAdaylar).where(and(eq(crmAdaylar.durum, "arastiriliyor"), sql`${crmAdaylar.guncellenme} > now() - interval '10 minutes'`)),
  ]);
  return { hazir, suren: suren[0].n };
}

/** Günün hedefine ya da verilen süreye ulaşana kadar çalışır. */
export async function adayCalistir(bitis: number, elle = false): Promise<void> {
  const a = await adayAyarlari();
  if (!(a.acik || elle) || !a.sektorler.length || !a.iller.length) return;
  const gun = bugun();
  while (bitis - Date.now() > SITE_SURESI + 15_000) {
    const d = await gunDurumu(gun);
    const eksik = a.gunluk - d.hazir - d.suren;
    if (eksik <= 0) return;
    const secilen = await ayir(Math.min(eksik * 2, TARAMA_PARALEL), a);
    if (!secilen.length) {
      if (!d.suren && !(await db.$count(crmAdayCalismalari, and(eq(crmAdayCalismalari.gun, gun), eq(crmAdayCalismalari.sonuc, HAVUZ_BOS))))) await kaydet(gun, "kesif", HAVUZ_BOS, false);
      return;
    }
    await Promise.all(secilen.map((x) => arastir(x, gun)));
  }
}
const HAVUZ_BOS = "Seçili sektör ve illerde taranacak firma kalmadı. Ayarlar'dan sektör ya da il ekleyin.";

/** Rapor günde bir kez gider; ilk çağıran kazanır. */
export async function raporHakki(gun: string): Promise<boolean> {
  return !(await db.$count(crmAdayCalismalari, and(eq(crmAdayCalismalari.gun, gun), eq(crmAdayCalismalari.tur, "rapor"), eq(crmAdayCalismalari.basarili, true))));
}
export const raporKaydet = (gun: string, basarili: boolean) => kaydet(gun, "rapor", basarili ? "Rapor e-postası gönderildi" : "Rapor e-postası gönderilemedi", basarili);
/** Raporun altındaki uyarı: günün son adımı tamamlanamadıysa nedeni. */
export const raporUyarisi = async (gun: string) => {
  const [r] = await db.select().from(crmAdayCalismalari).where(eq(crmAdayCalismalari.gun, gun)).orderBy(desc(crmAdayCalismalari.id)).limit(1);
  return r && !r.basarili ? r.sonuc : "";
};

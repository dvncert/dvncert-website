import "server-only";
import { and, count, desc, eq, inArray, like, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmAdayCalismalari, crmAdaylar, siteAyarlari } from "@/lib/db/schema";
import { hizmetler } from "@/lib/hizmetler";
import { siteConfig } from "@/lib/site-config";
import { yaziSablonu } from "./ayarlar";
import { bugun } from "./hesap";
import { type Yazi, yaziDoldur } from "./yazilar";

export type Aday = typeof crmAdaylar.$inferSelect;

// ---------- Önerilebilecek belgeler: yalnızca sitede hizmet sayfası olanlar ----------
const HARIC = new Set(["danismanlik", "sistem-belgelendirme", "uluslararasi-belgeler", "tekstil-belgeleri", "entegre-yonetim-sistemi-danismanligi", "ce-belgesi-danismanligi"]);
/** Danışmanlık sayfaları, aynı standardın belgelendirme sayfası yoksa listeye girer. */
const YALNIZ_DANISMANLIK = new Set(["iso-9001-2026-gecis-danismanligi", "iatf-16949-danismanligi", "as9100-danismanligi", "skdm-cbam-danismanligi", "tsrs-surdurulebilirlik-raporlama-danismanligi"]);
export const BELGELER = hizmetler
  .filter((h) => !HARIC.has(h.slug) && (["Sistem Belgelendirme", "Ürün Belgelendirme", "Uluslararası Belgeler"].includes(h.kategori) || YALNIZ_DANISMANLIK.has(h.slug)))
  .map((h) => ({ slug: h.slug, ad: h.baslik.replace(/ Danışmanlığı/, "") }));
const ADLAR = new Map(BELGELER.map((b) => [b.slug, b.ad]));
export const belgeAdi = (slug: string) => ADLAR.get(slug) ?? slug;

// ---------- Ayarlar ----------
export type AdayAyarlari = { acik: boolean; gunluk: number; sinir: number; sektorler: string[]; iller: string[] };
const VARSAYILAN: AdayAyarlari = {
  acik: true,
  gunluk: 50,
  sinir: 3,
  sektorler: ["Makine imalatı", "Metal işleme ve metal eşya", "Plastik ve kauçuk ürünleri", "Elektrik ve elektronik ekipman", "Gıda üretimi", "Tekstil ve hazır giyim", "Yapı malzemeleri", "Mobilya ve ahşap ürünleri", "Ambalaj ve kâğıt", "Otomotiv yan sanayi", "Kimya, boya ve kozmetik", "Tıbbi cihaz"],
  iller: ["İstanbul", "Kocaeli", "Bursa", "Ankara", "İzmir", "Tekirdağ", "Konya", "Gaziantep", "Kayseri", "Manisa", "Sakarya", "Eskişehir"],
};
export async function adayAyarlari(): Promise<AdayAyarlari> {
  const [r] = await db.select({ deger: siteAyarlari.deger }).from(siteAyarlari).where(eq(siteAyarlari.anahtar, "crm.aday"));
  return r?.deger ? { ...VARSAYILAN, ...(JSON.parse(r.deger) as Partial<AdayAyarlari>) } : VARSAYILAN;
}
export async function adayAyarYaz(a: AdayAyarlari): Promise<void> {
  const deger = JSON.stringify(a);
  await db.insert(siteAyarlari).values({ anahtar: "crm.aday", deger }).onConflictDoUpdate({ target: siteAyarlari.anahtar, set: { deger, guncellenme: new Date() } });
}
export const ajanHazir = () => Boolean(process.env.ANTHROPIC_API_KEY);

// ---------- Kayıtlar ----------
export const SEKMELER = { yeni: ["yeni"], yazildi: ["yazildi"], ilgilendi: ["ilgilendi", "musteri"], reddetti: ["reddetti"], elendi: ["elendi", "gecildi"] } as const;
export type Sekme = keyof typeof SEKMELER;
export const SAYFA_BOYU = 25;
export const adaylar = (s: Sekme, sayfa: number) => db.select().from(crmAdaylar).where(inArray(crmAdaylar.durum, [...SEKMELER[s]])).orderBy(desc(crmAdaylar.arastirmaGunu), desc(crmAdaylar.guncellenme), desc(crmAdaylar.id)).limit(SAYFA_BOYU).offset((sayfa - 1) * SAYFA_BOYU);
export const gununAdaylari = (gun: string) => db.select().from(crmAdaylar).where(eq(crmAdaylar.arastirmaGunu, gun)).orderBy(crmAdaylar.id);

export async function adayOzeti() {
  const gun = bugun();
  const [durumlar, [ay], sonlar, [bugunku]] = await Promise.all([
    db.select({ durum: crmAdaylar.durum, n: count() }).from(crmAdaylar).groupBy(crmAdaylar.durum),
    db.select({ t: sql<string>`coalesce(sum(${crmAdayCalismalari.maliyet}), 0)` }).from(crmAdayCalismalari).where(like(crmAdayCalismalari.gun, `${gun.slice(0, 7)}%`)),
    db.select().from(crmAdayCalismalari).orderBy(desc(crmAdayCalismalari.id)).limit(12),
    db.select({ n: count() }).from(crmAdaylar).where(eq(crmAdaylar.arastirmaGunu, gun)),
  ]);
  const sayi = (s: Sekme) => durumlar.filter((d) => (SEKMELER[s] as readonly string[]).includes(d.durum)).reduce((t, d) => t + d.n, 0);
  return { sayi, sirada: durumlar.filter((d) => ["sirada", "arastiriliyor"].includes(d.durum)).reduce((t, d) => t + d.n, 0), ayMaliyet: Number(ay.t), bugunku: bugunku.n, sonlar };
}

/** Ret bildiren adrese, başka bir firma kaydıyla da olsa yeniden yazılmaz. */
export const retVar = async (email: string) =>
  (await db.$count(crmAdaylar, and(eq(crmAdaylar.durum, "reddetti"), sql`lower(${email}) in (lower(coalesce(${crmAdaylar.email}, '')), lower(coalesce(${crmAdaylar.yazilanAdres}, '')))`))) > 0;

/** Firmaya özel tanıtım yazısı: Ayarlar'daki metin, araştırmanın bulgularıyla. */
export const adayYazisi = (sablon: Yazi, a: Aday): Yazi =>
  yaziDoldur(sablon, {
    firma: a.unvan,
    urunler: a.urunler ?? "",
    oneriler: a.oneriler.map((o) => `- ${belgeAdi(o.slug)}: ${o.neden}\n  ${siteConfig.url}/hizmetler/${o.slug}`).join("\n"),
  });
export const adaySablonu = () => yaziSablonu("aday");

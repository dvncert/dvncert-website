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
/** ajan: Claude API ile araştırma. tarama: yapay zekâsız, ücretsiz site taraması (aday-tarama.ts). */
export type Yontem = "ajan" | "tarama";
export type AdayAyarlari = { acik: boolean; yontem: Yontem; gunluk: number; sinir: number; sektorler: string[]; iller: string[] };
const VARSAYILAN: AdayAyarlari = {
  acik: true,
  yontem: "tarama",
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
/** Ücretsiz tarama anahtar istemez. */
export const ajanHazir = (y: Yontem) => y === "tarama" || Boolean(process.env.ANTHROPIC_API_KEY);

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
  return { sayi, sirada: durumlar.filter((d) => ["sirada", "arastiriliyor"].includes(d.durum)).reduce((t, d) => t + d.n, 0), havuz: durumlar.find((d) => d.durum === "havuz")?.n ?? 0, ayMaliyet: Number(ay.t), bugunku: bugunku.n, sonlar };
}

/** Ret bildiren adrese, başka bir firma kaydıyla da olsa yeniden yazılmaz. */
export const retVar = async (email: string) =>
  (await db.$count(crmAdaylar, and(eq(crmAdaylar.durum, "reddetti"), sql`lower(${email}) in (lower(coalesce(${crmAdaylar.email}, '')), lower(coalesce(${crmAdaylar.yazilanAdres}, '')))`))) > 0;

// ---------- Tanıtım yazısının ISO ve CE bölümleri: cümleler sabittir, belge seçimi araştırmadan gelir ----------
const ISO_CUMLE: Record<string, string> = {
  "iso-9001": "müşteri onaylarında, ihalelerde ve ihracatta en sık istenen belge.",
  "iso-9001-2026-gecis-danismanligi": "2015 sürümüne göre alınmış belgelerin geçişi 30 Eylül 2029'a kadar tamamlanmalıdır.",
  "iso-14001": "atık, emisyon ve yasal çevre yükümlülüklerinin düzenli yönetimi.",
  "iso-45001": "üretim sahasındaki risklerin ve iş kazalarının önlenmesi.",
  "iso-50001": "enerji tüketiminin izlenmesi ve iyileştirilmesi.",
  "iso-27001": "müşteri ve üretim bilgilerinin korunması.",
  "iso-22000": "gıda zincirindeki üretim ve ambalaj süreçlerinin güvenliği.",
  "iso-13485": "tıbbi cihaz üretiminde aranan kalite sistemi.",
  "iatf-16949-danismanligi": "otomotiv ana sanayisinin tedarikçilerinden istediği kalite sistemi.",
  "as9100-danismanligi": "havacılık ve savunma tedarikçilerinden istenen kalite sistemi.",
};
/** ISO 9001 başta, en çok dört satır. Sitesinde görünen belge yeniden önerilmez; ISO 9001 varsa sürüm geçişi yazılır. */
function isoSatirlari(a: Aday): string {
  const var_ = (no: string) => a.belgeler.some((b) => b.ad.includes(no));
  const ilk = !var_("9001") ? ["iso-9001"] : a.belgeler.some((b) => /9001\D+2026/.test(b.ad)) ? [] : ["iso-9001-2026-gecis-danismanligi"];
  const ek = [...a.oneriler.map((o) => o.slug), "iso-14001", "iso-45001"].filter((s) => s in ISO_CUMLE && !s.startsWith("iso-9001") && !var_(s.match(/\d{4,5}/)![0]));
  return [...new Set([...ilk, ...ek])].slice(0, 4).map((s) => `- ${belgeAdi(s)}: ${ISO_CUMLE[s]}`).join("\n");
}
function ceYazisi(a: Aday): string {
  const ce = a.oneriler.map((o) => o.slug).filter((s) => s.endsWith("-ce-belgesi"));
  if (!ce.length) return "CE işareti: Ürünlerinizden CE işareti kapsamına girenler varsa uygun yönetmeliğin belirlenmesi, risk değerlendirmesi, teknik dosya ve AB uygunluk beyanı için de destek veriyoruz.";
  return `CE işareti: Ürünleriniz için ${ce.map(belgeAdi).join(", ").replace(/, ([^,]*)$/, " ve $1")} konusunda da destek veriyoruz. Risk değerlendirmesini, teknik dosyayı ve AB uygunluk beyanını birlikte hazırlıyoruz.${ce.includes("makine-ce-belgesi") ? " Makine Emniyeti Yönetmeliği'nin temel hükümleri 20 Ocak 2027'de yürürlüğe girer; bu tarihten sonra piyasaya arz edilen makinelerde dosya ve beyan yeni yönetmeliğe göre hazırlanır." : ""}`;
}

/** Firmaya özel tanıtım yazısı: Ayarlar'daki metin, araştırmanın bulgularıyla. */
export const adayYazisi = (sablon: Yazi, a: Aday): Yazi =>
  yaziDoldur(sablon, {
    firma: a.unvan,
    // Ücretsiz tarama ürün adı bulamadığında bu alanda sektör yazar.
    urunler: a.urunler && a.urunler === a.sektor ? `${a.sektor.toLocaleLowerCase("tr-TR")} alanındaki çalışmalarınız` : (a.urunler ?? "").replace(/[.\s]+$/, ""),
    iso: isoSatirlari(a),
    ce: ceYazisi(a),
    katalog: `${siteConfig.url}/dokumanlar/dvn-cert-hizmet-katalogu.pdf`,
    basvuru: `${siteConfig.url}/basvuru`,
    oneriler: a.oneriler.map((o) => `- ${belgeAdi(o.slug)}: ${o.neden}\n  ${siteConfig.url}/hizmetler/${o.slug}`).join("\n"),
  });
export const adaySablonu = () => yaziSablonu("aday");

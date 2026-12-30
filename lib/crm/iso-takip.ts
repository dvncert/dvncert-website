import "server-only";
import { gunzipSync, gzipSync } from "node:zlib";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmIsoDurum, crmIsoOlaylar, crmIsoStandartlar } from "@/lib/db/schema";
import { isoRaporBildir } from "./bildirim";
import { bugun, gunEkle, gunFarki, tarihYaz } from "./hesap";
import { degisim, isoAdi, type IsoKayit, isoUrl, kayitOku, KOMITELER, oncelikliMi, revizyonlar, VERI_ESKI_GUN } from "./iso-standart";

/**
 * ISO standart takibi. iso.org otomatik okumaya kapalıdır; bu engel aşılmaz.
 * Standartlar: ISO Open Data'dan üretilen açık Relaton kataloğu (yaklaşık haftada bir yenilenir).
 * Duyurular: Global ACI ve ISO komitelerinin erişime açık haber sayfaları.
 */
const KATALOG = "https://raw.githubusercontent.com/relaton/relaton-data-iso/v2";
const KOMITE_SITELERI: Record<string, string> = {
  jtc1sc27: "Bilgi güvenliği komitesi", tc301: "Enerji yönetimi komitesi", tc176sc2: "Kalite sistemleri komitesi", tc283: "İSG komitesi", tc34sc17: "Gıda güvenliği komitesi",
  tc210: "Tıbbi cihaz komitesi", tc292: "İş sürekliliği komitesi", tc309: "Uyum ve yönetişim komitesi", tc207sc7: "Sera gazı komitesi", jtc1sc40: "BT hizmet yönetimi komitesi",
};
/** Beklenmedik toplu değişiklikte (katalog yeniden adlandırılırsa) binlerce istek atılmasın. */
const YENI_SINIRI = 3000;

async function oku(url: string): Promise<string | null> {
  const r = await fetch(url, { signal: AbortSignal.timeout(30_000), cache: "no-store" });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${new URL(url).hostname} yanıtı ${r.status}`);
  return r.text();
}

async function sirayla<T, S>(liste: T[], ayni: number, is: (x: T) => Promise<S>): Promise<S[]> {
  const sonuc: S[] = [];
  let i = 0;
  await Promise.all(Array.from({ length: ayni }, async () => { while (i < liste.length) { const n = i++; sonuc[n] = await is(liste[n]); } }));
  return sonuc;
}

async function standartlariYenile(gun: string): Promise<void> {
  const [durum] = await db.select().from(crmIsoDurum).where(eq(crmIsoDurum.id, 1));
  if (!durum) throw new Error("Başlangıç verisi yüklenmemiş");
  const veriTarihi = (await oku(`${KATALOG}/last_modified.txt`))?.trim();
  if (!veriTarihi || Number.isNaN(Date.parse(veriTarihi))) throw new Error("Katalog tarihi okunamadı");
  if (veriTarihi === durum.veriTarihi) return;
  const dizin = [...((await oku(`${KATALOG}/index-v1.yaml`)) ?? "").matchAll(/file: "?data\/([^"\s]+\.yaml)/g)].map((m) => m[1]);
  if (dizin.length < 50_000) throw new Error("Katalog dizini eksik okundu");
  const bilinen = new Set(gunzipSync(durum.dosyalar).toString("utf8").split("\n")), mevcut = new Set(dizin);
  const yeni = [...mevcut].filter((d) => !bilinen.has(d));
  if (yeni.length > YENI_SINIRI) throw new Error(`Katalogda beklenenden çok yeni kayıt var (${yeni.length})`);
  const eskiler = new Map((await db.select().from(crmIsoStandartlar)).map((k) => [k.proje, k]));
  const okunacak = [...new Set([...yeni, ...[...eskiler.values()].map((k) => k.dosya).filter((d) => mevcut.has(d))])];
  const kayitlar = (await sirayla(okunacak, 16, async (d) => { const y = await oku(`${KATALOG}/data/${d}`); return y ? kayitOku(d, y) : null; })).filter((k): k is IsoKayit => k !== null);
  const goruldu = new Set(kayitlar.map((k) => k.proje));
  const kaybolan = [...eskiler.values()].filter((k) => !mevcut.has(k.dosya) && !goruldu.has(k.proje)).map((k) => k.proje);
  const degisen = kayitlar.filter((k) => { const e = eskiler.get(k.proje); return !e || e.asama !== k.asama || e.kod !== k.kod || e.dosya !== k.dosya || e.yayin !== k.yayin || e.baslik !== k.baslik; });
  const olaylar = degisen.flatMap((k) => {
    const metin = degisim(eskiler.get(k.proje), k, gun);
    const onc = oncelikliMi(k.kod);
    return metin ? [{ gun, kaynak: "standart", baslik: isoAdi(k), metin: onc ? metin : `${metin}\nKonu: ${KOMITELER[k.komite]}\nÖzgün adı: ${k.baslik}`, url: isoUrl(k.proje), anahtar: `${k.proje}:${k.asama}:${veriTarihi}`, oncelikli: onc }] : [];
  });
  const dosyalar = gzipSync([...mevcut].join("\n"));
  await db.transaction(async (t) => {
    for (let i = 0; i < degisen.length; i += 200)
      await t.insert(crmIsoStandartlar).values(degisen.slice(i, i + 200)).onConflictDoUpdate({
        target: crmIsoStandartlar.proje,
        set: { dosya: sql`excluded.dosya`, kod: sql`excluded.kod`, baslik: sql`excluded.baslik`, komite: sql`excluded.komite`, asama: sql`excluded.asama`, yayin: sql`excluded.yayin`, guncellenme: new Date() },
      });
    if (kaybolan.length) await t.delete(crmIsoStandartlar).where(inArray(crmIsoStandartlar.proje, kaybolan));
    if (olaylar.length) await t.insert(crmIsoOlaylar).values(olaylar).onConflictDoNothing();
    await t.update(crmIsoDurum).set({ veriTarihi, dosyalar }).where(eq(crmIsoDurum.id, 1));
  });
}

type Haber = { baslik: string; url: string; tarih: string };
const duzMetin = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

async function globalAci(): Promise<Haber[]> {
  const j = JSON.parse((await oku("https://global-aci.org/wp-json/wp/v2/news?per_page=20&_fields=date,link,title")) ?? "[]") as { date: string; link: string; title: { rendered: string } }[];
  return j.map((h) => ({ baslik: duzMetin(h.title.rendered), url: h.link, tarih: h.date.slice(0, 10) }));
}
async function komiteHaberleri(site: string): Promise<Haber[]> {
  const html = (await oku(`https://committee.iso.org/sites/${site}/home/news.html`)) ?? "";
  const yazilar = html.split("<article").slice(1);
  // Bilgi güvenliği komitesi duyurularını tarihsiz belge bağlantısı olarak yayımlar; ilk görüldüğü gün esas alınır.
  if (!yazilar.length) return [...html.matchAll(/<a[^>]*href="([^"]*\/files\/news\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ baslik: duzMetin(m[2]), url: new URL(m[1], "https://committee.iso.org").href, tarih: bugun() })).filter((h) => h.baslik);
  return yazilar.flatMap((a) => {
    const b = a.match(/entry-title'?"?>\s*<a href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/), t = a.match(/datetime=['"](\d{4}-\d{2}-\d{2})/);
    return b && t ? [{ baslik: duzMetin(b[2]), url: new URL(b[1], "https://committee.iso.org").href, tarih: t[1] }] : [];
  });
}

/** Yeni duyuruları kaydeder. Kaynak ilk kez okunuyorsa veya duyuru eskiyse kayıt rapora girmez. */
async function haberleriYenile(gun: string): Promise<string[]> {
  const kaynaklar: [string, () => Promise<Haber[]>][] = [["Global ACI", globalAci], ...Object.entries(KOMITE_SITELERI).map(([s, ad]): [string, () => Promise<Haber[]>] => [ad, () => komiteHaberleri(s)])];
  const bilinen = new Set((await db.selectDistinct({ k: crmIsoOlaylar.kaynak }).from(crmIsoOlaylar)).map((r) => r.k));
  const sonuc = await Promise.allSettled(kaynaklar.map(async ([ad, al]) => {
    const h = await al();
    if (!h.length) throw new Error("duyuru bulunamadı");
    await db.insert(crmIsoOlaylar).values(h.map((x) => {
      const gecis = /transition/i.test(x.baslik);
      return {
        gun: x.tarih, kaynak: ad, baslik: ad, url: x.url, anahtar: x.url, oncelikli: gecis || (/\bISO\b/.test(x.baslik) && oncelikliMi(x.baslik)),
        metin: `${gecis ? "Sürüm geçişiyle ilgili yeni duyuru" : "Yeni duyuru"} (${tarihYaz(x.tarih)})\nÖzgün başlık: ${x.baslik}\nTürkçe okumak için: https://translate.google.com/translate?sl=en&tl=tr&u=${encodeURIComponent(x.url)}`,
        bildirildi: !bilinen.has(ad) || x.tarih < gunEkle(gun, -45),
      };
    })).onConflictDoNothing();
  }));
  return sonuc.flatMap((s, i) => { if (s.status === "fulfilled") return []; console.error("iso haber", kaynaklar[i][0], s.reason); return [`${kaynaklar[i][0]} duyuruları bugün okunamadı.`]; });
}

/** Günlük kontrol ve rapor. Rapor günde bir kez gider; e-posta gitmezse olaylar sonraki rapora kalır. */
export async function isoGunluk(): Promise<void> {
  const gun = bugun();
  const [once] = await db.select({ raporGunu: crmIsoDurum.raporGunu }).from(crmIsoDurum).where(eq(crmIsoDurum.id, 1));
  if (!once) throw new Error("ISO takibi: başlangıç verisi yüklenmemiş");
  if (once.raporGunu === gun) return;
  const uyarilar: string[] = [];
  try { await standartlariYenile(gun); } catch (e) { console.error("iso standart", e); uyarilar.push(`Standart verisi bugün yenilenemedi: ${e instanceof Error ? e.message : "bilinmeyen hata"}`); }
  uyarilar.push(...(await haberleriYenile(gun)));
  const [[durum], olaylar, hepsi] = await Promise.all([
    db.select({ veriTarihi: crmIsoDurum.veriTarihi }).from(crmIsoDurum).where(eq(crmIsoDurum.id, 1)),
    db.select().from(crmIsoOlaylar).where(eq(crmIsoOlaylar.bildirildi, false)).orderBy(desc(crmIsoOlaylar.oncelikli), desc(crmIsoOlaylar.id)),
    db.select().from(crmIsoStandartlar),
  ]);
  const veriGunu = new Date(durum.veriTarihi).toISOString().slice(0, 10), yas = Math.abs(gunFarki(veriGunu, gun));
  if (yas > VERI_ESKI_GUN) uyarilar.push(`ISO'nun açık verisi ${yas} gündür yenilenmedi. Önemli standartları ISO sitesinden ayrıca kontrol edin.`);
  const gitti = await isoRaporBildir(gun, { olaylar, revizyonlar: revizyonlar(hepsi), veriTarihi: tarihYaz(veriGunu), uyarilar });
  await db.transaction(async (t) => {
    await t.update(crmIsoDurum).set({ kontrol: new Date(), hata: uyarilar.join("\n"), ...(gitti ? { raporGunu: gun } : {}) }).where(eq(crmIsoDurum.id, 1));
    if (gitti && olaylar.length) await t.update(crmIsoOlaylar).set({ bildirildi: true }).where(inArray(crmIsoOlaylar.id, olaylar.map((o) => o.id)));
  });
}

export async function isoSayfasi() {
  const [[durum], olaylar, hepsi] = await Promise.all([
    db.select({ veriTarihi: crmIsoDurum.veriTarihi, kontrol: crmIsoDurum.kontrol, hata: crmIsoDurum.hata }).from(crmIsoDurum).where(eq(crmIsoDurum.id, 1)),
    db.select().from(crmIsoOlaylar).orderBy(desc(crmIsoOlaylar.gun), desc(crmIsoOlaylar.id)).limit(100),
    db.select().from(crmIsoStandartlar),
  ]);
  return { durum: durum ?? null, olaylar, hepsi };
}

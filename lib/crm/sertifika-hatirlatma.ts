import "server-only";
import { and, eq, gt, inArray, isNull, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmBildirimler, crmCariHareketleri, crmTeklifler, siteAyarlari } from "@/lib/db/schema";
import { crmAyarlari } from "./ayarlar";
import { sertifikaSuresiBildir } from "./bildirim";
import { teklifGozetimleri } from "./gozetim";
import { bugun, epostaListesi, gunEkle } from "./hesap";
import { isGunu } from "./is-gunu";
import type { TeklifKalemi } from "./teklif";
import { type Cari, type Teklif, teklifGetir } from "./teklif-veri";
import { muhatap } from "./veri";

/** Sertifikanın bitişine kaç gün kala yazılır. */
export const SERTIFIKA_HATIRLATMA = 7;
/** Müşteriye son yazıdan sonra en az bu kadar gün beklenir. */
const ARA = 3;

const anahtar = (t: Teklif, bitis: string) => `crm.sertifika-hatirlatma.${t.id}.${bitis}`;
/** Yanıt bekleme hatırlatması durdurulduysa (telefonla yanıt alındı) bu da gitmez; bkz. gozetim-hatirlatma.ts. */
const yanitTakibi = (t: Teklif) => `crm.gozetim-hatirlatma.${t.id}.${t.revizyon}`;
const gunu = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(d);

/** Bitişe yedi gün kalan gün; tatile denk gelirse önceki iş günü. Yazı yeni gittiyse ara dolunca. Bitişe yetişmiyorsa null. */
export function sertifikaHatirlatmaGunu(bitis: string, sonTemas: string): string | null {
  let gun = gunEkle(bitis, -SERTIFIKA_HATIRLATMA);
  while (!isGunu(gun)) gun = gunEkle(gun, -1);
  const enErken = gunEkle(sonTemas, ARA);
  if (gun < enErken) for (gun = enErken; !isGunu(gun); ) gun = gunEkle(gun, 1);
  return gun <= bitis ? gun : null;
}

export type SertifikaPlani = { bitis: string; kalemler: TeklifKalemi[]; durum: "bekliyor" | "gitti" | "durdu" | "gonderiliyor" | "hata"; tarih?: string; alici?: string };

/** Gözetim yazısı gönderilmiş, işlemi tamamlanmamış sertifikaların bitiş tarihine göre hatırlatmaları. */
export async function sertifikaPlanlari(t: Teklif, musteri: Cari, gun = bugun()): Promise<SertifikaPlani[]> {
  if (t.tur !== "gozetim" || !["gonderildi", "evrak"].includes(t.durum) || !t.gonderimTarihi || t.islenme) return [];
  // Takipten çıkan, iptal edilen, tamamlanan ya da yenilenip bitişi değişen belgeye yazılmaz.
  const acik = new Map((await teklifGozetimleri(t.kalemler)).filter(({ g }) => g.durum === "bildirildi").map(({ g, is }) => [g.id, is]));
  const gruplar = new Map<string, TeklifKalemi[]>();
  for (const k of t.kalemler) {
    const is = acik.get(k.gozetimId!);
    if (k.belgeBitis && k.belgeBitis >= gun && is?.gecerlilikTarihi === k.belgeBitis) gruplar.set(k.belgeBitis, [...(gruplar.get(k.belgeBitis) ?? []), k]);
  }
  if (!gruplar.size) return [];
  const { ekipEposta } = await crmAyarlari();
  const [kayitlar, gidenler, kime, [odeme]] = await Promise.all([
    db.select().from(siteAyarlari).where(inArray(siteAyarlari.anahtar, [yanitTakibi(t), ...[...gruplar.keys()].map((b) => anahtar(t, b))])),
    db.select().from(crmBildirimler).where(and(eq(crmBildirimler.teklifId, t.id), eq(crmBildirimler.tur, "teklif"), eq(crmBildirimler.basarili, true), ne(crmBildirimler.alici, ekipEposta))).orderBy(crmBildirimler.id),
    muhatap(musteri),
    db.select({ id: crmCariHareketleri.id }).from(crmCariHareketleri).where(and(eq(crmCariHareketleri.tur, "tahsilat"), gt(crmCariHareketleri.olusturulma, t.gonderimTarihi),
      or(eq(crmCariHareketleri.cariId, musteri.id), musteri.danismanId ? eq(crmCariHareketleri.cariId, musteri.danismanId) : undefined, inArray(crmCariHareketleri.isId, [...acik.values()].map((is) => is.id))))).limit(1),
  ]);
  const kayit = new Map(kayitlar.map((k) => [k.anahtar, k.deger]));
  const sonEposta = gidenler.filter((b) => b.kanal === "eposta").at(-1);
  // Yazı hangi adrese gittiyse hatırlatma da oraya gider.
  const alici = epostaListesi(sonEposta?.alici ?? kime.email ?? "")?.[0];
  const ulasmaz = !alici || ["ulasmadi", "spam"].includes(sonEposta?.teslim ?? "");
  const sonTemas = gunu(gidenler.at(-1)?.olusturulma ?? t.gonderimTarihi);
  return [...gruplar].sort(([a], [b]) => a.localeCompare(b)).flatMap(([bitis, kalemler]): SertifikaPlani[] => {
    const durum = kayit.get(anahtar(t, bitis)) ?? (kayit.get(yanitTakibi(t)) === "durdu" ? "durdu" : undefined);
    if (durum) return [{ bitis, kalemler, durum: durum as SertifikaPlani["durum"] }];
    const tarih = sertifikaHatirlatmaGunu(bitis, sonTemas);
    return ulasmaz || odeme || !tarih ? [] : [{ bitis, kalemler, durum: "bekliyor", tarih, alici }];
  });
}

/** İki zamanlayıcı ya da durdurma aynı kaydı birlikte alamaz. */
const ayir = async (t: Teklif, bitis: string, deger: "durdu" | "gonderiliyor") =>
  (await db.insert(siteAyarlari).values({ anahtar: anahtar(t, bitis), deger }).onConflictDoNothing().returning({ a: siteAyarlari.anahtar })).length === 1;

export async function sertifikaHatirlatmaDurdur(t: Teklif, musteri: Cari) {
  for (const p of await sertifikaPlanlari(t, musteri)) if (p.durum === "bekliyor") await ayir(t, p.bitis, "durdu");
}

/** Günlük görev: günü gelen hatırlatmaları gönderir. Her yazı ve bitiş tarihi için bir kez. */
export async function sertifikaHatirlatmalari(gun = bugun()): Promise<number> {
  if (!isGunu(gun)) return 0;
  const adaylar = await db.select({ id: crmTeklifler.id }).from(crmTeklifler).where(and(eq(crmTeklifler.tur, "gozetim"), inArray(crmTeklifler.durum, ["gonderildi", "evrak"]), isNull(crmTeklifler.islenme)));
  let adet = 0;
  for (const { id } of adaylar) {
    try {
      const k = await teklifGetir(id);
      if (!k) continue;
      for (const p of await sertifikaPlanlari(k.t, k.musteri, gun)) {
        if (p.durum !== "bekliyor" || p.tarih! > gun || !(await ayir(k.t, p.bitis, "gonderiliyor"))) continue;
        const kayit = eq(siteAyarlari.anahtar, anahtar(k.t, p.bitis));
        let gitti: boolean;
        try {
          gitti = await sertifikaSuresiBildir(k.t, k.musteri, p.bitis, p.kalemler, p.alici!, gun);
        } catch (e) {
          // Gidip gitmediği bilinmiyor; ikinci kez yazmamak için yeniden denenmez.
          await db.update(siteAyarlari).set({ deger: "hata" }).where(kayit);
          throw e;
        }
        // Sağlayıcı kabul etmediyse ertesi iş günü yeniden denenir.
        if (gitti) {
          adet++;
          await db.update(siteAyarlari).set({ deger: "gitti", guncellenme: new Date() }).where(kayit);
        } else await db.delete(siteAyarlari).where(kayit);
      }
    } catch {
      console.error("Sertifika süresi hatırlatması işlenemedi", id);
    }
  }
  return adet;
}

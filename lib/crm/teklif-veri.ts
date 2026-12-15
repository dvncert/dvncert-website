import "server-only";
import { cookies } from "next/headers";
import { desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler, crmTedarikciUrunleri, crmTeklifler } from "@/lib/db/schema";
import { egitimler } from "@/lib/egitimler";
import { dbKurus } from "./hesap";
import { teklifDurumu, teklifHesapla, type TeklifKalemi, type TeklifTuru } from "./teklif";

export type Teklif = typeof crmTeklifler.$inferSelect;
export type Cari = typeof crmCariler.$inferSelect;

const sorgu = (kosul?: SQL) =>
  db.select({ t: crmTeklifler, musteri: crmCariler }).from(crmTeklifler).innerJoin(crmCariler, eq(crmTeklifler.musteriId, crmCariler.id)).where(kosul).orderBy(desc(crmTeklifler.id));

export async function teklifGetir(id: number) {
  return Number.isInteger(id) && id > 0 && id < 2 ** 31 ? ((await sorgu(eq(crmTeklifler.id, id)))[0] ?? null) : null;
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

/** Satış fiyatının yanında gösterilen alış fiyatı: ürün listesindeki en uygun tedarikçi. */
export async function alisListesi() {
  const r = await db
    .select({ ad: crmTedarikciUrunleri.ad, akreditasyon: crmTedarikciUrunleri.akreditasyon, fiyat: crmTedarikciUrunleri.fiyat, tedarikciId: crmCariler.id, tedarikci: crmCariler.unvan })
    .from(crmTedarikciUrunleri)
    .innerJoin(crmCariler, eq(crmTedarikciUrunleri.tedarikciId, crmCariler.id))
    .where(eq(crmTedarikciUrunleri.aktif, true));
  return r.map((u) => ({ ...u, fiyat: dbKurus(u.fiyat) })).sort((a, b) => a.fiyat - b.fiyat);
}

/** Alış fiyatı ve eğitim içeriği formdan değil, kayıtlardan alınır. */
export async function kalemleriTamamla(tur: string, kalemler: TeklifKalemi[]): Promise<TeklifKalemi[]> {
  if (tur === "egitim") {
    return kalemler.map((k) => {
      const e = egitimler.find((x) => x.slug === k.slug);
      return { ...k, ...(e ? { ad: e.baslik, sure: e.sure, konular: e.konular } : {}) };
    });
  }
  if (tur !== "sistem") return kalemler;
  const liste = await alisListesi();
  const dolu = kalemler.map((k) => {
    const u = liste.find((x) => x.ad === k.ad && x.akreditasyon === k.akreditasyon);
    return { ...k, alis: u?.fiyat ?? 0, tedarikciId: u?.tedarikciId ?? null };
  });
  // Akreditesiz ISO 10002, aynı tedarikçiden 9001 + 14001 + 45001 alınınca ücretsizdir.
  const bul = (no: string) => dolu.find((k) => k.ad.startsWith(no))?.tedarikciId;
  const paket = bul("ISO 9001");
  if (paket && bul("ISO 14001") === paket && bul("ISO 45001") === paket) {
    for (const k of dolu) if (k.ad.startsWith("ISO 10002") && !k.akreditasyon && !k.tedarikciId) k.tedarikciId = paket;
  }
  return dolu;
}

/** /teklif-onay/{token} token'ı httpOnly çereze alır; token adreste kalmaz. */
export const TEKLIF_CEREZI = "dvn-teklif";

export async function tokenTeklifi(token: string | undefined) {
  if (!token || !/^[a-f0-9]{48}$/.test(token)) return null;
  return (await sorgu(eq(crmTeklifler.token, token)))[0] ?? null;
}
export async function cerezTeklifi() {
  return tokenTeklifi((await cookies()).get(TEKLIF_CEREZI)?.value);
}

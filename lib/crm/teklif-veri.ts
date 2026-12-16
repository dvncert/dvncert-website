import "server-only";
import { cookies } from "next/headers";
import { and, desc, eq, inArray, or, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler, crmEvraklar, crmTedarikciUrunleri, crmTeklifler } from "@/lib/db/schema";
import { egitimler } from "@/lib/egitimler";
import { dbKurus, ZORUNLU_EVRAKLAR } from "./hesap";
import { type Alis, listeMaliyetleri, teklifDurumu, teklifHesapla, type TeklifKalemi, type TeklifTuru } from "./teklif";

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

/** Müşteri kartındaki zorunlu evraklar ile bu teklif bağlantısından yüklenenler. */
export async function teklifEvraklari(teklifId: number, cariId: number) {
  return db
    .select({ id: crmEvraklar.id, tur: crmEvraklar.tur, ad: crmEvraklar.ad, dosyaAdi: crmEvraklar.dosyaAdi, teklifId: crmEvraklar.teklifId, olusturulma: crmEvraklar.olusturulma })
    .from(crmEvraklar)
    .where(and(eq(crmEvraklar.cariId, cariId), eq(crmEvraklar.tamam, true), or(eq(crmEvraklar.teklifId, teklifId), inArray(crmEvraklar.tur, ZORUNLU_EVRAKLAR.map(([tur]) => tur)))))
    .orderBy(desc(crmEvraklar.id));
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

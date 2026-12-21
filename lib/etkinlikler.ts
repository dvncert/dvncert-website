/**
 * Eğitim ve etkinlikler — public erişim katmanı.
 * DB'den yayındaki etkinlikleri okur; hata olursa boş dizi döner
 * (statik fallback yok — etkinlikler tamamen admin tarafından yönetilir).
 */

import { desc, eq, sql } from "drizzle-orm";
import { db } from "./db";
import { onbellekli } from "./onbellek";
import { egitimEtkinlikleri as tbl } from "./db/schema";

export type Etkinlik = {
  id: number;
  slug: string;
  baslik: string;
  kategori: string;
  baslangic: Date;
  bitis: Date | null;
  yer: string;
  ozet: string;
  icerik: string;
  gorsel?: string;
  gorselAlt?: string;
  kayitUrl?: string;
  ucretli: boolean;
  seoTitle?: string;
  seoDescription?: string;
  noIndex: boolean;
};

const secim = {
  id: tbl.id,
  slug: tbl.slug,
  baslik: tbl.baslik,
  kategori: tbl.kategori,
  baslangic: tbl.baslangic,
  bitis: tbl.bitis,
  yer: tbl.yer,
  ozet: tbl.ozet,
  icerik: tbl.icerik,
  gorsel: tbl.gorsel,
  gorselAlt: tbl.gorselAlt,
  kayitUrl: tbl.kayitUrl,
  ucretli: tbl.ucretli,
  seoTitle: tbl.seoTitle,
  seoDescription: tbl.seoDescription,
  noIndex: tbl.noIndex,
  gorselVar: sql<boolean>`${tbl.gorselVeri} is not null`,
  guncellenme: tbl.guncellenme,
} as const;

type HamSatir = Awaited<ReturnType<typeof temelSorgu>>[number];

function temelSorgu() {
  return db.select(secim).from(tbl);
}

function bicim(r: HamSatir): Etkinlik {
  return {
    id: r.id,
    slug: r.slug,
    baslik: r.baslik,
    kategori: r.kategori,
    baslangic: r.baslangic,
    bitis: r.bitis,
    yer: r.yer,
    ozet: r.ozet,
    icerik: r.icerik,
    gorsel: r.gorselVar ? `/api/gorsel/etkinlik/${r.id}?v=${new Date(r.guncellenme).getTime()}` : r.gorsel ?? undefined,
    gorselAlt: r.gorselAlt ?? undefined,
    kayitUrl: r.kayitUrl ?? undefined,
    ucretli: r.ucretli,
    seoTitle: r.seoTitle ?? undefined,
    seoDescription: r.seoDescription ?? undefined,
    noIndex: r.noIndex,
  };
}

const kayitlar = onbellekli<Etkinlik[]>("etkinlikler", ["etkinlikler"], async () =>
  (await temelSorgu().where(eq(tbl.yayinda, true)).orderBy(desc(tbl.baslangic))).map(bicim), () => []);

/** Tüm yayındaki etkinlikler — yeni başlangıç tarihi önce. */
export async function etkinlikleriGetir(): Promise<Etkinlik[]> {
  // Önbellek tarihleri metin olarak saklar.
  return (await kayitlar()).map((e) => ({ ...e, baslangic: new Date(e.baslangic), bitis: e.bitis && new Date(e.bitis) }));
}

/** Yaklaşan etkinlikler (başlangıç tarihi şu andan ileride), en yakın önce. */
export async function yaklasanEtkinlikleriGetir(limit = 3): Promise<Etkinlik[]> {
  const simdi = new Date();
  return (await etkinlikleriGetir()).filter((e) => e.baslangic >= simdi).reverse().slice(0, limit);
}

export async function etkinlikDetay(slug: string): Promise<Etkinlik | undefined> {
  return (await etkinlikleriGetir()).find((e) => e.slug === slug);
}

/** Etkinlik başlangıç tarihini Türkçe biçimle. */
export function etkinlikTarihBicim(d: Date, opts: { saatGoster?: boolean } = {}): string {
  return new Date(d).toLocaleString("tr-TR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    ...(opts.saatGoster ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

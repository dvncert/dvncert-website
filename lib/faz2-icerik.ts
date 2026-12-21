/**
 * Faz 2 entity'lerinin public erişim katmanı.
 * Ekip, logolar, dokümanlar ve sayfa SEO override'ı.
 * DB hata verirse boş dizi/undefined döner; admin'le yönetilen tüm içerik.
 */

import { asc, eq, sql } from "drizzle-orm";
import { db } from "./db";
import { onbellekli } from "./onbellek";
import {
  ekipUyeleri,
  logoDosyalari,
  dokumanlar,
  sayfaSeo,
} from "./db/schema";

// ---------- Ekip ----------
export type EkipUyesi = {
  id: number;
  ad: string;
  unvan: string;
  uzmanlik?: string;
  foto?: string;
  fotoAlt?: string;
};

export const ekipUyeleriniGetir = onbellekli<EkipUyesi[]>("ekipUyeleriniGetir", ["ekip"], async () => {
  const rows = await db
    .select({
      id: ekipUyeleri.id,
      ad: ekipUyeleri.ad,
      unvan: ekipUyeleri.unvan,
      uzmanlik: ekipUyeleri.uzmanlik,
      fotoAlt: ekipUyeleri.fotoAlt,
      fotoVar: sql<boolean>`${ekipUyeleri.fotoVeri} is not null`,
      guncellenme: ekipUyeleri.guncellenme,
    })
    .from(ekipUyeleri)
    .where(eq(ekipUyeleri.yayinda, true))
    .orderBy(asc(ekipUyeleri.sira), asc(ekipUyeleri.id));
  return rows.map((r) => ({
    id: r.id,
    ad: r.ad,
    unvan: r.unvan,
    uzmanlik: r.uzmanlik ?? undefined,
    foto: r.fotoVar ? `/api/gorsel/ekip/${r.id}?v=${new Date(r.guncellenme).getTime()}` : undefined,
    fotoAlt: r.fotoAlt ?? undefined,
  }));
}, () => []);

// ---------- Logo dosyaları ----------
export type LogoDosyasi = {
  id: number;
  ad: string;
  aciklama?: string;
  zeminTipi: string;
  dosya?: string;
  dosyaMime?: string;
  dosyaAdi?: string;
};

export const logoDosyalariniGetir = onbellekli<LogoDosyasi[]>("logoDosyalariniGetir", ["logolar"], async () => {
  const rows = await db
    .select({
      id: logoDosyalari.id,
      ad: logoDosyalari.ad,
      aciklama: logoDosyalari.aciklama,
      zeminTipi: logoDosyalari.zeminTipi,
      dosyaMime: logoDosyalari.dosyaMime,
      dosyaAdi: logoDosyalari.dosyaAdi,
      dosyaVar: sql<boolean>`${logoDosyalari.dosyaVeri} is not null`,
      guncellenme: logoDosyalari.guncellenme,
    })
    .from(logoDosyalari)
    .where(eq(logoDosyalari.yayinda, true))
    .orderBy(asc(logoDosyalari.sira), asc(logoDosyalari.id));
  return rows.map((r) => ({
    id: r.id,
    ad: r.ad,
    aciklama: r.aciklama ?? undefined,
    zeminTipi: r.zeminTipi,
    dosya: r.dosyaVar ? `/api/dosya/logo/${r.id}?v=${new Date(r.guncellenme).getTime()}` : undefined,
    dosyaMime: r.dosyaMime ?? undefined,
    dosyaAdi: r.dosyaAdi ?? undefined,
  }));
}, () => []);

// ---------- Dokümanlar ----------
export type DokumanKaydi = {
  id: number;
  kod: string;
  baslik: string;
  aciklama?: string;
  kategori: string;
  tip: string;
  dosya?: string;
  dosyaAdi?: string;
};

export const dokumanlariGetir = onbellekli<DokumanKaydi[]>("dokumanlariGetir", ["dokumanlar"], async () => {
  const rows = await db
    .select({
      id: dokumanlar.id,
      kod: dokumanlar.kod,
      baslik: dokumanlar.baslik,
      aciklama: dokumanlar.aciklama,
      kategori: dokumanlar.kategori,
      tip: dokumanlar.tip,
      dosyaAdi: dokumanlar.dosyaAdi,
      dosyaVar: sql<boolean>`${dokumanlar.dosyaVeri} is not null`,
      guncellenme: dokumanlar.guncellenme,
    })
    .from(dokumanlar)
    .where(eq(dokumanlar.yayinda, true))
    .orderBy(asc(dokumanlar.sira), asc(dokumanlar.id));
  return rows.map((r) => ({
    id: r.id,
    kod: r.kod,
    baslik: r.baslik,
    aciklama: r.aciklama ?? undefined,
    kategori: r.kategori,
    tip: r.tip,
    dosya: r.dosyaVar ? `/api/dosya/dokuman/${r.id}?v=${new Date(r.guncellenme).getTime()}` : undefined,
    dosyaAdi: r.dosyaAdi ?? undefined,
  }));
}, () => []);

// ---------- Sayfa SEO override ----------
export type SayfaSeoKayit = {
  seoTitle?: string;
  seoDescription?: string;
  noIndex: boolean;
  ogImage?: string;
};

/** Bütün kayıtlar tek sorguda okunur; sayfa başına ayrı sorgu veritabanını gün boyu açık tutuyordu. */
const sayfaSeoKayitlari = onbellekli<Record<string, SayfaSeoKayit>>("sayfaSeoKayitlari", ["sayfa-seo"], async () => {
  const rows = await db
    .select({
      yol: sayfaSeo.yol,
      seoTitle: sayfaSeo.seoTitle,
      seoDescription: sayfaSeo.seoDescription,
      noIndex: sayfaSeo.noIndex,
      ogVar: sql<boolean>`${sayfaSeo.ogImageVeri} is not null`,
      guncellenme: sayfaSeo.guncellenme,
    })
    .from(sayfaSeo);
  return Object.fromEntries(rows.map((r) => [r.yol, {
    seoTitle: r.seoTitle ?? undefined,
    seoDescription: r.seoDescription ?? undefined,
    noIndex: r.noIndex,
    ogImage: r.ogVar ? `/api/gorsel/sayfa-seo/${encodeURIComponent(r.yol)}?v=${new Date(r.guncellenme).getTime()}` : undefined,
  }]));
}, () => ({}));

/** Bir sayfanın SEO override'ı; admin kaydedince updateTag('sayfa-seo') ile temizlenir. */
export async function sayfaSeoGetir(yol: string): Promise<SayfaSeoKayit | undefined> {
  return (await sayfaSeoKayitlari())[yol];
}

import { inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { onbellekli } from "@/lib/onbellek";
import { siteAyarlari } from "@/lib/db/schema";
import { siteConfig } from "@/lib/site-config";

/**
 * Admin panelden yönetilen "site_ayarlari" tablosu için yardımcılar.
 * Sosyal medya URL'leri DB'den okunur; tablo boşsa siteConfig.sosyal
 * fallback değerleri kullanılır. Önbelleklidir (lib/onbellek.ts);
 * admin kaydedince updateTag("site-ayarlari") ile anında temizlenir.
 */

export type SosyalKayit = {
  linkedin: string;
  instagram: string;
  twitter: string;
  facebook: string;
};

export const SOSYAL_AYAR_ANAHTARLARI = [
  "sosyal.linkedin",
  "sosyal.instagram",
  "sosyal.twitter",
  "sosyal.facebook",
] as const;

const sosyalKayit = (deger: (anahtar: string) => string | undefined): SosyalKayit => ({
  linkedin: deger("sosyal.linkedin") || siteConfig.sosyal.linkedin || "",
  instagram: deger("sosyal.instagram") || siteConfig.sosyal.instagram || "",
  twitter: deger("sosyal.twitter") || siteConfig.sosyal.twitter || "",
  facebook: deger("sosyal.facebook") || siteConfig.sosyal.facebook || "",
});

/** Sosyal medya URL'lerini önbellekli olarak getirir. */
export const sosyalGetir = onbellekli("sosyalGetir", ["site-ayarlari"], async () => {
  const satirlar = await db
    .select({ anahtar: siteAyarlari.anahtar, deger: siteAyarlari.deger })
    .from(siteAyarlari)
    .where(inArray(siteAyarlari.anahtar, [...SOSYAL_AYAR_ANAHTARLARI]));
  const harita = new Map(satirlar.map((r) => [r.anahtar, r.deger]));
  return sosyalKayit((a) => harita.get(a));
}, () => sosyalKayit(() => undefined));

import { cache } from "react";
import { unstable_cache } from "next/cache";
import { dbHazir } from "./db";

const GUN = 24 * 60 * 60;

/**
 * Site içeriğini veritabanından önbellekli okur. Veritabanına yalnızca panelde kayıt yapılınca
 * (updateTag), yeni yayında (ICERIK_SURUMU, bkz. next.config.ts) ve günde bir kez gidilir;
 * sayfaların kendi yenilenme süresi sorgu doğurmaz.
 *
 * `oku` hatayı yakalamamalıdır: hata önbelleğe girmez, eldeki son içerik kullanılır; o da yoksa `yedek` döner.
 * Sonuç JSON olarak saklanır; Date alanları okuyan tarafta yeniden kurulmalıdır.
 */
export function onbellekli<T>(ad: string, etiketler: string[], oku: () => Promise<T>, yedek: () => T): () => Promise<T> {
  const oku24 = unstable_cache(oku, [ad, process.env.ICERIK_SURUMU ?? ""], { revalidate: GUN, tags: etiketler });
  return cache(async () => {
    if (!dbHazir) return yedek();
    try {
      return await oku24();
    } catch (e) {
      console.error(`${ad}: veritabanı okunamadı, yedek içerik kullanılıyor:`, e);
      return yedek();
    }
  });
}

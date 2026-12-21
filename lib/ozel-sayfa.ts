/**
 * Özel sayfa (admin'den şablonla oluşturulan) public erişim katmanı.
 */

import { eq } from "drizzle-orm";
import { db } from "./db";
import { onbellekli } from "./onbellek";
import { ozelSayfalar } from "./db/schema";

export type OzelSayfa = {
  id: number;
  slug: string;
  baslik: string;
  sablon: string;
  ustEtiket?: string;
  aciklama?: string;
  veri: Record<string, string>;
  seoTitle?: string;
  seoDescription?: string;
  noIndex: boolean;
};

/** Yayındaki bütün özel sayfalar; admin kaydedince updateTag('ozel-sayfalar') ile temizlenir. */
const ozelSayfalariGetir = onbellekli<OzelSayfa[]>("ozelSayfalariGetir", ["ozel-sayfalar"], async () => {
  const rows = await db.select().from(ozelSayfalar).where(eq(ozelSayfalar.yayinda, true));
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    baslik: r.baslik,
    sablon: r.sablon,
    ustEtiket: r.ustEtiket ?? undefined,
    aciklama: r.aciklama ?? undefined,
    veri: (r.veri ?? {}) as Record<string, string>,
    seoTitle: r.seoTitle ?? undefined,
    seoDescription: r.seoDescription ?? undefined,
    noIndex: r.noIndex,
  }));
}, () => []);

export async function ozelSayfaDetay(slug: string): Promise<OzelSayfa | undefined> {
  return (await ozelSayfalariGetir()).find((s) => s.slug === slug);
}

/** Tüm yayındaki özel sayfaların slug'larını döner (sitemap / generateStaticParams için). */
export async function ozelSayfaSluglari(): Promise<string[]> {
  return (await ozelSayfalariGetir()).map((s) => s.slug);
}

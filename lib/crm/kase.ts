import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { siteAyarlari } from "@/lib/db/schema";
import { coz, sifrele } from "@/lib/kripto";

/** Tekliflere basılan kaşe-imza görseli. Depo herkese açık olduğu için dosya olarak değil, veritabanında şifreli tutulur. */
const ANAHTAR = "crm.kaseImza";
export const KASE_MAKS_BAYT = 1024 * 1024;

/** pdfkit geçmeli (interlaced) PNG okuyamaz; bu dosyalar da reddedilir. */
export const kaseUygun = (b: Buffer) =>
  b.length > 33 && b.length <= KASE_MAKS_BAYT && b.subarray(0, 8).toString("latin1") === "\x89PNG\r\n\x1a\n" && b[28] === 0;

/** Görsel yoksa ya da okunamıyorsa null: teklif kaşesiz de açılabilmelidir. */
export async function kaseImza(): Promise<Buffer | null> {
  const [r] = await db.select({ deger: siteAyarlari.deger }).from(siteAyarlari).where(eq(siteAyarlari.anahtar, ANAHTAR));
  if (!r?.deger) return null;
  try {
    const b = coz(Buffer.from(r.deger, "base64"));
    if (kaseUygun(b)) return b;
  } catch (e) {
    console.error("Kaşe-imza okunamadı:", e);
  }
  return null;
}

export async function kaseImzaYaz(png: Buffer | null): Promise<void> {
  if (!png) return void (await db.delete(siteAyarlari).where(eq(siteAyarlari.anahtar, ANAHTAR)));
  const deger = sifrele(png).toString("base64");
  await db.insert(siteAyarlari).values({ anahtar: ANAHTAR, deger }).onConflictDoUpdate({ target: siteAyarlari.anahtar, set: { deger, guncellenme: new Date() } });
}

export const kaseUrl = (b: Buffer) => `data:image/png;base64,${b.toString("base64")}`;

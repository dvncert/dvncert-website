export const DOSYA_ADEDI = 20;
export const DOSYA_LIMIT = 4 * 1024 * 1024;
export const TOPLAM_LIMIT = 40 * 1024 * 1024;
export const TEKNIK_TURLER = ["pdf", "jpg", "jpeg", "png", "webp", "docx", "xlsx"];
export type TeknikEk = { anahtar: string; urun: string };
export function turUygun(ad: string) {
  return ad.includes(".") && TEKNIK_TURLER.includes(ad.split(".").pop()!.toLowerCase());
}

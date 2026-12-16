import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { siteConfig } from "@/lib/site-config";

/** Faturanın PDF'ini oturumsuz açan bağlantı. İmzalıdır: numarası tahmin edilerek başka fatura açılamaz. */
function imza(parasutId: string): string {
  const anahtar = process.env.AUTH_SECRET;
  if (!anahtar) throw new Error("AUTH_SECRET tanımlı değil");
  return createHmac("sha256", anahtar).update(`fatura-baglantisi:${parasutId}`).digest("base64url");
}
export const faturaUrl = (parasutId: string) => `${siteConfig.url}/fatura/${Buffer.from(parasutId).toString("base64url")}.${imza(parasutId)}`;

/** İmza doğruysa Paraşüt fatura numarası, değilse null. */
export function faturaBaglantisiCoz(token: string): string | null {
  const [no, gelen, ...fazla] = token.split(".");
  if (!no || !gelen || fazla.length) return null;
  const parasutId = Buffer.from(no, "base64url").toString();
  const a = Buffer.from(gelen), b = Buffer.from(imza(parasutId));
  return a.length === b.length && timingSafeEqual(a, b) ? parasutId : null;
}

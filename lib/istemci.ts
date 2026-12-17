import "server-only";
import { headers } from "next/headers";

/**
 * Deneme ve gönderim sınırlarında kullanılan istemci adresi. x-forwarded-for'u Vercel yazar, dışarıdan verilen değeri ezer.
 * IPv6'da bir abone milyarlarca adres kullanabilir; bu yüzden /64 bloğu tek istemci sayılır.
 */
export function istemciAdresi(h: Headers | undefined): string {
  const ip = (h?.get("x-forwarded-for")?.split(",")[0] ?? h?.get("x-real-ip") ?? "").trim().toLowerCase().slice(0, 45);
  if (!ip.includes(":") || ip.includes(".")) return ip || "bilinmiyor";
  const [bas, son] = ip.split("::");
  const b = bas ? bas.split(":") : [], s = son ? son.split(":") : [];
  const tam = son === undefined ? b : [...b, ...Array(Math.max(0, 8 - b.length - s.length)).fill("0"), ...s];
  return `${tam.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}
export const istekAdresi = async () => istemciAdresi(await headers());

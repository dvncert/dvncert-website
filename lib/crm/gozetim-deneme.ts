import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { TEKLIF_CEREZI, teklifGetir, tokenTeklifi, type Teklif } from "./teklif-veri";

// Deneme erişimi yalnızca görüntüleme içindir. Yanıt ve evrak işlemleri
// yalnızca 48 haneli gerçek müşteri anahtarını kabul etmeye devam eder.
function imza(t: Teklif, son: number) {
  const anahtar = process.env.AUTH_SECRET;
  if (!anahtar) throw new Error("AUTH_SECRET eksik");
  return createHmac("sha256", anahtar)
    .update(["gozetim-deneme", t.id, t.token, t.revizyon, t.guncellenme.getTime(), son].join(":"))
    .digest("hex");
}

export function denemeKodu(t: Teklif) {
  const son = Date.now() + 86400000;
  return ["test", t.id, son, imza(t, son)].join("-");
}

export async function belgeGosterimi(kod?: string) {
  const deger = kod ?? (await cookies()).get(TEKLIF_CEREZI)?.value;
  if (!deger) return null;
  const test = /^test-(\d{1,10})-(\d{13})-([a-f0-9]{64})$/.exec(deger);
  if (!test) {
    const k = await tokenTeklifi(deger);
    return k && { ...k, deneme: false };
  }
  const son = Number(test[2]);
  if (son <= Date.now()) return null;
  const k = await teklifGetir(Number(test[1]));
  if (!k || k.t.tur !== "gozetim" || !timingSafeEqual(Buffer.from(test[3]), Buffer.from(imza(k.t, son)))) return null;
  return { ...k, deneme: true };
}

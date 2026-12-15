import "server-only";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { crmGozetimler } from "@/lib/db/schema";
import { gozetimListesi } from "./veri";

/**
 * Müşteri bağlantısı: /musteri-onay/{token} token'ı httpOnly çereze alıp temiz
 * adrese yönlendirir; böylece token analitik araçlarına ve Referer'a sızmaz.
 */
export const ONAY_CEREZI = "dvn-onay";

export async function tokenGozetimi(token: string | undefined) {
  if (!token || !/^[a-f0-9]{48}$/.test(token)) return null;
  return (await gozetimListesi(eq(crmGozetimler.token, token)))[0] ?? null;
}

export async function cerezGozetimi() {
  return tokenGozetimi((await cookies()).get(ONAY_CEREZI)?.value);
}

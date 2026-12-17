import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt, like } from "drizzle-orm";
import { db } from "@/lib/db";
import { siteAyarlari as ayar } from "@/lib/db/schema";
import { cookies } from "next/headers";
import { TEKLIF_CEREZI, teklifGetir, tokenTeklifi, type Teklif } from "./teklif-veri";

// Deneme erişimi yalnızca görüntüleme içindir. Yanıt ve evrak işlemleri
// yalnızca 48 haneli gerçek müşteri anahtarını kabul etmeye devam eder.
const omur = 86400000;
const onek = "crm.gozetim-deneme.";
const anahtar = (kod: string) => onek + createHash("sha256").update(kod).digest("hex");
const surum = (t: Teklif) => [t.id, t.revizyon, t.guncellenme.getTime()].join(":");

// Her test ayrı bir geçici erişim alır. Veritabanında yalnızca özeti tutulur.
export async function denemeKodu(t: Teklif) {
  const kod = "test-" + t.id + "-" + randomBytes(32).toString("hex");
  await db.delete(ayar).where(and(like(ayar.anahtar, onek + "%"), lt(ayar.guncellenme, new Date(Date.now() - omur))));
  await db.insert(ayar).values({ anahtar: anahtar(kod), deger: surum(t) });
  return kod;
}

export async function belgeGosterimi(kod?: string) {
  const deger = kod ?? (await cookies()).get(TEKLIF_CEREZI)?.value;
  if (!deger) return null;
  const test = /^test-(\d{1,10})-([a-f0-9]{64})$/.exec(deger);
  if (!test) {
    const k = await tokenTeklifi(deger);
    return k && { ...k, deneme: false };
  }
  const [erisim] = await db.select({ surum: ayar.deger }).from(ayar)
    .where(and(eq(ayar.anahtar, anahtar(deger)), gt(ayar.guncellenme, new Date(Date.now() - omur))));
  if (!erisim) return null;
  const k = await teklifGetir(Number(test[1]));
  if (!k || k.t.tur !== "gozetim" || erisim.surum !== surum(k.t)) return null;
  return { ...k, deneme: true };
}

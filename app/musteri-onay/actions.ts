"use server";

import { and, eq, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { crmGozetimler } from "@/lib/db/schema";
import { yanitBildir } from "@/lib/crm/bildirim";
import { cerezGozetimi } from "@/lib/crm/musteri-baglantisi";

/** Müşteri yanıtı. Yalnızca henüz yanıtlanmamış gözetim güncellenir. */
export async function yanitla(fd: FormData) {
  const k = await cerezGozetimi();
  const yanit = fd.get("yanit");
  if (!k || (yanit !== "onay" && yanit !== "red")) redirect("/musteri-onay");
  const onay = yanit === "onay";
  const not = String(fd.get("not") ?? "").trim().slice(0, 1000);
  const [g] = await db
    .update(crmGozetimler)
    .set({ durum: onay ? "onaylandi" : "reddedildi", yanitTarihi: new Date(), yanitNotu: not || null })
    .where(and(eq(crmGozetimler.id, k.g.id), inArray(crmGozetimler.durum, ["bekliyor", "bildirildi"])))
    .returning();
  if (g) await yanitBildir(g, k.is, k.musteri, onay, not);
  redirect("/musteri-onay");
}

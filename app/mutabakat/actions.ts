"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { crmMutabakatlar } from "@/lib/db/schema";
import { mutabakatYanitBildir } from "@/lib/crm/bildirim";
import { cerezMutabakati } from "@/lib/crm/gonderim";

/** Karşı tarafın yanıtı; bir kez verilir. Mutabık değilse açıklama zorunludur. */
export async function mutabakatYanitla(_: string, fd: FormData): Promise<string> {
  const k = await cerezMutabakati();
  const durum = String(fd.get("yanit"));
  if (!k) return "Oturumunuz sona erdi. Size iletilen bağlantıya yeniden tıklayın.";
  if (durum !== "mutabik" && durum !== "degil") return "Yanıtınızı seçin.";
  const oku = (ad: string, en: number) => String(fd.get(ad) ?? "").trim().slice(0, en);
  const yanitlayan = oku("adSoyad", 160), yanitGorev = oku("gorev", 160), yanitNotu = oku("aciklama", 2000) || null;
  if (!yanitlayan || !yanitGorev) return "Adınızı, soyadınızı ve görevinizi yazın.";
  if (durum === "degil" && !yanitNotu) return "Mutabık olmadığınız kayıtları açıklama alanına yazın.";
  const [m] = await db
    .update(crmMutabakatlar)
    .set({ durum, yanitTarihi: new Date(), yanitlayan, yanitGorev, yanitNotu })
    .where(and(eq(crmMutabakatlar.id, k.m.id), eq(crmMutabakatlar.durum, "gonderildi")))
    .returning();
  if (m) await mutabakatYanitBildir(m, k.cari);
  redirect("/mutabakat");
}

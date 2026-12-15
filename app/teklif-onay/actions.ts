"use server";

import { and, eq, gte } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { crmTeklifler } from "@/lib/db/schema";
import { teklifYanitBildir } from "@/lib/crm/bildirim";
import { bugun } from "@/lib/crm/hesap";
import { cerezTeklifi } from "@/lib/crm/teklif-veri";

/** Müşteri yanıtı. Yalnızca ekranda gördüğü revizyon, süresi içinde ve bir kez yanıtlanabilir. */
export async function teklifYanitla(fd: FormData) {
  const k = await cerezTeklifi();
  const yanit = fd.get("yanit");
  if (!k || (yanit !== "onay" && yanit !== "red")) redirect("/teklif-onay");
  const oku = (ad: string, en: number) => String(fd.get(ad) ?? "").trim().slice(0, en);
  const yanitlayan = oku("adSoyad", 160);
  const yanitGorev = oku("gorev", 160);
  if (!yanitlayan || !yanitGorev) redirect("/teklif-onay?hata=ad");
  const [t] = await db
    .update(crmTeklifler)
    .set({ durum: yanit === "onay" ? "onaylandi" : "reddedildi", yanitTarihi: new Date(), yanitlayan, yanitGorev, yanitNotu: oku("not", 1000) || null })
    .where(and(eq(crmTeklifler.id, k.t.id), eq(crmTeklifler.durum, "gonderildi"), eq(crmTeklifler.revizyon, Number(fd.get("revizyon")) || 0), gte(crmTeklifler.gecerlilik, bugun())))
    .returning();
  if (!t) redirect("/teklif-onay?hata=degisti");
  await teklifYanitBildir(t, k.musteri);
  redirect("/teklif-onay");
}

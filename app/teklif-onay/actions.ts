"use server";

import { and, eq, gte, isNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { crmTeklifler } from "@/lib/db/schema";
import { teklifEvrakBildir, teklifYanitBildir } from "@/lib/crm/bildirim";
import { bugun, ZORUNLU_EVRAKLAR } from "@/lib/crm/hesap";
import { gozetimlereYansit } from "@/lib/crm/gozetim";
import { cerezTeklifi, teklifEvraklari } from "@/lib/crm/teklif-veri";

/** Müşteri yanıtı. Yalnızca ekranda gördüğü revizyon, süresi içinde ve bir kez yanıtlanabilir. */
export async function teklifYanitla(fd: FormData) {
  const k = await cerezTeklifi();
  const yanit = fd.get("yanit");
  if (!k || (yanit !== "onay" && yanit !== "red")) redirect("/teklif-onay");
  const oku = (ad: string, en: number) => String(fd.get(ad) ?? "").trim().slice(0, en);
  const yanitlayan = oku("adSoyad", 160);
  const yanitGorev = oku("gorev", 160);
  if (!yanitlayan || !yanitGorev) redirect("/teklif-onay?hata=ad");
  const durum = yanit === "onay" ? "onaylandi" : "reddedildi", yanitNotu = oku("not", 1000) || null;
  const t = await db.transaction(async (tx) => {
    const [y] = await tx
      .update(crmTeklifler)
      .set({ durum, yanitTarihi: new Date(), yanitlayan, yanitGorev, yanitNotu })
      .where(and(eq(crmTeklifler.id, k.t.id), eq(crmTeklifler.durum, "gonderildi"), eq(crmTeklifler.revizyon, Number(fd.get("revizyon")) || 0), gte(crmTeklifler.gecerlilik, bugun())))
      .returning();
    if (y) await gozetimlereYansit(tx, y, durum, yanitNotu);
    return y;
  });
  if (!t) redirect("/teklif-onay?hata=degisti");
  await teklifYanitBildir(t, k.musteri);
  redirect("/teklif-onay");
}

/** Müşteri yüklemeyi bitirdiğinde ekibe haber verir. Yeni evrak yoksa ya da çift tıklanırsa ikinci e-posta çıkmaz. */
export async function evraklariIlet() {
  const k = await cerezTeklifi();
  if (k?.t.durum !== "onaylandi") redirect("/teklif-onay");
  const { t, musteri } = k;
  const evraklar = await teklifEvraklari(t.id, musteri.id);
  const yeni = evraklar.filter((e) => e.teklifId === t.id && (!t.evrakBildirimi || e.olusturulma > t.evrakBildirimi));
  if (!yeni.length) redirect("/teklif-onay");
  const [ok] = await db
    .update(crmTeklifler)
    .set({ evrakBildirimi: new Date() })
    .where(and(eq(crmTeklifler.id, t.id), t.evrakBildirimi ? eq(crmTeklifler.evrakBildirimi, t.evrakBildirimi) : isNull(crmTeklifler.evrakBildirimi)))
    .returning({ id: crmTeklifler.id });
  if (ok) {
    const var_ = new Set(evraklar.map((e) => e.tur));
    await teklifEvrakBildir(t, musteri, yeni.map((e) => `${e.ad} (${e.dosyaAdi})`), ZORUNLU_EVRAKLAR.filter(([tur]) => !var_.has(tur)).map(([, ad]) => ad));
  }
  redirect("/teklif-onay?m=evrak");
}

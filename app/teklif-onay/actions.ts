"use server";

import { and, eq, gte, isNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { RET_NEDENLERI } from "./nedenler";
import { crmEvraklar, crmTeklifler } from "@/lib/db/schema";
import { teklifEvrakBildir, teklifYanitBildir } from "@/lib/crm/bildirim";
import { farklar, gerekenler, mevcutBilgi } from "@/lib/crm/kurulus";
import { bugun } from "@/lib/crm/hesap";
import { gozetimlereYansit } from "@/lib/crm/gozetim";
import { beklenenEvraklar, cerezTeklifi, evrakiHicYok, karttakiEvraklar, teklifEvraklari } from "@/lib/crm/teklif-veri";

/** Müşteri yanıtı. Yalnızca ekranda gördüğü revizyon, süresi içinde ve bir kez yanıtlanabilir. */
export async function teklifYanitla(fd: FormData) {
  const k = await cerezTeklifi();
  const yol = k?.t.tur === "gozetim" ? "/gozetim-onay" : "/teklif-onay";
  const yanit = fd.get("yanit");
  if (!k || k.t.id !== Number(fd.get("id")) || (yanit !== "onay" && yanit !== "red")) redirect(yol);
  const oku = (ad: string, en: number) => String(fd.get(ad) ?? "").trim().slice(0, en);
  const yanitlayan = oku("adSoyad", 160);
  const yanitGorev = oku("gorev", 160);
  if (!yanitlayan || !yanitGorev) redirect(yol + "?hata=ad");
  const once = mevcutBilgi(k.musteri, k.t.detay);
  const sonra = fd.has("degisti") ? { unvan: oku("unvan", 300), merkez: oku("merkez", 3000), adresler: oku("adresler", 3000) } : once;
  const teyit = { once, sonra };
  if (yanit === "onay" && fd.has("degisti") && (!sonra.unvan || (once.merkez && !sonra.merkez) ||
      (once.adresler && !sonra.adresler) || !farklar(teyit).length)) redirect(yol + "?hata=bilgi");
  // Evrakı hiç olmayan müşterinin gözetim onayı beklemeden kaydedilir; evraklar onaydan sonra aynı sayfada istenir.
  // Kartta güncel kaydı olan evraklar da istenmez.
  const kartta = await karttakiEvraklar(k.t, teyit);
  const durum = yanit === "red" ? "reddedildi" : gerekenler(k.t.tur === "gozetim", teyit).some(([tur]) => !kartta.has(tur)) ? "evrak" : "onaylandi";
  const neden = yanit === "red" ? RET_NEDENLERI.find(x => x === fd.get("neden")) : undefined;
  const yanitNotu = [neden, oku("not", 1000)].filter(Boolean).join(" · ") || null;
  const t = await db.transaction(async (tx) => {
    const [y] = await tx
      .update(crmTeklifler)
      .set({ durum, ...(yanit === "onay" ? { detay: { ...k.t.detay, teyit } } : {}), yanitTarihi: new Date(), yanitlayan, yanitGorev, yanitNotu })
      .where(and(eq(crmTeklifler.id, k.t.id), eq(crmTeklifler.durum, "gonderildi"), eq(crmTeklifler.revizyon, Number(fd.get("revizyon")) || 0), gte(crmTeklifler.gecerlilik, bugun())))
      .returning();
    if (y && durum !== "evrak") await gozetimlereYansit(tx, y, durum, yanitNotu);
    return y;
  });
  if (!t) redirect(yol + "?hata=degisti");
  await teklifYanitBildir(t, k.musteri, await beklenenEvraklar(t));
  redirect(yol);
}

/** Müşteri yüklemeyi bitirdiğinde ekibe haber verir. Yeni evrak yoksa ya da çift tıklanırsa ikinci e-posta çıkmaz. */
export async function evraklariIlet(fd: FormData) {
  const k = await cerezTeklifi();
  const yol = k?.t.tur === "gozetim" ? "/gozetim-onay" : "/teklif-onay";
  if (!k || k.t.id !== Number(fd.get("id")) || !["evrak", "onaylandi"].includes(k.t.durum)) redirect(yol);
  const { t, musteri } = k;
  const gerekli = gerekenler(t.tur === "gozetim", t.detay.teyit, await evrakiHicYok(t));
  const kartta = await karttakiEvraklar(t);
  if (t.durum === "evrak") {
    const sonuc = await db.transaction(async tx => {
      const [bekleyen] = await tx.select({ id: crmTeklifler.id }).from(crmTeklifler)
        .where(and(eq(crmTeklifler.id, t.id), eq(crmTeklifler.durum, "evrak"), eq(crmTeklifler.revizyon, t.revizyon)))
        .for("update");
      if (!bekleyen) return null;
      const belgeler = await tx.select({ tur: crmEvraklar.tur, tarih: crmEvraklar.olusturulma }).from(crmEvraklar)
        .where(and(eq(crmEvraklar.teklifId, t.id), eq(crmEvraklar.cariId, musteri.id), eq(crmEvraklar.tamam, true)))
        .for("share");
      if (t.detay.kontrolNotu && !belgeler.some(e => !t.evrakBildirimi || e.tarih > t.evrakBildirimi)) return "eksik";
      if (!gerekli.length || !gerekli.every(([tur]) => kartta.has(tur) || belgeler.some(e => e.tur === tur))) return "eksik";
      const [onay] = await tx.update(crmTeklifler).set({ durum: "inceleme", evrakBildirimi: new Date() })
        .where(eq(crmTeklifler.id, t.id)).returning();

      return onay;
    });
    if (sonuc === "eksik") redirect(yol + "?hata=eksik");
    if (sonuc) await teklifEvrakBildir(sonuc, musteri, [...new Set((await teklifEvraklari(t.id, musteri.id)).map((e) => e.ad))], []);
    redirect(yol + "?m=evrak");
  }
  const evraklar = await teklifEvraklari(t.id, musteri.id);
  const yeni = evraklar.filter((e) => e.teklifId === t.id && (!t.evrakBildirimi || e.olusturulma > t.evrakBildirimi));
  if (!yeni.length) redirect(yol);
  const [ok] = await db
    .update(crmTeklifler)
    .set({ evrakBildirimi: new Date() })
    .where(and(eq(crmTeklifler.id, t.id), eq(crmTeklifler.durum, "onaylandi"), t.evrakBildirimi ? eq(crmTeklifler.evrakBildirimi, t.evrakBildirimi) : isNull(crmTeklifler.evrakBildirimi)))
    .returning({ id: crmTeklifler.id });
  if (ok) {
    const var_ = new Set([...kartta, ...evraklar.map((e) => e.tur)]);
    await teklifEvrakBildir(t, musteri, yeni.map((e) => `${e.ad} (${e.dosyaAdi})`), gerekli.filter(([tur]) => !var_.has(tur)).map(([, ad]) => ad));
  }
  redirect(yol + "?m=evrak");
}

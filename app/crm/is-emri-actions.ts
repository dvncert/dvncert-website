"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray, isNull, notInArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler, crmEvraklar, crmGozetimler, crmIsler } from "@/lib/db/schema";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { isEmriBildir } from "@/lib/crm/bildirim";
import { cariGetir, gonderimOku } from "@/lib/crm/gonderim";
import { KAPALI_GOZETIM, kurusDb, kurusOku } from "@/lib/crm/hesap";
import { isEmriKaydi } from "@/lib/crm/is-emri";
import { evrakIcerigi } from "@/lib/crm/veri";
import { belgeBilgisi } from "@/lib/crm/yazilar";
import { yetkiKontrol } from "@/lib/crm/yetki";

const EK_SINIRI = 25 * 1024 * 1024;

function don(yol: string, kod: string): never {
  revalidatePath("/crm", "layout");
  redirect(`${yol}${yol.includes("?") ? "&" : "?"}m=${kod}&t=${Date.now()}`);
}

/**
 * Onaylanan gözetimin iş emrini tedarikçiye gönderir. Seçilen tedarikçi ve akreditasyon gözetime yazılır, işe yazılmaz:
 * işteki tedarikçi ilk belgenin alış kaydına aittir. Kayıtlar yalnızca e-posta gittiyse değişir.
 */
export async function isEmriGonder(fd: FormData) {
  await yetkiKontrol();
  const s = (ad: string) => String(fd.get(ad) ?? "").trim();
  const k = await isEmriKaydi(fd.get("teklif"), fd.get("gozetim"));
  if (!k) don("/crm/gozetimler", "isemriyok");
  const { musteri, yol } = k;
  const tedarikci = await cariGetir(Number(s("tedarikciId")));
  if (tedarikci?.tip !== "tedarikci") don(yol, "isemritedarikci");
  const gonderim = gonderimOku(fd, (await crmAyarlari()).denemeEposta);
  if (typeof gonderim === "string") don(yol, gonderim);
  const adresler = s("belgeAdresleri").split(/\r?\n/).map((a) => a.trim()).filter(Boolean);
  if (!adresler.length) don(yol, "talepadres");

  const secilen = k.satirlar.filter(({ is }) => fd.has(`is-${is.id}`)).map(({ g, is }) => ({
    gozetimId: g.id, isId: is.id, standart: is.standart, bilgi: belgeBilgisi(g, is),
    akreditasyon: s(`akreditasyon-${is.id}`).slice(0, 80), alis: s(`alis-${is.id}`) ? kurusOku(s(`alis-${is.id}`)) : null,
    kapsam: s(`kapsam-${is.id}`) || null, kapsamEn: s(`kapsamEn-${is.id}`) || null,
  }));
  if (!secilen.length) don(yol, "talepis");
  if (secilen.some((x) => !x.kapsam)) don(yol, "talepkapsam");
  if (secilen.some((x) => x.alis === null)) don(yol, "tutar");

  const evrakIdleri = [...fd.keys()].filter((a) => /^evrak-\d{1,9}$/.test(a)).map((a) => Number(a.slice(6)));
  const evraklar = evrakIdleri.length
    ? await db.select().from(crmEvraklar).where(and(inArray(crmEvraklar.id, evrakIdleri), eq(crmEvraklar.cariId, musteri.id), eq(crmEvraklar.tamam, true), notInArray(crmEvraklar.tur, ["fatura", "belge"]))).orderBy(crmEvraklar.id)
    : [];
  if (evraklar.reduce((t, e) => t + e.boyut, 0) > EK_SINIRI) don(yol, "talepboyut");
  const ekler = [];
  for (const e of evraklar) ekler.push({ ad: e.ad, dosyaAdi: e.dosyaAdi, veri: await evrakIcerigi(e.id) });

  const ok = await isEmriBildir({ musteri, isler: secilen, adresler, evraklar: ekler, not: s("not").slice(0, 2000), gonderim, teklifId: k.teklifId });
  if (!ok) don(yol, "gonderilemedi");
  if (gonderim.deneme) don(yol, "denemegitti");
  const simdi = new Date();
  await db.transaction(async (tx) => {
    await tx.update(crmCariler).set({ belgeAdresleri: adresler.join("\n"), guncellenme: simdi }).where(eq(crmCariler.id, musteri.id));
    await tx.update(crmCariler).set({ email: gonderim.alici }).where(and(eq(crmCariler.id, tedarikci.id), isNull(crmCariler.email)));
    for (const x of secilen) {
      await tx.update(crmIsler).set({ kapsam: x.kapsam, kapsamEn: x.kapsamEn, guncellenme: simdi }).where(eq(crmIsler.id, x.isId));
      await tx
        .update(crmGozetimler)
        .set({ tedarikciId: tedarikci.id, akreditasyon: x.akreditasyon, alisFiyati: kurusDb(x.alis!), alisFaturali: s("alisFaturali") === "1", isEmriTarihi: simdi })
        .where(and(eq(crmGozetimler.id, x.gozetimId), notInArray(crmGozetimler.durum, KAPALI_GOZETIM)));
    }
  });
  don(k.geri, "isemri");
}

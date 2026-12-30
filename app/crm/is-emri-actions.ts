"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray, isNull, notInArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler, crmEvraklar, crmGozetimler, crmIsler } from "@/lib/db/schema";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { isEmriBildir } from "@/lib/crm/bildirim";
import { gonderimOku } from "@/lib/crm/gonderim";
import { bugun, gozetimAdi, KAPALI_GOZETIM, kurusDb, kurusOku } from "@/lib/crm/hesap";
import { isEmriKaydi, ortakAdres, tedarikciFormu, tedarikciyeAyir } from "@/lib/crm/is-emri";
import { cariyeIsle, evrakIcerigi } from "@/lib/crm/veri";
import { belgeBilgisi } from "@/lib/crm/yazilar";
import { yetkiKontrol } from "@/lib/crm/yetki";

const EK_SINIRI = 25 * 1024 * 1024;

function don(yol: string, kod: string): never {
  revalidatePath("/crm", "layout");
  redirect(`${yol}${yol.includes("?") ? "&" : "?"}m=${kod}&t=${Date.now()}`);
}

/**
 * Onaylanan gözetimin iş emrini gönderir. Her tedarikçiye yalnızca kendi standartlarını içeren ayrı bir e-posta gider. Seçilen tedarikçi ve akreditasyon gözetime yazılır, işe yazılmaz:
 * işteki tedarikçi ilk belgenin alış kaydına aittir. Kayıtlar yalnızca e-posta gittiyse değişir; alış o anda tedarikçinin carisine yazılır.
 */
export async function isEmriGonder(fd: FormData) {
  await yetkiKontrol();
  const s = (ad: string) => String(fd.get(ad) ?? "").trim();
  const k = await isEmriKaydi(fd.get("teklif"), fd.get("gozetim"));
  if (!k) don("/crm/gozetimler", "isemriyok");
  const { musteri, yol } = k;
  const adresler = s("belgeAdresleri").split(/\r?\n/).map((a) => a.trim()).filter(Boolean);
  if (!adresler.length) don(yol, "talepadres");

  const secilen = k.satirlar.filter(({ is }) => fd.has(`is-${is.id}`)).map(({ g, is }) => ({
    tedarikciId: Number(s(`tedarikci-${is.id}`)), gozetimId: g.id, isId: is.id, is, konu: `${is.standart} ${gozetimAdi(g)}`, standart: is.standart, bilgi: belgeBilgisi(g, is),
    akreditasyon: s(`akreditasyon-${is.id}`).slice(0, 80), alis: s(`alis-${is.id}`) ? kurusOku(s(`alis-${is.id}`)) : null,
    kapsam: s(`kapsam-${is.id}`) || null, kapsamEn: s(`kapsamEn-${is.id}`) || null,
  }));
  if (!secilen.length) don(yol, "talepis");
  if (secilen.some((x) => !x.kapsam)) don(yol, "talepkapsam");
  if (secilen.some((x) => x.alis === null)) don(yol, "tutar");

  // Hiçbir e-posta çıkmadan bütün tedarikçilerin alanları denetlenir.
  const gruplar = tedarikciyeAyir(secilen);
  if (![...gruplar.keys()].every((id) => Number.isInteger(id) && id > 0 && id < 2 ** 31)) don(yol, "isemritedarikci");
  const tedarikciler = await db.select({ id: crmCariler.id }).from(crmCariler).where(and(inArray(crmCariler.id, [...gruplar.keys()]), eq(crmCariler.tip, "tedarikci")));
  if (tedarikciler.length !== gruplar.size) don(yol, "isemritedarikci");
  const { denemeEposta } = await crmAyarlari();
  const emirler = [];
  for (const [tedarikciId, isler] of gruplar) {
    const gonderim = gonderimOku(tedarikciFormu(fd, tedarikciId), denemeEposta);
    if (typeof gonderim === "string") don(yol, gonderim);
    emirler.push({ tedarikciId, isler, gonderim, not: s(`not-${tedarikciId}`).slice(0, 2000), alisFaturali: s(`alisFaturali-${tedarikciId}`) === "1" });
  }
  const deneme = fd.get("deneme") === "1";
  if (!deneme && ortakAdres(emirler.map((e) => e.gonderim))) don(yol, "isemriadres");

  const evrakIdleri = [...fd.keys()].filter((a) => /^evrak-\d{1,9}$/.test(a)).map((a) => Number(a.slice(6)));
  const evraklar = evrakIdleri.length
    ? await db.select().from(crmEvraklar).where(and(inArray(crmEvraklar.id, evrakIdleri), eq(crmEvraklar.cariId, musteri.id), eq(crmEvraklar.tamam, true), notInArray(crmEvraklar.tur, ["fatura", "belge"]))).orderBy(crmEvraklar.id)
    : [];
  if (evraklar.reduce((t, e) => t + e.boyut, 0) > EK_SINIRI) don(yol, "talepboyut");
  const ekler = [];
  for (const e of evraklar) ekler.push({ ad: e.ad, dosyaAdi: e.dosyaAdi, veri: await evrakIcerigi(e.id) });

  let giden = 0;
  for (const { tedarikciId, isler, gonderim, not, alisFaturali } of emirler) {
    if (!(await isEmriBildir({ musteri, isler, adresler, evraklar: ekler, not, gonderim, teklifId: k.teklifId }))) continue;
    giden++;
    if (deneme) continue;
    const simdi = new Date();
    await db.transaction(async (tx) => {
      await tx.update(crmCariler).set({ belgeAdresleri: adresler.join("\n"), guncellenme: simdi }).where(eq(crmCariler.id, musteri.id));
      await tx.update(crmCariler).set({ email: gonderim.alici }).where(and(eq(crmCariler.id, tedarikciId), isNull(crmCariler.email)));
      for (const x of isler) {
        await tx.update(crmIsler).set({ kapsam: x.kapsam, kapsamEn: x.kapsamEn, guncellenme: simdi }).where(eq(crmIsler.id, x.isId));
        await tx
          .update(crmGozetimler)
          .set({ tedarikciId, akreditasyon: x.akreditasyon, alisFiyati: kurusDb(x.alis!), alisFaturali, isEmriTarihi: simdi })
          .where(and(eq(crmGozetimler.id, x.gozetimId), notInArray(crmGozetimler.durum, KAPALI_GOZETIM)));
      }
    });
    // Borç iş emriyle yazılır; gözetim tamamlanınca aynı kayıt güncellenir.
    for (const x of isler) await cariyeIsle({
      yalnizAlis: true, kaynak: `gozetim:${x.gozetimId}`, isId: x.isId, musteriId: musteri.id, tedarikciId, faturaCariId: x.is.faturaCariId, tarih: bugun(), aciklama: x.konu,
      satis: 0, satisFaturali: true, alis: x.alis!, alisFaturali, kdvOrani: x.is.kdvOrani,
    });
  }
  if (!giden) don(yol, "gonderilemedi");
  if (giden < emirler.length) don(yol, deneme ? "gonderilemedi" : "isemrikismen");
  if (deneme) don(yol, "denemegitti");
  don(k.geri, "isemri");
}

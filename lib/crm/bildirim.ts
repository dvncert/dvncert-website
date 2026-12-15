import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmBildirimler, crmCariler, crmGozetimler, crmIsler } from "@/lib/db/schema";
import { epostaGonder } from "@/lib/email";
import { siteConfig } from "@/lib/site-config";
import { crmAyarlari } from "./ayarlar";
import { dbKurus, gozetimAdi, kdvHesapla, paraYaz, tarihYaz } from "./hesap";

type Is = typeof crmIsler.$inferSelect;
type Cari = typeof crmCariler.$inferSelect;
type Gozetim = typeof crmGozetimler.$inferSelect;

async function gonderVeKaydet(tur: string, isId: number | null, p: Parameters<typeof epostaGonder>[0]): Promise<boolean> {
  const basarili = await epostaGonder(p);
  await db.insert(crmBildirimler).values({ tur, isId, alici: p.alici, konu: p.konu, basarili });
  return basarili;
}

export function onayUrl(token: string): string {
  return `${siteConfig.url}/musteri-onay/${token}`;
}

/** Müşteriye gözetim/yenileme bildirimi. Başarılıysa durum "bildirildi" olur. */
export async function gozetimBildir(g: Gozetim, is: Is, musteri: Cari): Promise<boolean> {
  if (!musteri.email) return false;
  const yenileme = g.tur === "yenileme";
  const ad = yenileme ? "belge yenileme" : "yıllık gözetim";
  const ok = await gonderVeKaydet("gozetim", is.id, {
    alici: musteri.email,
    konu: `${is.standart} ${ad} bildirimi - ${musteri.unvan}`,
    baslik: yenileme ? "Belge Yenileme Bildirimi" : "Gözetim Bildirimi",
    paragraflar: [
      `Sayın ${musteri.yetkili || "Yetkili"},`,
      yenileme
        ? `${is.standart} belgenizin geçerlilik süresi ${tarihYaz(g.planlananTarih)} tarihinde dolmaktadır. Belgenizin kesintisiz devam edebilmesi için yenileme sürecinin bu tarihten önce tamamlanması gerekir.`
        : `${is.standart} belgenizin yıllık gözetim tarihi ${tarihYaz(g.planlananTarih)} olarak planlanmıştır. Belgenizin geçerliliğini sürdürebilmesi için gözetimin bu tarihe kadar tamamlanması gerekir.`,
    ],
    satirlar: [
      ["Firma", musteri.unvan],
      ["Standart", is.standart],
      ["Akreditasyon", is.akreditasyon],
      ["Belgeyi düzenleyen kuruluş", is.belgeKurulusu ?? ""],
      ["Belge no", is.belgeNo ?? ""],
      ["Kapsam", is.kapsam ?? ""],
      [yenileme ? "Geçerlilik bitişi" : "Gözetim tarihi", tarihYaz(g.planlananTarih)],
    ],
    buton: { ad: "Yanıtla ve evrak yükle", url: onayUrl(g.token) },
    altParagraflar: ["Bağlantı firmanıza özeldir, lütfen üçüncü kişilerle paylaşmayınız. Onayınızın ardından aynı sayfada güncel evraklarınızı yükleyebilirsiniz."],
  });
  if (ok) {
    await db
      .update(crmGozetimler)
      .set({ bildirimTarihi: new Date(), ...(g.durum === "bekliyor" ? { durum: "bildirildi" } : {}) })
      .where(eq(crmGozetimler.id, g.id));
  }
  return ok;
}

/** Muhasebeye satış faturası kesilmesi için bildirim. */
export async function faturaBildir(p: { is: Is; musteri: Cari; konu: string; tarih: string; satis: number }): Promise<boolean> {
  const { muhasebeEposta } = await crmAyarlari();
  const t = kdvHesapla(p.satis, p.is.kdvOrani);
  return gonderVeKaydet("fatura", p.is.id, {
    alici: muhasebeEposta,
    konu: `Fatura kesilecek: ${p.musteri.unvan} - ${p.konu}`,
    baslik: "Fatura Kesim Bildirimi",
    paragraflar: ["Aşağıdaki hizmet tamamlanmıştır. Satış faturasının kesilmesi gerekmektedir."],
    satirlar: [
      ["Müşteri", p.musteri.unvan],
      ["Vergi dairesi / no", [p.musteri.vergiDairesi, p.musteri.vergiNo].filter(Boolean).join(" / ") || "Girilmemiş"],
      ["Adres", p.musteri.adres || "Girilmemiş"],
      ["E-posta", p.musteri.email ?? ""],
      ["Hizmet", p.konu],
      ["Belge no", p.is.belgeNo ?? ""],
      ["Tarih", tarihYaz(p.tarih)],
      ["Tutar (KDV hariç)", paraYaz(t.matrah)],
      [`KDV (%${p.is.kdvOrani})`, paraYaz(t.kdv)],
      ["Genel toplam", paraYaz(t.toplam)],
    ],
    buton: { ad: "İşi CRM'de aç", url: `${siteConfig.url}/crm/isler/${p.is.id}` },
  });
}

/** Müşteri bağlantıdan yanıt verdiğinde ekibe bilgi. */
export async function yanitBildir(g: Gozetim, is: Is, musteri: Cari, onay: boolean, not: string): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("yanit", is.id, {
    alici: ekipEposta,
    konu: `${musteri.unvan}: ${gozetimAdi(g)} ${onay ? "onaylandı" : "onaylanmadı"}`,
    baslik: onay ? "Müşteri Onayladı" : "Müşteri Onaylamadı",
    paragraflar: [`${musteri.unvan}, ${is.standart} için ${gozetimAdi(g).toLocaleLowerCase("tr-TR")} bildirimini yanıtladı.`],
    satirlar: [
      ["Yanıt", onay ? "Onaylandı" : "Onaylanmadı"],
      ["Planlanan tarih", tarihYaz(g.planlananTarih)],
      ["Müşteri notu", not],
      ["Son anlaşılan satış", dbKurus(is.satisFiyati) ? paraYaz(dbKurus(is.satisFiyati)) + " + KDV" : ""],
    ],
    buton: { ad: "CRM'de aç", url: `${siteConfig.url}/crm/isler/${is.id}` },
  });
}

/** Günlük özet: yaklaşan gözetimler. */
export async function ozetBildir(satirlar: { musteri: string; standart: string; ad: string; tarih: string; kalan: number }[]): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("ozet", null, {
    alici: ekipEposta,
    konu: `Gözetim hatırlatması: ${satirlar.length} belge`,
    baslik: "Yaklaşan Gözetim ve Yenilemeler",
    paragraflar: ["Aşağıdaki belgeler için gözetim veya yenileme tarihi yaklaşıyor. Müşteri bildirimini CRM üzerinden gönderebilirsiniz."],
    satirlar: satirlar.map((s) => [
      s.musteri,
      `${s.standart} - ${s.ad}\n${tarihYaz(s.tarih)} (${s.kalan < 0 ? `${-s.kalan} gün geçti` : s.kalan === 0 ? "bugün" : `${s.kalan} gün kaldı`})`,
    ]),
    buton: { ad: "Gözetim listesini aç", url: `${siteConfig.url}/crm/gozetimler` },
  });
}

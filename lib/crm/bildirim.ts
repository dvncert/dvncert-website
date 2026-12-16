import "server-only";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmBildirimler, crmCariler, crmEvraklar, crmFaturalar, crmGozetimler, crmIsler, crmMutabakatlar, crmTeklifler } from "@/lib/db/schema";
import { epostaGonder } from "@/lib/email";
import { paragraflaraBol } from "@/lib/eposta-sablon";
import { siteConfig } from "@/lib/site-config";
import { crmAyarlari } from "./ayarlar";
import { EKSTRE_DUGMESI, EKSTRE_NOTU, ekstreOzeti } from "./ekstre";
import { ekstrePdf, ekstrePdfAdi } from "./ekstre-pdf";
import { evrakIcerigi, muhatap } from "./veri";
import { type AcikFatura, faturaOzeti, odemeOzeti, YAZILAR } from "./yazilar";
import { TEKLIF_EPOSTA_DUGMESI, TEKLIF_EPOSTA_NOTU, TEKLIF_TURLERI, teklifHesapla, teklifOzeti, type TeklifTuru } from "./teklif";
import { teklifPdf, teklifPdfAdi } from "./teklif-pdf";
import { bakiyeAciklama, dbKurus, gozetimAdi, kdvHesapla, paraYaz, tarihYaz } from "./hesap";

type Is = typeof crmIsler.$inferSelect;
type Cari = typeof crmCariler.$inferSelect;
type Gozetim = typeof crmGozetimler.$inferSelect;
type Teklif = typeof crmTeklifler.$inferSelect;
type Mutabakat = typeof crmMutabakatlar.$inferSelect;

async function gonderVeKaydet(tur: string, isId: number | null, p: Parameters<typeof epostaGonder>[0], teklifId: number | null = null, cariId: number | null = null): Promise<boolean> {
  const saglayiciId = await epostaGonder(p);
  await db.insert(crmBildirimler).values({ tur, isId, teklifId, cariId, alici: [p.alici, ...(p.cc ?? [])].join(", "), konu: p.konu, basarili: saglayiciId !== null, saglayiciId });
  return saglayiciId !== null;
}

export function onayUrl(token: string): string {
  return `${siteConfig.url}/musteri-onay/${token}`;
}

/** Danışmana giden yazının hangi müşteriyle ilgili olduğunu söyler. */
const danismanNotu = (m: Awaited<ReturnType<typeof muhatap>>, musteri: Cari) => (m.danisman ? [`Bu yazı, danışmanlığını yürüttüğünüz ${musteri.unvan} firması adına tarafınıza gönderilmiştir.`] : []);

/** Müşteriye (danışmanı varsa danışmana) gözetim/yenileme bildirimi. Başarılıysa durum "bildirildi" olur. */
export async function gozetimBildir(g: Gozetim, is: Is, musteri: Cari): Promise<boolean> {
  const m = await muhatap(musteri);
  if (!m.email) return false;
  const yenileme = g.tur === "yenileme";
  const ad = yenileme ? "belge yenileme" : "yıllık gözetim";
  const ok = await gonderVeKaydet("gozetim", is.id, {
    alici: m.email,
    konu: `${is.standart} ${ad} bildirimi - ${musteri.unvan}`,
    baslik: yenileme ? "Belge Yenileme Bildirimi" : "Gözetim Bildirimi",
    paragraflar: [
      `Sayın ${m.yetkili},`,
      ...danismanNotu(m, musteri),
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
export async function faturaBildir(p: { is: Is; musteri: Cari; fatura: Cari; konu: string; tarih: string; satis: number }): Promise<boolean> {
  const { muhasebeEposta } = await crmAyarlari();
  const t = kdvHesapla(p.satis, p.is.kdvOrani);
  return gonderVeKaydet("fatura", p.is.id, {
    alici: muhasebeEposta,
    konu: `Fatura kesilecek: ${p.fatura.unvan} - ${p.konu}`,
    baslik: "Fatura Kesim Bildirimi",
    paragraflar: ["Aşağıdaki hizmet tamamlanmıştır. Satış faturasının kesilmesi gerekmektedir."],
    satirlar: [
      ["Fatura kesilecek firma", p.fatura.unvan],
      ["Vergi dairesi / no", [p.fatura.vergiDairesi, p.fatura.vergiNo].filter(Boolean).join(" / ") || "Girilmemiş"],
      ["Fatura adresi", p.fatura.adres || "Girilmemiş"],
      ["E-posta", p.fatura.email ?? ""],
      ["Hizmet", p.fatura.id === p.is.tedarikciId ? `${p.konu} (komisyon)` : p.konu],
      ["Belge sahibi", p.fatura.id === p.musteri.id ? "" : p.musteri.unvan],
      ["Belge no", p.is.belgeNo ?? ""],
      ["Tarih", tarihYaz(p.tarih)],
      ["Tutar (KDV hariç)", paraYaz(t.matrah)],
      [`KDV (%${p.is.kdvOrani})`, paraYaz(t.kdv)],
      ["Genel toplam", paraYaz(t.toplam)],
    ],
    buton: { ad: "İşi CRM'de aç", url: `${siteConfig.url}/crm/isler/${p.is.id}` },
  });
}

// ---------- Müşteriye giden yazılar (konu ve metin gönderim penceresinden gelir) ----------
export type Gonderim = { alici: string; cc: string[]; konu: string; metin: string; deneme: boolean };
type Govde = { baslik: string; satirlar: [string, string][]; buton?: { ad: string; url: string }; altParagraflar?: string[]; ekler?: { ad: string; veri: Buffer }[] };

/** Deneme gönderimi yalnızca ekibe gider ve hiçbir kaydı değiştirmez. Adresi olmayan karta, kullanılan adres yazılır. */
async function yaziGonder(tur: string, cari: Cari, p: Gonderim, govde: Govde): Promise<boolean> {
  const ok = await gonderVeKaydet(p.deneme ? "deneme" : tur, null, { alici: p.alici, cc: p.cc, konu: p.deneme ? `[Deneme] ${p.konu}` : p.konu, paragraflar: paragraflaraBol(p.metin), ...govde }, null, cari.id);
  if (ok && !p.deneme) await db.update(crmCariler).set({ email: p.alici }).where(and(eq(crmCariler.id, cari.danismanId ?? cari.id), isNull(crmCariler.email)));
  return ok;
}

export async function sertifikaMusteriyeGonder(cari: Cari, sertifikalar: { evrakId: number; dosyaAdi: string; ozet: [string, string] }[], p: Gonderim): Promise<boolean> {
  const ekler = [];
  for (const x of sertifikalar) ekler.push({ ad: x.dosyaAdi, veri: await evrakIcerigi(x.evrakId) });
  const ok = await yaziGonder("sertifika", cari, p, { baslik: YAZILAR.sertifika.baslik, satirlar: sertifikalar.map((x) => x.ozet), ekler });
  if (ok && !p.deneme) await db.update(crmEvraklar).set({ epostaTarihi: new Date(), epostaAlici: p.alici }).where(inArray(crmEvraklar.id, sertifikalar.map((x) => x.evrakId)));
  return ok;
}

/** Kesilmiş faturanın PDF'ini gönderir. */
export async function faturaMusteriyeGonder(parasutId: string, p: Gonderim): Promise<boolean> {
  const [x] = await db.select({ f: crmFaturalar, cari: crmCariler }).from(crmFaturalar).innerJoin(crmCariler, eq(crmCariler.parasutId, crmFaturalar.parasutCariId)).where(eq(crmFaturalar.parasutId, parasutId));
  if (!x?.f.evrakId) return false;
  const { f, cari } = x;
  const ok = await yaziGonder("efatura", cari, p, {
    baslik: YAZILAR.fatura.baslik,
    satirlar: faturaOzeti(f, cari.unvan),
    ekler: [{ ad: `Fatura ${f.no ?? tarihYaz(f.tarih)}.pdf`.replace(/[\\/:*?"<>|]/g, "-"), veri: await evrakIcerigi(f.evrakId!) }],
  });
  if (ok && !p.deneme) await db.update(crmFaturalar).set({ epostaTarihi: new Date(), epostaAlici: p.alici }).where(eq(crmFaturalar.parasutId, parasutId));
  return ok;
}

export const mutabakatUrl = (token: string) => `${siteConfig.url}/mutabakat/${token}`;
export async function ekstreGonder(m: Mutabakat, cari: Cari, p: Gonderim): Promise<boolean> {
  return yaziGonder("mutabakat", cari, p, {
    baslik: YAZILAR.ekstre.baslik,
    satirlar: ekstreOzeti(m.ekstre, cari.unvan),
    buton: { ad: EKSTRE_DUGMESI, url: mutabakatUrl(m.token) },
    altParagraflar: [EKSTRE_NOTU],
    ekler: [{ ad: ekstrePdfAdi(m.ekstre), veri: await ekstrePdf(m.ekstre, cari, m) }],
  });
}

export const odemeHatirlat = (cari: Cari, faturalar: AcikFatura[], p: Gonderim) => yaziGonder("odeme", cari, p, { baslik: YAZILAR.odeme.baslik, satirlar: odemeOzeti(faturalar) });

/** Cuma sabahı ekibe: hatırlatmalar hazır, gönderim onay bekliyor. */
export async function odemeOzetBildir(liste: { cari: Cari; faturalar: AcikFatura[]; toplam: number }[]): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("odemeozet", null, {
    alici: ekipEposta,
    konu: `Ödeme hatırlatması onayınızı bekliyor: ${liste.length} firma`,
    baslik: "Haftalık Ödeme Hatırlatması",
    paragraflar: ["Aşağıdaki firmaların vadesi geçmiş faturası var. Firmalara henüz e-posta gönderilmedi; metni inceleyip CRM üzerinden gönderebilirsiniz."],
    satirlar: liste.map((x) => [x.cari.unvan, `${paraYaz(x.toplam)}\n${x.faturalar.length} fatura`]),
    buton: { ad: "Hatırlatmaları incele", url: `${siteConfig.url}/crm/odemeler` },
  });
}

export async function mutabakatYanitBildir(m: Mutabakat, cari: Cari): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  const mutabik = m.durum === "mutabik";
  return gonderVeKaydet("yanit", null, {
    alici: ekipEposta,
    konu: `${cari.unvan}: ${mutabik ? "mutabık" : "mutabık değil"}`,
    baslik: mutabik ? "Mutabakat Sağlandı" : "Mutabakat Sağlanamadı",
    paragraflar: [`${cari.unvan}, ${tarihYaz(m.ekstre.bit)} tarihli cari hesap ekstresini yanıtladı.`],
    satirlar: [["Yanıt", mutabik ? "Mutabıkız" : "Mutabık değiliz"], ["Yanıtlayan", [m.yanitlayan, m.yanitGorev].filter(Boolean).join(", ")], ["Ekstredeki bakiye", `${paraYaz(Math.abs(m.ekstre.bakiye))} (${bakiyeAciklama(m.ekstre.bakiye)})`], ["Açıklama", m.yanitNotu ?? ""]],
    buton: { ad: "CRM'de aç", url: `${siteConfig.url}/crm/cariler/${cari.id}?sekme=cari` },
  }, null, cari.id);
}

/** Tedarikçiye belge basım talebi; gönderim, seçilen her işin e-posta geçmişine yazılır. */
export async function basimTalebiBildir(p: { musteri: Cari; tedarikci: Cari; isler: Is[]; adresler: string[]; evraklar: { ad: string; dosyaAdi: string; veri: Buffer }[]; not: string }): Promise<boolean> {
  if (!p.tedarikci.email) return false;
  const alici = p.tedarikci.email;
  const konu = `Belge basım talebi: ${p.musteri.unvan}`;
  const saglayiciId = await epostaGonder({
    alici,
    konu,
    baslik: "Belge Basım Talebi",
    paragraflar: [
      `Sayın ${p.tedarikci.yetkili || "Yetkili"},`,
      `Aşağıda bilgileri yer alan kuruluş için belge basımını rica ederiz.${p.evraklar.length ? " Kuruluşun resmi evrakları ektedir." : ""}`,
      ...(p.not ? [p.not] : []),
    ],
    satirlar: [
      ["Ticari ünvan", p.musteri.unvan],
      ...p.adresler.map((a, i): [string, string] => [p.adresler.length > 1 ? `Adres ${i + 1}` : "Adres", a]),
      ...p.isler.map((i): [string, string] => [i.standart, `Akreditasyon: ${i.akreditasyon || "Akreditesiz"}\nKapsam: ${i.kapsam ?? ""}${i.kapsamEn ? `\nScope: ${i.kapsamEn}` : ""}`]),
      ["Ekler", p.evraklar.map((e) => e.ad).join("\n")],
    ],
    ekler: p.evraklar.map((e) => ({ ad: e.dosyaAdi, veri: e.veri })),
  });
  await db.insert(crmBildirimler).values(p.isler.map((i) => ({ tur: "basim", isId: i.id, alici, konu, basarili: saglayiciId !== null, saglayiciId })));
  return saglayiciId !== null;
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

// ---------- Teklif ----------
export function teklifUrl(token: string): string {
  return `${siteConfig.url}/teklif-onay/${token}`;
}
const teklifAdi = (t: Teklif) => `${TEKLIF_TURLERI[t.tur as TeklifTuru].ad} teklifi`;

/** Gönderim penceresinde önerilen konu ve metin; kullanıcı göndermeden önce değiştirebilir. */
export function teklifYazisi(t: Teklif, musteri: Cari, m: Awaited<ReturnType<typeof muhatap>>, hatirlatma = false): { konu: string; metin: string } {
  const no = `${t.no}${t.revizyon ? ` Rev.${t.revizyon}` : ""}`;
  return {
    konu: `${hatirlatma ? "Hatırlatma: " : ""}${TEKLIF_TURLERI[t.tur as TeklifTuru].ad} Teklifi - ${no}`,
    metin: [
      `Sayın ${m.yetkili},`,
      ...danismanNotu(m, musteri),
      hatirlatma
        ? `Tarafınıza ilettiğimiz ${no} numaralı teklifimiz ${tarihYaz(t.gecerlilik)} tarihine kadar geçerlidir. Değerlendirmenizi tamamladığınızda aşağıdaki bağlantıdan yanıtlayabilirsiniz.`
        : "Talebiniz doğrultusunda hazırladığımız teklifi bilgilerinize sunarız. Teklifi ekteki PDF'ten inceleyebilir, aşağıdaki bağlantıdan çevrim içi onaylayabilirsiniz.",
      "Sorularınız için bu e-postayı yanıtlayabilir ya da bizi arayabilirsiniz.",
    ].join("\n\n"),
  };
}

/** Teklif e-postası: özet, müşteri bağlantısı ve PDF eki. Deneme gönderimi teklifin durumunu etkilemez. */
export async function teklifBildir(t: Teklif, musteri: Cari, p: Gonderim): Promise<boolean> {
  return gonderVeKaydet(p.deneme ? "deneme" : "teklif", null, {
    alici: p.alici,
    cc: p.cc,
    konu: p.deneme ? `[Deneme] ${p.konu}` : p.konu,
    gonderenKutu: "teklif",
    baslik: `${TEKLIF_TURLERI[t.tur as TeklifTuru].ad} Teklifi`,
    paragraflar: paragraflaraBol(p.metin),
    satirlar: teklifOzeti(t, musteri.unvan),
    buton: { ad: TEKLIF_EPOSTA_DUGMESI, url: teklifUrl(t.token) },
    altParagraflar: [TEKLIF_EPOSTA_NOTU],
    ekler: [{ ad: teklifPdfAdi(t), veri: await teklifPdf(t, musteri) }],
  }, t.id);
}

/** Müşteri, teklif onayından sonra yüklediği evrakları ilettiğinde ekibe bilgi. */
export async function teklifEvrakBildir(t: Teklif, musteri: Cari, yuklenen: string[], eksik: string[]): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("teklif", null, {
    alici: ekipEposta,
    konu: `${musteri.unvan}: evraklar yüklendi (${t.no})`,
    baslik: "Müşteri Evrak Yükledi",
    paragraflar: [`${musteri.unvan}, ${t.no} numaralı teklifin onayından sonra evraklarını yükledi. Dosyalar müşteri kartındadır.`],
    satirlar: [["Yüklenen", yuklenen.join("\n")], ["Eksik", eksik.join("\n") || "Yok"]],
    buton: { ad: "Evrakları CRM'de aç", url: `${siteConfig.url}/crm/cariler/${musteri.id}?sekme=evraklar` },
  }, t.id);
}

/** Süresi dolmak üzere olan yanıtsız teklifler; müşteriye hatırlatmayı ekip gönderir. */
export async function teklifSuresiBildir(liste: { t: Teklif; musteri: Cari }[]): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("ozet", null, {
    alici: ekipEposta,
    konu: `Yanıt bekleyen teklif: ${liste.length} teklifin süresi doluyor`,
    baslik: "Süresi Dolmak Üzere Olan Teklifler",
    paragraflar: ["Aşağıdaki teklifler yanıtlanmadı. Teklif sayfasındaki \"Hatırlat\" düğmesiyle müşteriye hatırlatma gönderebilirsiniz."],
    satirlar: liste.map(({ t, musteri }) => [t.no, `${musteri.unvan}\n${paraYaz(teklifHesapla(t).matrah)} + KDV, son gün ${tarihYaz(t.gecerlilik)}`]),
    buton: { ad: "Teklifleri aç", url: `${siteConfig.url}/crm/teklifler` },
  });
}

/** Gönderilen e-posta alıcıya ulaşmadığında ekibe bilgi. */
export async function ulasmadiBildir(b: typeof crmBildirimler.$inferSelect): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  const yol = b.teklifId ? `/crm/teklifler/${b.teklifId}` : b.isId ? `/crm/isler/${b.isId}` : b.cariId ? `/crm/cariler/${b.cariId}` : "/crm";
  return gonderVeKaydet("ulasmadi", b.isId, {
    alici: ekipEposta,
    konu: `E-posta ulaşmadı: ${b.alici}`,
    baslik: "E-posta Alıcıya Ulaşmadı",
    paragraflar: ["Aşağıdaki e-posta alıcının sunucusu tarafından kabul edilmedi. Adresi kontrol edip yeniden gönderin."],
    satirlar: [["Alıcı", b.alici], ["Konu", b.konu]],
    buton: { ad: "CRM'de aç", url: `${siteConfig.url}${yol}` },
  }, b.teklifId);
}

export async function teklifYanitBildir(t: Teklif, musteri: Cari): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  const onay = t.durum === "onaylandi";
  return gonderVeKaydet("teklif", null, {
    alici: ekipEposta,
    konu: `${musteri.unvan}: teklif ${onay ? "onaylandı" : "onaylanmadı"} (${t.no})`,
    baslik: onay ? "Teklif Onaylandı" : "Teklif Onaylanmadı",
    paragraflar: [`${musteri.unvan}, ${t.no} numaralı teklifi yanıtladı.`],
    satirlar: [
      ["Yanıtlayan", [t.yanitlayan, t.yanitGorev].filter(Boolean).join(", ")],
      ["Teklif", teklifAdi(t)],
      ["Tutar", `${paraYaz(teklifHesapla(t).matrah)} + KDV`],
      ["Müşteri notu", t.yanitNotu ?? ""],
    ],
    buton: { ad: "Teklifi CRM'de aç", url: `${siteConfig.url}/crm/teklifler/${t.id}` },
  }, t.id);
}

/** Eğitim ve danışmanlık bedeli için muhasebeye fatura bildirimi. */
export async function teklifFaturaBildir(t: Teklif, musteri: Cari, tarih: string): Promise<boolean> {
  const { muhasebeEposta } = await crmAyarlari();
  const h = teklifHesapla(t);
  return gonderVeKaydet("fatura", null, {
    alici: muhasebeEposta,
    konu: `Fatura kesilecek: ${musteri.unvan} - ${TEKLIF_TURLERI[t.tur as TeklifTuru].ad}`,
    baslik: "Fatura Kesim Bildirimi",
    paragraflar: ["Aşağıdaki hizmet tamamlanmıştır. Satış faturasının kesilmesi gerekmektedir."],
    satirlar: [
      ["Müşteri", musteri.unvan],
      ["Vergi dairesi / no", [musteri.vergiDairesi, musteri.vergiNo].filter(Boolean).join(" / ") || "Girilmemiş"],
      ["Fatura adresi", musteri.adres || "Girilmemiş"],
      ["E-posta", musteri.email ?? ""],
      ["Hizmet", t.kalemler.map((k) => k.ad).join("\n")],
      ["Teklif no", t.no],
      ["Tarih", tarihYaz(tarih)],
      ["Tutar (KDV hariç)", paraYaz(h.matrah)],
      [`KDV (%${t.kdvOrani})`, paraYaz(h.kdv)],
      ["Genel toplam", paraYaz(h.toplam)],
    ],
    buton: { ad: "Teklifi CRM'de aç", url: `${siteConfig.url}/crm/teklifler/${t.id}` },
  }, t.id);
}

import "server-only";
import { denemeKodu } from "./gozetim-deneme";
import { GOZETIM_DUGMESI, GOZETIM_NOTU, gozetimMetni, sadeceBilgi } from "./gozetim-eposta";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmBildirimler, crmCariler, crmEvraklar, crmFaturalar, crmIsler, crmMutabakatlar, crmTeklifler } from "@/lib/db/schema";
import { epostaGonder } from "@/lib/email";
import { paragraflaraBol } from "@/lib/eposta-sablon";
import { siteConfig } from "@/lib/site-config";
import { type Aday, belgeAdi } from "./aday";
import { type IsoRapor, isoRaporSatirlari } from "./iso-standart";
import { crmAyarlari, waSablonu, yaziSablonu } from "./ayarlar";
import { bankaSatirlari } from "./banka";
import { EKSTRE_DUGMESI, EKSTRE_NOTU, ekstreOzeti } from "./ekstre";
import { ekstrePdf, ekstrePdfAdi } from "./ekstre-pdf";
import { evrakIcerigi, muhatap } from "./veri";
import { EVRAK_DUGMESI, EVRAK_NOTU, type AcikFatura, basimMetni, basimOzeti, type Degerler, faturaOzeti, ihtarOzeti, type IptalBelgesi, iptalOzeti, odemeOzeti, ornekDegerler, type Yazi, yaziDoldur, type YaziKodu, YAZILAR, yaziTanimi } from "./yazilar";
import { bildirimOzeti, TEKLIF_EPOSTA_DUGMESI, TEKLIF_EPOSTA_NOTU, TEKLIF_TURLERI, teklifBasligi, teklifHesapla, teklifOzeti, type TeklifTuru } from "./teklif";
import { waDoldur } from "./whatsapp";
import { teklifPdf, teklifPdfAdi } from "./teklif-pdf";
import { alanAdlari, farklar } from "./kurulus";
import { bakiyeAciklama, bugun, GOZETIM_BILDIRIM, gozetimAdi, gunFarki, kdvHesapla, paraYaz, tarihYaz } from "./hesap";

type Is = typeof crmIsler.$inferSelect;
type Cari = typeof crmCariler.$inferSelect;
type Teklif = typeof crmTeklifler.$inferSelect;
type Mutabakat = typeof crmMutabakatlar.$inferSelect;

async function gonderVeKaydet(tur: string, isId: number | null, p: Parameters<typeof epostaGonder>[0], teklifId: number | null = null, cariId: number | null = null): Promise<boolean> {
  const saglayiciId = await epostaGonder(p);
  await db.insert(crmBildirimler).values({ tur, isId, teklifId, cariId, alici: [p.alici, ...(p.cc ?? [])].join(", "), konu: p.konu, basarili: saglayiciId !== null, saglayiciId });
  return saglayiciId !== null;
}

/** Ekibe ve muhasebeye kendiliğinden giden yazı: Ayarlar'daki metin, kaydın bilgileriyle. */
async function hazirYazi(kod: YaziKodu, d: Degerler) {
  const y = yaziDoldur(await yaziSablonu(kod), d);
  return { konu: y.konu, paragraflar: paragraflaraBol(y.metin) };
}

const bankamiz = async () => bankaSatirlari(await crmAyarlari());

/** Muhasebeye satış faturası kesilmesi için bildirim. */
export async function faturaBildir(p: { is: Is; musteri: Cari; fatura: Cari; konu: string; tarih: string; satis: number }): Promise<boolean> {
  const { muhasebeEposta } = await crmAyarlari();
  const t = kdvHesapla(p.satis, p.is.kdvOrani);
  return gonderVeKaydet("fatura", p.is.id, {
    alici: muhasebeEposta,
    ...(await hazirYazi("faturaKes", { firma: p.fatura.unvan, hizmet: p.konu, tutar: paraYaz(t.matrah) })),
    baslik: YAZILAR.faturaKes.baslik,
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
type Govde = { baslik: string; satirlar: [string, string][]; buton?: { ad: string; url: string }; altParagraflar?: string[]; banka?: [string, string][]; ekler?: { ad: string; veri: Buffer }[] };

/** Test maili yalnızca Ayarlar'daki test adresine gider ve hiçbir kaydı değiştirmez. Adresi olmayan karta, kullanılan adres yazılır. */
async function yaziGonder(tur: string, cari: Cari, p: Gonderim, govde: Govde, isId: number | null = null): Promise<boolean> {
  const ok = await gonderVeKaydet(p.deneme ? "deneme" : tur, p.deneme ? null : isId, { alici: p.alici, cc: p.cc, konu: p.deneme ? `[Test] ${p.konu}` : p.konu, paragraflar: paragraflaraBol(p.metin), ...govde }, null, cari.id);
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
    banka: await bankamiz(),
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

export const odemeHatirlat = async (cari: Cari, faturalar: AcikFatura[], p: Gonderim) => yaziGonder("odeme", cari, p, { baslik: YAZILAR.odeme.baslik, satirlar: odemeOzeti(faturalar), banka: await bankamiz() });

export const ihtarGonder = async (cari: Cari, faturalar: AcikFatura[], sonTarih: string, sertifikalar: string[], p: Gonderim) => yaziGonder("ihtar", cari, p, { baslik: YAZILAR.ihtar.baslik, satirlar: ihtarOzeti(faturalar, sonTarih, sertifikalar), banka: await bankamiz() });

/** Tek e-posta gider; iptal listesi belge bazında takip edildiği için kayıt her belgeye yazılır. */
export async function iptalBildir(cari: Cari, belgeler: IptalBelgesi[], p: Gonderim): Promise<boolean> {
  const konu = p.deneme ? `[Test] ${p.konu}` : p.konu;
  const saglayiciId = await epostaGonder({ alici: p.alici, konu, baslik: YAZILAR.iptal.baslik, paragraflar: paragraflaraBol(p.metin), satirlar: iptalOzeti(belgeler) });
  const kayit = { cariId: cari.id, alici: p.alici, konu, basarili: saglayiciId !== null, saglayiciId };
  await db.insert(crmBildirimler).values(p.deneme ? [{ tur: "deneme", ...kayit }] : belgeler.map((b) => ({ tur: "iptal", isId: b.isId, ...kayit })));
  return saglayiciId !== null;
}

/** Cuma sabahı ekibe: hatırlatmalar hazır, gönderim onay bekliyor. */
export async function odemeOzetBildir(liste: { cari: Cari; faturalar: AcikFatura[]; toplam: number }[]): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("odemeozet", null, {
    alici: ekipEposta,
    ...(await hazirYazi("odemeOzet", { sayi: String(liste.length) })),
    baslik: YAZILAR.odemeOzet.baslik,
    satirlar: liste.map((x) => [x.cari.unvan, `${paraYaz(x.toplam)}\n${x.faturalar.length} fatura`]),
    buton: { ad: "Hatırlatmaları incele", url: `${siteConfig.url}/crm/odemeler` },
  });
}

export async function mutabakatYanitBildir(m: Mutabakat, cari: Cari): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  const mutabik = m.durum === "mutabik";
  return gonderVeKaydet("yanit", null, {
    alici: ekipEposta,
    ...(await hazirYazi("mutabakatYanit", { firma: cari.unvan, tarih: tarihYaz(m.ekstre.bit), sonuc: mutabik ? "mutabık" : "mutabık değil" })),
    baslik: mutabik ? "Mutabakat Sağlandı" : "Mutabakat Sağlanamadı",
    satirlar: [["Yanıt", mutabik ? "Mutabıkız" : "Mutabık değiliz"], ["Yanıtlayan", [m.yanitlayan, m.yanitGorev].filter(Boolean).join(", ")], ["Ekstredeki bakiye", `${paraYaz(Math.abs(m.ekstre.bakiye))} (${bakiyeAciklama(m.ekstre.bakiye)})`], ["Açıklama", m.yanitNotu ?? ""]],
    buton: { ad: "CRM'de aç", url: `${siteConfig.url}/crm/cariler/${cari.id}?sekme=cari` },
  }, null, cari.id);
}

export const basimYazisi = async (musteri: Cari): Promise<Yazi> => yaziDoldur(await yaziSablonu("basim"), { firma: musteri.unvan, yetkili: "Yetkili" });

/** Tedarikçiye belge basım talebi; gönderim, seçilen her işin e-posta geçmişine yazılır. */
export async function basimTalebiBildir(p: { musteri: Cari; isler: Is[]; adresler: string[]; evraklar: { ad: string; dosyaAdi: string; veri: Buffer }[]; not: string; gonderim: Gonderim }): Promise<boolean> {
  const { alici, deneme, metin } = p.gonderim;
  const konu = deneme ? `[Test] ${p.gonderim.konu}` : p.gonderim.konu;
  const saglayiciId = await epostaGonder({
    alici,
    konu,
    baslik: YAZILAR.basim.baslik,
    paragraflar: paragraflaraBol(basimMetni(metin, false, p.not)),
    satirlar: basimOzeti({ unvan: p.musteri.unvan, adresler: p.adresler, isler: p.isler, evraklar: p.evraklar.map((e) => e.ad) }),
    ekler: p.evraklar.map((e) => ({ ad: e.dosyaAdi, veri: e.veri })),
  });
  const kayit = { alici, konu, basarili: saglayiciId !== null, saglayiciId };
  await db.insert(crmBildirimler).values(deneme ? [{ tur: "deneme", ...kayit }] : p.isler.map((i) => ({ tur: "basim", isId: i.id, cariId: i.tedarikciId, ...kayit })));
  return saglayiciId !== null;
}

/** Onaylanan gözetimin iş emri; her işin ve gözetim yazısının gönderim geçmişine yazılır. */
export async function isEmriBildir(p: { musteri: Cari; isler: { isId: number; standart: string; akreditasyon: string; kapsam: string | null; kapsamEn: string | null; bilgi: string }[]; adresler: string[]; evraklar: { ad: string; dosyaAdi: string; veri: Buffer }[]; not: string; gonderim: Gonderim; teklifId: number | null }): Promise<boolean> {
  const { alici, cc, deneme, metin } = p.gonderim;
  const konu = deneme ? `[Test] ${p.gonderim.konu}` : p.gonderim.konu;
  const saglayiciId = await epostaGonder({
    alici, cc, konu,
    baslik: YAZILAR.isEmri.baslik,
    paragraflar: paragraflaraBol(basimMetni(metin, p.evraklar.length > 0, p.not)),
    satirlar: basimOzeti({ unvan: p.musteri.unvan, adresler: p.adresler, isler: p.isler, evraklar: p.evraklar.map((e) => e.ad) }),
    ekler: p.evraklar.map((e) => ({ ad: e.dosyaAdi, veri: e.veri })),
  });
  const kayit = { alici: [alici, ...cc].join(", "), konu, basarili: saglayiciId !== null, saglayiciId };
  await db.insert(crmBildirimler).values(deneme ? [{ tur: "deneme", ...kayit }] : p.isler.map((i) => ({ tur: "isemri", isId: i.isId, teklifId: p.teklifId, ...kayit })));
  return saglayiciId !== null;
}

/** Ayarlar'daki yazının örnek bilgilerle test maili. */
export async function yaziTestGonder(kod: YaziKodu, y: Yazi, alici: string): Promise<boolean> {
  const t = yaziTanimi(kod), o = yaziDoldur(y, ornekDegerler);
  return gonderVeKaydet("deneme", null, {
    alici, konu: `[Test] ${o.konu}`, baslik: t.baslik, paragraflar: paragraflaraBol(o.metin), satirlar: t.satirlar,
    buton: t.dugme ? { ad: t.dugme, url: siteConfig.url } : undefined, altParagraflar: t.dipnot ? [t.dipnot] : [],
    banka: t.banka ? await bankamiz() : [],
  });
}

/** Günlük özet: yaklaşan gözetimler. */
export async function ozetBildir(satirlar: { musteri: string; standart: string; ad: string; tarih: string; kalan: number; bildirildi: boolean }[]): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("ozet", null, {
    alici: ekipEposta,
    ...(await hazirYazi("gozetimOzet", { sayi: String(satirlar.length) })),
    baslik: YAZILAR.gozetimOzet.baslik,
    satirlar: satirlar.map((s) => [
      s.musteri,
      `${s.standart} - ${s.ad}\n${tarihYaz(s.tarih)} (${s.kalan < 0 ? `${-s.kalan} gün geçti` : s.kalan === 0 ? "bugün" : `${s.kalan} gün kaldı`})${s.kalan <= GOZETIM_BILDIRIM && !s.bildirildi ? "\nMüşteriye bildirim gönderilmeli" : ""}`,
    ]),
    buton: { ad: "Gözetim listesini aç", url: `${siteConfig.url}/crm/gozetimler` },
  });
}

// ---------- Teklif ----------
export function teklifUrl(token: string): string {
  return `${siteConfig.url}/teklif-onay/${token}`;
}
const YENILEME_ADI = gozetimAdi({ tur: "yenileme", sira: 0 });
const teklifAdi = (t: Teklif) => `${TEKLIF_TURLERI[t.tur as TeklifTuru].ad} teklifi`;

type Muhatap = Awaited<ReturnType<typeof muhatap>>;
const teklifKodu = (t: Teklif, hatirlatma: boolean) => (hatirlatma ? "teklifHatirlatma" : t.tur !== "gozetim" ? "teklif" : t.kalemler.every((k) => k.islem === YENILEME_ADI) ? "yenileme" : "gozetim");
const teklifDegerleri = (t: Teklif, musteri: Cari, m: Muhatap): Degerler => {
  const ozet = t.tur === "gozetim" ? bildirimOzeti(t.kalemler, t.tarih) : null;
  return {
  firma: musteri.unvan, yetkili: m.yetkili, teklifNo: `${t.no}${t.revizyon ? ` Rev.${t.revizyon}` : ""}`, teklifTuru: TEKLIF_TURLERI[t.tur as TeklifTuru].ad, gecerlilik: tarihYaz(t.gecerlilik),
  ...(ozet ? { belgeTakvimi: ozet.satirlar, odemeRicasi: ozet.eylem, standart: [...new Set(t.kalemler.map((k) => k.ad))].join(", "), gozetimTarihi: tarihYaz(t.kalemler.map((k) => k.planlanan!).sort()[0]) } : {}),
  };
};

/** Gönderim penceresinde önerilen konu ve metin; kullanıcı göndermeden önce değiştirebilir. */
export const teklifYazisi = async (t: Teklif, musteri: Cari, m: Muhatap, hatirlatma = false): Promise<Yazi> => {
  const gozetim = t.tur === "gozetim";
  const sablon = await yaziSablonu(teklifKodu(t, !gozetim && hatirlatma));
  const d = teklifDegerleri(t, musteri, m);
  if (gozetim) Object.assign(d, gozetimMetni(t, musteri.unvan, Boolean(m.danisman)));
  const y = yaziDoldur(sablon, d, Boolean(m.danisman) && !sablon.metin.includes("{bildirimGirisi}"));
  if (gozetim) {
    const konu = (hatirlatma ? "Hatırlatma | " : "") + y.konu;
    y.konu = konu.length > 200 ? konu.slice(0, 199).replace(/\s+\S*$/, "") + "…" : konu;
  }
  return y;
};

/** Aynı teklifin WhatsApp mesajı. */
export const teklifWaMetni = async (t: Teklif, musteri: Cari, m: Muhatap, hatirlatma = false): Promise<string> =>
  waDoldur((await waSablonu(teklifKodu(t, hatirlatma))).metin, { ...teklifDegerleri(t, musteri, m), tutar: `${paraYaz(teklifHesapla(t).matrah)} + KDV`, baglanti: teklifUrl(t.token) }, Boolean(m.danisman));

/** Teklif e-postası: özet, müşteri bağlantısı ve PDF eki. Deneme gönderimi teklifin durumunu etkilemez. */
export async function teklifBildir(t: Teklif, musteri: Cari, p: Gonderim): Promise<boolean> {
  const bilgi = sadeceBilgi(t);
  return gonderVeKaydet(p.deneme ? "deneme" : "teklif", null, {
    alici: p.alici,
    cc: p.cc,
    konu: p.deneme ? `[Test] ${p.konu}` : p.konu,
    baslik: teklifBasligi(t.tur),
    paragraflar: paragraflaraBol(p.metin),
    ...(bilgi ? {} : {
      satirlar: teklifOzeti(t, musteri.unvan),
      buton: { ad: t.tur === "gozetim" ? GOZETIM_DUGMESI : TEKLIF_EPOSTA_DUGMESI, url: teklifUrl(p.deneme && t.tur === "gozetim" ? await denemeKodu(t) : t.token) },
      altParagraflar: [t.tur === "gozetim" ? GOZETIM_NOTU : TEKLIF_EPOSTA_NOTU],
      banka: await bankamiz(),
      ekler: [{ ad: teklifPdfAdi(t), veri: await teklifPdf(t, musteri) }],
    }),
  }, t.id);
}

/** Onay veren müşteriye evrak yükleme bağlantısının önerilen e-postası ve WhatsApp mesajı. */
export async function evrakIsteYazilari(t: Teklif, musteri: Cari, m: Muhatap, evraklar: string[]): Promise<{ yazi: Yazi; wa: string }> {
  const d = { ...teklifDegerleri(t, musteri, m), evraklar: evraklar.join(", "), baglanti: teklifUrl(t.token) };
  return { yazi: yaziDoldur(await yaziSablonu("evrakIste"), d, Boolean(m.danisman)), wa: waDoldur((await waSablonu("evrakIste")).metin, d, Boolean(m.danisman)) };
}
export const evrakIsteOzeti = (musteri: Cari, evraklar: string[]): [string, string][] => [["Firma", musteri.unvan], ["Beklenen evraklar", evraklar.join("\n")]];
export async function evrakIsteBildir(t: Teklif, musteri: Cari, evraklar: string[], p: Gonderim): Promise<boolean> {
  const ok = await gonderVeKaydet(p.deneme ? "deneme" : "teklif", null, {
    alici: p.alici, cc: p.cc, konu: p.deneme ? `[Test] ${p.konu}` : p.konu,
    baslik: YAZILAR.evrakIste.baslik, paragraflar: paragraflaraBol(p.metin), satirlar: evrakIsteOzeti(musteri, evraklar),
    buton: { ad: EVRAK_DUGMESI, url: teklifUrl(t.token) }, altParagraflar: [EVRAK_NOTU],
  }, t.id);
  if (ok && !p.deneme) await db.update(crmCariler).set({ email: p.alici }).where(and(eq(crmCariler.id, musteri.danismanId ?? musteri.id), isNull(crmCariler.email)));
  return ok;
}

/** Sertifikanın bitişine az kala, gözetim yazısı gönderilmiş müşteriye. Çağrı, yazının durumuna göre değişir. */
export async function sertifikaSuresiBildir(t: Teklif, musteri: Cari, bitis: string, kalemler: Teklif["kalemler"], alici: string, gun = bugun()): Promise<boolean> {
  const m = await muhatap(musteri), kalan = gunFarki(gun, bitis);
  const yazi = `${tarihYaz(t.tarih)} tarihli ve ${t.no} sayılı gözetim bildirimimize`;
  const kapandi = t.durum === "gonderildi" && t.gecerlilik < gun;
  const y = yaziDoldur(await yaziSablonu("sertifikaSure"), {
    yetkili: m.yetkili, firma: musteri.unvan, teklifNo: t.no, sertifikaBitis: tarihYaz(bitis), kalanGun: kalan ? `${kalan} gün` : "bugün son gün",
    standart: [...new Set(kalemler.map((k) => k.ad))].join(", "),
    yanitCagrisi: t.durum === "evrak"
      ? `${yazi} onayınız ulaştı, ancak beklenen evraklar henüz tamamlanmadı. Belgelendirmenin kesintisiz devam edebilmesi için evrakları aşağıdaki bağlantıdan yüklemenizi rica ederiz.`
      : kapandi
        ? `${yazi} yanıtınız ulaşmadı ve bildirimin yanıt süresi doldu. Belgelendirmeye devam etmek istiyorsanız bu e-postayı yanıtlayarak bize bildirmenizi rica ederiz.`
        : `${yazi} henüz yanıtınız ulaşmadı. Belgelendirmenin kesintisiz devam edebilmesi için bildirimi aşağıdaki bağlantıdan yanıtlamanızı rica ederiz.`,
  }, Boolean(m.danisman));
  return gonderVeKaydet("teklif", null, {
    alici, konu: y.konu, baslik: YAZILAR.sertifikaSure.baslik, paragraflar: paragraflaraBol(y.metin),
    satirlar: [["Firma", musteri.unvan], ...kalemler.map((k): [string, string] => [[k.ad, k.akreditasyon].filter(Boolean).join(" · "), `Geçerlilik sonu ${tarihYaz(bitis)}`]), ["Bildirim no", t.no]],
    ...(kapandi ? {} : { buton: { ad: t.durum === "evrak" ? "Evrakları yükle" : GOZETIM_DUGMESI, url: teklifUrl(t.token) } }),
    banka: await bankamiz(),
  }, t.id);
}

/** Müşteri, teklif onayından sonra yüklediği evrakları ilettiğinde ekibe bilgi. */
export async function teklifEvrakBildir(t: Teklif, musteri: Cari, yuklenen: string[], eksik: string[]): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("teklif", null, {
    alici: ekipEposta,
    ...(await hazirYazi("teklifEvrak", { firma: musteri.unvan, teklifNo: t.no })),
    baslik: YAZILAR.teklifEvrak.baslik,
    satirlar: [["Yüklenen", yuklenen.join("\n")], ["Eksik", eksik.join("\n") || "Yok"]],
    buton: { ad: "Evrakları incele", url: `${siteConfig.url}/crm/teklifler/${t.id}` },
  }, t.id);
}

/** Süresi dolmak üzere olan yanıtsız teklifler; müşteriye hatırlatmayı ekip gönderir. */
export async function teklifSuresiBildir(liste: { t: Teklif; musteri: Cari }[]): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("ozet", null, {
    alici: ekipEposta,
    ...(await hazirYazi("teklifSure", { sayi: String(liste.length) })),
    baslik: YAZILAR.teklifSure.baslik,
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
    ...(await hazirYazi("ulasmadi", { alici: b.alici })),
    baslik: YAZILAR.ulasmadi.baslik,
    satirlar: [["Alıcı", b.alici], ["Konu", b.konu]],
    buton: { ad: "CRM'de aç", url: `${siteConfig.url}${yol}` },
  }, b.teklifId);
}

/** Müşteri yanıt verdiği anda ekibe bilgi. Evrak beklenen onayda da gider; müşteri evrakı hiç yüklemezse onay gözden kaçmasın. */
export async function teklifYanitBildir(t: Teklif, musteri: Cari, beklenen: string[]): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  const evrak = t.durum === "evrak", onay = evrak || t.durum === "onaylandi";
  const teyit = onay ? t.detay.teyit : undefined;
  return gonderVeKaydet("teklif", null, {
    alici: ekipEposta,
    ...(await hazirYazi("teklifYanit", { firma: musteri.unvan, teklifNo: t.no, sonuc: evrak ? "onaylandı, evrak bekleniyor" : onay ? "onaylandı" : "onaylanmadı" })),
    baslik: evrak ? "Teklif Onaylandı, Evrak Bekleniyor" : onay ? "Teklif Onaylandı" : "Teklif Onaylanmadı",
    satirlar: [
      ["Yanıtlayan", [t.yanitlayan, t.yanitGorev].filter(Boolean).join(", ")],
      ["Teklif", teklifAdi(t)],
      ["Tutar", `${paraYaz(teklifHesapla(t).matrah)} + KDV`],
      ["Müşteri notu", t.yanitNotu ?? ""],
      ...(teyit ? farklar(teyit).map((a): [string, string] => [`Yeni ${alanAdlari[a].toLocaleLowerCase("tr-TR")}`, teyit.sonra[a]]) : []),
      ...(beklenen.length ? [["Müşteriden beklenen", beklenen.join("\n")] as [string, string]] : onay && t.tur !== "gozetim" && !t.evrakBildirimi ? [["Resmî evraklar", "Müşteri kartında kayıtlı, yeniden istenmedi"] as [string, string]] : []),
      ...(onay && t.evrakBildirimi ? [["Resmî evraklar", "Müşteri kartına yüklendi"] as [string, string]] : []),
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
    ...(await hazirYazi("faturaKes", { firma: musteri.unvan, hizmet: TEKLIF_TURLERI[t.tur as TeklifTuru].ad, tutar: paraYaz(h.matrah) })),
    baslik: YAZILAR.faturaKes.baslik,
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

/** Her sabah ekibe: araştırma ajanının o gün bulduğu firmalar. */
export async function adayRaporBildir(gun: string, liste: Aday[], hata: string): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("adayrapor", null, {
    alici: ekipEposta,
    ...(await hazirYazi("adayRapor", { sayi: String(liste.length), tarih: tarihYaz(gun) })),
    baslik: YAZILAR.adayRapor.baslik,
    satirlar: [
      ...liste.map((a): [string, string] => [a.unvan, [
        `Adres: ${a.adres}`, `E-posta: ${a.email}`, a.telefon && `Telefon: ${a.telefon}`, `Site: ${a.web}`, `Ürünler: ${a.urunler}`,
        `Mevcut belgeler: ${a.belgeler.map((b) => b.ad).join(", ") || "Sitesinde belge bilgisi görülmedi"}`,
        `Önerilen belgeler:\n${a.oneriler.map((o) => `- ${belgeAdi(o.slug)}: ${o.neden}`).join("\n")}`,
      ].filter(Boolean).join("\n")]),
      ...(hata ? [["Uyarı", hata] as [string, string]] : []),
    ],
    buton: { ad: "CRM'de aç", url: `${siteConfig.url}/crm/adaylar` },
  });
}

/** Her sabah ekibe giden standart takibi özeti (bkz. lib/crm/iso-takip.ts). */
export async function isoRaporBildir(gun: string, r: IsoRapor): Promise<boolean> {
  const { ekipEposta } = await crmAyarlari();
  return gonderVeKaydet("isorapor", null, {
    alici: ekipEposta,
    ...(await hazirYazi("isoRapor", { sayi: String(r.olaylar.length), tarih: tarihYaz(gun) })),
    baslik: YAZILAR.isoRapor.baslik,
    satirlar: isoRaporSatirlari(r),
    buton: { ad: "CRM'de aç", url: `${siteConfig.url}/crm/standartlar` },
    altParagraflar: ["Standart bilgileri ISO Open Data (iso_deliverables_metadata, ODC-By v1.0) verisinden, Relaton kataloğu üzerinden alınır. Bilgi ISO'nun sitesinden birkaç gün veya hafta geç gelebilir; müşteriye bildirmeden önce ISO sayfasından doğrulayın."],
  });
}

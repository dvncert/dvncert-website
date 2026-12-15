/**
 * CRM teklif modülü - türler, seçim listeleri, tutar hesabı ve form doğrulaması
 * (saf fonksiyonlar; istemcide de kullanılır). Tutarlar kuruştur.
 */
import { bugun, kdvHesapla, kurusOku, tarihGecerli } from "./hesap";

export const TEKLIF_TURLERI = {
  sistem: { ad: "Sistem Belgelendirme", alt: "Standart ve akreditasyon seçilir" },
  urun: { ad: "Ürün Belgelendirme", alt: "Yönetmelik seçilir, ürün bilgisi girilir" },
  egitim: { ad: "Eğitim", alt: "Web sitemizdeki eğitimlerden seçilir" },
  danismanlik: { ad: "Danışmanlık", alt: "Yönetim sistemi danışmanlığı proje planı" },
} as const;
export type TeklifTuru = keyof typeof TEKLIF_TURLERI;
export const turMu = (x: unknown): x is TeklifTuru => typeof x === "string" && Object.hasOwn(TEKLIF_TURLERI, x);

/** Onaylanınca iş açılan türler. Diğerleri hizmet tamamlanınca doğrudan cariye işlenir. */
export const isAcilir = (tur: string) => tur === "sistem" || tur === "urun";

export const STANDARTLAR = [
  "ISO 9001:2015", "ISO 9001:2026", "ISO 14001:2015", "ISO 14001:2026", "ISO 45001:2018", "ISO 10002:2018", "ISO 27001:2022", "ISO 22000:2018",
  "ISO 50001:2018", "ISO 13485:2016", "ISO 20000-1:2018", "ISO 22301:2019", "ISO 37001:2025", "ISO 42001:2023",
];
export const AKREDITASYONLAR = ["UAF", "IAS", "TÜRKAK"];
export const AKREDITESIZ = "Akreditesiz";

/** Kaynak: cert.devicert.com başvuru formu (Aralık 2026). */
export const YONETMELIKLER = [
  "Makine Emniyeti Yönetmeliği (2006/42/EC)",
  "Yapı Malzemeleri Yönetmeliği (305/2011/EU)",
  "Elektromanyetik Uyumluluk Yönetmeliği (2014/30/EU)",
  "Alçak Gerilim Yönetmeliği (2014/35/EU)",
  "Kişisel Koruyucu Donanım Yönetmeliği (2016/425/EU)",
  "Oyuncak Güvenliği Yönetmeliği (2009/48/EC)",
  "Basınçlı Ekipmanlar Yönetmeliği (2014/68/EU)",
  "Muhtemel Patlayıcı Ortamlar Yönetmeliği (2014/34/EU)",
  "Tıbbi Cihaz Yönetmeliği (2017/745/EU)",
  "Telsiz Ekipmanları Yönetmeliği (2014/53/EU)",
  "Asansör Yönetmeliği (2014/33/EU)",
  "Gaz Yakan Cihazlar Yönetmeliği (2016/426/EU)",
];

export const BIRIMLER: Record<string, string> = { adet: "adet", kisi: "kişi", gun: "gün", grup: "grup" };
export const EGITIM_YONTEMLERI = ["Yüz yüze", "Canlı çevrim içi"];

export type TeklifKalemi = {
  /** Standart, yönetmelik, eğitim ya da danışmanlık konusu. */
  ad: string;
  akreditasyon?: string;
  urun?: string;
  marka?: string;
  tip?: string;
  slug?: string;
  sure?: string;
  konular?: string[];
  miktar: number;
  birim: string;
  /** KDV hariç birim satış fiyatı. */
  fiyat: number;
  /** Yıllık gözetim bedeli; toplama girmez, bilgi olarak yazar. */
  gozetim?: number;
  /** Şirket içi: müşteriye gösterilmez. */
  alis?: number;
  tedarikciId?: number | null;
};
export type PlanAsamasi = { asama: string; faaliyet: string; bas: number; sure: number };
export type TeklifDetayi = {
  adresler?: string;
  calisan?: string;
  kapsam?: string;
  kapsamEn?: string;
  yontem?: string;
  yer?: string;
  egitimTarihi?: string;
  baslangic?: string;
  plan?: PlanAsamasi[];
};

export const kalemTutari = (k: TeklifKalemi) => k.miktar * k.fiyat;

export function teklifHesapla(t: { kalemler: TeklifKalemi[]; iskonto: number | string; kdvOrani: number }) {
  const ara = t.kalemler.reduce((s, k) => s + kalemTutari(k), 0);
  const iskonto = Math.round((ara * Number(t.iskonto)) / 100);
  const alis = t.kalemler.reduce((s, k) => s + k.miktar * (k.alis ?? 0), 0);
  return { ara, iskonto, alis, ...kdvHesapla(ara - iskonto, t.kdvOrani) };
}

/** İndirim düşülmüş kalem tutarları; toplamı teklif matrahına kuruşu kuruşuna eşittir. */
export function netTutarlar(t: { kalemler: TeklifKalemi[]; iskonto: number | string; kdvOrani: number }): number[] {
  const { matrah } = teklifHesapla(t);
  const net = t.kalemler.map((k) => Math.round((kalemTutari(k) * (100 - Number(t.iskonto))) / 100));
  const fark = matrah - net.reduce((a, b) => a + b, 0);
  if (fark) net[net.indexOf(Math.max(...net))] += fark;
  return net;
}

/** Listelerde görünen durum: süresi dolan ve işlenen teklifler ayrışır. */
export function teklifDurumu(t: { durum: string; gecerlilik: string; islenme: Date | null }): string {
  if (t.islenme) return "islendi";
  return t.durum === "gonderildi" && t.gecerlilik < bugun() ? "suredoldu" : t.durum;
}
export const TEKLIF_DURUMLARI: Record<string, string> = {
  taslak: "Taslak",
  gonderildi: "Yanıt bekleniyor",
  suredoldu: "Süresi doldu",
  onaylandi: "Müşteri onayladı",
  reddedildi: "Müşteri onaylamadı",
  islendi: "İşleme alındı",
};

// ---------- Varsayılan metinler (formda düzenlenebilir) ----------
export const VARSAYILAN_SARTLAR: Record<TeklifTuru, string[]> = {
  sistem: [
    "Belge, teklifte belirtilen akreditasyona sahip belgelendirme kuruluşu tarafından düzenlenir; belgelendirme kararı bu kuruluşa aittir.",
    "Belgenin geçerliliği, yılda en az bir kez yapılacak gözetim denetiminin başarıyla tamamlanmasına bağlıdır.",
    "Çalışan sayısı, adres veya kapsam değişirse teklif yeniden düzenlenir.",
  ],
  urun: [
    "Uygunluk değerlendirmesi ve belge, ilgili belgelendirme kuruluşu tarafından yürütülür; karar bu kuruluşa aittir.",
    "Teklif yalnızca belirtilen ürün, marka ve modeller için geçerlidir.",
    "Teknik dosya ve mevcut test raporları müşteri tarafından sağlanır. Ek test gerekirse ayrıca tekliflendirilir.",
  ],
  egitim: [
    "Eğitimi tamamlayan katılımcılara DVN Cert katılım belgesi verilir.",
    "Eğitim tarihi, teklifin onaylanmasının ardından birlikte kesinleştirilir.",
  ],
  danismanlik: [
    "Danışmanlık, yönetim sisteminin kurulması ve uygulanmasına destek hizmetidir. Belgelendirme kararı bağımsız belgelendirme kuruluşuna aittir; belge garantisi verilmez.",
    "Belgelendirme bedeli bu teklife dahil değildir.",
    "Proje planındaki süreler, gerekli bilgi ve belgelerin zamanında iletilmesine bağlıdır.",
  ],
};

export const VARSAYILAN_PLAN: PlanAsamasi[] = [
  { asama: "Mevcut durum analizi", faaliyet: "Süreçlerin ve mevcut dokümanların incelenmesi, eksiklerin raporlanması", bas: 1, sure: 1 },
  { asama: "Planlama", faaliyet: "Proje ekibi, kapsam, politika ve hedeflerin belirlenmesi", bas: 2, sure: 1 },
  { asama: "Dokümantasyon", faaliyet: "Prosedür, talimat ve formların hazırlanması", bas: 3, sure: 3 },
  { asama: "Risk ve fırsat değerlendirmesi", faaliyet: "Süreç bazında risklerin belirlenmesi ve aksiyonların planlanması", bas: 4, sure: 2 },
  { asama: "Uygulama", faaliyet: "Sistemin devreye alınması, personelin bilgilendirilmesi, kayıtların tutulması", bas: 6, sure: 3 },
  { asama: "İç tetkik ve yönetimin gözden geçirmesi", faaliyet: "İç tetkikin yapılması, sonuçların yönetimle değerlendirilmesi", bas: 9, sure: 2 },
  { asama: "Düzeltici faaliyetler", faaliyet: "Tespit edilen uygunsuzlukların giderilmesi", bas: 11, sure: 1 },
  { asama: "Belgelendirme denetimine hazırlık", faaliyet: "Son kontrol ve denetim öncesi hazırlık", bas: 12, sure: 1 },
];

export const SUREC: Partial<Record<TeklifTuru, string[]>> = {
  sistem: ["Başvuru", "Doküman incelemesi", "Saha denetimi", "Belgelendirme kararı", "Belge", "Yıllık gözetim"],
  urun: ["Başvuru", "Teknik dosya incelemesi", "Test ve muayene", "Uygunluk kararı", "Belge"],
};

// ---------- Form ----------
export type KalemGirdisi = { ad: string; akreditasyon: string; urun: string; marka: string; tip: string; slug: string; miktar: string; birim: string; fiyat: string; gozetim: string };
export type PlanGirdisi = { asama: string; faaliyet: string; bas: string; sure: string };
export type TeklifGirdisi = {
  id?: number;
  tur: TeklifTuru;
  /** 0: yeni müşteri kartı açılır. */
  musteriId: number;
  yeni: { unvan: string; yetkili: string; email: string; telefon: string };
  tarih: string;
  gecerlilik: string;
  iskonto: string;
  odeme: string;
  sartlar: string;
  detay: Omit<TeklifDetayi, "plan"> & { plan: PlanGirdisi[] };
  kalemler: KalemGirdisi[];
};

const metin = (x: unknown, en: number) => (typeof x === "string" ? x.replace(/\r\n/g, "\n").trim().slice(0, en) : "");
const tek = (x: unknown, en: number) => metin(x, en).replace(/\s+/g, " ");
const tam = (x: unknown, en: number) => (/^\d{1,5}$/.test(String(x ?? "").trim()) && Number(x) >= 1 && Number(x) <= en ? Number(x) : null);
const oranOku = (x: unknown) => {
  const s = metin(x, 8).replace("%", "").replace(",", ".").trim();
  if (!s) return 0;
  return /^\d{1,3}(\.\d{1,2})?$/.test(s) && Number(s) <= 100 ? Number(s) : null;
};

type Sonuc = {
  tarih: string; gecerlilik: string; iskonto: number; odeme: string; sartlar: string; detay: TeklifDetayi; kalemler: TeklifKalemi[];
  yeni: { unvan: string; yetkili: string; email: string; telefon: string };
};

/** Tarayıcıdan gelen formu denetler. Dönen metin ekranda gösterilecek hatadır. */
export function teklifOku(g: TeklifGirdisi): string | Sonuc {
  if (!g || !turMu(g.tur) || !Array.isArray(g.kalemler) || !g.detay) return "Form okunamadı, sayfayı yenileyin.";
  const yeni = { unvan: tek(g.yeni?.unvan, 300), yetkili: tek(g.yeni?.yetkili, 160), email: tek(g.yeni?.email, 255).toLowerCase(), telefon: tek(g.yeni?.telefon, 40) };
  if (!g.musteriId) {
    if (!yeni.unvan) return "Müşteri seçin veya yeni müşterinin ünvanını yazın.";
    if (yeni.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(yeni.email)) return "Geçerli bir e-posta adresi girin.";
  }
  const tarih = metin(g.tarih, 10), gecerlilik = metin(g.gecerlilik, 10);
  if (!tarihGecerli(tarih) || !tarihGecerli(gecerlilik) || gecerlilik < tarih) return "Teklif tarihi ile ondan sonraki bir geçerlilik tarihi girin.";
  const iskonto = oranOku(g.iskonto);
  if (iskonto === null) return "İndirim oranı 0 ile 100 arasında olmalıdır.";
  if (!g.kalemler.length || g.kalemler.length > 40) return { sistem: "En az bir standart seçin.", urun: "En az bir yönetmelik seçin.", egitim: "En az bir eğitim seçin.", danismanlik: "Danışmanlık bedelini girin." }[g.tur];

  const kalemler: TeklifKalemi[] = [];
  for (const k of g.kalemler) {
    const ad = tek(k.ad, 200);
    if (!ad) return { sistem: "Her satırda standart seçin.", urun: "Her satırda yönetmelik seçin.", egitim: "Her satırda eğitim seçin.", danismanlik: "Danışmanlık konusunu yazın." }[g.tur];
    const akreditasyon = tek(k.akreditasyon, 80);
    if (g.tur === "sistem" && !akreditasyon) return `${ad} için akreditasyon seçin.`;
    if (g.tur === "urun" && !tek(k.urun, 300)) return `${ad} için ürün adını yazın.`;
    const fiyat = kurusOku(k.fiyat);
    if (fiyat === null) return `${ad} için fiyat girin. Ücretsiz ise 0 yazın.`;
    const gozetim = metin(k.gozetim, 20) ? kurusOku(k.gozetim) : 0;
    if (gozetim === null) return `${ad} için gözetim bedeli okunamadı. Örnek: 15.000`;
    const miktar = g.tur === "egitim" ? tam(k.miktar, 10000) : 1;
    if (!miktar) return `${ad} için miktarı tam sayı olarak girin.`;
    kalemler.push({
      ad, miktar, fiyat,
      birim: g.tur === "egitim" && Object.hasOwn(BIRIMLER, k.birim) ? k.birim : "adet",
      ...(g.tur === "sistem" ? { akreditasyon: akreditasyon === AKREDITESIZ ? "" : akreditasyon, gozetim } : {}),
      ...(g.tur === "urun" ? { urun: tek(k.urun, 300), marka: tek(k.marka, 200), tip: tek(k.tip, 300) } : {}),
      ...(g.tur === "egitim" ? { slug: tek(k.slug, 200) } : {}),
    });
  }
  if (g.tur === "sistem" && new Set(kalemler.map((k) => `${k.ad}|${k.akreditasyon}`)).size !== kalemler.length) return "Aynı standart ve akreditasyon iki kez eklenmiş.";

  const d = g.detay;
  const detay: TeklifDetayi = {};
  if (g.tur === "sistem") {
    detay.adresler = metin(d.adresler, 3000).split("\n").map((x) => x.trim()).filter(Boolean).join("\n");
    detay.calisan = tek(d.calisan, 20);
    detay.kapsam = metin(d.kapsam, 3000);
    detay.kapsamEn = metin(d.kapsamEn, 3000);
    if (detay.calisan && !tam(detay.calisan, 99999)) return "Çalışan sayısını tam sayı olarak girin.";
  }
  if (g.tur === "egitim") {
    detay.yontem = EGITIM_YONTEMLERI.includes(d.yontem ?? "") ? d.yontem : EGITIM_YONTEMLERI[0];
    detay.yer = tek(d.yer, 300);
    detay.egitimTarihi = tek(d.egitimTarihi, 200);
  }
  if (g.tur === "danismanlik") {
    const bas = metin(d.baslangic, 10);
    if (bas && !tarihGecerli(bas)) return "Geçerli bir başlangıç tarihi girin.";
    detay.baslangic = bas;
    detay.plan = [];
    if (!Array.isArray(d.plan) || !d.plan.length || d.plan.length > 40) return "Proje planına en az bir aşama ekleyin.";
    for (const a of d.plan) {
      const asama = tek(a.asama, 200), hafta = tam(a.bas, 260), sure = tam(a.sure, 260);
      if (!asama) return "Proje planındaki her aşamaya ad verin.";
      if (!hafta || !sure) return `${asama}: başlangıç haftası ve süreyi tam sayı olarak girin.`;
      detay.plan.push({ asama, faaliyet: metin(a.faaliyet, 1000), bas: hafta, sure });
    }
  }
  return { tarih, gecerlilik, iskonto, odeme: metin(g.odeme, 2000), sartlar: metin(g.sartlar, 6000), detay, kalemler, yeni };
}

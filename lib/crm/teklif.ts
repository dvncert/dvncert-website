/**
 * CRM teklif modülü - türler, seçim listeleri, tutar hesabı ve form doğrulaması
 * (saf fonksiyonlar; istemcide de kullanılır). Tutarlar kuruştur.
 */
import { bugun, gunFarki, kdvHesapla, kurusOku, paraYaz, tarihGecerli, tarihYaz } from "./hesap";

export const TEKLIF_TURLERI = {
  sistem: { ad: "Sistem Belgelendirme", alt: "Standart ve akreditasyon seçilir" },
  urun: { ad: "Ürün Belgelendirme", alt: "Yönetmelik seçilir, ürün bilgisi girilir" },
  egitim: { ad: "Eğitim", alt: "Web sitemizdeki eğitimlerden seçilir" },
  denetim: { ad: "2. Taraf Denetimi", alt: "Kuruluş adına saha denetimi ve raporlama" },
  danismanlik: { ad: "Danışmanlık", alt: "Yönetim sistemi danışmanlığı proje planı" },
  gozetim: { ad: "Gözetim", alt: "Gözetimi ya da yenilemesi gelen belgeler için fiyatlı bildirim" },
} as const;
export type TeklifTuru = keyof typeof TEKLIF_TURLERI;
export const turMu = (x: unknown): x is TeklifTuru => typeof x === "string" && Object.hasOwn(TEKLIF_TURLERI, x);

/** Belgenin ve e-postanın başlığı. */
export const teklifBasligi = (tur: string) => (tur === "gozetim" ? "Gözetim Bildirimi" : `${TEKLIF_TURLERI[tur as TeklifTuru].ad} Teklifi`);

/** Onaylanınca iş açılan türler. */
export const isAcilir = (tur: string) => tur === "sistem" || tur === "urun";
/** Hizmet tamamlanınca teklif tutarı doğrudan cariye işlenen türler. Gözetim teklifinin tutarı gözetim kayıtlarından işlenir. */
export const cariyeIslenir = (tur: string) => tur === "egitim" || tur === "danismanlik" || tur === "denetim";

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
  /** Şirket içi: teklif tutarının bu kaleme düşen payı (KDV hariç). Müşteri yalnızca toplamı görür. */
  fiyat: number;
  /** Şirket içi: kalemin toplam maliyeti (KDV hariç). Bilinmiyorsa yoktur. */
  alis?: number;
  tedarikciId?: number | null;
  /** Gözetim teklifinde: kalemin gözetim kaydı, işlemin adı (1. gözetim, belge yenileme) ve planlanan tarihi. */
  gozetimId?: number;
  belgeBitis?: string | null;
  dongu?: { ad: string; tarih: string | null; plan: boolean }[];
  islem?: string;
  planlanan?: string;
};
export type PlanAsamasi = { asama: string; faaliyet: string; bas: number; sure: number };
export type TeklifDetayi = {
  teyit?: import("./kurulus").Teyit;
  kontrolNotu?: string;
  adresler?: string;
  calisan?: string;
  kapsam?: string;
  kapsamEn?: string;
  yontem?: string;
  yer?: string;
  egitimTarihi?: string;
  baslangic?: string;
  plan?: PlanAsamasi[];
  /** Tüm standartların toplam yıllık gözetim bedeli; teklif tutarına girmez, bilgi olarak yazar. */
  gozetim?: number;
};

export function teklifHesapla(t: { kalemler: TeklifKalemi[]; kdvOrani: number }) {
  const alis = t.kalemler.reduce((s, k) => s + (k.alis ?? 0), 0);
  return { alis, ...kdvHesapla(t.kalemler.reduce((s, k) => s + k.fiyat, 0), t.kdvOrani) };
}

/** Teklif e-postasındaki özet tablo. Kalem bazında fiyat ve maliyet yazmaz. */
export function teklifOzeti(t: { tur: string; no: string; revizyon: number; kalemler: TeklifKalemi[]; kdvOrani: number; gecerlilik: string }, unvan: string): [string, string][] {
  const h = teklifHesapla(t);
  return [
    [t.tur === "gozetim" ? "Bildirim no" : "Teklif no", t.no + (t.revizyon ? ` Rev.${t.revizyon}` : "")],
    ["Firma", unvan],
    ["Konu", t.kalemler.map((k) => [k.ad, t.tur === "gozetim" ? undefined : k.akreditasyon, k.islem && `${k.islem} ${tarihYaz(k.planlanan)}`].filter(Boolean).join(" · ")).join("\n")],
    ["Toplam", `${paraYaz(h.matrah)} + KDV`],
    ["Geçerlilik", tarihYaz(t.gecerlilik)],
  ];
}
export const TEKLIF_EPOSTA_NOTU = "Onay süreci, güncel resmî evraklarınızı yükleyip ilettiğinizde başlar. Bağlantı firmanıza özeldir, lütfen yetkili olmayan kişilerle paylaşmayınız. Teklifin PDF hali ektedir.";
export const TEKLIF_EPOSTA_DUGMESI = "Teklifi incele ve yanıtla";

/** Maliyet üzerinden en düşük kâr (%). Teklif tutarı buna göre önerilir; altına elle inilebilir. */
export const EN_DUSUK_KAR = 100;
export const otomatikTutar = (alis: number) => Math.round((alis * (100 + EN_DUSUK_KAR)) / 100);
/** Maliyet üzerinden kâr yüzdesi; maliyet yoksa null. Aşağı yuvarlanır ki %99,9 sınırı geçmiş görünmesin. */
export const karOrani = (matrah: number, alis: number) => (alis > 0 ? Math.floor(((matrah - alis) * 100) / alis) : null);

export type Alis = { ad: string; akreditasyon: string; fiyat: number; tedarikciId: number; tedarikci: string };

/**
 * Sistem belgelendirme kalemlerinin liste maliyeti (liste ucuzdan pahalıya sıralıdır). Akreditesiz ISO 10002 yalnızca
 * aynı tedarikçiden 9001 + 14001 + 45001 alınınca ücretsizdir; tek başına listedeki 0 TL geçerli sayılmaz.
 */
export function listeMaliyetleri(kalemler: { ad: string; akreditasyon?: string }[], liste: Alis[]) {
  const bul = kalemler.map((k) => liste.find((a) => a.ad === k.ad && a.akreditasyon === (k.akreditasyon ?? "")) ?? null);
  const kimden = (no: string) => bul[kalemler.findIndex((k) => k.ad.startsWith(no))];
  const uc = ["ISO 9001", "ISO 14001", "ISO 45001"].map(kimden);
  const paket = uc[0] && uc.every((a) => a?.tedarikciId === uc[0]!.tedarikciId) ? uc[0] : null;
  return kalemler.map((k, i) => {
    if (k.ad.startsWith("ISO 10002") && !k.akreditasyon) {
      if (paket) return { fiyat: 0, tedarikciId: paket.tedarikciId, tedarikci: paket.tedarikci, paket: true };
      if (!bul[i]?.fiyat) return null;
    }
    const a = bul[i];
    return a && { fiyat: a.fiyat, tedarikciId: a.tedarikciId, tedarikci: a.tedarikci, paket: false };
  });
}

/**
 * Teklif hazırlanmadan önce açılmış, satış fiyatı girilmemiş işleri kalemlerle eşleştirir. Eşleşen kalem için
 * yeni iş açılmaz, mevcut işin satış tutarı yazılır.
 */
export function mevcutIsler<T extends { standart: string; akreditasyon: string; satisFiyati: string; durum: string; faturaKesimId: number | null; notlar: string | null }>(kalemler: TeklifKalemi[], isler: T[]): (T | null)[] {
  const bos = isler.filter((i) => i.durum !== "iptal" && !Number(i.satisFiyati) && !i.faturaKesimId && !i.notlar?.includes("Teklif: "));
  return kalemler.map((k) => {
    const sira = bos.findIndex((i) => i.standart === k.ad && i.akreditasyon === (k.akreditasyon ?? ""));
    return sira < 0 ? null : bos.splice(sira, 1)[0];
  });
}

/**
 * Teklif tutarını kalemlere maliyetleri oranında böler; payların toplamı tutara kuruşu kuruşuna eşittir. Paylar tam
 * liradır, kalanı en büyük pay alır: kalem kalem hesaplanan KDV'nin toplamı da faturadaki KDV ile aynı çıkar.
 */
export function tutariDagit(kalemler: TeklifKalemi[], tutar: number): TeklifKalemi[] {
  const bilinen = kalemler.flatMap((k) => (k.alis === undefined ? [] : [k.alis]));
  const ortalama = bilinen.reduce((a, b) => a + b, 0) / (bilinen.length || 1) || 1;
  let agirlik = kalemler.map((k) => k.alis ?? ortalama);
  if (!agirlik.some(Boolean)) agirlik = agirlik.map(() => 1);
  const toplam = agirlik.reduce((a, b) => a + b, 0);
  const pay = agirlik.map((a) => Math.round((tutar * a) / toplam / 100) * 100);
  pay[agirlik.indexOf(Math.max(...agirlik))] += tutar - pay.reduce((a, b) => a + b, 0);
  return kalemler.map((k, i) => ({ ...k, fiyat: pay[i] }));
}

/** Listelerde görünen durum: süresi dolan ve işlenen teklifler ayrışır. */
export function teklifDurumu(t: { durum: string; gecerlilik: string; islenme: Date | null }): string {
  if (t.islenme) return "islendi";
  return t.durum === "gonderildi" && t.gecerlilik < bugun() ? "suredoldu" : t.durum;
}
export const TEKLIF_DURUMLARI: Record<string, string> = {
  taslak: "Taslak",
  gonderildi: "Yanıt bekleniyor",
  evrak: "Evrak bekleniyor",
  inceleme: "Evrak incelemede",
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
  denetim: ["Denetim kriterleri ve ziyaret takvimi tarafların mutabakatıyla kesinleştirilir.", "Denetim bulguları, hizmeti talep eden kuruluşa rapor olarak sunulur."],
  danismanlik: [
    "Danışmanlık, yönetim sisteminin kurulması ve uygulanmasına destek hizmetidir. Belgelendirme kararı bağımsız belgelendirme kuruluşuna aittir; belge garantisi verilmez.",
    "Belgelendirme bedeli bu teklife dahil değildir.",
    "Proje planındaki süreler, gerekli bilgi ve belgelerin zamanında iletilmesine bağlıdır.",
  ],
  gozetim: [
    "Ödemenizi daha önce gerçekleştirdiyseniz teşekkür ederiz.",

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
export type KalemGirdisi = { ad: string; akreditasyon: string; urun: string; marka: string; tip: string; slug: string; miktar: string; birim: string; /** Listede maliyeti olmayan kalem için elle girilir. */ maliyet: string; gozetimId?: number };
export type PlanGirdisi = { asama: string; faaliyet: string; bas: string; sure: string };
export type TeklifGirdisi = {
  id?: number;
  tur: TeklifTuru;
  /** 0: yeni müşteri kartı açılır. */
  musteriId: number;
  yeni: { adres?: string; belgeAdresleri?: string; unvan: string; yetkili: string; email: string; telefon: string };
  tarih: string;
  gecerlilik: string;
  /** KDV hariç teklif tutarı; boşsa maliyetten hesaplanır. */
  tutar: string;
  odeme: string;
  sartlar: string;
  detay: Omit<TeklifDetayi, "plan" | "gozetim"> & { plan: PlanGirdisi[]; gozetim: string };
  kalemler: KalemGirdisi[];
};

const metin = (x: unknown, en: number) => (typeof x === "string" ? x.replace(/\r\n/g, "\n").trim().slice(0, en) : "");
const tek = (x: unknown, en: number) => metin(x, en).replace(/\s+/g, " ");
const tam = (x: unknown, en: number) => (/^\d{1,9}$/.test(String(x ?? "").trim()) && Number(x) >= 1 && Number(x) <= en ? Number(x) : null);

type Sonuc = {
  tarih: string; gecerlilik: string; tutar: number | null; odeme: string; sartlar: string; detay: TeklifDetayi; kalemler: TeklifKalemi[];
  yeni: { adres?: string; belgeAdresleri?: string; unvan: string; yetkili: string; email: string; telefon: string };
};

/** Tarayıcıdan gelen formu denetler. Dönen metin ekranda gösterilecek hatadır. */
export function teklifOku(g: TeklifGirdisi): string | Sonuc {
  if (!g || !turMu(g.tur) || !Array.isArray(g.kalemler) || !g.detay) return "Form okunamadı, sayfayı yenileyin.";
  const yeni = { adres: tek(g.yeni?.adres, 500), belgeAdresleri: metin(g.yeni?.belgeAdresleri, 3000), unvan: tek(g.yeni?.unvan, 300), yetkili: tek(g.yeni?.yetkili, 160), email: tek(g.yeni?.email, 255).toLowerCase(), telefon: tek(g.yeni?.telefon, 40) };
  if (!g.musteriId) {
    if (g.tur === "gozetim") return "Müşteri bulunamadı, sayfayı yenileyin.";
    if (!yeni.unvan) return "Müşteri seçin veya yeni müşterinin ünvanını yazın.";
    if (yeni.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(yeni.email)) return "Geçerli bir e-posta adresi girin.";
  }
  const tarih = metin(g.tarih, 10), gecerlilik = metin(g.gecerlilik, 10);
  if (!tarihGecerli(tarih) || !tarihGecerli(gecerlilik) || gecerlilik < tarih) return "Teklif tarihi ile ondan sonraki bir geçerlilik tarihi girin.";
  const tutar = metin(g.tutar, 20) ? kurusOku(g.tutar) : null;
  if (metin(g.tutar, 20) && !tutar) return "Teklif tutarı okunamadı. Örnek: 25.000";
  if (!g.kalemler.length || g.kalemler.length > 40) return { sistem: "En az bir standart seçin.", urun: "En az bir yönetmelik seçin.", egitim: "En az bir eğitim seçin.", denetim: "Denetim türünü yazın.", danismanlik: "Danışmanlık konusunu yazın.", gozetim: "En az bir belge seçin." }[g.tur];

  const kalemler: TeklifKalemi[] = [];
  for (const k of g.kalemler) {
    const ad = tek(k.ad, 200);
    if (!ad) return { sistem: "Her satırda standart seçin.", urun: "Her satırda yönetmelik seçin.", egitim: "Her satırda eğitim seçin.", denetim: "Denetim türünü yazın.", danismanlik: "Danışmanlık konusunu yazın.", gozetim: "En az bir belge seçin." }[g.tur];
    const akreditasyon = tek(k.akreditasyon, 80);
    if (g.tur === "sistem" && !akreditasyon) return `${ad} için akreditasyon seçin.`;
    if (g.tur === "gozetim" && !tam(k.gozetimId, 2 ** 31)) return "Form okunamadı, sayfayı yenileyin.";
    if (g.tur === "urun" && !tek(k.urun, 300)) return `${ad} için ürün adını yazın.`;
    const alis = metin(k.maliyet, 20) ? kurusOku(k.maliyet) : undefined;
    if (alis === null) return `${ad} için maliyet okunamadı. Örnek: 1.500`;
    const miktar = g.tur === "egitim" ? tam(k.miktar, 10000) : 1;
    if (!miktar) return `${ad} için miktarı tam sayı olarak girin.`;
    kalemler.push({
      ad, miktar, fiyat: 0,
      ...(alis === undefined ? {} : { alis }),
      birim: g.tur === "egitim" && Object.hasOwn(BIRIMLER, k.birim) ? k.birim : "adet",
      ...(g.tur === "sistem" ? { akreditasyon: akreditasyon === AKREDITESIZ ? "" : akreditasyon } : {}),
      ...(g.tur === "urun" ? { urun: tek(k.urun, 300), marka: tek(k.marka, 200), tip: tek(k.tip, 300) } : {}),
      ...(g.tur === "egitim" ? { slug: tek(k.slug, 200) } : {}),
      ...(g.tur === "gozetim" ? { gozetimId: Number(k.gozetimId) } : {}),
    });
  }
  if (g.tur === "sistem" && new Set(kalemler.map((k) => `${k.ad}|${k.akreditasyon}`)).size !== kalemler.length) return "Aynı standart ve akreditasyon iki kez eklenmiş.";
  if (g.tur === "gozetim" && new Set(kalemler.map((k) => k.gozetimId)).size !== kalemler.length) return "Aynı belge iki kez eklenmiş.";

  const d = g.detay;
  const detay: TeklifDetayi = {};
  if (g.tur === "sistem") {
    detay.adresler = metin(d.adresler, 3000).split("\n").map((x) => x.trim()).filter(Boolean).join("\n");
    detay.calisan = tek(d.calisan, 20);
    detay.kapsam = metin(d.kapsam, 3000);
    detay.kapsamEn = metin(d.kapsamEn, 3000);
    const gozetim = metin(d.gozetim, 20) ? kurusOku(d.gozetim) : 0;
    if (gozetim === null) return "Yıllık gözetim bedeli okunamadı. Örnek: 15.000";
    if (gozetim) detay.gozetim = gozetim;
    if (detay.calisan && !tam(detay.calisan, 99999)) return "Çalışan sayısını tam sayı olarak girin.";
  }
  if (g.tur === "egitim") {
    detay.yontem = EGITIM_YONTEMLERI.includes(d.yontem ?? "") ? d.yontem : EGITIM_YONTEMLERI[0];
    detay.yer = tek(d.yer, 300);
    detay.egitimTarihi = tek(d.egitimTarihi, 200);
  }
  if (g.tur === "denetim") detay.kapsam = metin(d.kapsam, 3000);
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
  return { tarih, gecerlilik, tutar, odeme: metin(g.odeme, 2000), sartlar: metin(g.sartlar, 6000), detay, kalemler, yeni };
}


export const ESKI_GOZETIM_NOTLARI = [
    "Belgenin geçerliliğine ilişkin nihai karar, gerekli incelemelerin ardından belgelendirme kuruluşu tarafından verilir.",
    "Adres, kapsam veya çalışan sayısındaki değişiklikleri onay öncesinde bildirmenizi rica ederiz. Bu değişiklikler hizmet bedelini etkileyebilir.",
];

export const ODEME_SURECI = "Geçerlilik süresi sona erdiğinde ödeme hâlâ yapılmamışsa sertifikanız üç ay askıda kalır. Bu sürede ödeme yaparsanız yeni dönem, önceki geçerlilik süresinin bittiği tarihten başlar. Geç ödeme süreyi uzatmaz. Üç ay sonunda ödeme hâlâ yapılmamışsa sertifika iptal edilir. Müşterileriniz belge sorgulamasında “Askıda” veya “İptal” durumunu görebilir.";

export function belgeTakvimi(k: TeklifKalemi, gun = bugun()) {
  const bitis = k.belgeBitis;
  const tarih = bitis && (!k.planlanan || bitis <= k.planlanan) ? bitis : k.planlanan;
  const ad = bitis && tarih === bitis ? "Geçerlilik sonu" : "Planlanan işlem";
  if (!tarih) return { tarih, ad, kalan: "Tarih için bize ulaşın" };
  const n = gunFarki(gun, tarih);
  const kalan = n > 0 ? n + " gün kaldı" : n === 0 ? "Bugün" : -n + " gün geçti";
  return { tarih, ad, kalan };
}

export function bildirimOzeti(kalemler: TeklifKalemi[], gun = bugun()) {
  const yenileme = kalemler.some(k => k.islem === "Belge yenileme");
  const gozetim = kalemler.some(k => k.islem !== "Belge yenileme");
  const takvim = kalemler.map(k => belgeTakvimi(k, gun));
  const ilk = takvim.filter(x => x.tarih).sort((a,b) => a.tarih!.localeCompare(b.tarih!))[0];
  return {
    tarih: ilk?.tarih, ad: ilk?.ad ?? "Planlanan işlem", kalan: ilk?.kalan ?? "",
    satirlar: takvim.map((x,i) => kalemler[i].ad + " · " + x.ad + " " + tarihYaz(x.tarih) + " · " + x.kalan + (kalemler[i].belgeBitis && kalemler[i].belgeBitis !== x.tarih ? " · Geçerlilik sonu " + tarihYaz(kalemler[i].belgeBitis) + " (" + belgeTakvimi({ ...kalemler[i], planlanan: undefined }, gun).kalan + ")" : "")).join("\n"),
    baslik: yenileme ? gozetim ? "Gözetim ve yenileme bildirimi" : "Belge yenileme bildirimi" : "Yıllık gözetim bildirimi",
    surec: ODEME_SURECI,
    eylem: ilk?.tarih && ilk.tarih <= gun
      ? "Ödeme yaptıysanız teşekkür ederiz. Belgenizin güncel durumunu birlikte kontrol etmek için bizimle iletişime geçebilirsiniz."
      : "Belgelendirmenizin kesintisiz devamı için ödemenizi sertifikanızın geçerlilik süresi dolmadan en az 30 gün önce tamamlamanızı rica ederiz.",
  };
}

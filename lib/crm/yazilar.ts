import { dbKurus, paraYaz, tarihYaz } from "./hesap";

/** Ayarlar'dan değiştirilebilen e-posta yazıları (saf; istemcide de kullanılır). */
export type Yazi = { konu: string; metin: string };

export const ALANLAR = {
  yetkili: ["Yetkili adı", "Ayşe Yılmaz"],
  firma: ["Firma ünvanı", "ÖRNEK SANAYİ A.Ş."],
  faturaNo: ["Fatura numarası", "DV02026000000001"],
  tutar: ["Tutar", "42.000,00 TL"],
  vade: ["Vade tarihi", "16.12.2026"],
  faturaSayisi: ["Vadesi geçen fatura sayısı", "2"],
  tarih: ["Ekstre tarihi", "16.12.2026"],
  bakiye: ["Bakiye", "42.000,00 TL (firmanızın borcu)"],
} as const;
export type Alan = keyof typeof ALANLAR;

type Tanim = Yazi & { ad: string; baslik: string; aciklama: string; alanlar: Alan[] };
export const YAZILAR = {
  sertifika: {
    ad: "Sertifika gönderimi",
    baslik: "Sertifikalarınız",
    aciklama: "Sertifika PDF'leri müşteriye gönderilirken",
    alanlar: ["yetkili", "firma"],
    konu: "Sertifikalarınız - {firma}",
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen sertifikalar ekte bilgilerinize sunulmuştur. Belge bilgileri aşağıda yer almaktadır.\n\nBelgelerinizin geçerliliği, yıllık gözetimlerin zamanında tamamlanmasına bağlıdır. Gözetim tarihi yaklaştığında sizi bilgilendireceğiz.",
  },
  fatura: {
    ad: "Fatura gönderimi",
    baslik: "Fatura",
    aciklama: "Kesilen faturanın PDF'i müşteriye gönderilirken",
    alanlar: ["yetkili", "firma", "faturaNo", "tutar", "vade"],
    konu: "Fatura {faturaNo} - {firma}",
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen {faturaNo} numaralı fatura ekte bilgilerinize sunulmuştur.\n\nİyi çalışmalar dileriz.",
  },
  ekstre: {
    ad: "Cari ekstre ve mutabakat",
    baslik: "Cari Hesap Mutabakatı",
    aciklama: "Cari ekstre mutabakat için gönderilirken",
    alanlar: ["yetkili", "firma", "tarih", "bakiye"],
    konu: "Cari Hesap Mutabakatı ({tarih}) - {firma}",
    metin: "Sayın {yetkili},\n\n{firma} ile cari hesabımızın {tarih} tarihli ekstresi ekte bilgilerinize sunulmuştur. Kayıtlarımıza göre bakiye: {bakiye}.\n\nEkstreyi kayıtlarınızla karşılaştırarak mutabık olup olmadığınızı aşağıdaki bağlantıdan bildirmenizi rica ederiz.",
  },
  odeme: {
    ad: "Ödeme hatırlatma (cuma)",
    baslik: "Ödeme Hatırlatması",
    aciklama: "Vadesi geçmiş faturası olan firmalara her cuma",
    alanlar: ["yetkili", "firma", "tutar", "faturaSayisi"],
    konu: "Finansal Yükümlülüklerinizin Yerine Getirilmesi Hakkında - {firma}",
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen ve vadesi geçen {faturaSayisi} faturanın toplam {tutar} tutarındaki kalanı kayıtlarımızda ödenmemiş görünmektedir. Fatura bilgileri aşağıda yer almaktadır.\n\nFinansal yükümlülüklerinizin yerine getirilmesi kapsamında ödemenin en kısa sürede yapılmasını ve dekontun tarafımıza iletilmesini rica ederiz.\n\nÖdemeyi yaptıysanız kayıtlarımızı güncelleyebilmemiz için dekontu paylaşmanız yeterlidir.",
  },
} as const satisfies Record<string, Tanim>;
export type YaziKodu = keyof typeof YAZILAR;

/** Yazıda kullanılmış ama bu e-postada karşılığı olmayan {alan} adları. */
export function bilinmeyenAlanlar(kod: YaziKodu, y: Yazi): string[] {
  const tanimli: readonly string[] = YAZILAR[kod].alanlar;
  return [...new Set([...`${y.konu}\n${y.metin}`.matchAll(/\{([^{}\n]*)\}/g)].map((x) => x[1]))].filter((x) => !tanimli.includes(x));
}

export type Degerler = Partial<Record<Alan, string>>;
/** {alan} yerlerini doldurur. Danışmana giden yazıda hangi firma adına gönderildiği ilk paragraftan sonra belirtilir. */
export function yaziDoldur(y: Yazi, d: Degerler, danisman = false): Yazi {
  const doldur = (m: string) => m.replace(/\{([^{}\n]*)\}/g, (tam, ad: Alan) => d[ad] ?? tam);
  const [ilk, ...kalan] = doldur(y.metin).split(/\r?\n\s*\r?\n/);
  return {
    konu: doldur(y.konu),
    metin: [ilk, ...(danisman ? [`Bu yazı, danışmanlığını yürüttüğünüz ${d.firma} firması adına tarafınıza gönderilmiştir.`] : []), ...kalan].join("\n\n"),
  };
}
export const ornekDegerler = Object.fromEntries(Object.entries(ALANLAR).map(([k, [, v]]) => [k, v])) as Degerler;

type Fatura = { no: string | null; tarih: string; vade: string | null; paraBirimi: string; matrah: string; kdv: string; toplam: string };
/** Dövizli faturanın tutarı ekteki belgede kendi para birimiyle yazar. */
export function faturaOzeti(f: Fatura, firma: string): [string, string][] {
  return [
    ["Firma", firma], ["Fatura no", f.no ?? ""], ["Fatura tarihi", tarihYaz(f.tarih)], ["Vade", f.vade ? tarihYaz(f.vade) : ""],
    ...(f.paraBirimi === "TRL" ? ([["Tutar (KDV hariç)", paraYaz(dbKurus(f.matrah))], ["KDV", paraYaz(dbKurus(f.kdv))], ["Genel toplam", paraYaz(dbKurus(f.toplam))]] as [string, string][]) : []),
  ];
}
export const faturaDegerleri = (f: Fatura, firma: string, yetkili: string): Degerler => ({
  firma, yetkili, faturaNo: f.no ?? tarihYaz(f.tarih), vade: tarihYaz(f.vade), tutar: f.paraBirimi === "TRL" ? paraYaz(dbKurus(f.toplam)) : "ekteki faturada yazan tutar",
});

export type AcikFatura = { no: string | null; vade: string; kalan: number; paraBirimi: string };
export const odemeOzeti = (l: AcikFatura[]): [string, string][] =>
  l.map((f) => [f.no ?? "Numarasız fatura", `${paraYaz(f.kalan)}${f.paraBirimi === "TRL" ? "" : ` (${f.paraBirimi} faturanın fatura kuruyla karşılığı)`}\nVade ${tarihYaz(f.vade)}`]);
export const odemeDegerleri = (l: AcikFatura[], firma: string, yetkili: string): Degerler => ({ firma, yetkili, faturaSayisi: String(l.length), tutar: paraYaz(l.reduce((t, f) => t + f.kalan, 0)) });

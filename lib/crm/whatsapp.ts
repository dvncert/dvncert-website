import { ODEME_SURECI } from "./teklif";
import { type Alan, type Degerler, ornekDegerler, yaziDoldur } from "./yazilar";

/**
 * WhatsApp'tan elle gönderim (saf; istemcide de kullanılır). CRM mesajı kendisi göndermez:
 * hazır metinle WhatsApp'ı açar, gönder'e kullanıcı basar.
 */

/** Ülke koduyla, yalnızca rakam ("905321234567"); okunamazsa null. Ülke kodu yoksa Türkiye varsayılır. */
export function waNumara(girdi: string | null | undefined): string | null {
  const s = (girdi ?? "").trim(), uluslararasi = /^(\+|00)/.test(s);
  if (/[^\d\s()+./-]/.test(s)) return null;
  const r = s.replace(/\D/g, "").replace(/^00/, "");
  if (uluslararasi && !r.startsWith("90")) return /^[1-9]\d{7,14}$/.test(r) ? r : null;
  const yerel = r.replace(/^(90)?0?(?=\d{10}$)/, "");
  return /^[2-5]\d{9}$/.test(yerel) ? `90${yerel}` : null;
}
export const cepMi = (numara: string | null) => Boolean(numara && (!numara.startsWith("90") || numara.startsWith("905")));
export const waYaz = (numara: string) => (numara.startsWith("90") ? numara.replace(/^(90)(\d{3})(\d{3})(\d{2})(\d{2})$/, "+$1 $2 $3 $4 $5") : `+${numara}`);
export const waBaglantisi = (numara: string, metin: string) => `https://wa.me/${numara}?text=${encodeURIComponent(metin)}`;

type Tanim = { ad: string; zaman: string; alanlar: Alan[]; metin: string };
const TEKLIF: Alan[] = ["yetkili", "firma", "teklifNo", "teklifTuru", "tutar", "gecerlilik", "baglanti"];
const GOZETIM: Alan[] = [...TEKLIF, "standart", "belgeTakvimi", "odemeRicasi", "gozetimTarihi"];

/** Ayarlar'dan değiştirilebilen mesajlar. */
export const WA_YAZILAR = {
  teklif: {
    ad: "Teklif",
    zaman: "Teklif sayfasındaki WhatsApp düğmesi",
    alanlar: TEKLIF,
    metin: "Sayın {yetkili},\n\nTalebiniz doğrultusunda hazırladığımız {teklifNo} numaralı teklifimizi bilgilerinize sunarız.\n\nToplam: {tutar}\nGeçerlilik: {gecerlilik}\n\nTeklifi inceleyip onaylayabilir veya reddedebilirsiniz. Onay süreci, güncel resmî evraklarınızı ilettiğinizde başlar.\n{baglanti}\n\nDVN CERT Belgelendirme",
  },
  teklifHatirlatma: {
    ad: "Teklif hatırlatma",
    zaman: "Yanıtlanmayan teklifteki WhatsApp'tan hatırlat düğmesi",
    alanlar: TEKLIF,
    metin: "Sayın {yetkili},\n\nTarafınıza ilettiğimiz {teklifNo} numaralı teklifimiz {gecerlilik} tarihine kadar geçerlidir. Değerlendirmenizi tamamladığınızda aşağıdaki bağlantıdan yanıtlayabilirsiniz:\n{baglanti}\n\nDVN CERT Belgelendirme",
  },
  gozetim: {
    ad: "Gözetim bildirimi",
    zaman: "Gözetim bildirimi sayfasındaki WhatsApp düğmesi",
    alanlar: GOZETIM,
    metin: "Sayın {yetkili},\n\nSertifika takviminizi sizin için takip ediyoruz. İşlemlerinizi rahatça planlayabilmeniz için tarihleri paylaşmak istedik.\n\n{belgeTakvimi}\n\n{odemeRicasi}\n\n" + ODEME_SURECI + "\n\nToplam tutar: {tutar}\nBildirimi inceleyip onaylayabilir veya reddedebilirsiniz. Resmî evraklarınız kayıtlarımızda yoksa onayınızın ardından aynı bağlantıdan yüklemeniz istenir.\n{baglanti}\n\nBizi tercih ettiğiniz için teşekkür ederiz.\nDVN CERT Belgelendirme",
  },
  yenileme: {
    ad: "Belge yenileme bildirimi",
    zaman: "Aynı düğme; seçilen belgelerin tamamı yenilemedeyse",
    alanlar: GOZETIM,
    metin: "Sayın {yetkili},\n\nSertifika takviminizi sizin için takip ediyoruz. İşlemlerinizi rahatça planlayabilmeniz için tarihleri paylaşmak istedik.\n\n{belgeTakvimi}\n\n{odemeRicasi}\n\n" + ODEME_SURECI + "\n\nToplam tutar: {tutar}\nBildirimi inceleyip onaylayabilir veya reddedebilirsiniz. Resmî evraklarınız kayıtlarımızda yoksa onayınızın ardından aynı bağlantıdan yüklemeniz istenir.\n{baglanti}\n\nBizi tercih ettiğiniz için teşekkür ederiz.\nDVN CERT Belgelendirme",
  },
  evrakIste: {
    ad: "Evrak yükleme bağlantısı",
    zaman: "Onay veren ama evrakı eksik müşterinin sayfasındaki WhatsApp düğmesi",
    alanlar: ["yetkili", "firma", "teklifNo", "evraklar", "baglanti"],
    metin: "Sayın {yetkili},\n\n{firma} adına verdiğiniz onay için teşekkür ederiz. İşlemlere başlayabilmemiz için şu evraklara ihtiyacımız var:\n{evraklar}\n\nAşağıdaki bağlantıya tıklayıp yükleyebilirsiniz, üyelik veya şifre gerekmez. Bitirdiğinizde sayfadaki “Evraklarımı ilet” düğmesine basmanız yeterlidir.\n{baglanti}\n\nDVN CERT Belgelendirme",
  },
  fatura: {
    ad: "Fatura",
    zaman: "Faturanın yanındaki WhatsApp düğmesi",
    alanlar: ["yetkili", "firma", "faturaNo", "tutar", "vade", "baglanti", "odemeBilgisi"],
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen {faturaNo} numaralı faturayı bilgilerinize sunarız.\n\nGenel toplam: {tutar}\nVade: {vade}\n\nFaturanın PDF'i:\n{baglanti}\n\n{odemeBilgisi}\n\nDVN CERT Belgelendirme",
  },
  odeme: {
    ad: "Ödeme hatırlatma",
    zaman: "Ödeme Hatırlatma sayfasında firmanın satırındaki WhatsApp düğmesi",
    alanlar: ["yetkili", "firma", "tutar", "faturaSayisi", "faturalar", "odemeBilgisi"],
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen ve vadesi geçen {faturaSayisi} faturanın toplam {tutar} tutarındaki kalanı kayıtlarımızda ödenmemiş görünmektedir.\n\n{faturalar}\n\nÖdemenin en kısa sürede yapılmasını ve dekontun tarafımıza iletilmesini rica ederiz. Ödemeyi yaptıysanız bu mesajı dikkate almayınız.\n\n{odemeBilgisi}\n\nDVN CERT Belgelendirme",
  },
} as const satisfies Record<string, Tanim>;
export type WaKodu = keyof typeof WA_YAZILAR;

export function waBilinmeyenAlanlar(kod: WaKodu, metin: string): string[] {
  const tanimli: readonly string[] = WA_YAZILAR[kod].alanlar;
  return [...new Set([...metin.matchAll(/\{([^{}\n]*)\}/g)].map((x) => x[1]))].filter((x) => !tanimli.includes(x));
}
/** Boş kalan alanın (örneğin IBAN girilmemişse) bıraktığı boş satırlar kapanır. */
export const waDoldur = (metin: string, d: Degerler, danisman = false) => yaziDoldur({ konu: "", metin }, d, danisman).metin.replace(/\n{3,}/g, "\n\n").trim();
export const waOrnek = (metin: string) => waDoldur(metin, ornekDegerler);
export const odemeBilgisi = (banka: [string, string][]) => (banka.length ? ["Ödeme bilgilerimiz", ...banka.map(([ad, v]) => `${ad}: ${v}`)].join("\n") : "");

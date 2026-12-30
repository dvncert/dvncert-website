
import { GOZETIM_DUGMESI, GOZETIM_NOTU } from "./gozetim-eposta";
import { EKSTRE_DUGMESI, EKSTRE_NOTU } from "./ekstre";
import { dbKurus, gozetimAdi, paraYaz, tarihYaz } from "./hesap";
import { AKREDITESIZ, TEKLIF_EPOSTA_DUGMESI, TEKLIF_EPOSTA_NOTU } from "./teklif";


export const EVRAK_DUGMESI = "Evraklarımı yükle";
export const EVRAK_NOTU = "PDF, JPG, PNG, WEBP, DOCX veya XLSX yükleyebilirsiniz; dosya başına en fazla 20 MB. Bağlantı firmanıza özeldir, lütfen yetkili olmayan kişilerle paylaşmayınız.";

/** Ayarlar'dan değiştirilebilen e-posta yazıları (saf; istemcide de kullanılır). */
export type Yazi = { konu: string; metin: string };

export const ALANLAR = {
  yetkili: ["Yetkili adı", "Ayşe Yılmaz"],
  firma: ["Firma ünvanı", "ÖRNEK SANAYİ A.Ş."],
  faturaNo: ["Fatura numarası", "DV02026000000001"],
  tutar: ["Tutar", "42.000,00 TL"],
  vade: ["Vade tarihi", "16.12.2026"],
  faturaSayisi: ["Vadesi geçen fatura sayısı", "2"],
  sonTarih: ["Ödeme için verilen son gün", "25.12.2026"],
  tarih: ["Tarih", "16.12.2026"],
  bakiye: ["Bakiye", "42.000,00 TL (firmanızın borcu)"],
  teklifNo: ["Teklif numarası", "TKF-2026-0001"],
  teklifTuru: ["Teklif türü", "Sistem Belgelendirme"],
  gecerlilik: ["Teklifin son günü", "15.01.2027"],
  standart: ["Standart (birden çoksa virgülle)", "ISO 9001:2015"],
  bildirimKonusu: ["Bildirim konusu", "Gözetim Bildirimi ve Belgelendirme Sürecinin Devamı"],
  bildirimGirisi: ["Alıcıya göre giriş", "Firmanız adına düzenlenen sertifikaların güncel takvimini aşağıda bilgilerinize sunarız."],
  belgeTakvimi: ["Belge tarihleri ve kalan gün", "ISO 9001 · Geçerlilik sonu 15.12.2027 · 60 gün kaldı"],
  odemeRicasi: ["Ödeme hatırlatması", "Ödemenizi bildirim tarihinden itibaren 15 takvim günü içinde tamamlamanızı rica ederiz."],
  gozetimTarihi: ["En yakın gözetim ya da yenileme tarihi", "15.12.2027"],
  sertifikaBitis: ["Sertifikanın son günü", "15.12.2027"],
  iptalTarihi: ["İptal tarihi (gönderim günü)", "17.12.2027"],
  kalanGun: ["Sertifikanın bitişine kalan süre", "7 gün"],
  yanitCagrisi: ["Yazının durumuna göre çağrı", "17.11.2027 tarihli ve GZT-27-001 sayılı gözetim bildirimimize henüz yanıtınız ulaşmadı. Belgelendirmenin kesintisiz devam edebilmesi için bildirimi aşağıdaki bağlantıdan yanıtlamanızı rica ederiz."],
  urunler: ["Firmanın ürettiği ürünler", "Çelik konstrüksiyon ve metal raf sistemleri"],
  oneriler: ["Önerilen belgeler ve gerekçeleri", "- ISO 14001 Çevre Yönetim Sistemi: Metal işleme ve boya süreçlerinin çevresel etkilerini yönetmek için."],
  iso: ["Firmaya uygun ISO belgeleri", "- ISO 9001 Kalite Yönetim Sistemi: müşteri onaylarında, ihalelerde ve ihracatta en sık istenen belge.\n- ISO 14001 Çevre Yönetim Sistemi: atık, emisyon ve yasal çevre yükümlülüklerinin düzenli yönetimi."],
  ce: ["CE işareti paragrafı", "CE işareti: Ürünleriniz için Makine CE Belgesi konusunda da destek veriyoruz. Risk değerlendirmesini, teknik dosyayı ve AB uygunluk beyanını birlikte hazırlıyoruz."],
  katalog: ["Hizmet kataloğunun bağlantısı", "https://www.dvncert.com/dokumanlar/dvn-cert-hizmet-katalogu.pdf"],
  basvuru: ["Başvuru formunun bağlantısı", "https://www.dvncert.com/basvuru"],
  hizmet: ["Hizmet", "ISO 9001:2015 UAF belgelendirme"],
  sonuc: ["Yanıtın sonucu", "onaylandı"],
  sayi: ["Listedeki kayıt sayısı", "2"],
  alici: ["E-postanın alıcısı", "ayse@ornek.com"],
  evraklar: ["Müşteriden istenen evraklar", "Vergi Levhası, Faaliyet Belgesi, İmza Sirküsü, Ticaret Sicil Kaydı"],
  baglanti: ["Müşteriye özel bağlantı", "https://www.dvncert.com/ornek-baglanti"],
  faturalar: ["Fatura listesi", "DV02026000000001: 30.000,00 TL, vade 10.11.2026\nDV02026000000002: 12.000,00 TL, vade 01.12.2026"],
  odemeBilgisi: ["Ticari ünvan ve banka bilgileri", "Ödeme bilgilerimiz\nTicari ünvan: Ayarlar'daki ünvan\nIBAN: Ayarlar'daki IBAN"],
} as const;
export type Alan = keyof typeof ALANLAR;

export const KIMLER = {
  musteri: ["Müşteriye", "Müşteri (danışmanı varsa danışmanı)"],
  tedarikci: ["Tedarikçiye", "İşin tedarikçisi"],
  muhasebe: ["Muhasebeye", "Muhasebe"],
  ekip: ["Size", "Ekip"],
  aday: ["Araştırılan firmaya", "Araştırılan firma"],
} as const;
export type Kim = keyof typeof KIMLER;

/** satirlar: e-postada metnin altındaki tablo, gönderirken kayıtlardan dolar; burada önizleme örneğidir. */
type Tanim = Yazi & { ad: string; baslik: string; kime: Kim; zaman: string; otomatik?: boolean; alanlar: Alan[]; satirlar: [string, string][]; dugme?: string; dipnot?: string; ek?: string; /** Ayarlar'daki ünvan ve IBAN e-postada görünür. */ banka?: boolean };
const FIRMA: [string, string] = ["Firma", ALANLAR.firma[1]];
const TEKLIF = {
  kime: "musteri", alanlar: ["yetkili", "firma", "teklifNo", "teklifTuru", "gecerlilik"], dugme: TEKLIF_EPOSTA_DUGMESI, dipnot: TEKLIF_EPOSTA_NOTU, ek: "Teklifin PDF'i", banka: true, baslik: "Sistem Belgelendirme Teklifi",
  satirlar: [["Teklif no", "TKF-2026-0001"], FIRMA, ["Konu", "ISO 9001:2015 · UAF\nISO 14001:2015 · UAF"], ["Toplam", "35.000,00 TL + KDV"], ["Geçerlilik", "15.01.2027"]],
} satisfies Partial<Tanim>;
const GOZETIM = {
  kime: "musteri", alanlar: ["yetkili", "firma", "standart", "bildirimKonusu", "bildirimGirisi", "belgeTakvimi", "odemeRicasi", "gozetimTarihi", "teklifNo", "gecerlilik"], dugme: GOZETIM_DUGMESI, dipnot: GOZETIM_NOTU, ek: "Fiyatlı bildirimin PDF'i", banka: true, baslik: "Gözetim ve yenileme yazısı",
  satirlar: [["Bildirim no", "GZT-26-001"], FIRMA, ["Konu", "ISO 9001:2015 · 1. gözetim 15.12.2027"], ["Toplam", "20.000,00 TL + KDV"], ["Geçerlilik", "15.01.2027"]],
} satisfies Partial<Tanim>;

export const YAZILAR = {
  teklif: {
    ...TEKLIF,
    ad: "Teklif",
    zaman: "Teklif sayfasında Gönder düğmesine bastığınızda",
    konu: "{teklifTuru} Teklifi - {teklifNo}",
    metin: "Sayın {yetkili},\n\nTalebiniz doğrultusunda hazırladığımız teklifi bilgilerinize sunarız. Teklifi ekteki PDF'ten inceleyebilir, aşağıdaki bağlantıdan onaylayabilir veya reddedebilirsiniz.\n\nSorularınız için bu e-postayı yanıtlayabilir ya da bizi arayabilirsiniz.",
  },
  teklifHatirlatma: {
    ...TEKLIF,
    ad: "Teklif hatırlatma",
    zaman: "Yanıtlanmayan teklifte Hatırlat düğmesine bastığınızda",
    konu: "Hatırlatma: {teklifTuru} Teklifi - {teklifNo}",
    metin: "Sayın {yetkili},\n\nTarafınıza ilettiğimiz {teklifNo} numaralı teklifimiz {gecerlilik} tarihine kadar geçerlidir. Değerlendirmenizi tamamladığınızda aşağıdaki bağlantıdan yanıtlayabilirsiniz.\n\nSorularınız için bu e-postayı yanıtlayabilir ya da bizi arayabilirsiniz.",
  },
  sertifika: {
    ad: "Sertifika gönderimi",
    baslik: "Sertifikalarınız",
    kime: "musteri",
    zaman: "Sertifika yüklendikten sonra, Sertifikaları gönder ekranından gönderdiğinizde",
    alanlar: ["yetkili", "firma"],
    satirlar: [["ISO 9001:2015", "Belge tarihi: 16.12.2026\nGeçerlilik tarihi: 15.12.2027"], ["ISO 14001:2015", "Belge tarihi: 16.12.2026\nGeçerlilik tarihi: 15.12.2027"]],
    ek: "Seçtiğiniz sertifika PDF'leri",
    konu: "Sertifikalarınız - {firma}",
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen sertifikalar ekte bilgilerinize sunulmuştur. Belge bilgileri aşağıda yer almaktadır.\n\nBelgelerinizin geçerliliği, yıllık gözetimlerin zamanında tamamlanmasına bağlıdır. Gözetim tarihi yaklaştığında sizi bilgilendireceğiz.",
  },
  fatura: {
    ad: "Fatura gönderimi",
    baslik: "Fatura",
    kime: "musteri",
    zaman: "Fatura kesildikten sonra, Müşteriye gönder düğmesine bastığınızda",
    alanlar: ["yetkili", "firma", "faturaNo", "tutar", "vade"],
    satirlar: [FIRMA, ["Fatura no", "DV02026000000001"], ["Fatura tarihi", "16.12.2026"], ["Vade", "16.12.2026"], ["Tutar (KDV hariç)", "35.000,00 TL"], ["KDV", "7.000,00 TL"], ["Genel toplam", "42.000,00 TL"]],
    ek: "Faturanın PDF'i",
    banka: true,
    konu: "Fatura {faturaNo} - {firma}",
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen {faturaNo} numaralı fatura ekte bilgilerinize sunulmuştur.\n\nİyi çalışmalar dileriz.",
  },
  ekstre: {
    ad: "Cari ekstre ve mutabakat",
    baslik: "Cari Hesap Mutabakatı",
    kime: "musteri",
    zaman: "Cari hesap sekmesinden ekstre gönderdiğinizde",
    alanlar: ["yetkili", "firma", "tarih", "bakiye"],
    satirlar: [FIRMA, ["Dönem", "01.01.2026 – 16.12.2026"], ["Bakiye", "42.000,00 TL (firmanızın borcu)"]],
    dugme: EKSTRE_DUGMESI,
    dipnot: EKSTRE_NOTU,
    ek: "Kaşeli ve imzalı cari ekstre (PDF)",
    konu: "Cari Hesap Mutabakatı ({tarih}) - {firma}",
    metin: "Sayın {yetkili},\n\n{firma} ile cari hesabımızın {tarih} tarihli ekstresi ekte bilgilerinize sunulmuştur. Kayıtlarımıza göre bakiye: {bakiye}.\n\nEkstreyi kayıtlarınızla karşılaştırarak mutabık olup olmadığınızı aşağıdaki bağlantıdan bildirmenizi rica ederiz.",
  },
  odeme: {
    ad: "Ödeme hatırlatma (cuma)",
    baslik: "Ödeme Hatırlatması",
    banka: true,
    kime: "musteri",
    zaman: "Cuma günleri hazırlanır; Ödeme Hatırlatma sayfasından siz gönderirsiniz",
    alanlar: ["yetkili", "firma", "tutar", "faturaSayisi"],
    satirlar: [["DV02026000000001", "30.000,00 TL\nVade 10.11.2026"], ["DV02026000000002", "12.000,00 TL\nVade 01.12.2026"]],
    konu: "Finansal Yükümlülüklerinizin Yerine Getirilmesi Hakkında - {firma}",
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen ve vadesi geçen {faturaSayisi} faturanın toplam {tutar} tutarındaki kalanı kayıtlarımızda ödenmemiş görünmektedir. Fatura bilgileri aşağıda yer almaktadır.\n\nFinansal yükümlülüklerinizin yerine getirilmesi kapsamında ödemenin en kısa sürede yapılmasını ve dekontun tarafımıza iletilmesini rica ederiz.\n\nÖdemeyi yaptıysanız kayıtlarımızı güncelleyebilmemiz için dekontu paylaşmanız yeterlidir.",
  },
  ihtar: {
    ad: "Ödeme ihtarı",
    baslik: "Ödeme İhtarı",
    banka: true,
    kime: "musteri",
    zaman: "Ödeme Hatırlatma sayfasının İhtar bildirimi sekmesinden siz gönderirsiniz",
    alanlar: ["yetkili", "firma", "tutar", "faturaSayisi", "sonTarih"],
    satirlar: [["DV02026000000001", "30.000,00 TL\nVade 10.11.2026"], ["DV02026000000002", "12.000,00 TL\nVade 01.12.2026"], ["Toplam borç", "42.000,00 TL"], ["Son ödeme tarihi", "25.12.2026"], ["Sertifikalar", "ISO 9001:2015\nISO 14001:2015"]],
    konu: "Ödeme İhtarı: Sertifikaların Askıya Alınması Hakkında - {firma}",
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen ve vadesi geçen {faturaSayisi} faturaya ait toplam {tutar} tutarındaki borç, kayıtlarımıza göre bugüne kadar ödenmemiştir. Fatura bilgileri aşağıda yer almaktadır.\n\nSöz konusu borcun en geç {sonTarih} tarihine kadar ödenmesi ve dekontun tarafımıza iletilmesi gerekmektedir.\n\nÖdemenin bu tarihe kadar yapılmaması hâlinde, finansal yükümlülüklerin yerine getirilmemesi sebebiyle hizmet kapsamındaki sertifikalar askıya alınacak ve belge sorgulamalarında \"Askıya alınmıştır\" ibaresi görüntülenecektir. Askı süresince sertifikalara ve belgelendirme markasına atıf yapılmaması gerekir.\n\nÖdemeyi yaptıysanız kayıtlarımızı güncelleyebilmemiz için dekontu paylaşmanız yeterlidir. Konuya ilişkin görüşlerinizi bu e-postayı yanıtlayarak iletebilirsiniz.\n\nBilgilerinize sunar, gereğini rica ederiz.",
  },
  gozetim: {
    ...GOZETIM,
    ad: "Gözetim bildirimi",
    zaman: "Gözetime 60 günden az kalınca hazırladığınız fiyatlı bildirimi gönderdiğinizde",
    konu: "{bildirimKonusu} | {firma}",
    metin: "Sayın {yetkili},\n\n{bildirimGirisi}\n\n{belgeTakvimi}\n\n{odemeRicasi}\n\nSaygılarımızla,\nDVN CERT Belgelendirme",
  },
  yenileme: {
    ...GOZETIM,
    ad: "Belge yenileme bildirimi",
    zaman: "Gözetim bildirimi gibi; seçilen belgelerin tamamı yenilemedeyse",
    konu: "{bildirimKonusu} | {firma}",
    metin: "Sayın {yetkili},\n\n{bildirimGirisi}\n\n{belgeTakvimi}\n\n{odemeRicasi}\n\nSaygılarımızla,\nDVN CERT Belgelendirme",
  },
  evrakIste: {
    ad: "Evrak yükleme bağlantısı",
    baslik: "Resmî Evrak Talebi",
    kime: "musteri",
    zaman: "Onay veren ama evrakı eksik müşteriye, teklif ya da gözetim sayfasındaki Evrak bağlantısını gönder düğmesiyle",
    alanlar: ["yetkili", "firma", "teklifNo", "evraklar"],
    satirlar: [FIRMA, ["Beklenen evraklar", "Vergi Levhası\nFaaliyet Belgesi\nİmza Sirküsü\nTicaret Sicil Kaydı"]],
    dugme: EVRAK_DUGMESI,
    dipnot: EVRAK_NOTU,
    konu: "İşlemlerinizin devamı için gerekli evraklar | {firma}",
    metin: "Sayın {yetkili},\n\n{firma} adına vermiş olduğunuz onay tarafımıza ulaşmıştır, teşekkür ederiz.\n\nİşlemlerinizin devam edebilmesi için aşağıdaki evrakların güncel hâllerinin tarafımıza iletilmesi gerekmektedir:\n\n{evraklar}\n\nEvraklarınızı, bu e-postada yer alan “Evraklarımı yükle” düğmesine tıklayarak firmanıza özel sayfa üzerinden yükleyebilirsiniz. Üyelik veya şifre gerekmemektedir. Yükleme tamamlandığında sayfadaki “Evraklarımı ilet” düğmesine basmanızı rica ederiz.\n\nEvraklarınız incelendikten sonra işlemlerinize devam edilecektir. Sorularınız için bu e-postayı yanıtlayabilirsiniz.\n\nSaygılarımızla,\nDVN CERT Belgelendirme",
  },
  sertifikaSure: {
    ad: "Sertifika süresi doluyor",
    baslik: "Sertifika Süresi Hatırlatması",
    kime: "musteri",
    zaman: "Gözetim yazısı gönderilen müşteriye, sertifikanın bitişine 7 gün kala (tatilse önceki iş günü)",
    otomatik: true,
    banka: true,
    alanlar: ["yetkili", "firma", "standart", "sertifikaBitis", "kalanGun", "yanitCagrisi", "teklifNo"],
    satirlar: [FIRMA, ["ISO 9001:2015", "Geçerlilik sonu 15.12.2027"], ["Bildirim no", "GZT-27-001"]],
    dugme: GOZETIM_DUGMESI,
    konu: "Sertifika geçerlilik süresi {sertifikaBitis} tarihinde doluyor | {firma}",
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen {standart} belgelendirmesinin geçerlilik süresi {sertifikaBitis} tarihinde dolacaktır. Kalan süre: {kalanGun}.\n\n{yanitCagrisi}\n\nGerekli işlemler bu tarihe kadar tamamlanmazsa sertifikalar iptal edilir ve belge sorgulamalarında geçerli görünmez.\n\nÖdemenizi yaptıysanız dekontu bu e-postayı yanıtlayarak iletmenizi rica ederiz.\n\nSaygılarımızla,\nDVN CERT Belgelendirme",
  },
  iptal: {
    ad: "Sertifika iptal bildirimi",
    baslik: "Sertifika İptal Bildirimi",
    kime: "musteri",
    zaman: "Süresi dolan sertifika 2 gün sonra listeye girer; İptal Bildirimleri sayfasından siz gönderirsiniz",
    alanlar: ["yetkili", "firma", "sertifikaBitis", "iptalTarihi"],
    satirlar: [["ISO 9001:2015 · UAF", "Belge no Q-261216-001\nGeçerlilik sonu 15.12.2027"]],
    konu: "Sertifika İptal Bildirimi | {firma}",
    metin: "Sayın {yetkili},\n\n{firma} adına düzenlenen ve aşağıda bilgileri yer alan sertifikaların geçerlilik süresi {sertifikaBitis} tarihinde dolmuştur. Gerekli gözetim veya yenileme işlemleri bu süre içinde tamamlanmamıştır.\n\nBu nedenle sertifikalarınız {iptalTarihi} itibarıyla iptal edilmiştir. Belge sorgulamalarında \"Geçerliliğini Yitirmiştir\" ibaresi görüntülenecektir.\n\nBu tarihten itibaren sertifikaların, belgelendirme markasının ve logoların internet sitesi, teklif, ihale dosyası, ambalaj ve tanıtım malzemeleri dahil hiçbir yerde kullanılmaması gerekmektedir.\n\nYeniden belgelendirme talebinizi veya itirazınızı bu e-postayı yanıtlayarak iletebilirsiniz.\n\nSaygılarımızla,\nDVN CERT Belgelendirme",
  },
  basim: {
    ad: "Belge basım talebi",
    baslik: "Belgelendirme Başvurusu",
    kime: "tedarikci",
    zaman: "Basım talebi ekranından gönderdiğinizde",
    alanlar: ["yetkili", "firma"],
    konu: "Belgelendirme Başvurusu: {firma}",
    metin: "Sayın {yetkili},\n\nAşağıda bilgileri yer alan kuruluş için belgelendirme başvurumuz ektedir.",
    satirlar: [["Ticari ünvan", "ÖRNEK SANAYİ A.Ş."], ["Adres", "Örnek Mah. 1 Kartepe / Kocaeli"], ["ISO 9001:2015", "UAF\nKapsam: Makina imalatı\nScope: Machine manufacturing"], ["Ekler", "Vergi levhası\nTicaret sicil gazetesi"]],
    ek: "Seçtiğiniz resmi evraklar",
  },
  isEmri: {
    ad: "Gözetim iş emri",
    baslik: "Gözetim İş Emri",
    kime: "tedarikci",
    zaman: "Müşterinin onayladığı gözetimde İş emri ekranından gönderdiğinizde",
    alanlar: ["yetkili", "firma"],
    konu: "Gözetim iş emri: {firma}",
    metin: "Sayın {yetkili},\n\n{firma} belgelendirmenin devamını onaylamıştır. Aşağıda bilgileri yer alan standartlar için işlemlerin yapılmasını ve güncel belgelerin düzenlenmesini rica ederiz.",
    satirlar: [["Ticari ünvan", "ÖRNEK SANAYİ A.Ş."], ["Adres", "Örnek Mah. 1 Kartepe / Kocaeli"], ["ISO 9001:2015", "UAF\nİşlem: 1. gözetim, planlanan 15.12.2027\nMevcut belge: Q-1, geçerlilik sonu 15.12.2027\nKapsam: Makina imalatı\nScope: Machine manufacturing"], ["Ekler", "Vergi levhası\nTicaret sicil gazetesi"]],
    ek: "Seçtiğiniz resmi evraklar",
  },
  faturaKes: {
    ad: "Fatura kesim bildirimi",
    baslik: "Fatura Kesim Bildirimi",
    kime: "muhasebe",
    zaman: "Muhasebeye bildir düğmesine bastığınızda; Paraşüt bağlı değilse belge girilince ya da hizmet tamamlanınca kendiliğinden",
    alanlar: ["firma", "hizmet", "tutar"],
    konu: "Fatura kesilecek: {firma} - {hizmet}",
    metin: "Aşağıdaki hizmet tamamlanmıştır. Satış faturasının kesilmesi gerekmektedir.",
    satirlar: [["Fatura kesilecek firma", "ÖRNEK SANAYİ A.Ş."], ["Vergi dairesi / no", "Alemdar / 1234567890"], ["Hizmet", "ISO 9001:2015 UAF belgelendirme"], ["Tarih", "16.12.2026"], ["Tutar (KDV hariç)", "35.000,00 TL"], ["KDV (%20)", "7.000,00 TL"], ["Genel toplam", "42.000,00 TL"]],
    dugme: "İşi CRM'de aç",
  },
  teklifYanit: {
    ad: "Teklif yanıtlandı",
    baslik: "Teklif Onaylandı",
    kime: "ekip",
    zaman: "Müşteri teklifi onayladığında ya da onaylamadığında",
    otomatik: true,
    alanlar: ["firma", "teklifNo", "sonuc"],
    konu: "{firma}: teklif {sonuc} ({teklifNo})",
    metin: "{firma}, {teklifNo} numaralı teklifi yanıtladı.",
    satirlar: [["Yanıtlayan", "Ayşe Yılmaz, Genel Müdür"], ["Teklif", "Sistem Belgelendirme teklifi"], ["Tutar", "35.000,00 TL + KDV"], ["Müşteri notu", "Teşekkürler"]],
    dugme: "Teklifi CRM'de aç",
  },
  teklifEvrak: {
    ad: "Müşteri evrak yükledi",
    baslik: "Müşteri Evrak Yükledi",
    kime: "ekip",
    zaman: "Müşteri, teklif onayından sonra evraklarını yüklediğinde",
    otomatik: true,
    alanlar: ["firma", "teklifNo"],
    konu: "{firma}: evraklar yüklendi ({teklifNo})",
    metin: "{firma}, {teklifNo} numaralı teklifin onayından sonra evraklarını yükledi. Dosyalar müşteri kartındadır.",
    satirlar: [["Yüklenen", "Vergi levhası\nİmza sirküleri"], ["Eksik", "Yok"]],
    dugme: "Evrakları CRM'de aç",
  },
  teklifSure: {
    ad: "Teklifin süresi doluyor",
    baslik: "Süresi Dolmak Üzere Olan Teklifler",
    kime: "ekip",
    zaman: "Yanıtlanmayan teklifin son gününe üç gün kala",
    otomatik: true,
    alanlar: ["sayi"],
    konu: "Yanıt bekleyen teklif: {sayi} teklifin süresi doluyor",
    metin: "Aşağıdaki teklifler yanıtlanmadı. Teklif sayfasındaki \"Hatırlat\" düğmesiyle müşteriye hatırlatma gönderebilirsiniz.",
    satirlar: [["TKF-2026-0001", "ÖRNEK SANAYİ A.Ş.\n35.000,00 TL + KDV, son gün 15.01.2027"], ["TKF-2026-0002", "ÖRNEK GIDA LTD. ŞTİ.\n20.000,00 TL + KDV, son gün 15.01.2027"]],
    dugme: "Teklifleri aç",
  },
  gozetimOzet: {
    ad: "Yaklaşan gözetimler",
    baslik: "Yaklaşan Gözetim ve Yenilemeler",
    kime: "ekip",
    zaman: "Gözetim ya da yenilemeye 90, 60, 30 gün kala ve tarihi geldiğinde",
    otomatik: true,
    alanlar: ["sayi"],
    konu: "Gözetim hatırlatması: {sayi} belge",
    metin: "Aşağıdaki belgeler için gözetim veya yenileme tarihi yaklaşıyor. 60 günden az kalanlar için fiyatlı gözetim bildirimini CRM üzerinden hazırlayıp gönderin.",
    satirlar: [["ÖRNEK SANAYİ A.Ş.", "ISO 9001:2015 - 1. gözetim\n15.12.2027 (30 gün kaldı)"], ["ÖRNEK GIDA LTD. ŞTİ.", "ISO 22000:2018 - Belge yenileme\n20.12.2027 (35 gün kaldı)"]],
    dugme: "Gözetim listesini aç",
  },
  mutabakatYanit: {
    ad: "Mutabakat yanıtlandı",
    baslik: "Mutabakat Sağlandı",
    kime: "ekip",
    zaman: "Firma cari ekstreye mutabık olduğunu ya da olmadığını bildirdiğinde",
    otomatik: true,
    alanlar: ["firma", "tarih", "sonuc"],
    konu: "{firma}: {sonuc}",
    metin: "{firma}, {tarih} tarihli cari hesap ekstresini yanıtladı.",
    satirlar: [["Yanıt", "Mutabıkız"], ["Yanıtlayan", "Ayşe Yılmaz, Muhasebe Müdürü"], ["Ekstredeki bakiye", "42.000,00 TL (bize borçlu)"]],
    dugme: "CRM'de aç",
  },
  odemeOzet: {
    ad: "Cuma hatırlatması hazır",
    baslik: "Haftalık Ödeme Hatırlatması",
    kime: "ekip",
    zaman: "Cuma sabahı, vadesi geçmiş faturası olan firma varsa",
    otomatik: true,
    alanlar: ["sayi"],
    konu: "Ödeme hatırlatması onayınızı bekliyor: {sayi} firma",
    metin: "Aşağıdaki firmaların vadesi geçmiş faturası var. Firmalara henüz e-posta gönderilmedi; metni inceleyip CRM üzerinden gönderebilirsiniz.",
    satirlar: [["ÖRNEK SANAYİ A.Ş.", "42.000,00 TL\n2 fatura"], ["ÖRNEK GIDA LTD. ŞTİ.", "12.000,00 TL\n1 fatura"]],
    dugme: "Hatırlatmaları incele",
  },
  aday: {
    ad: "Tanıtım yazısı",
    baslik: "Belgelendirme ve Danışmanlık Hizmetleri",
    kime: "aday",
    zaman: "Siz Gmail penceresinde gönderdiğinizde; sonuna firma bilgilerimiz ve ret hakkı notu eklenir",
    alanlar: ["firma", "urunler", "iso", "ce", "katalog", "basvuru", "oneriler"],
    konu: "{firma} için ISO belgelendirme ve CE işareti",
    metin: "Sayın Yetkili,\n\nDVN CERT olarak üretici firmalara ISO belgelendirme ve CE işareti konularında hizmet veriyoruz. İnternet sitenizde ürünlerinizi inceledik: {urunler}.\n\nFaaliyetinize uygun olabilecek ISO belgeleri:\n{iso}\n\n{ce}\n\nBu belgelerden bir kısmına zaten sahipseniz yenileme, sürüm geçişi veya eksik kalan konularda da destek verebiliriz.\n\nHizmet kataloğumuz:\n{katalog}\n\nTeklif için başvuru formunu doldurmanız yeterlidir. Verdiğiniz bilgilere göre firmanıza özel teklifimizi iletiriz:\n{basvuru}\n\nSaygılarımızla,",
    satirlar: [],
  },
  adayRapor: {
    ad: "Günlük firma araştırması raporu",
    baslik: "Günlük Firma Araştırması",
    kime: "ekip",
    zaman: "Her sabah 08.00'de",
    otomatik: true,
    alanlar: ["sayi", "tarih"],
    konu: "Firma araştırması: {sayi} yeni firma ({tarih})",
    metin: "Bugünkü araştırmada {sayi} firma rapora girdi. Ünvan, adres ve e-posta bilgileri firmaların kendi sitelerinden alınmıştır.\n\nFirmalara e-posta gönderilmedi. Yazmak istediklerinizi CRM'deki Firma Araştırma sayfasından seçebilirsiniz.",
    satirlar: [["ÖRNEK SANAYİ A.Ş.", "Adres: Organize Sanayi Bölgesi 1. Cadde No: 5, Bursa\nE-posta: info@ornek.com\nSite: https://www.ornek.com\nÜrünler: Metal raf sistemleri\nMevcut belgeler: ISO 9001\nÖnerilen belgeler:\n- ISO 14001 Çevre Yönetim Sistemi: Boya hattının çevresel etkileri için."]],
    dugme: "CRM'de aç",
  },
  isoRapor: {
    ad: "Günlük standart takibi raporu",
    baslik: "ISO Standart Takibi",
    kime: "ekip",
    zaman: "Her sabah 08.15'te",
    otomatik: true,
    alanlar: ["sayi", "tarih"],
    konu: "ISO standart takibi: {sayi} yeni gelişme ({tarih})",
    metin: "Bugünkü kontrolde {sayi} yeni gelişme bulundu. Hizmet verdiğiniz standartlar önce, diğer standartlar ve resmî duyurular sonra listelenir.",
    satirlar: [["ISO 45001 İş Sağlığı ve Güvenliği", "Taslak standart (DIS) aşamasından son taslak (FDIS) aşamasına geçti\nhttps://www.iso.org/standard/00000.html"]],
    dugme: "CRM'de aç",
  },
  ulasmadi: {
    ad: "E-posta ulaşmadı",
    baslik: "E-posta Alıcıya Ulaşmadı",
    kime: "ekip",
    zaman: "Gönderilen bir e-postayı alıcının sunucusu kabul etmediğinde",
    otomatik: true,
    alanlar: ["alici"],
    konu: "E-posta ulaşmadı: {alici}",
    metin: "Aşağıdaki e-posta alıcının sunucusu tarafından kabul edilmedi. Adresi kontrol edip yeniden gönderin.",
    satirlar: [["Alıcı", "ayse@ornek.com"], ["Konu", "Sistem Belgelendirme Teklifi - TKF-2026-0001"]],
    dugme: "CRM'de aç",
  },
} as const satisfies Record<string, Tanim>;
export type YaziKodu = keyof typeof YAZILAR;
/** Alanları eksiksiz tipiyle tanım; isteğe bağlı alanlar da okunabilir. */
export const yaziTanimi = (kod: YaziKodu): Tanim => YAZILAR[kod];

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

/** İhtarın tablosu: geciken faturalar, toplam borç, verilen süre ve askıya alınacak sertifikalar. */
export const ihtarOzeti = (l: AcikFatura[], sonTarih: string, sertifikalar: string[]): [string, string][] => [
  ...odemeOzeti(l),
  ["Toplam borç", paraYaz(l.reduce((t, f) => t + f.kalan, 0))],
  ["Son ödeme tarihi", tarihYaz(sonTarih)],
  ["Sertifikalar", sertifikalar.join("\n")],
];

export type IptalBelgesi = { isId: number; standart: string; akreditasyon: string; belgeNo: string | null; bitis: string };
export const iptalOzeti = (l: IptalBelgesi[]): [string, string][] => l.map((b) => [[b.standart, b.akreditasyon].filter(Boolean).join(" · "), [b.belgeNo && `Belge no ${b.belgeNo}`, `Geçerlilik sonu ${tarihYaz(b.bitis)}`].filter(Boolean).join("\n")]);
export const iptalDegerleri = (l: IptalBelgesi[], firma: string, yetkili: string, gun: string): Degerler => ({ firma, yetkili, iptalTarihi: tarihYaz(gun), sertifikaBitis: [...new Set(l.map((b) => b.bitis))].sort().map(tarihYaz).join(" ve ") });

/** WhatsApp mesajındaki fatura satırları. */
export const faturaListesi = (l: AcikFatura[]) => l.map((f) => `${f.no ?? "Numarasız fatura"}: ${paraYaz(f.kalan)}, vade ${tarihYaz(f.vade)}`).join("\n");

export type BasimTalebi = { unvan: string; adresler: string[]; isler: { standart: string; akreditasyon: string; kapsam: string | null; kapsamEn: string | null; /** İş emrinde işlem ve mevcut belge. */ bilgi?: string }[]; evraklar: string[] };
export const basimOzeti = (p: BasimTalebi): [string, string][] => [
  ["Ticari ünvan", p.unvan],
  ...p.adresler.map((a, i): [string, string] => [p.adresler.length > 1 ? `Adres ${i + 1}` : "Adres", a]),
  ...p.isler.map((i): [string, string] => [i.standart, `${i.akreditasyon || AKREDITESIZ}${i.bilgi ? `\n${i.bilgi}` : ""}\nKapsam: ${i.kapsam ?? ""}${i.kapsamEn ? `\nScope: ${i.kapsamEn}` : ""}`]),
  ["Ekler", p.evraklar.join("\n")],
];
/** İş emrinde standardın altında yazan işlem ve mevcut belge bilgisi. */
export const belgeBilgisi = (g: { tur: string; sira: number; planlananTarih: string }, is: { belgeNo: string | null; gecerlilikTarihi: string | null }) =>
  [`İşlem: ${gozetimAdi(g)}, planlanan ${tarihYaz(g.planlananTarih)}`, `Mevcut belge: ${[is.belgeNo, is.gecerlilikTarihi && `geçerlilik sonu ${tarihYaz(is.gecerlilikTarihi)}`].filter(Boolean).join(", ")}`].join("\n");
/** Metnin sonuna, iş emrinde ek varsa ek cümlesi ve yazıldıysa not eklenir. Başvuru yazısı eki kendisi söyler. */
export const basimMetni = (metin: string, evrakVar: boolean, not: string) => [metin, evrakVar && "Kuruluşun resmi evrakları ektedir.", not].filter(Boolean).join("\n\n");

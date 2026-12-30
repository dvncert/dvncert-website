/**
 * DVN Cert - Hizmetler (merkezi veri)
 *
 * Tüm hizmet detay sayfaları (/hizmetler/[slug]) ve /hizmetler hub sayfası
 * bu listeden beslenir. İçerik değişirse SADECE burası değişir.
 */

import { ceHizmetleri, ceKartlari } from "./hizmetler-ce";
import { uluslararasiHizmetler } from "./hizmetler-uluslararasi";
import { belgelendirmeHizmetleri, belgelendirmeSluglari } from "./hizmetler-belgelendirme";

export type SurecAdimi = { baslik: string; aciklama: string };

export type Hizmet = {
  slug: string;
  /** Standart kodu, ör. "ISO 9001:2026" (varsa) */
  kod?: string;
  /** Gruplama için: "Danışmanlık" | "Ürün Belgelendirme" | "Uluslararası Belgeler" | "Sistem Belgelendirme" | "İkinci Taraf Denetim" | "Denetim" */
  kategori: string;
  baslik: string;
  /** Kart ve meta açıklaması için kısa metin */
  kisaAciklama: string;
  /** HizmetIkon bileşeni için ikon anahtarı (kapak görseli yer tutucusunda kullanılır) */
  ikon: string;
  /** Kapak görseli yolu, ör. "/gorseller/hizmetler/iso-50001.webp". Boşsa yer tutucu gösterilir. */
  gorsel?: string;
  /** Giriş gövdesi; paragraflar boş satır (\n\n) ile ayrılır */
  giris: string;
  faydalar: string[];
  surec?: SurecAdimi[];
  /** Sadece "sistem-belgelendirme" için: alt standartların slug'ları */
  altStandartlar?: string[];
  /** SEO için özel <title> (verilmezse baslik kullanılır); layout şablonu " | DVN Cert" ekler (bkz. lib/seo-baslik.ts). */
  seoTitle?: string;
  /** SEO için özel meta açıklaması (verilmezse kisaAciklama kullanılır). */
  seoAciklama?: string;
  /** Eş anlamlı adlar — Service şemasında alternateName olarak verilir. */
  alternatifAdlar?: string[];
  /** Sayfada gösterilen ve FAQPage yapısal verisi üretilen sıkça sorulan sorular. */
  sss?: { soru: string; cevap: string }[];
  /** Hizmetin yürütüldüğü online sistem tanıtımı (ör. DBYS); faydalardan sonra ayrı bölüm olarak gösterilir. */
  platform?: {
    etiket: string;
    baslik: string;
    aciklama: string;
    ozellikler: { baslik: string; aciklama: string }[];
  };
  /** İçeriğin son gözden geçirildiği tarih (YYYY-MM-DD) — sayfada "Son güncelleme",
   *  WebPage şemasında dateModified ve sitemap lastmod olarak kullanılır.
   *  İçerik anlamlı biçimde değiştiğinde güncelleyin. */
  guncellenme?: string;
  /** Hizmetin hedef kitlesi — Service şemasında audience olarak verilir. */
  hedefKitle?: string[];
  /** Girişten sonra gösterilen karşılaştırma tablosu (yapay zekâ yanıtlarında alıntılanmaya uygun yapı).
   *  sutunlar[0] satır başlığı sütunudur; her satır sutunlar ile aynı uzunlukta olmalı. */
  karsilastirma?: {
    baslik: string;
    aciklama?: string;
    sutunlar: string[];
    satirlar: string[][];
  };
  /** Merkez (hub) sayfalarda alt hizmet/konu kartları; Service şemasında hasOfferCatalog olarak da verilir. */
  altKartlar?: {
    etiket: string;
    baslik: string;
    aciklama?: string;
    kartlar: { baslik: string; aciklama: string; href: string; ikon?: string }[];
  };
};

/** Hizmetlerde guncellenme verilmemişse kullanılan taban tarih. */
export const HIZMET_TABAN_GUNCELLEME = "2026-06-15";

// Tüm ISO sistem belgelendirmeleri için ortak süreç adımları
const isoSurec: SurecAdimi[] = [
  {
    baslik: "Başvuru ve Ön Değerlendirme",
    aciklama: "Başvurunuz alınır, belgelendirme kapsamı ve gereksinimler netleştirilir; gerektiğinde bir ön değerlendirme yapılır.",
  },
  {
    baslik: "Belgelendirme Denetimi",
    aciklama: "Aşama 1 (doküman incelemesi) ve Aşama 2 (yerinde denetim) ile yönetim sisteminiz standardın gerekliliklerine göre değerlendirilir.",
  },
  {
    baslik: "Belge Düzenleme",
    aciklama: "Olumlu denetim sonucunun ardından belgelendirme kararı alınır ve uluslararası geçerli sertifikanız düzenlenir.",
  },
  {
    baslik: "Gözetim Denetimleri",
    aciklama: "Belge geçerliliği süresince (genellikle 3 yıl) yıllık gözetim denetimleriyle sistemin sürekliliği teyit edilir.",
  },
];

export const hizmetler: Hizmet[] = [
  {
    slug: "danismanlik",
    kategori: "Danışmanlık",
    baslik: "Danışmanlık Hizmetleri",
    seoTitle: "ISO Danışmanlık Hizmetleri: Yönetim Sistemi Kurulumu ve Belgelendirmeye Hazırlık",
    seoAciklama:
      "ISO 9001 başta olmak üzere yönetim sistemlerinin kurulması, uygulanması ve belgelendirme denetimine hazırlanması için uzman danışmanlık ve eğitim desteği.",
    kisaAciklama:
      "Yönetim sistemlerinizi uluslararası standartlara göre kurmanız, uygulamanız ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık desteği.",
    ikon: "analiz",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO danışmanlığı", "Yönetim sistemi danışmanlığı", "ISO belgesi danışmanlığı"],
    hedefKitle: ["Üretim işletmeleri", "Hizmet işletmeleri", "KOBİ'ler", "Tedarik zincirinde belge istenen firmalar"],
    giris:
      "ISO danışmanlığı, bir kuruluşun yönetim sistemini ilgili uluslararası standardın şartlarına göre kurması, çalışır hale getirmesi ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. DVN Cert, belgelendirme denetimlerinde edindiği saha deneyimini danışmanlık çalışmalarına aktarır: standart maddelerini kuruluşunuzun gerçek iş akışına uyarlar, gereksiz doküman yükü oluşturmadan denetimde sorulacak kanıtları hazırlarız.\n\n" +
      "Çalışmaya mevcut durumunuzu standartla karşılaştıran bir ön değerlendirmeyle başlarız. Eksikler ve öncelikler netleştikten sonra süreç tanımları, dokümanlar, kayıt düzeni ve ekip eğitimleri planlanır; iç tetkik ve yönetimin gözden geçirmesiyle sistem belgelendirme denetimine hazır hale gelir. Danışmanlık süresince ekiplerinize verilen eğitimler için DVN Cert eğitim sertifikası düzenlenir.",
    faydalar: [
      "Standardı kuruluşunuzun iş akışına uyarlanmış, sahada uygulanan bir sistem",
      "Belgelendirme denetiminde sorulan kanıtlara önceden hazırlık",
      "Gereksiz doküman yerine işe yarayan, sade bir kayıt düzeni",
      "Ekiplerinize uygulamalı eğitim ve eğitim sertifikası",
      "Birden fazla standardı tek entegre sistemde birleştirme imkânı",
      "Belge alındıktan sonra gözetim denetimlerine hazırlıkta süreklilik",
    ],
    surec: [
      { baslik: "Ön Değerlendirme", aciklama: "Mevcut süreçleriniz standardın şartlarıyla karşılaştırılır; eksikler, öncelikler ve iş planı çıkarılır." },
      { baslik: "Sistem Kurulumu", aciklama: "Süreçler, sorumluluklar, dokümanlar ve kayıt düzeni kuruluşunuza göre oluşturulur." },
      { baslik: "Uygulama ve Eğitim", aciklama: "Sistem sahada uygulanır; ekiplere standart, farkındalık ve iç tetkik eğitimleri verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "İç tetkik ve yönetimin gözden geçirmesi yapılır; bulgular kapatılarak belgelendirme denetimine hazırlanılır." },
    ],
    karsilastirma: {
      baslik: "Danışmanlık, eğitim ve belgelendirme denetimi arasındaki fark",
      aciklama: "Üç hizmet aynı standardı konu alır ancak amaçları ve çıktıları farklıdır.",
      sutunlar: ["Hizmet", "Amacı", "Çıktısı"],
      satirlar: [
        ["Danışmanlık", "Yönetim sistemini standarda göre kurmak, uygulamak ve denetime hazırlamak", "Çalışan bir sistem, süreç tanımları, dokümanlar ve kayıtlar"],
        ["Eğitim", "Ekiplerin standardı anlaması ve sahada doğru uygulaması", "Bilgi ve yetkinlik kazanımı, eğitim sertifikası"],
        ["Belgelendirme denetimi", "Sistemin standarda uygunluğunu bağımsız olarak doğrulamak", "Olumlu kararla düzenlenen sistem belgesi (sertifika)"],
        ["İkinci taraf denetim", "Tedarikçi, şube veya bayinin sizin kriterlerinize uyumunu ölçmek", "Puanlanmış denetim raporu"],
      ],
    },
    altKartlar: {
      etiket: "DANIŞMANLIK KONULARI",
      baslik: "Danışmanlık verdiğimiz standartlar",
      aciklama: "Her standart için kapsamı, süreci ve sık sorulan soruları ayrı sayfada bulabilirsiniz.",
      kartlar: [
        { baslik: "ISO 9001 Danışmanlığı", aciklama: "Kalite yönetim sisteminin kurulması, uygulanması ve belgelendirme denetimine hazırlanması.", href: "/hizmetler/iso-9001-danismanligi", ikon: "kalite" },
        { baslik: "ISO 9001:2026 Geçiş Danışmanlığı", aciklama: "2015 sürümünden yeni sürüme fark analizi, güncelleme ve geçiş tetkikine hazırlık.", href: "/hizmetler/iso-9001-2026-gecis-danismanligi", ikon: "sureklilik" },
        { baslik: "ISO 14001 Danışmanlığı", aciklama: "Çevre yönetim sistemi, çevre boyutları ve uyum yükümlülükleri.", href: "/hizmetler/iso-14001-danismanligi", ikon: "cevre" },
        { baslik: "ISO 45001 Danışmanlığı", aciklama: "İş sağlığı ve güvenliği yönetim sistemi, tehlike ve risk yönetimi.", href: "/hizmetler/iso-45001-danismanligi", ikon: "isg" },
        { baslik: "ISO 50001 Danışmanlığı", aciklama: "Enerji yönetim sistemi, enerji gözden geçirmesi ve performans göstergeleri.", href: "/hizmetler/iso-50001-danismanligi", ikon: "enerji" },
        { baslik: "IATF 16949 Danışmanlığı", aciklama: "Otomotiv kalite yönetim sistemi, müşteri özel şartları ve core tools.", href: "/hizmetler/iatf-16949-danismanligi", ikon: "otomotiv" },
        { baslik: "ISO 27001 Danışmanlığı", aciklama: "Bilgi güvenliği yönetim sistemi, risk değerlendirmesi ve Ek A kontrolleri.", href: "/hizmetler/iso-27001-danismanligi", ikon: "bilgi" },
        { baslik: "ISO 22000 Danışmanlığı", aciklama: "Gıda güvenliği yönetim sistemi, ön gereksinim programları ve HACCP.", href: "/hizmetler/iso-22000-danismanligi", ikon: "gida" },
        { baslik: "ISO 13485 Danışmanlığı", aciklama: "Tıbbi cihaz kalite yönetim sistemi, risk yönetimi ve validasyon.", href: "/hizmetler/iso-13485-danismanligi", ikon: "lab" },
        { baslik: "Entegre Yönetim Sistemi Danışmanlığı", aciklama: "Birden fazla standardın ortak süreçlerle tek sistemde kurulması.", href: "/hizmetler/entegre-yonetim-sistemi-danismanligi", ikon: "sistem" },
        { baslik: "ISO 27701 Danışmanlığı", aciklama: "Kişisel bilgi yönetim sistemi, KVKK ve GDPR yükümlülüklerinin sistematik yönetimi.", href: "/hizmetler/iso-27701-danismanligi", ikon: "bilgi" },
        { baslik: "ISO 22301 Danışmanlığı", aciklama: "İş sürekliliği yönetim sistemi, iş etki analizi ve tatbikatlar.", href: "/hizmetler/iso-22301-danismanligi", ikon: "sureklilik" },
        { baslik: "ISO 37001 Danışmanlığı", aciklama: "Rüşvetle mücadele yönetim sistemi, risk değerlendirmesi ve durum tespiti.", href: "/hizmetler/iso-37001-danismanligi", ikon: "uyum" },
        { baslik: "ISO 37301 Danışmanlığı", aciklama: "Uyum yönetim sistemi, uyum yükümlülükleri ve uyum riski yönetimi.", href: "/hizmetler/iso-37301-danismanligi", ikon: "uyum" },
        { baslik: "ISO 42001 Danışmanlığı", aciklama: "Yapay zekâ yönetim sistemi, yapay zekâ risk ve etki değerlendirmesi.", href: "/hizmetler/iso-42001-danismanligi", ikon: "yapayzeka" },
        { baslik: "Karbon Ayak İzi Danışmanlığı", aciklama: "ISO 14064-1 kurumsal sera gazı envanteri ve ISO 14067 ürün karbon ayak izi.", href: "/hizmetler/karbon-ayak-izi-danismanligi", ikon: "karbon" },
        { baslik: "SKDM (CBAM) Danışmanlığı", aciklama: "AB Sınırda Karbon Düzenleme Mekanizması için gömülü emisyon hesabı.", href: "/hizmetler/skdm-cbam-danismanligi", ikon: "karbon" },
        { baslik: "TSRS Raporlama Danışmanlığı", aciklama: "TSRS 1 ve TSRS 2 sürdürülebilirlik raporu ve güvence denetimine hazırlık.", href: "/hizmetler/tsrs-surdurulebilirlik-raporlama-danismanligi", ikon: "analiz" },
        { baslik: "AS9100 Danışmanlığı", aciklama: "Havacılık, uzay ve savunma kalite yönetim sistemi.", href: "/hizmetler/as9100-danismanligi", ikon: "kalite" },
        { baslik: "CE Belgesi Danışmanlığı", aciklama: "CE işareti için yönetmelik tespiti, risk değerlendirmesi, teknik dosya ve AB uygunluk beyanı.", href: "/hizmetler/ce-belgesi-danismanligi", ikon: "uyum" },
        { baslik: "Uluslararası Belgeler", aciklama: "BRCGS, IFS, GLOBALG.A.P., helal, SMETA, BSCI ve FSC denetimlerine hazırlık.", href: "/hizmetler/uluslararasi-belgeler", ikon: "uyum" },
        { baslik: "Tekstil Belgeleri", aciklama: "GOTS, OCS, GRS, RCS ve OEKO-TEX belgelerinin seçimi ve hazırlığı.", href: "/hizmetler/tekstil-belgeleri", ikon: "kalite" },
      ],
    },
    sss: [
      {
        soru: "ISO danışmanlığı nedir?",
        cevap:
          "ISO danışmanlığı, bir kuruluşun yönetim sistemini ISO 9001 gibi bir uluslararası standardın şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışman; mevcut durumu değerlendirir, eksikleri belirler, süreç ve dokümanları kuruluşla birlikte hazırlar ve ekipleri eğitir.",
      },
      {
        soru: "Danışmanlık almak zorunlu mu?",
        cevap:
          "Hayır. Standartlar danışmanlık almayı şart koşmaz; yeterli bilgi ve zamanı olan bir kuruluş sistemini kendisi kurabilir. Danışmanlık; süreyi kısaltmak, standardın yanlış yorumlanmasını önlemek ve denetimde karşılaşılabilecek eksikleri önceden kapatmak için tercih edilir.",
      },
      {
        soru: "Danışmanlık belge alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararı, denetimi yapan bağımsız belgelendirme kuruluşuna aittir. Danışmanlığın sağladığı güvence, sistemin standardın şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
      {
        soru: "Danışmanlık süreci ne kadar sürer?",
        cevap:
          "Süre; çalışan ve lokasyon sayısına, süreçlerin karmaşıklığına, mevcut kayıt düzenine ve kuruluşun çalışmaya ayırabildiği zamana göre değişir. Kesin süre, ön değerlendirmeden sonra hazırlanan iş planıyla birlikte verilir.",
      },
      {
        soru: "Danışmanlık ücreti neye göre belirlenir?",
        cevap:
          "Ücret; standart veya standart sayısına, çalışan ve lokasyon sayısına, kapsamdaki süreçlere, mevcut sistemin olgunluğuna ve verilecek eğitimlere göre belirlenir. Kapsam netleştikten sonra kuruluşunuza özel teklif hazırlanır.",
      },
      {
        soru: "Birden fazla standart için birlikte danışmanlık alınabilir mi?",
        cevap:
          "Evet. ISO 9001, ISO 14001, ISO 45001 ve ISO 50001 gibi standartlar aynı üst yapıyı (Annex SL) kullandığı için tek bir entegre yönetim sistemi olarak kurulabilir. Bu yaklaşım ortak süreçlerin tekrarını önler ve iş yükünü azaltır.",
      },
    ],
  },
  {
    slug: "iso-9001-danismanligi",
    kod: "ISO 9001",
    kategori: "Danışmanlık",
    baslik: "ISO 9001 Danışmanlığı",
    seoTitle: "ISO 9001 Danışmanlığı: Kalite Yönetim Sistemi Kurulumu ve Belgeye Hazırlık",
    seoAciklama:
      "ISO 9001 danışmanlığı nedir, süreç nasıl ilerler, ne kadar sürer? Kalite yönetim sisteminin kurulması, uygulanması ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Kalite yönetim sisteminizi ISO 9001 şartlarına göre kurmanız, uygulamanız ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "kalite",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 9001 danışmanlık", "ISO 9001 kalite yönetim sistemi danışmanlığı", "ISO 9001 belgesi danışmanlığı", "Kalite yönetim sistemi kurulumu"],
    hedefKitle: ["Üretim işletmeleri", "Hizmet işletmeleri", "KOBİ'ler", "İhalelere ve tedarik zincirine giren firmalar"],
    giris:
      "ISO 9001 danışmanlığı, bir kuruluşun kalite yönetim sistemini ISO 9001 standardının şartlarına göre kurması, sahada uygulaması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Çalışmanın sonunda kuruluş; tanımlı süreçleri, ölçülen kalite hedefleri, eğitimli bir ekibi ve denetimde sunabileceği kayıtları olan bir sisteme sahip olur.\n\n" +
      "DVN Cert, ISO 9001 denetimlerinde edindiği saha deneyimiyle danışmanlık verir. Standardın her maddesini kuruluşunuzun gerçek iş akışına uyarlarız; sistemi doküman yığını olarak değil, müşteri şikâyetlerini azaltan, hataları erken yakalayan ve kararları veriye dayandıran bir çalışma düzeni olarak kurarız.\n\n" +
      "ISO 9001 belgesini yenilemek ya da standardın yeni sürümüne geçmek isteyen kuruluşlar için de mevcut sistemi gözden geçirir, eksikleri kapatır ve ekipleri yeni şartlara göre eğitiriz; ayrıntılar [ISO 9001:2026 geçiş danışmanlığı](/hizmetler/iso-9001-2026-gecis-danismanligi) sayfamızda. Belgelendirme sürecinin kendisi hakkında bilgi için [ISO 9001 belgelendirme](/hizmetler/iso-9001) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Kuruluşunuzun iş akışına uyarlanmış, sahada uygulanan kalite yönetim sistemi",
      "Müşteri şikâyetlerinin ve tekrarlayan hataların sistematik olarak azaltılması",
      "Belgelendirme denetiminde sorulan kayıt ve kanıtlara önceden hazırlık",
      "Ölçülebilir kalite hedefleri ve veriye dayalı yönetim",
      "ISO 9001 temel ve iç tetkikçi eğitimleriyle yetkin bir ekip",
      "İhalelerde ve tedarik zincirinde istenen kalite şartlarına uyum",
    ],
    surec: [
      { baslik: "Ön Değerlendirme", aciklama: "Mevcut işleyişiniz ISO 9001 maddeleriyle karşılaştırılır; eksikler ve iş planı çıkarılır." },
      { baslik: "Sistem Kurulumu", aciklama: "Kapsam, kalite politikası ve hedefleri, süreçler, riskler ve kayıt düzeni oluşturulur." },
      { baslik: "Uygulama ve Eğitim", aciklama: "Sistem sahada çalıştırılır; ekiplere ISO 9001 ve iç tetkikçi eğitimleri verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "İç tetkik ve yönetimin gözden geçirmesi tamamlanır; bulgular kapatılır." },
    ],
    karsilastirma: {
      baslik: "ISO 9001 danışmanlığı ile ISO 9001 belgelendirmesi arasındaki fark",
      aciklama: "Danışmanlık sistemi kurar; belgelendirme denetimi sistemin standarda uygunluğunu bağımsız olarak doğrular.",
      sutunlar: ["Konu", "ISO 9001 danışmanlığı", "ISO 9001 belgelendirme denetimi"],
      satirlar: [
        ["Amaç", "Kalite yönetim sistemini kurmak, uygulamak ve denetime hazırlamak", "Sistemin ISO 9001 şartlarına uygunluğunu doğrulamak"],
        ["Kim yapar", "Danışman, kuruluşun ekibiyle birlikte çalışır", "Bağımsız belgelendirme kuruluşunun tetkikçileri"],
        ["Ne yapılır", "Ön değerlendirme, süreç ve doküman hazırlığı, eğitim, iç tetkik", "Aşama 1 ve Aşama 2 denetimi, belgelendirme kararı"],
        ["Çıktı", "Çalışan sistem, dokümanlar, kayıtlar ve eğitimli ekip", "Olumlu kararla düzenlenen ISO 9001 belgesi"],
        ["Süreklilik", "İstenirse gözetim denetimlerine hazırlıkta destek", "Belge süresince yıllık gözetim denetimleri"],
      ],
    },
    sss: [
      {
        soru: "ISO 9001 danışmanlığı nedir?",
        cevap:
          "ISO 9001 danışmanlığı, bir kuruluşun kalite yönetim sistemini ISO 9001 standardının şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışman mevcut durumu değerlendirir, süreçleri ve dokümanları kuruluşla birlikte hazırlar, ekibi eğitir ve iç tetkikle sistemi denetime hazırlar.",
      },
      {
        soru: "ISO 9001 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; çalışan ve lokasyon sayısına, süreçlerin karmaşıklığına, mevcut kayıt düzenine ve ekibin çalışmaya ayırabildiği zamana göre değişir. Düzenli kayıt tutan küçük bir işletmede süre kısa, çok lokasyonlu ve çok süreçli bir kuruluşta daha uzundur. Kesin süre, ön değerlendirmeden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "ISO 9001 için hangi dokümanlar gerekir?",
        cevap:
          "ISO 9001 belirli bir doküman listesi yerine dokümante edilmiş bilgi ister. Kalite yönetim sisteminin kapsamı, kalite politikası ve kalite hedefleri yazılı olmalıdır. Ayrıca yetkinlik, izleme ve ölçme sonuçları, iç tetkik, yönetimin gözden geçirmesi, uygunsuzluklar ve düzeltici faaliyetler kayıt altında tutulmalıdır. Kalite el kitabı zorunlu değildir; diğer dokümanlar kuruluşun ihtiyacına göre belirlenir.",
      },
      {
        soru: "Danışmanlık ISO 9001 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO 9001 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
      {
        soru: "ISO 9001 danışmanlığı ücreti neye göre belirlenir?",
        cevap:
          "Ücret; çalışan ve lokasyon sayısına, kapsamdaki süreçlere, mevcut sistemin olgunluğuna, verilecek eğitimlere ve danışmanın sahada geçireceği süreye göre belirlenir. Ön görüşmede kapsam netleştikten sonra kuruluşunuza özel teklif hazırlanır.",
      },
      {
        soru: "Danışmanlık sürecinde çalışanlara eğitim verilir mi?",
        cevap:
          "Evet. Süreç içinde ekiplere ISO 9001 temel bilgilendirme, farkındalık ve iç tetkikçi eğitimleri verilir. Eğitimleri tamamlayan katılımcılara DVN Cert eğitim sertifikası düzenlenir.",
      },
      {
        soru: "ISO 9001 belgesi olan kuruluş da danışmanlık alabilir mi?",
        cevap:
          "Evet. Belgesi olan kuruluşlar; sistemi sadeleştirmek, tekrarlayan denetim bulgularını kapatmak, gözetim veya yeniden belgelendirme denetimine hazırlanmak ya da standardın yeni sürümüne geçmek için danışmanlık alabilir.",
      },
      {
        soru: "ISO 9001 danışmanlığı hangi sektörlere verilir?",
        cevap:
          "ISO 9001 her büyüklükte ve her sektördeki kuruluşa uygulanabilir. Üretim, inşaat, lojistik, gıda, sağlık hizmetleri, eğitim, yazılım ve profesyonel hizmetler gibi sektörlerde sistem, kuruluşun kendi ürün ve hizmet süreçlerine göre kurulur.",
      },
    ],
  },
  {
    // Takvim ve madde bilgisi: Global ACI ISO 9001:2026 geçiş dokümanı (bkz. lib/duyurular.ts, iso-9001-2026-gecis-sureci)
    slug: "iso-9001-2026-gecis-danismanligi",
    kod: "ISO 9001:2026",
    kategori: "Danışmanlık",
    baslik: "ISO 9001:2026 Geçiş Danışmanlığı",
    seoTitle: "ISO 9001:2026 Geçiş Danışmanlığı: Fark Analizi ve Hazırlık",
    seoAciklama:
      "ISO 9001:2015'ten ISO 9001:2026'ya geçiş nasıl yapılır? Fark analizi, güncellenecek kayıtlar, iç tetkik ve 30 Eylül 2029'a kadar geçiş tetkikine hazırlık.",
    kisaAciklama:
      "ISO 9001:2015 belgesi olan kuruluşların sistemini ISO 9001:2026 şartlarına göre güncellemesi ve geçiş tetkikine hazırlanması için uzman danışmanlık.",
    ikon: "sureklilik",
    guncellenme: "2026-12-23",
    alternatifAdlar: ["ISO 9001 revizyon geçişi", "ISO 9001:2026 danışmanlığı", "ISO 9001 yeni versiyon geçişi", "ISO 9001:2015'ten 2026'ya geçiş"],
    hedefKitle: ["ISO 9001:2015 belgesi olan kuruluşlar", "2015 sürümüne göre sistem kurmakta olan firmalar", "Entegre yönetim sistemi kullanan işletmeler", "Kalite yöneticileri ve iç tetkikçiler"],
    giris:
      "ISO 9001:2026 geçişi, ISO 9001:2015'e göre kurulmuş bir kalite yönetim sisteminin yeni sürümün değişen şartlarına göre güncellenmesi ve geçiş tetkikiyle doğrulanmasıdır. Belgeli kuruluşların geçişi 30 Eylül 2029'a kadar tamamlaması gerekir. Sistemin baştan kurulması gerekmez; çalışma, değişen maddelere ve bunların kayıtlarına odaklanır.\n\n" +
      "Yeni sürümde öne çıkan konular kalite kültürü ve etik davranış, risk ile fırsatların ayrı ele alınması, değişikliklerin planlanması ve yönetimin gözden geçirmesi girdileridir. Takvimin tamamı ve değişen maddeler [ISO 9001:2026 geçiş duyurumuzda](/duyurular/iso-9001-2026-gecis-sureci) yer alıyor.\n\n" +
      "DVN Cert mevcut sisteminizi yeni sürümle madde madde karşılaştırır, yalnızca gerekli dokümanları günceller, ekibinizi eğitir ve yeni sürüme göre iç tetkik yapar. Geçiş tetkikini ve belgelendirme kararını bağımsız belgelendirme kuruluşu yürütür. Sistemini ilk kez kuracak kuruluşlar için [ISO 9001 danışmanlığı](/hizmetler/iso-9001-danismanligi), ISO 14001 belgesi de bulunanlar için [ISO 14001:2026 geçiş takvimi](/duyurular/iso-14001-2026-gecis-takvimi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Değişen ve değişmeyen şartların net olarak ayrılması",
      "Çalışan dokümanların korunması, gereksiz yeniden yazımın önlenmesi",
      "Geçişin gözetim veya yeniden belgelendirme tetkikiyle birlikte planlanması",
      "Üst yönetim ve iç tetkikçiler için yeni sürüm eğitimi",
      "Geçiş tetkikinde sunulacak kanıtların önceden hazırlanması",
      "ISO 14001:2026 geçişiyle ortak çalışma imkânı",
    ],
    surec: [
      { baslik: "Fark Analizi", aciklama: "Mevcut sistem ISO 9001:2026 ile madde madde karşılaştırılır, eksikler ve iş planı çıkarılır." },
      { baslik: "Sistem Güncellemesi", aciklama: "Risk ve fırsat, değişiklik planlama, farkındalık ve yönetimin gözden geçirmesi uygulamaları güncellenir." },
      { baslik: "Eğitim", aciklama: "Yönetim ekibi, süreç sorumluları ve iç tetkikçiler değişen şartlara göre eğitilir." },
      { baslik: "Geçiş Tetkikine Hazırlık", aciklama: "Yeni sürüme göre iç tetkik ve yönetimin gözden geçirmesi yapılır, bulgular kapatılır." },
    ],
    karsilastirma: {
      baslik: "ISO 9001:2026 geçişinde neler güncellenmeli?",
      aciklama: "Son sütundaki çalışmalar uygulama önerisidir; kapsamı fark analizi belirler.",
      sutunlar: ["Madde", "Değişiklik", "Yapılacak çalışma"],
      satirlar: [
        ["5.1.1 Liderlik", "Kalite kültürünün ve etik davranışın teşvik edilmesi", "Üst yönetimin yaklaşımını ve bunu gösteren uygulamaları belirlemek"],
        ["6.1 Risk ve fırsatlar", "Risklere ve fırsatlara yönelik faaliyetler ayrı alt maddelerde", "Risk ve fırsat kayıtlarını ayırmak, faaliyetleri ayrı izlemek"],
        ["6.3 Değişikliklerin planlanması", "Etkinliğin izlenmesi, duyurma ve sonuçların gözden geçirilmesi", "Değişiklik planına izleme, duyuru ve sonuç adımlarını eklemek"],
        ["7.3 Farkındalık", "Kalite kültürü ve etik davranış farkındalığı", "Farkındalık ve işe giriş eğitimlerini güncellemek"],
        ["9.3.2 Yönetimin gözden geçirmesi", "İlgili tarafların ihtiyaç ve beklentilerindeki değişiklikler", "Toplantı gündemine ve tutanağına bu girdiyi eklemek"],
      ],
    },
    sss: [
      { soru: "ISO 9001:2026'ya geçiş için son tarih nedir?", cevap: "Son tarih 30 Eylül 2029'dur. ISO 9001:2015'e göre verilen akredite belgeler bu tarihten sonra geçerli sayılmaz. Yalnızca tetkikin değil, yeni belgenin düzenlenmesinin de bu tarihten önce tamamlanması gerekir." },
      { soru: "ISO 9001:2026 için kalite yönetim sistemini baştan kurmak gerekir mi?", cevap: "Hayır. Geçiş dokümanına göre değişiklikler genel olarak sınırlıdır. Çalışan bir sistemde değişen maddeler belirlenir, ilgili uygulama ve kayıtlar güncellenir, diğer dokümanlar kullanılmaya devam eder." },
      { soru: "Geçiş tetkiki gözetim tetkikiyle birlikte yapılabilir mi?", cevap: "Evet. Geçiş tetkiki gözetim veya yeniden belgelendirme tetkikiyle birlikte ya da ayrı bir özel tetkik olarak yapılabilir. Ek süre gerekip gerekmediğini belgelendirme kuruluşu belirler." },
      { soru: "Şimdi ISO 9001 belgesi alacak kuruluş hangi sürüme göre hazırlanmalı?", cevap: "Doğrudan ISO 9001:2026'ya göre hazırlanması uygundur. 31 Mart 2028'e kadar 2015 sürümüne göre ilk belgelendirme yapılabilir, ancak bu durumda kısa süre sonra ayrıca geçiş çalışması gerekir." },
      { soru: "Dokümanlardaki ISO 9001:2015 ifadeleri değiştirilmeli mi?", cevap: "Standardın sürümüne atıf yapan güncel dokümanlar geçiş sırasında yenilenmelidir. Geçmişe ait kayıtlar değiştirilmez, çünkü düzenlendikleri tarihte geçerli olan sürümü gösterir." },
      { soru: "ISO 9001 ve ISO 14001 geçişi birlikte yapılabilir mi?", cevap: "Evet. Fark analizi, eğitim, iç tetkik ve yönetimin gözden geçirmesi ortak planlanabilir. ISO 14001:2026 için son tarih 30 Nisan 2029 olduğundan ortak programda bu tarih esas alınmalıdır." },
      { soru: "Geçiş danışmanlığı ne kadar sürer?", cevap: "Süre; kuruluşun büyüklüğüne, lokasyon sayısına ve mevcut sistemin durumuna göre değişir. Kesin takvim, fark analizinden sonra hazırlanan iş planıyla belirlenir." },
    ],
  },
  {
    slug: "iso-14001-danismanligi",
    kod: "ISO 14001",
    kategori: "Danışmanlık",
    baslik: "ISO 14001 Danışmanlığı",
    seoTitle: "ISO 14001 Danışmanlığı: Çevre Yönetim Sistemi Kurulumu ve Belgeye Hazırlık",
    seoAciklama:
      "ISO 14001 danışmanlığı nedir, süreç nasıl ilerler? Çevre boyutları, uyum yükümlülükleri ve çevre yönetim sisteminin kurulması, uygulanması ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Çevre yönetim sisteminizi ISO 14001 şartlarına göre kurmanız, çevre boyutlarınızı ve yasal yükümlülüklerinizi yönetmeniz ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "cevre",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 14001 danışmanlık", "ISO 14001 çevre yönetim sistemi danışmanlığı", "Çevre yönetim sistemi kurulumu", "ISO 14001 belgesi danışmanlığı"],
    hedefKitle: ["Üretim işletmeleri", "İnşaat ve taahhüt firmaları", "Lojistik firmaları", "İhracat yapan ve tedarik zincirinde çevre şartı istenen firmalar"],
    giris:
      "ISO 14001 danışmanlığı, bir kuruluşun çevre yönetim sistemini ISO 14001 standardının şartlarına göre kurması, sahada uygulaması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Çalışmanın sonunda kuruluş; faaliyetlerinin çevre boyutlarını ve etkilerini bilen, çevre mevzuatından doğan yükümlülüklerini takip eden ve çevre performansını ölçen bir sisteme sahip olur.\n\n" +
      "DVN Cert, ISO 14001 çalışmalarında sistemi atık, emisyon, enerji ve su gibi gerçek çevre konuları üzerine kurar. Çevre boyutlarının belirlenmesi ve önemlilik değerlendirmesi, uyum yükümlülükleri listesi, acil durum hazırlığı ve izleme ölçme planı kuruluşunuzun sahasına göre hazırlanır; doküman sayısı değil, sahada uygulanan kontrol esas alınır.\n\n" +
      "Kuruluşlar ISO 14001'i çoğunlukla ISO 9001 ve ISO 45001 ile birlikte tek bir [entegre yönetim sistemi](/hizmetler/entegre-yonetim-sistemi-danismanligi) olarak kurar. Belgelendirme sürecinin kendisi hakkında bilgi için [ISO 14001 belgelendirme](/hizmetler/iso-14001) sayfamıza, ekip eğitimleri için [ISO 14001 iç tetkikçi eğitimi](/egitimler/iso-14001-ic-tetkikci-egitimi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Çevre boyutlarının ve önemli çevresel etkilerin sistematik olarak belirlenmesi",
      "Çevre mevzuatından doğan yükümlülüklerin takibi ve uyum değerlendirmesi",
      "Atık, enerji, su ve hammadde kullanımında ölçülebilir iyileştirme hedefleri",
      "Çevresel acil durumlara karşı hazırlık ve tatbikat düzeni",
      "Müşterilerin ve ihracat pazarlarının çevre şartlarına uyum",
      "ISO 14001 temel ve iç tetkikçi eğitimleriyle yetkin bir ekip",
    ],
    surec: [
      { baslik: "Ön Değerlendirme", aciklama: "Sahadaki faaliyetler, mevcut çevre izinleri ve kayıtlar ISO 14001 şartlarıyla karşılaştırılır; eksikler ve iş planı çıkarılır." },
      { baslik: "Sistem Kurulumu", aciklama: "Kapsam, çevre politikası, çevre boyutları, uyum yükümlülükleri, hedefler ve operasyonel kontroller oluşturulur." },
      { baslik: "Uygulama ve Eğitim", aciklama: "Kontroller sahada çalıştırılır; izleme ölçme kayıtları başlar, ekiplere ISO 14001 ve iç tetkikçi eğitimleri verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Uyum değerlendirmesi, iç tetkik ve yönetimin gözden geçirmesi tamamlanır; bulgular kapatılır." },
    ],
    karsilastirma: {
      baslik: "ISO 14001 danışmanlığı ile ISO 14001 belgelendirmesi arasındaki fark",
      aciklama: "Danışmanlık çevre yönetim sistemini kurar; belgelendirme denetimi sistemin standarda uygunluğunu bağımsız olarak doğrular.",
      sutunlar: ["Konu", "ISO 14001 danışmanlığı", "ISO 14001 belgelendirme denetimi"],
      satirlar: [
        ["Amaç", "Çevre yönetim sistemini kurmak, uygulamak ve denetime hazırlamak", "Sistemin ISO 14001 şartlarına uygunluğunu doğrulamak"],
        ["Kim yapar", "Danışman, kuruluşun ekibiyle birlikte çalışır", "Bağımsız belgelendirme kuruluşunun tetkikçileri"],
        ["Ne yapılır", "Çevre boyutları, uyum yükümlülükleri, operasyonel kontroller, eğitim, iç tetkik", "Aşama 1 ve Aşama 2 denetimi, belgelendirme kararı"],
        ["Çıktı", "Çalışan sistem, kayıtlar ve eğitimli ekip", "Olumlu kararla düzenlenen ISO 14001 belgesi"],
      ],
    },
    sss: [
      {
        soru: "ISO 14001 danışmanlığı nedir?",
        cevap:
          "ISO 14001 danışmanlığı, bir kuruluşun çevre yönetim sistemini ISO 14001 standardının şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışman çevre boyutlarının ve uyum yükümlülüklerinin belirlenmesine, operasyonel kontrollerin kurulmasına ve ekibin eğitilmesine destek olur.",
      },
      {
        soru: "Çevre boyutu ve çevresel etki nedir?",
        cevap:
          "Çevre boyutu, kuruluşun faaliyet, ürün veya hizmetlerinin çevreyle etkileşime giren unsurudur; örneğin atık oluşumu, baca emisyonu veya su tüketimi. Çevresel etki ise bu boyutun çevrede yol açtığı değişikliktir; örneğin toprak kirliliği veya doğal kaynakların azalması. ISO 14001, kuruluşun önemli çevre boyutlarını belirlemesini ve kontrol altına almasını ister.",
      },
      {
        soru: "ISO 14001 yasal çevre izinlerinin yerine geçer mi?",
        cevap:
          "Hayır. ISO 14001 belgesi çevre izni, atık yönetimi veya emisyon gibi yasal yükümlülüklerin yerini almaz. Standart, kuruluşun bu yükümlülükleri belirlemesini, takip etmesini ve uyumunu düzenli olarak değerlendirmesini ister.",
      },
      {
        soru: "ISO 14001 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; saha ve çalışan sayısına, faaliyetlerin çevresel karmaşıklığına, mevcut izin ve kayıt düzenine ve ekibin çalışmaya ayırabildiği zamana göre değişir. Kesin süre, ön değerlendirmeden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "Danışmanlık ISO 14001 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO 14001 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
      {
        soru: "ISO 14001 ve ISO 9001 birlikte kurulabilir mi?",
        cevap:
          "Evet. İki standart aynı üst yapıyı kullandığı için politika, hedefler, doküman kontrolü, iç tetkik ve yönetimin gözden geçirmesi gibi ortak süreçler tek seferde kurulabilir. Bu yaklaşım iş yükünü azaltır ve tekrarlayan kayıtları önler.",
      },
    ],
  },
  {
    slug: "iso-45001-danismanligi",
    kod: "ISO 45001",
    kategori: "Danışmanlık",
    baslik: "ISO 45001 Danışmanlığı",
    seoTitle: "ISO 45001 Danışmanlığı: İSG Yönetim Sistemi Kurulumu ve Belgeye Hazırlık",
    seoAciklama:
      "ISO 45001 danışmanlığı nedir, süreç nasıl ilerler? Tehlike tanımlama, risk değerlendirmesi, çalışan katılımı ve İSG yönetim sisteminin belgelendirme denetimine hazırlanması.",
    kisaAciklama:
      "İş sağlığı ve güvenliği yönetim sisteminizi ISO 45001 şartlarına göre kurmanız, riskleri sistematik yönetmeniz ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "isg",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 45001 danışmanlık", "İSG yönetim sistemi danışmanlığı", "İş sağlığı ve güvenliği yönetim sistemi kurulumu", "ISO 45001 belgesi danışmanlığı"],
    hedefKitle: ["Üretim işletmeleri", "İnşaat ve taahhüt firmaları", "Tehlikeli ve çok tehlikeli sınıftaki işyerleri", "İhalelerde İSG şartı istenen firmalar"],
    giris:
      "ISO 45001 danışmanlığı, bir kuruluşun iş sağlığı ve güvenliği yönetim sistemini ISO 45001 standardının şartlarına göre kurması, sahada uygulaması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Çalışmanın sonunda kuruluş; tehlikeleri tanımlayan, riskleri kontrol altına alan, çalışanların katılımını sağlayan ve olayları kök nedenleriyle inceleyen bir sisteme sahip olur.\n\n" +
      "DVN Cert, ISO 45001 sistemini kuruluşunuzun mevcut iş sağlığı ve güvenliği organizasyonu üzerine kurar. 6331 sayılı İş Sağlığı ve Güvenliği Kanunu kapsamında yürütülen risk değerlendirmesi, eğitim ve sağlık gözetimi gibi çalışmalar sisteme bağlanır; ISO 45001'in istediği çalışan katılımı ve danışma, yüklenici yönetimi, değişiklik yönetimi ve acil durum hazırlığı bu yapının üzerine eklenir.\n\n" +
      "ISO 45001 çoğunlukla ISO 9001 ve ISO 14001 ile birlikte [entegre yönetim sistemi](/hizmetler/entegre-yonetim-sistemi-danismanligi) olarak kurulur. Belgelendirme sürecinin kendisi hakkında bilgi için [ISO 45001 belgelendirme](/hizmetler/iso-45001) sayfamıza, ekip eğitimleri için [ISO 45001 iç tetkikçi eğitimi](/egitimler/iso-45001-ic-tetkikci-egitimi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Tehlikelerin ve risklerin sistematik olarak tanımlanması ve kontrol altına alınması",
      "Yasal İSG yükümlülüklerinin tek bir sistem içinde takibi",
      "Çalışanların katılımı ve danışmasıyla sahiplenilen güvenlik kültürü",
      "Ramak kala olayların ve kazaların kök nedenleriyle incelenmesi",
      "Yüklenici ve taşeron çalışmalarında İSG şartlarının kontrolü",
      "İhalelerde ve tedarik zincirinde istenen İSG şartlarına uyum",
    ],
    surec: [
      { baslik: "Ön Değerlendirme", aciklama: "Mevcut İSG organizasyonu, risk değerlendirmesi ve kayıtlar ISO 45001 şartlarıyla karşılaştırılır; eksikler çıkarılır." },
      { baslik: "Sistem Kurulumu", aciklama: "Kapsam, İSG politikası, tehlike ve risk süreçleri, yasal şartlar, hedefler ve operasyonel kontroller oluşturulur." },
      { baslik: "Uygulama ve Eğitim", aciklama: "Çalışan katılımı ve danışma düzeni kurulur; ekiplere ISO 45001 ve iç tetkikçi eğitimleri verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Uyum değerlendirmesi, iç tetkik ve yönetimin gözden geçirmesi tamamlanır; bulgular kapatılır." },
    ],
    karsilastirma: {
      baslik: "ISO 45001 ile yasal İSG yükümlülükleri arasındaki fark",
      aciklama: "ISO 45001 yasal yükümlülüklerin yerini almaz; onları da içine alan bir yönetim çerçevesi kurar.",
      sutunlar: ["Konu", "Yasal İSG yükümlülükleri", "ISO 45001 İSG yönetim sistemi"],
      satirlar: [
        ["Dayanak", "6331 sayılı Kanun ve ilgili yönetmelikler", "Gönüllü uygulanan uluslararası standart"],
        ["Odak", "Risk değerlendirmesi, eğitim, sağlık gözetimi, görevlendirmeler", "Politika, hedefler, çalışan katılımı, performans izleme ve sürekli iyileştirme"],
        ["Kapsam", "Kanunun tanımladığı asgari şartlar", "Yasal şartlar dahil tüm İSG risklerinin ve fırsatlarının yönetimi"],
        ["Doğrulama", "Resmi denetimler", "Bağımsız belgelendirme denetimi"],
      ],
    },
    sss: [
      {
        soru: "ISO 45001 danışmanlığı nedir?",
        cevap:
          "ISO 45001 danışmanlığı, bir kuruluşun iş sağlığı ve güvenliği yönetim sistemini ISO 45001 standardının şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışman tehlike tanımlama ve risk süreçlerinin, çalışan katılımının, yasal şart takibinin ve iç tetkik düzeninin kurulmasına destek olur.",
      },
      {
        soru: "ISO 45001 yasal İSG yükümlülüklerinin yerine geçer mi?",
        cevap:
          "Hayır. ISO 45001 belgesi, 6331 sayılı İş Sağlığı ve Güvenliği Kanunu ve ilgili yönetmeliklerden doğan yükümlülükleri ortadan kaldırmaz. Standart, kuruluşun bu yükümlülükleri belirlemesini, yerine getirmesini ve uyumunu düzenli olarak değerlendirmesini ister.",
      },
      {
        soru: "OHSAS 18001 belgesi olan kuruluş ne yapmalı?",
        cevap:
          "OHSAS 18001 yürürlükten kalkmış ve yerini ISO 45001 almıştır. OHSAS 18001'e göre kurulmuş bir sistem, çalışan katılımı, bağlam analizi, risk ve fırsatlar ile yüklenici yönetimi gibi ISO 45001 şartları eklenerek güncellenir.",
      },
      {
        soru: "ISO 45001 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; saha ve çalışan sayısına, işyerinin tehlike sınıfına, mevcut İSG organizasyonunun olgunluğuna ve ekibin çalışmaya ayırabildiği zamana göre değişir. Kesin süre, ön değerlendirmeden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "Danışmanlık ISO 45001 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO 45001 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
      {
        soru: "ISO 45001'de çalışan katılımı neden önemlidir?",
        cevap:
          "ISO 45001, yönetici olmayan çalışanların tehlike tanımlama, risk değerlendirmesi, olay incelemesi ve kontrol önlemlerinin belirlenmesi gibi konularda danışılmasını ve katılımını açıkça ister. Denetimlerde bu katılımın kayıtlarla gösterilmesi beklenir.",
      },
    ],
  },
  {
    slug: "iso-50001-danismanligi",
    kod: "ISO 50001",
    kategori: "Danışmanlık",
    baslik: "ISO 50001 Danışmanlığı",
    seoTitle: "ISO 50001 Danışmanlığı: Enerji Yönetim Sistemi Kurulumu ve Belgeye Hazırlık",
    seoAciklama:
      "ISO 50001 danışmanlığı nedir, süreç nasıl ilerler? Enerji gözden geçirmesi, önemli enerji kullanımları, enerji performans göstergeleri ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Enerji yönetim sisteminizi ISO 50001 şartlarına göre kurmanız, enerji performansınızı ölçülebilir biçimde iyileştirmeniz ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "enerji",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 50001 danışmanlık", "Enerji yönetim sistemi danışmanlığı", "Enerji yönetim sistemi kurulumu", "ISO 50001 belgesi danışmanlığı"],
    hedefKitle: ["Enerji yoğun sanayi işletmeleri", "Organize sanayi bölgelerindeki üreticiler", "Hastaneler, oteller ve büyük binalar", "Enerji maliyetini düşürmek isteyen firmalar"],
    giris:
      "ISO 50001 danışmanlığı, bir kuruluşun enerji yönetim sistemini ISO 50001 standardının şartlarına göre kurması, sahada uygulaması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Çalışmanın sonunda kuruluş; enerjiyi nerede ve ne kadar kullandığını bilen, önemli enerji kullanımlarını izleyen ve enerji performansındaki iyileşmeyi verilerle gösterebilen bir sisteme sahip olur.\n\n" +
      "ISO 50001'in diğer yönetim sistemlerinden farkı, sistemin varlığının yanında enerji performansındaki iyileşmenin de kanıtlanmasını istemesidir. Bu nedenle DVN Cert çalışmaya enerji gözden geçirmesiyle başlar: tüketim verileri analiz edilir, önemli enerji kullanımları belirlenir, enerji performans göstergeleri ve enerji başlangıç referansı oluşturulur, veri toplama planı ve ölçüm altyapısı netleştirilir.\n\n" +
      "5627 sayılı Enerji Verimliliği Kanunu ve ilgili mevzuat kapsamında enerji yönetimi yükümlülüğü bulunan işletmeler, ISO 50001 ile bu çalışmaları sistematik ve izlenebilir biçimde yürütebilir. Belgelendirme sürecinin kendisi hakkında bilgi için [ISO 50001 belgelendirme](/hizmetler/iso-50001) sayfamıza, ekip eğitimleri için [ISO 50001 iç tetkikçi eğitimi](/egitimler/iso-50001-ic-tetkikci-egitimi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Enerji tüketiminin kaynak ve kullanım alanına göre görünür hale gelmesi",
      "Önemli enerji kullanımlarının belirlenmesi ve izlenmesi",
      "Enerji performans göstergeleriyle ölçülebilir iyileşme",
      "Verimlilik projelerinin önceliklendirilmesi ve sonuçlarının doğrulanması",
      "Enerji satın alma ve tasarım kararlarında enerji performansının dikkate alınması",
      "Karbon ayak izi ve sürdürülebilirlik raporlamasına güvenilir veri",
    ],
    surec: [
      { baslik: "Enerji Gözden Geçirmesi", aciklama: "Enerji kaynakları, tüketim verileri ve sayaç altyapısı analiz edilir; önemli enerji kullanımları belirlenir." },
      { baslik: "Sistem Kurulumu", aciklama: "Enerji politikası, hedefler, eylem planları, enerji performans göstergeleri ve başlangıç referansı oluşturulur." },
      { baslik: "Uygulama ve Eğitim", aciklama: "Veri toplama planı ve operasyonel kontroller çalıştırılır; enerji ekibine ISO 50001 ve iç tetkikçi eğitimleri verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Enerji performansındaki değişim değerlendirilir; iç tetkik ve yönetimin gözden geçirmesi tamamlanır." },
    ],
    karsilastirma: {
      baslik: "ISO 50001 ile enerji etüdü arasındaki fark",
      aciklama: "Enerji etüdü belirli bir andaki tasarruf potansiyelini gösterir; ISO 50001 iyileşmeyi süreklilik içinde yönetir.",
      sutunlar: ["Konu", "Enerji etüdü", "ISO 50001 enerji yönetim sistemi"],
      satirlar: [
        ["Niteliği", "Belirli bir dönemde yapılan teknik inceleme", "Sürekli işleyen yönetim sistemi"],
        ["Çıktı", "Tasarruf fırsatları ve öneri listesi", "Hedefler, eylem planları, göstergeler ve doğrulanmış iyileşme"],
        ["Süreklilik", "Önerilerin uygulanması kuruluşa bırakılır", "Uygulama, izleme ve gözden geçirme sistemin parçasıdır"],
        ["Birlikte kullanım", "Enerji gözden geçirmesine girdi sağlar", "Etüt sonuçlarını eylem planına dönüştürür"],
      ],
    },
    sss: [
      {
        soru: "ISO 50001 danışmanlığı nedir?",
        cevap:
          "ISO 50001 danışmanlığı, bir kuruluşun enerji yönetim sistemini ISO 50001 standardının şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışman enerji gözden geçirmesinin yapılmasına, enerji performans göstergelerinin ve başlangıç referansının oluşturulmasına ve ekibin eğitilmesine destek olur.",
      },
      {
        soru: "Önemli enerji kullanımı (ÖEK) nedir?",
        cevap:
          "Önemli enerji kullanımı, toplam tüketim içinde büyük pay alan veya enerji performansını iyileştirme potansiyeli yüksek olan kullanım alanıdır; örneğin basınçlı hava, fırınlar, soğutma veya aydınlatma. ISO 50001, bu kullanımların belirlenmesini, ilgili değişkenlerin izlenmesini ve kontrol altına alınmasını ister.",
      },
      {
        soru: "ISO 50001 için enerji tasarrufu kanıtlamak gerekir mi?",
        cevap:
          "Evet. ISO 50001, enerji yönetim sisteminin yanında enerji performansında iyileşme sağlandığının da gösterilmesini ister. Bu iyileşme, enerji performans göstergelerinin enerji başlangıç referansıyla karşılaştırılmasıyla ortaya konur.",
      },
      {
        soru: "ISO 50001 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; tesis sayısına, enerji kaynaklarının çeşitliliğine, sayaç ve veri altyapısına ve ekibin çalışmaya ayırabildiği zamana göre değişir. İyileşmenin verilerle gösterilebilmesi için sistemin bir süre çalışması gerekir. Kesin süre, enerji gözden geçirmesinden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "Danışmanlık ISO 50001 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO 50001 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
      {
        soru: "ISO 50001 diğer yönetim sistemleriyle birlikte kurulabilir mi?",
        cevap:
          "Evet. ISO 50001 de ISO 9001, ISO 14001 ve ISO 45001 ile aynı üst yapıyı kullanır. Doküman kontrolü, iç tetkik ve yönetimin gözden geçirmesi gibi ortak süreçler tek bir entegre sistemde yürütülebilir.",
      },
    ],
  },
  {
    slug: "iatf-16949-danismanligi",
    kod: "IATF 16949",
    kategori: "Danışmanlık",
    baslik: "IATF 16949 Danışmanlığı",
    seoTitle: "IATF 16949 Danışmanlığı: Otomotiv Kalite Yönetim Sistemi ve Core Tools",
    seoAciklama:
      "IATF 16949 danışmanlığı nedir, kimler için gerekir? Otomotiv kalite yönetim sistemi, müşteri özel şartları, APQP, PPAP, FMEA, MSA, SPC ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Otomotiv tedarik zincirindeki kuruluşların kalite yönetim sistemini IATF 16949 ve müşteri özel şartlarına göre kurması, core tools uygulamaları ve belgelendirme denetimine hazırlık için uzman danışmanlık.",
    ikon: "otomotiv",
    guncellenme: "2026-12-30",
    alternatifAdlar: ["IATF 16949 danışmanlık", "Otomotiv kalite yönetim sistemi danışmanlığı", "IATF 16949 belgesi danışmanlığı", "Otomotiv core tools danışmanlığı"],
    hedefKitle: ["Otomotiv ana ve yan sanayi üreticileri", "OEM'lere seri üretim parça tedarik eden firmalar", "Otomotiv tedarik zincirine girmek isteyen üreticiler"],
    giris:
      "IATF 16949 danışmanlığı, otomotiv tedarik zincirindeki bir kuruluşun kalite yönetim sistemini IATF 16949 standardına, ISO 9001 şartlarına ve müşterilerinin özel şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. IATF 16949 tek başına uygulanmaz; ISO 9001'in tüm şartlarını otomotive özgü ek şartlarla birlikte karşılamayı gerektirir.\n\n" +
      "DVN Cert, IATF 16949 çalışmalarında otomotiv müşterilerinin denetimde baktığı konulara odaklanır: müşteri özel şartlarının (CSR) belirlenmesi ve sisteme yerleştirilmesi, ürün ve proses geliştirmede APQP, parça onayında PPAP, risk analizinde FMEA, ölçüm sistemlerinde MSA ve proses kontrolünde SPC uygulamaları. Bunların yanında kontrol planları, hata önleme, ürün güvenliği, tedarikçi geliştirme, iç tetkikçi yetkinliği ve sorun çözme (8D) süreçleri sahaya göre kurulur.\n\n" +
      "IATF 16949 belgesi, IATF tarafından tanınan bağımsız belgelendirme kuruluşlarınca yürütülen denetimle alınır ve ilk denetimden önce sistemin belirli bir süre çalıştığını gösteren kayıtlar, tam bir iç tetkik döngüsü ve yönetimin gözden geçirmesi gerekir. Ekip eğitimleri için [IATF 16949 temel eğitimi](/egitimler/iatf-16949-temel-egitimi), [IATF 16949 iç tetkikçi eğitimi](/egitimler/iatf-16949-ic-tetkikci-egitimi) ve [APQP, PPAP ve kontrol planı eğitimi](/egitimler/apqp-ppap-kontrol-plani-egitimi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Otomotiv müşterilerinin özel şartlarının sisteme eksiksiz yerleştirilmesi",
      "APQP, PPAP, FMEA, MSA ve SPC uygulamalarının sahada çalışır hale gelmesi",
      "Hataların önlenmesine ve israfın azaltılmasına odaklanan proses kontrolü",
      "Müşteri şikâyetlerinde 8D ile hızlı ve kalıcı çözüm",
      "IATF 16949 şartlarına uygun yetkin iç tetkikçi kadrosu",
      "Otomotiv ana sanayisine tedarikçi olma ve tedarikçi kalma koşullarına uyum",
    ],
    surec: [
      { baslik: "Boşluk Analizi", aciklama: "Mevcut sistem; IATF 16949, ISO 9001 ve müşteri özel şartlarıyla karşılaştırılır; eksikler ve iş planı çıkarılır." },
      { baslik: "Sistem ve Core Tools Kurulumu", aciklama: "Süreç haritası, kontrol planları, FMEA, MSA, SPC, PPAP dosyaları ve müşteri özel şartları matrisi oluşturulur." },
      { baslik: "Uygulama ve Eğitim", aciklama: "Sistem sahada çalıştırılır; ekiplere IATF 16949, core tools ve iç tetkikçi eğitimleri verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Sistem, proses ve ürün tetkiklerini kapsayan tam iç tetkik döngüsü ve yönetimin gözden geçirmesi tamamlanır." },
    ],
    karsilastirma: {
      baslik: "IATF 16949 ile ISO 9001 arasındaki fark",
      aciklama: "IATF 16949, ISO 9001'in yerine geçmez; ISO 9001 şartlarının üzerine otomotive özgü şartlar ekler.",
      sutunlar: ["Konu", "ISO 9001", "IATF 16949"],
      satirlar: [
        ["Kapsam", "Her sektördeki kuruluş", "Otomotiv için seri üretim ve servis parçası üreten sahalar"],
        ["Müşteri şartları", "Genel müşteri şartları", "Otomotiv müşterilerinin özel şartları (CSR) zorunlu"],
        ["Araçlar", "Belirli bir araç istemez", "APQP, PPAP, FMEA, MSA ve SPC uygulamaları beklenir"],
        ["İç tetkik", "Sistem tetkiki", "Sistem, proses ve ürün tetkiki"],
        ["Belgelendirme", "Bağımsız belgelendirme kuruluşu", "IATF tarafından tanınan belgelendirme kuruluşu"],
      ],
    },
    sss: [
      {
        soru: "IATF 16949 danışmanlığı nedir?",
        cevap:
          "IATF 16949 danışmanlığı, otomotiv tedarik zincirindeki bir kuruluşun kalite yönetim sistemini IATF 16949, ISO 9001 ve müşteri özel şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışmanlık; boşluk analizi, core tools uygulamaları, müşteri özel şartlarının sisteme yerleştirilmesi, eğitim ve iç tetkik çalışmalarını kapsar.",
      },
      {
        soru: "IATF 16949 belgesini kimler alabilir?",
        cevap:
          "IATF 16949, otomotiv için seri üretim parça, servis parçası veya aksesuar parçası üreten sahalara uygulanır. Tasarım merkezi, satış ofisi veya depo gibi destek fonksiyonları, bağlı oldukları üretim sahasıyla birlikte kapsama alınabilir; ancak tek başına belgelendirilemez.",
      },
      {
        soru: "Core tools nedir?",
        cevap:
          "Core tools, otomotiv sektöründe kalite planlama ve proses kontrolü için kullanılan temel araçlardır: APQP (ileri ürün kalite planlaması), PPAP (üretim parçası onay süreci), FMEA (hata türleri ve etkileri analizi), MSA (ölçüm sistemleri analizi) ve SPC (istatistiksel proses kontrol). IATF 16949 denetimlerinde bu araçların sahada uygulandığı görülmek istenir.",
      },
      {
        soru: "Müşteri özel şartları (CSR) nedir?",
        cevap:
          "Müşteri özel şartları, otomotiv üreticilerinin ve büyük tedarikçilerin IATF 16949'a ek olarak kendi tedarikçilerinden istediği şartlardır. Bu şartlar müşteriden müşteriye değişir ve IATF 16949 denetiminin bir parçası olarak değerlendirilir.",
      },
      {
        soru: "IATF 16949 belgesi için ISO 9001 belgesi ayrıca gerekir mi?",
        cevap:
          "Hayır, ayrı bir ISO 9001 belgesi gerekmez. Ancak IATF 16949, ISO 9001'in tüm şartlarını içerdiği için sistemin ISO 9001 şartlarını da karşılaması zorunludur.",
      },
      {
        soru: "IATF 16949 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; ürün ve proses sayısına, müşteri özel şartlarına, mevcut kalite sisteminin ve core tools uygulamalarının olgunluğuna göre değişir. İlk belgelendirme denetiminden önce sistemin bir süre çalıştığını gösteren kayıtlar gerektiği için bu süre de plana dahil edilir. Kesin süre, boşluk analizinden sonra verilir.",
      },
      {
        soru: "Danışmanlık IATF 16949 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını, denetimi yapan ve IATF tarafından tanınan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin şartlara uygun kurulması ve denetime hazır hale gelmesidir.",
      },
      {
        soru: "IATF 16949 yeni baskısını beklemek gerekir mi?",
        cevap:
          "Hayır. Yürürlükteki baskı IATF 16949:2016'dır ve IATF 2. baskıyı 2027 ortasında yayımlamayı planlamaktadır. Sistem bugün 2016 baskısına göre kurulabilir; bu baskıya göre düzenlenen belgelerin geçerlilik tarihi en geç 30 Eylül 2029 olabilir.",
      },
      {
        soru: "DVN Cert IATF 16949 belgesi veriyor mu?",
        cevap:
          "Hayır. DVN Cert, IATF 16949 konusunda danışmanlık ve eğitim verir. IATF 16949 belgesi yalnızca IATF tarafından tanınan belgelendirme kuruluşlarının denetimiyle alınır.",
      },
    ],
  },
  {
    slug: "iso-27001-danismanligi",
    kod: "ISO/IEC 27001",
    kategori: "Danışmanlık",
    baslik: "ISO 27001 Danışmanlığı",
    seoTitle: "ISO 27001 Danışmanlığı: Bilgi Güvenliği Yönetim Sistemi Kurulumu",
    seoAciklama:
      "ISO 27001 danışmanlığı nedir, süreç nasıl ilerler? Bilgi güvenliği risk değerlendirmesi, Ek A kontrolleri, uygulanabilirlik bildirgesi ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Bilgi güvenliği yönetim sisteminizi ISO/IEC 27001 şartlarına göre kurmanız, bilgi güvenliği risklerinizi yönetmeniz ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "bilgi",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 27001 danışmanlık", "Bilgi güvenliği yönetim sistemi danışmanlığı", "BGYS danışmanlığı", "ISO 27001 belgesi danışmanlığı"],
    hedefKitle: ["Yazılım ve bilişim firmaları", "Veri işleyen hizmet şirketleri", "Finans, sağlık ve e-ticaret işletmeleri", "Müşterisinden bilgi güvenliği şartı alan tedarikçiler"],
    giris:
      "ISO 27001 danışmanlığı, bir kuruluşun bilgi güvenliği yönetim sistemini (BGYS) ISO/IEC 27001 standardının şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Çalışmanın sonunda kuruluş; korunması gereken bilgi varlıklarını bilen, bu varlıklara yönelik riskleri değerlendiren ve uygun güvenlik kontrollerini işleten bir sisteme sahip olur.\n\n" +
      "ISO/IEC 27001:2022, Ek A'da organizasyonel, insan, fiziksel ve teknolojik olmak üzere dört temada toplam 93 kontrol tanımlar. DVN Cert bu kontrolleri bir kontrol listesi olarak değil, risk değerlendirmesinin sonucu olarak ele alır: varlık envanteri ve risk değerlendirmesi yapılır, her kontrolün neden uygulandığı veya neden hariç tutulduğu uygulanabilirlik bildirgesinde (SoA) gerekçelendirilir ve kontroller BT ekibinizin mevcut altyapısına göre hayata geçirilir.\n\n" +
      "ISO 27001, kişisel verilerin korunması mevzuatına uyumu tek başına sağlamaz; ancak bu mevzuatın istediği teknik ve idari tedbirlerin sistematik olarak uygulanmasına güçlü bir çerçeve sunar. Ekip eğitimleri için [ISO 27001 temel eğitimi](/egitimler/iso-27001-temel-egitimi) ve [ISO 27001 iç tetkikçi eğitimi](/egitimler/iso-27001-ic-tetkikci-egitimi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Bilgi varlıklarının ve bunlara yönelik risklerin görünür hale gelmesi",
      "Risk değerlendirmesine dayanan, gerekçelendirilmiş güvenlik kontrolleri",
      "Erişim, yedekleme, olay yönetimi ve tedarikçi güvenliğinde tanımlı süreçler",
      "Bilgi güvenliği olaylarına hazırlıklı ve kayıtlı müdahale",
      "Müşterilerin ve ihalelerin bilgi güvenliği şartlarına uyum",
      "Kişisel veri koruma yükümlülükleri için sistematik teknik ve idari tedbirler",
    ],
    surec: [
      { baslik: "Ön Değerlendirme", aciklama: "Kapsam, bilgi varlıkları ve mevcut güvenlik uygulamaları ISO 27001 şartlarıyla karşılaştırılır." },
      { baslik: "Risk Değerlendirmesi", aciklama: "Varlık envanteri çıkarılır, riskler değerlendirilir, risk işleme planı ve uygulanabilirlik bildirgesi hazırlanır." },
      { baslik: "Kontrollerin Uygulanması", aciklama: "Politikalar ve kontroller hayata geçirilir; çalışanlara farkındalık, ekibe ISO 27001 ve iç tetkikçi eğitimleri verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Kontrollerin etkinliği ölçülür; iç tetkik ve yönetimin gözden geçirmesi tamamlanır." },
    ],
    karsilastirma: {
      baslik: "ISO 27001 danışmanlığı ile ISO 27001 belgelendirmesi arasındaki fark",
      aciklama: "Danışmanlık bilgi güvenliği yönetim sistemini kurar; belgelendirme denetimi sistemin standarda uygunluğunu bağımsız olarak doğrular.",
      sutunlar: ["Konu", "ISO 27001 danışmanlığı", "ISO 27001 belgelendirme denetimi"],
      satirlar: [
        ["Amaç", "BGYS'yi kurmak, uygulamak ve denetime hazırlamak", "Sistemin ISO/IEC 27001 şartlarına uygunluğunu doğrulamak"],
        ["Ne yapılır", "Risk değerlendirmesi, SoA, kontrollerin uygulanması, eğitim, iç tetkik", "Aşama 1 ve Aşama 2 denetimi, belgelendirme kararı"],
        ["Çıktı", "Çalışan sistem, risk kayıtları ve eğitimli ekip", "Olumlu kararla düzenlenen ISO 27001 belgesi"],
        ["Süreklilik", "İstenirse gözetim denetimlerine hazırlıkta destek", "Belge süresince yıllık gözetim denetimleri"],
      ],
    },
    sss: [
      {
        soru: "ISO 27001 danışmanlığı nedir?",
        cevap:
          "ISO 27001 danışmanlığı, bir kuruluşun bilgi güvenliği yönetim sistemini ISO/IEC 27001 standardının şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışman kapsamın belirlenmesine, risk değerlendirmesine, uygulanabilirlik bildirgesinin hazırlanmasına, kontrollerin uygulanmasına ve ekibin eğitilmesine destek olur.",
      },
      {
        soru: "Uygulanabilirlik bildirgesi (SoA) nedir?",
        cevap:
          "Uygulanabilirlik bildirgesi, ISO/IEC 27001 Ek A'daki her kontrolün kuruluşta uygulanıp uygulanmadığını ve bunun gerekçesini gösteren zorunlu dokümandır. Hariç tutulan kontrollerin de gerekçesi yazılmalıdır.",
      },
      {
        soru: "ISO 27001:2022'de kaç kontrol vardır?",
        cevap:
          "ISO/IEC 27001:2022 Ek A'da 93 kontrol bulunur. Kontroller organizasyonel (37), insan (8), fiziksel (14) ve teknolojik (34) olmak üzere dört temada toplanır.",
      },
      {
        soru: "ISO 27001 KVKK uyumunu sağlar mı?",
        cevap:
          "Tek başına sağlamaz. ISO 27001 bilgi güvenliğini yönetir; kişisel verilerin korunması mevzuatı ise aydınlatma, açık rıza, veri sorumluları siciline kayıt ve ilgili kişi hakları gibi ek yükümlülükler içerir. Bununla birlikte ISO 27001, mevzuatın istediği teknik ve idari tedbirlerin uygulanmasına güçlü bir çerçeve sağlar.",
      },
      {
        soru: "ISO 27001 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; kapsamdaki lokasyon ve sistem sayısına, BT altyapısının karmaşıklığına, mevcut güvenlik uygulamalarının olgunluğuna ve ekibin çalışmaya ayırabildiği zamana göre değişir. Kesin süre, ön değerlendirmeden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "Danışmanlık ISO 27001 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO/IEC 27001 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "iso-22000-danismanligi",
    kod: "ISO 22000",
    kategori: "Danışmanlık",
    baslik: "ISO 22000 Danışmanlığı",
    seoTitle: "ISO 22000 Danışmanlığı: Gıda Güvenliği Yönetim Sistemi ve HACCP",
    seoAciklama:
      "ISO 22000 danışmanlığı nedir, HACCP ile farkı ne? Ön gereksinim programları, tehlike analizi, kritik kontrol noktaları ve gıda güvenliği yönetim sisteminin belgelendirme denetimine hazırlanması.",
    kisaAciklama:
      "Gıda güvenliği yönetim sisteminizi ISO 22000 ve HACCP ilkelerine göre kurmanız, gıda güvenliği tehlikelerini kontrol altına almanız ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "gida",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 22000 danışmanlık", "Gıda güvenliği yönetim sistemi danışmanlığı", "HACCP danışmanlığı", "FSSC 22000 danışmanlığı"],
    hedefKitle: ["Gıda üreticileri", "Ambalaj üreticileri", "Toplu yemek, restoran ve otel işletmeleri", "Gıda depolama, lojistik ve perakende firmaları"],
    giris:
      "ISO 22000 danışmanlığı, gıda zincirindeki bir kuruluşun gıda güvenliği yönetim sistemini ISO 22000 standardına ve HACCP ilkelerine göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Çalışmanın sonunda kuruluş; ürün ve proseslerindeki biyolojik, kimyasal, fiziksel ve alerjen tehlikeleri bilen, bunları ön gereksinim programları ve kritik kontrol noktalarıyla kontrol eden bir sisteme sahip olur.\n\n" +
      "DVN Cert çalışmaya ön gereksinim programlarından başlar: hijyen, temizlik ve dezenfeksiyon, haşere kontrolü, bakım, su, atık ve personel hijyeni gibi temel şartlar sahada kurulur. Ardından HACCP ekibiyle akış şemaları doğrulanır, tehlike analizi yapılır, operasyonel ön gereksinim programları ve kritik kontrol noktaları belirlenir, izleme ve doğrulama kayıtları oluşturulur. Geri çağırma, izlenebilirlik ve acil durum hazırlığı tatbikatlarla test edilir.\n\n" +
      "Perakende zincirleri veya uluslararası müşteriler GFSI tarafından tanınan bir şema istiyorsa sistem, ISO 22000 üzerine sektörel ön gereksinim programları ve ek şartlar eklenerek FSSC 22000'e uygun hale getirilebilir. Ekip eğitimleri için [ISO 22000 temel eğitimi](/egitimler/iso-22000-temel-egitimi), [ISO 22000 iç tetkikçi eğitimi](/egitimler/iso-22000-ic-tetkikci-egitimi) ve [HACCP eğitimi](/egitimler/haccp-egitimi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Gıda güvenliği tehlikelerinin bilimsel bir tehlike analiziyle kontrol altına alınması",
      "Sahada uygulanan hijyen ve ön gereksinim programları",
      "İzlenebilirlik ve geri çağırma süreçlerinin tatbikatla doğrulanması",
      "Alerjen ve yabancı madde kaynaklı şikâyetlerin azaltılması",
      "Perakende zincirlerinin ve ihracat müşterilerinin şartlarına uyum",
      "İstenirse FSSC 22000'e geçiş için hazır altyapı",
    ],
    surec: [
      { baslik: "Ön Değerlendirme", aciklama: "Tesis, prosesler, mevcut hijyen uygulamaları ve kayıtlar ISO 22000 şartlarıyla karşılaştırılır." },
      { baslik: "Ön Gereksinim Programları", aciklama: "Hijyen, temizlik, haşere kontrolü, bakım, alerjen yönetimi ve tedarikçi onayı gibi temel şartlar kurulur." },
      { baslik: "Tehlike Analizi ve HACCP", aciklama: "Akış şemaları doğrulanır, tehlike analizi yapılır, operasyonel ÖGP'ler ve kritik kontrol noktaları belirlenir." },
      { baslik: "Doğrulama ve Denetime Hazırlık", aciklama: "İzleme kayıtları, geri çağırma tatbikatı, iç tetkik ve yönetimin gözden geçirmesi tamamlanır." },
    ],
    karsilastirma: {
      baslik: "HACCP, ISO 22000 ve FSSC 22000 arasındaki fark",
      aciklama: "Üçü de gıda güvenliğini hedefler; kapsamları ve tanınırlıkları farklıdır.",
      sutunlar: ["Konu", "HACCP", "ISO 22000", "FSSC 22000"],
      satirlar: [
        ["Niteliği", "Tehlike analizi ve kritik kontrol noktaları yöntemi", "HACCP ilkelerini içeren gıda güvenliği yönetim sistemi standardı", "ISO 22000 üzerine kurulan belgelendirme şeması"],
        ["Yönetim sistemi", "Sınırlı", "Politika, hedefler, iç tetkik ve yönetimin gözden geçirmesi dahil", "ISO 22000'e ek sektörel ÖGP ve ek şartlar"],
        ["GFSI tanınırlığı", "Yok", "Yok", "Var"],
        ["Kimler için uygun", "Temel gıda güvenliği kontrolü isteyen işletmeler", "Gıda zincirinin her halkasındaki kuruluşlar", "GFSI şeması isteyen müşterilere tedarik yapan üreticiler"],
      ],
    },
    sss: [
      {
        soru: "ISO 22000 danışmanlığı nedir?",
        cevap:
          "ISO 22000 danışmanlığı, gıda zincirindeki bir kuruluşun gıda güvenliği yönetim sistemini ISO 22000 standardına ve HACCP ilkelerine göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışman ön gereksinim programlarının kurulmasına, tehlike analizine, kritik kontrol noktalarının belirlenmesine ve ekibin eğitilmesine destek olur.",
      },
      {
        soru: "ISO 22000 ile HACCP arasındaki fark nedir?",
        cevap:
          "HACCP, gıda güvenliği tehlikelerini analiz edip kritik kontrol noktalarında kontrol eden bir yöntemdir. ISO 22000 ise HACCP ilkelerini içine alan ve bunlara politika, hedefler, iletişim, iç tetkik, yönetimin gözden geçirmesi ve sürekli iyileştirme gibi yönetim sistemi şartlarını ekleyen bir standarttır.",
      },
      {
        soru: "Ön gereksinim programları (ÖGP) nedir?",
        cevap:
          "Ön gereksinim programları, gıda güvenliği için gerekli temel hijyen koşullarını sağlayan uygulamalardır: bina ve ekipman düzeni, temizlik ve dezenfeksiyon, haşere kontrolü, su ve hava kalitesi, atık yönetimi, bakım, personel hijyeni ve tedarikçi kontrolü gibi. HACCP planı bu temelin üzerine kurulur.",
      },
      {
        soru: "FSSC 22000 nedir, ne zaman gerekir?",
        cevap:
          "FSSC 22000, ISO 22000'e sektörel ön gereksinim programları ve ek şartlar ekleyen, GFSI tarafından tanınan bir belgelendirme şemasıdır. Perakende zincirleri veya uluslararası gıda şirketleri tedarikçilerinden GFSI tanınırlığı olan bir belge istediğinde tercih edilir.",
      },
      {
        soru: "ISO 22000 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; ürün grubu ve hat sayısına, tesisin altyapı durumuna, mevcut hijyen uygulamalarının olgunluğuna ve ekibin çalışmaya ayırabildiği zamana göre değişir. Altyapıda düzenleme gerekiyorsa bu süre plana eklenir. Kesin süre, ön değerlendirmeden sonra verilir.",
      },
      {
        soru: "Danışmanlık ISO 22000 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO 22000 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "iso-13485-danismanligi",
    kod: "ISO 13485",
    kategori: "Danışmanlık",
    baslik: "ISO 13485 Danışmanlığı",
    seoTitle: "ISO 13485 Danışmanlığı: Tıbbi Cihaz Kalite Yönetim Sistemi Kurulumu",
    seoAciklama:
      "ISO 13485 danışmanlığı nedir, kimler için gerekir? Tıbbi cihaz kalite yönetim sistemi, risk yönetimi, tasarım kontrolü, validasyon, izlenebilirlik ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Tıbbi cihaz üreten, dağıtan veya hizmet veren kuruluşların kalite yönetim sistemini ISO 13485 şartlarına göre kurması ve belgelendirme denetimine hazırlanması için uzman danışmanlık.",
    ikon: "lab",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 13485 danışmanlık", "Tıbbi cihaz kalite yönetim sistemi danışmanlığı", "ISO 13485 belgesi danışmanlığı"],
    hedefKitle: ["Tıbbi cihaz üreticileri", "Tıbbi cihaz bileşeni ve ambalajı üreten fason üreticiler", "Tıbbi cihaz ithalatçıları ve dağıtıcıları", "Sterilizasyon, bakım ve servis hizmeti verenler"],
    giris:
      "ISO 13485 danışmanlığı, tıbbi cihazların yaşam döngüsünün herhangi bir aşamasında yer alan bir kuruluşun kalite yönetim sistemini ISO 13485 standardının şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Standardın odağı, cihazın güvenli ve amaçlanan performansta olmasını sağlayan süreçlerin kontrol altında ve kayıtlı yürütülmesidir.\n\n" +
      "ISO 13485, ISO 9001'den farklı olarak müşteri memnuniyetinden çok yasal şartlara uyum ve ürün güvenliğine odaklanır; daha fazla dokümante edilmiş prosedür ve kayıt ister. DVN Cert çalışmalarında tıbbi cihaz dosyası, ISO 14971'e dayalı risk yönetimi, tasarım ve geliştirme kontrolleri, proses ve sterilizasyon validasyonları, temiz oda ve kontaminasyon kontrolü, izlenebilirlik, şikâyet yönetimi ve olumsuz olay bildirimleri kuruluşun ürün sınıfına göre kurulur.\n\n" +
      "Avrupa Birliği pazarında MDR (2017/745) ve Türkiye'de Tıbbi Cihaz Yönetmeliği kapsamında faaliyet gösteren üreticiler için ISO 13485, mevzuatın istediği kalite yönetim sistemi şartlarını karşılamanın en yaygın yoludur. ISO 13485 belgesi tek başına CE işareti anlamına gelmez; uygunluk değerlendirmesi ilgili mevzuata göre ayrıca yürütülür.",
    faydalar: [
      "Tıbbi cihaz mevzuatının istediği kalite yönetim sistemi şartlarına uyum",
      "ISO 14971'e dayalı, ürün yaşam döngüsünü kapsayan risk yönetimi",
      "Tasarım, proses ve sterilizasyon validasyonlarının kayıtlı yürütülmesi",
      "Seri, lot ve bileşen düzeyinde izlenebilirlik",
      "Şikâyet, düzeltici faaliyet ve olumsuz olay bildirim süreçlerinin tanımlanması",
      "Hastane ihalelerinde ve uluslararası dağıtıcıların şartlarında kabul",
    ],
    surec: [
      { baslik: "Boşluk Analizi", aciklama: "Ürün sınıfı, mevcut süreçler ve dokümantasyon ISO 13485 ve ilgili mevzuat şartlarıyla karşılaştırılır." },
      { baslik: "Sistem Kurulumu", aciklama: "Prosedürler, tıbbi cihaz dosyası, risk yönetimi, tasarım kontrolü ve izlenebilirlik düzeni oluşturulur." },
      { baslik: "Validasyon ve Eğitim", aciklama: "Proses ve gerekiyorsa sterilizasyon validasyonları planlanır; ekiplere ISO 13485 ve iç tetkik eğitimleri verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "İç tetkik, yönetimin gözden geçirmesi ve kayıtların gözden geçirilmesi tamamlanır; bulgular kapatılır." },
    ],
    karsilastirma: {
      baslik: "ISO 13485 ile ISO 9001 arasındaki fark",
      aciklama: "İki standart da kalite yönetim sistemidir; ISO 13485 tıbbi cihaz mevzuatına ve ürün güvenliğine odaklanır.",
      sutunlar: ["Konu", "ISO 9001", "ISO 13485"],
      satirlar: [
        ["Odak", "Müşteri memnuniyeti ve sürekli iyileştirme", "Yasal şartlara uyum ve ürün güvenliği"],
        ["Yapı", "Ortak üst yapı (Annex SL)", "Kendine özgü madde yapısı"],
        ["Dokümantasyon", "Kuruluşun ihtiyacına göre", "Çok sayıda zorunlu prosedür ve tıbbi cihaz dosyası"],
        ["Risk yönetimi", "Risk ve fırsatlar", "Ürün yaşam döngüsü boyunca risk yönetimi (ISO 14971)"],
        ["Validasyon", "Genel şart", "Proses, yazılım ve sterilizasyon validasyonları ayrıntılı istenir"],
      ],
    },
    sss: [
      {
        soru: "ISO 13485 danışmanlığı nedir?",
        cevap:
          "ISO 13485 danışmanlığı, tıbbi cihaz sektöründeki bir kuruluşun kalite yönetim sistemini ISO 13485 standardının şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışmanlık; boşluk analizi, prosedürlerin ve tıbbi cihaz dosyasının hazırlanması, risk yönetimi, validasyon planları, eğitim ve iç tetkik çalışmalarını kapsar.",
      },
      {
        soru: "ISO 13485 belgesini kimler alabilir?",
        cevap:
          "Tıbbi cihaz üreticileri, tasarımcıları, bileşen ve ambalaj üreten fason üreticiler, ithalatçılar, dağıtıcılar, sterilizasyon ve servis hizmeti verenler gibi tıbbi cihaz yaşam döngüsünün herhangi bir aşamasında yer alan kuruluşlar ISO 13485 uygulayabilir.",
      },
      {
        soru: "ISO 13485 belgesi CE işareti için yeterli midir?",
        cevap:
          "Hayır. ISO 13485 kalite yönetim sistemine ilişkindir. CE işareti için cihazın sınıfına göre ilgili mevzuatta tanımlanan uygunluk değerlendirmesi, teknik dosya ve gerekiyorsa onaylanmış kuruluş değerlendirmesi ayrıca gerekir. ISO 13485 bu sürecin kalite yönetim sistemi ayağını karşılamanın en yaygın yoludur.",
      },
      {
        soru: "ISO 13485 ile ISO 9001 arasındaki fark nedir?",
        cevap:
          "ISO 9001 müşteri memnuniyeti ve sürekli iyileştirmeye odaklanır; ISO 13485 ise tıbbi cihaz mevzuatına uyum ve ürün güvenliğini esas alır. ISO 13485 daha fazla zorunlu prosedür, ürün yaşam döngüsü boyunca risk yönetimi ve ayrıntılı validasyon şartları içerir.",
      },
      {
        soru: "ISO 13485 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; ürün sayısına ve sınıfına, tasarım faaliyeti olup olmadığına, steril ürün üretilip üretilmediğine, gereken validasyonlara ve mevcut dokümantasyonun olgunluğuna göre değişir. Kesin süre, boşluk analizinden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "Danışmanlık ISO 13485 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO 13485 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "entegre-yonetim-sistemi-danismanligi",
    kategori: "Danışmanlık",
    baslik: "Entegre Yönetim Sistemi Danışmanlığı",
    seoTitle: "Entegre Yönetim Sistemi Danışmanlığı: ISO 9001, 14001, 45001 ve 50001 Birlikte",
    seoAciklama:
      "Entegre yönetim sistemi danışmanlığı nedir? ISO 9001, ISO 14001, ISO 45001, ISO 50001 ve ISO 27001'i tek sistemde kurmanın avantajları, süreci ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "ISO 9001, ISO 14001, ISO 45001, ISO 50001 ve diğer yönetim sistemlerini ortak süreçlerle tek bir sistemde kurmanız ve birlikte denetime hazırlanmanız için uzman danışmanlık.",
    ikon: "sistem",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["Entegre yönetim sistemi kurulumu", "EYS danışmanlığı", "Bütünleşik yönetim sistemi danışmanlığı", "ISO 9001 14001 45001 danışmanlığı"],
    hedefKitle: ["Birden fazla ISO belgesi olan veya almak isteyen kuruluşlar", "Üretim ve inşaat firmaları", "Ayrı ayrı kurulmuş sistemlerini sadeleştirmek isteyen kuruluşlar"],
    giris:
      "Entegre yönetim sistemi danışmanlığı, bir kuruluşun ISO 9001, ISO 14001, ISO 45001, ISO 50001 veya ISO 27001 gibi birden fazla yönetim sistemi standardını ortak süreçlerle tek bir sistem olarak kurması ve birlikte belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Bu standartlar aynı üst yapıyı (Annex SL, güncel adıyla harmonize yapı) kullandığı için bağlam analizi, politika, risk ve fırsatlar, doküman kontrolü, iç tetkik ve yönetimin gözden geçirmesi gibi süreçler bir kez kurulur.\n\n" +
      "DVN Cert, entegre sistemde her standardı ayrı bir dosya olarak değil, kuruluşun iş süreçlerine yerleştirilmiş şartlar olarak ele alır. Örneğin bir satın alma süreci kalite, çevre ve iş sağlığı ve güvenliği şartlarını aynı anda karşılayacak biçimde tanımlanır; tek bir iç tetkik programı ve tek bir yönetimin gözden geçirmesi toplantısıyla tüm standartlar birlikte değerlendirilir.\n\n" +
      "Ayrı ayrı kurulmuş sistemleri olan kuruluşlar için mevcut dokümanlar birleştirilir, tekrarlayan kayıtlar kaldırılır ve sistem sadeleştirilir. Her standardın kendine özgü şartları için [ISO 9001](/hizmetler/iso-9001-danismanligi), [ISO 14001](/hizmetler/iso-14001-danismanligi), [ISO 45001](/hizmetler/iso-45001-danismanligi) ve [ISO 50001](/hizmetler/iso-50001-danismanligi) danışmanlığı sayfalarımıza, ekip eğitimi için [entegre yönetim sistemi eğitimi](/egitimler/entegre-yonetim-sistemi-egitimi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Ortak süreçlerin tek seferde kurulmasıyla daha az doküman ve kayıt",
      "Tek iç tetkik programı ve tek yönetimin gözden geçirmesi",
      "Kalite, çevre, İSG ve enerji risklerinin birlikte değerlendirilmesi",
      "Süreç sahiplerinin tek bir sistemle çalışması",
      "Birleşik belgelendirme denetimiyle denetim günlerinde ve hazırlık yükünde azalma",
      "Yeni bir standardın mevcut sisteme kolayca eklenebilmesi",
    ],
    surec: [
      { baslik: "Ön Değerlendirme", aciklama: "Kapsama alınacak standartlar ve mevcut sistemler değerlendirilir; ortak ve standarda özgü şartlar ayrıştırılır." },
      { baslik: "Ortak Yapının Kurulması", aciklama: "Bağlam, politika, risk ve fırsatlar, doküman kontrolü, iç tetkik ve yönetimin gözden geçirmesi tek sistemde kurulur." },
      { baslik: "Standarda Özgü Şartlar", aciklama: "Çevre boyutları, İSG riskleri, enerji gözden geçirmesi gibi şartlar süreçlere yerleştirilir; ekipler eğitilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Tüm standartları kapsayan entegre iç tetkik ve yönetimin gözden geçirmesi tamamlanır." },
    ],
    karsilastirma: {
      baslik: "Ayrı sistemler ile entegre yönetim sistemi arasındaki fark",
      aciklama: "Aynı standartlar iki farklı yaklaşımla kurulabilir; entegre yaklaşım tekrarı ortadan kaldırır.",
      sutunlar: ["Konu", "Ayrı ayrı kurulan sistemler", "Entegre yönetim sistemi"],
      satirlar: [
        ["Dokümantasyon", "Her standart için ayrı el kitabı, prosedür ve kayıt", "Ortak süreçler için tek doküman seti"],
        ["İç tetkik", "Her standart için ayrı program", "Tek entegre iç tetkik programı"],
        ["Yönetimin gözden geçirmesi", "Ayrı toplantılar", "Tek toplantıda tüm standartlar"],
        ["Belgelendirme denetimi", "Ayrı denetimler", "Birleşik denetim imkânı"],
        ["Yeni standart ekleme", "Yeni bir sistem kurmak gerekir", "Mevcut yapıya standarda özgü şartlar eklenir"],
      ],
    },
    sss: [
      {
        soru: "Entegre yönetim sistemi nedir?",
        cevap:
          "Entegre yönetim sistemi, bir kuruluşun ISO 9001, ISO 14001, ISO 45001, ISO 50001 veya ISO 27001 gibi birden fazla yönetim sistemi standardının şartlarını ortak süreçlerle tek bir sistemde karşılamasıdır. Politika, risk yönetimi, doküman kontrolü, iç tetkik ve yönetimin gözden geçirmesi gibi süreçler her standart için ayrı ayrı değil, bir kez kurulur.",
      },
      {
        soru: "Hangi standartlar entegre edilebilir?",
        cevap:
          "Ortak üst yapıyı (Annex SL) kullanan ISO 9001, ISO 14001, ISO 45001, ISO 50001, ISO 27001 ve ISO 22000 gibi standartlar en kolay entegre edilenlerdir. Farklı madde yapısına sahip ISO 13485 veya IATF 16949 da ortak süreçler üzerinden aynı sisteme bağlanabilir.",
      },
      {
        soru: "Entegre sistem kurmanın avantajı nedir?",
        cevap:
          "Ortak süreçler bir kez kurulduğu için doküman ve kayıt sayısı azalır, tek iç tetkik ve tek yönetimin gözden geçirmesiyle tüm standartlar değerlendirilir. Birleşik belgelendirme denetimi yapılabildiği için hazırlık yükü de azalır.",
      },
      {
        soru: "Ayrı ayrı kurulmuş sistemler entegre hale getirilebilir mi?",
        cevap:
          "Evet. Mevcut dokümanlar karşılaştırılır, ortak süreçler birleştirilir, tekrarlayan kayıtlar kaldırılır ve iç tetkik programı tek programda toplanır. Bu çalışma genellikle sistemi sadeleştirir.",
      },
      {
        soru: "Entegre yönetim sistemi danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; kapsama alınan standart sayısına, saha ve çalışan sayısına, mevcut sistemlerin olgunluğuna ve ekibin çalışmaya ayırabildiği zamana göre değişir. Kesin süre, ön değerlendirmeden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "Danışmanlık belgelerin alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, entegre sistemin her standardın şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "iso-27701-danismanligi",
    kod: "ISO/IEC 27701",
    kategori: "Danışmanlık",
    baslik: "ISO 27701 Danışmanlığı",
    seoTitle: "ISO 27701 Danışmanlığı: Kişisel Bilgi Yönetim Sistemi (PIMS) ve KVKK Uyumu",
    seoAciklama:
      "ISO 27701 danışmanlığı nedir, KVKK ve GDPR ile ilişkisi ne? Kişisel bilgi yönetim sisteminin kurulması, veri sorumlusu ve veri işleyen kontrolleri ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Kişisel verilerin işlenmesini ISO/IEC 27701 şartlarına göre yöneten bir kişisel bilgi yönetim sistemi (PIMS) kurmanız ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "bilgi",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 27701 danışmanlık", "Kişisel bilgi yönetim sistemi danışmanlığı", "PIMS danışmanlığı", "ISO 27701 belgesi danışmanlığı"],
    hedefKitle: ["Yoğun kişisel veri işleyen şirketler", "Sağlık, finans, e-ticaret ve eğitim kurumları", "Başka şirketler adına veri işleyen yazılım ve bulut hizmeti sağlayıcıları", "ISO 27001 belgesi olan kuruluşlar"],
    giris:
      "ISO 27701 danışmanlığı, bir kuruluşun kişisel verileri işleme biçimini ISO/IEC 27701 standardına göre yöneten bir kişisel bilgi yönetim sistemi (PIMS) kurması, uygulaması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Çalışmanın sonunda kuruluş; hangi kişisel veriyi, hangi amaçla, hangi hukuki sebeple işlediğini bilen, veri sahiplerinin haklarını yöneten ve kişisel veri ihlallerine hazırlıklı bir sisteme sahip olur.\n\n" +
      "Standart, kuruluşun rolüne göre iki ayrı kontrol seti tanımlar: kişisel verinin işlenme amacını belirleyen veri sorumlusu (PII controller) ve başka bir kuruluş adına veri işleyen veri işleyen (PII processor). DVN Cert çalışmalarında kişisel veri envanteri, işleme faaliyetleri kaydı, aydınlatma ve rıza süreçleri, veri sahibi başvuruları, saklama ve imha, yurt dışına aktarım, veri işleyen sözleşmeleri ve ihlal bildirimi süreçleri kuruluşunuzun rolüne göre kurulur.\n\n" +
      "ISO 27701 en verimli biçimde mevcut bir [ISO 27001 bilgi güvenliği yönetim sistemi](/hizmetler/iso-27001-danismanligi) üzerine kurulur. Standart, 6698 sayılı Kişisel Verilerin Korunması Kanunu ve AB Genel Veri Koruma Tüzüğü (GDPR) gibi mevzuata uyumu tek başına sağlamaz; ancak bu yükümlülüklerin sistematik, kayıtlı ve denetlenebilir biçimde yerine getirilmesi için güçlü bir çerçeve sunar.",
    faydalar: [
      "Kişisel veri envanterinin ve işleme faaliyetlerinin görünür hale gelmesi",
      "KVKK ve GDPR yükümlülüklerinin denetlenebilir bir sistemde takibi",
      "Veri sahibi başvurularının süresinde ve kayıtlı yanıtlanması",
      "Kişisel veri ihlallerine hazırlıklı ve tanımlı müdahale süreci",
      "Veri işleyen ve tedarikçi sözleşmelerinde net sorumluluklar",
      "Müşterilerin ve iş ortaklarının veri koruma şartlarına uyum",
    ],
    surec: [
      { baslik: "Ön Değerlendirme", aciklama: "Kuruluşun veri sorumlusu ve veri işleyen rolleri, mevcut KVKK çalışmaları ve bilgi güvenliği altyapısı değerlendirilir." },
      { baslik: "Veri Envanteri ve Risk", aciklama: "Kişisel veri envanteri çıkarılır; işleme faaliyetleri, hukuki sebepler ve gizlilik riskleri değerlendirilir." },
      { baslik: "Kontrollerin Uygulanması", aciklama: "Aydınlatma, rıza, başvuru, saklama-imha, aktarım ve ihlal süreçleri kurulur; ekiplere eğitim verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "İç tetkik ve yönetimin gözden geçirmesi tamamlanır; bulgular kapatılır." },
    ],
    karsilastirma: {
      baslik: "ISO 27001, ISO 27701 ve KVKK arasındaki fark",
      aciklama: "Üçü birbirini tamamlar; biri bilgi güvenliğini, biri kişisel veri yönetimini standartlaştırır, KVKK ise yasal yükümlülükleri belirler.",
      sutunlar: ["Konu", "ISO 27001", "ISO 27701", "KVKK"],
      satirlar: [
        ["Niteliği", "Bilgi güvenliği yönetim sistemi standardı", "Kişisel bilgi yönetim sistemi standardı", "Yasal düzenleme"],
        ["Odak", "Tüm bilgi varlıklarının gizliliği, bütünlüğü ve erişilebilirliği", "Kişisel verilerin hukuka uygun ve şeffaf işlenmesi", "Veri sorumlusu ve veri işleyenin yükümlülükleri"],
        ["Uygulama", "Gönüllü", "Gönüllü", "Zorunlu"],
        ["Doğrulama", "Belgelendirme denetimi", "Belgelendirme denetimi", "Kurul denetimi ve şikâyet incelemesi"],
      ],
    },
    sss: [
      {
        soru: "ISO 27701 danışmanlığı nedir?",
        cevap:
          "ISO 27701 danışmanlığı, bir kuruluşun kişisel verileri ISO/IEC 27701 standardına göre yöneten bir kişisel bilgi yönetim sistemi kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışman veri envanterinin çıkarılmasına, gizlilik risklerinin değerlendirilmesine, kontrollerin kurulmasına ve ekibin eğitilmesine destek olur.",
      },
      {
        soru: "ISO 27701 için ISO 27001 belgesi gerekir mi?",
        cevap:
          "Standardın 2019 sürümü ISO 27001'in uzantısı olarak tasarlanmıştı ve onunla birlikte uygulanıyordu. Güncel sürümü kendi başına uygulanabilen bir yönetim sistemi standardıdır. Yine de bilgi güvenliği kontrolleri kişisel verilerin korunmasının temelini oluşturduğu için ISO 27701'i ISO 27001 ile birlikte kurmak en verimli yoldur.",
      },
      {
        soru: "ISO 27701 KVKK uyumunu sağlar mı?",
        cevap:
          "Tek başına sağlamaz. KVKK'ya uyum yasal bir yükümlülüktür ve Kurul kararları, ikincil mevzuat ve sektörel düzenlemelerle birlikte değerlendirilir. ISO 27701 ise bu yükümlülüklerin sistematik ve denetlenebilir biçimde yerine getirilmesini sağlayan bir yönetim çerçevesidir.",
      },
      {
        soru: "Veri sorumlusu ile veri işleyen arasındaki fark nedir?",
        cevap:
          "Veri sorumlusu, kişisel verinin hangi amaçla ve hangi araçlarla işleneceğine karar veren kuruluştur. Veri işleyen ise veri sorumlusunun verdiği yetkiye dayanarak onun adına veri işleyen kuruluştur; örneğin bordro, bulut veya çağrı merkezi hizmeti veren bir şirket. ISO 27701 her iki rol için ayrı kontroller tanımlar ve bir kuruluş iki rolü birden üstlenebilir.",
      },
      {
        soru: "ISO 27701 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; işlenen kişisel veri türlerine ve hacmine, kuruluşun rollerine, mevcut KVKK çalışmalarının ve ISO 27001 sisteminin olgunluğuna göre değişir. Kesin süre, ön değerlendirmeden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "Danışmanlık ISO 27701 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO/IEC 27701 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "iso-22301-danismanligi",
    kod: "ISO 22301",
    kategori: "Danışmanlık",
    baslik: "ISO 22301 Danışmanlığı",
    seoTitle: "ISO 22301 Danışmanlığı: İş Sürekliliği Yönetim Sistemi Kurulumu",
    seoAciklama:
      "ISO 22301 danışmanlığı nedir, süreç nasıl ilerler? İş etki analizi, risk değerlendirmesi, iş sürekliliği stratejileri ve planları, tatbikatlar ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Kesintilere karşı kritik faaliyetlerinizi sürdürmenizi sağlayan iş sürekliliği yönetim sistemini ISO 22301 şartlarına göre kurmanız ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "sureklilik",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 22301 danışmanlık", "İş sürekliliği yönetim sistemi danışmanlığı", "İSYS danışmanlığı", "İş sürekliliği planı danışmanlığı"],
    hedefKitle: ["Finans, sigorta ve ödeme kuruluşları", "Lojistik, enerji ve telekomünikasyon şirketleri", "Kritik tedarikçi konumundaki üreticiler", "Veri merkezi ve bulut hizmeti sağlayıcıları"],
    giris:
      "ISO 22301 danışmanlığı, bir kuruluşun deprem, yangın, siber saldırı, tedarikçi kaybı veya altyapı arızası gibi kesintilere karşı kritik faaliyetlerini kabul edilebilir bir düzeyde sürdürmesini sağlayan iş sürekliliği yönetim sistemini ISO 22301 standardına göre kurması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Çalışmanın sonunda kuruluş; hangi faaliyetinin ne kadar süre durmaya dayanabileceğini bilen, bunun için hazırlanmış stratejileri ve test edilmiş planları olan bir sisteme sahip olur.\n\n" +
      "DVN Cert çalışmaya iş etki analiziyle başlar: kritik ürün ve hizmetler, bunları sağlayan faaliyetler ve kaynaklar belirlenir; her faaliyet için azami kabul edilebilir kesinti süresi, kurtarma süresi hedefi (RTO) ve gerekiyorsa veri kaybı toleransı (RPO) tanımlanır. Ardından kesinti riskleri değerlendirilir, iş sürekliliği stratejileri seçilir, iş sürekliliği ve kriz yönetimi planları yazılır ve bu planlar tatbikatlarla sınanır.\n\n" +
      "İş sürekliliği; bilgi güvenliği, tedarik zinciri ve acil durum yönetimiyle doğrudan bağlantılıdır. Bu nedenle ISO 22301 sıklıkla [ISO 27001](/hizmetler/iso-27001-danismanligi) ve diğer yönetim sistemleriyle birlikte kurulur. Ekip eğitimi için [ISO 22301 iş sürekliliği eğitimi](/egitimler/iso-22301-is-surekliligi-egitimi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Kritik faaliyetlerin ve bunların dayandığı kaynakların netleşmesi",
      "Her faaliyet için ölçülebilir kurtarma süresi hedefleri",
      "Kesinti anında kimin ne yapacağını tanımlayan iş sürekliliği ve kriz planları",
      "Tatbikatlarla sınanmış ve güncel tutulan planlar",
      "Kritik tedarikçilere bağımlılığın görünür hale gelmesi",
      "Müşterilerin, düzenleyicilerin ve sigortacıların süreklilik şartlarına uyum",
    ],
    surec: [
      { baslik: "İş Etki Analizi", aciklama: "Kritik faaliyetler, bağımlılıklar, azami kesinti süreleri ve kurtarma hedefleri belirlenir." },
      { baslik: "Risk Değerlendirmesi", aciklama: "Kesinti senaryoları ve riskleri değerlendirilir; iş sürekliliği stratejileri ve çözümleri seçilir." },
      { baslik: "Planlar ve Eğitim", aciklama: "İş sürekliliği, kriz iletişimi ve kurtarma planları yazılır; ekiplere roller ve eğitim verilir." },
      { baslik: "Tatbikat ve Denetime Hazırlık", aciklama: "Planlar tatbikatlarla sınanır; iç tetkik ve yönetimin gözden geçirmesi tamamlanır." },
    ],
    karsilastirma: {
      baslik: "Acil durum planı, iş sürekliliği planı ve ISO 22301 arasındaki fark",
      aciklama: "Üçü kesintiye hazırlığı konu alır; kapsamları ve süreklilikleri farklıdır.",
      sutunlar: ["Konu", "Acil durum planı", "İş sürekliliği planı", "ISO 22301 sistemi"],
      satirlar: [
        ["Odak", "Can ve mal güvenliği, ilk müdahale", "Kritik faaliyetlerin sürdürülmesi ve kurtarılması", "Hazırlığın sürekli yönetimi ve iyileştirilmesi"],
        ["Zaman", "Olayın ilk anları", "Kesinti süresince ve sonrasında", "Sürekli"],
        ["İçerik", "Tahliye, yangın, ilk yardım", "Stratejiler, kaynaklar, kurtarma adımları", "İş etki analizi, risk, planlar, tatbikat, tetkik"],
        ["Doğrulama", "Tatbikat", "Test ve tatbikat", "Belgelendirme denetimi"],
      ],
    },
    sss: [
      {
        soru: "ISO 22301 danışmanlığı nedir?",
        cevap:
          "ISO 22301 danışmanlığı, bir kuruluşun kesintilere karşı kritik faaliyetlerini sürdürmesini sağlayan iş sürekliliği yönetim sistemini ISO 22301 standardına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışmanlık iş etki analizi, risk değerlendirmesi, strateji ve planların hazırlanması, tatbikatlar ve eğitimleri kapsar.",
      },
      {
        soru: "İş etki analizi (BIA) nedir?",
        cevap:
          "İş etki analizi, bir faaliyetin kesintiye uğramasının zaman içinde kuruluşa etkisini değerlendiren çalışmadır. Analizle kritik faaliyetler, bunların dayandığı kaynaklar, azami kabul edilebilir kesinti süresi ve kurtarma süresi hedefleri belirlenir. ISO 22301'de iş sürekliliği stratejilerinin temelini oluşturur.",
      },
      {
        soru: "RTO ve RPO nedir?",
        cevap:
          "RTO (kurtarma süresi hedefi), kesintiden sonra bir faaliyetin veya sistemin yeniden çalışır hale getirilmesi gereken süredir. RPO (kurtarma noktası hedefi) ise kabul edilebilir en fazla veri kaybını, yani verilerin en son hangi ana kadar geri getirilmesi gerektiğini ifade eder.",
      },
      {
        soru: "ISO 22301'de tatbikat zorunlu mu?",
        cevap:
          "Evet. ISO 22301, iş sürekliliği planlarının ve stratejilerinin planlı aralıklarla ve önemli değişikliklerde test edilmesini ister. Tatbikat sonuçları raporlanır ve planlar bu sonuçlara göre güncellenir.",
      },
      {
        soru: "ISO 22301 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; kapsamdaki lokasyon ve faaliyet sayısına, BT altyapısının karmaşıklığına, tedarikçi bağımlılıklarına ve mevcut acil durum çalışmalarının olgunluğuna göre değişir. Kesin süre, ön değerlendirmeden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "Danışmanlık ISO 22301 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO 22301 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "iso-37001-danismanligi",
    kod: "ISO 37001",
    kategori: "Danışmanlık",
    baslik: "ISO 37001 Danışmanlığı",
    seoTitle: "ISO 37001 Danışmanlığı: Rüşvetle Mücadele Yönetim Sistemi Kurulumu",
    seoAciklama:
      "ISO 37001 danışmanlığı nedir, süreç nasıl ilerler? Rüşvet riski değerlendirmesi, durum tespiti, hediye ve ağırlama kuralları, ihbar kanalı ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Rüşvet risklerini önlemek, tespit etmek ve yönetmek için ISO 37001 şartlarına uygun rüşvetle mücadele yönetim sistemi kurmanız ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "uyum",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 37001 danışmanlık", "Rüşvetle mücadele yönetim sistemi danışmanlığı", "Anti-rüşvet yönetim sistemi danışmanlığı", "ISO 37001 belgesi danışmanlığı"],
    hedefKitle: ["Kamu ihalelerine katılan firmalar", "Uluslararası projelerde yer alan inşaat ve mühendislik şirketleri", "Bayi, acente ve aracı ağıyla çalışan şirketler", "Çok uluslu şirketlerin tedarikçileri"],
    giris:
      "ISO 37001 danışmanlığı, bir kuruluşun rüşveti önlemek, tespit etmek ve rüşvet şüphesine karşı doğru biçimde hareket etmek için ISO 37001 standardına uygun bir rüşvetle mücadele yönetim sistemi kurması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Standart; kuruluşun kendi çalışanlarının yanında, onun adına hareket eden bayi, acente, aracı ve alt yüklenicilerden kaynaklanabilecek rüşvet risklerini de kapsar.\n\n" +
      "DVN Cert çalışmaya rüşvet riski değerlendirmesiyle başlar: hangi süreçlerde, hangi ülke ve sektör koşullarında, hangi iş ortaklarıyla rüşvet riski oluştuğu belirlenir. Ardından rüşvetle mücadele politikası, uyum fonksiyonu, iş ortakları ve hassas pozisyonlar için durum tespiti (due diligence), hediye, ağırlama, bağış ve sponsorluk kuralları, finansal ve finansal olmayan kontroller, ihbar kanalı ve soruşturma süreci kuruluşunuza göre kurulur.\n\n" +
      "ISO 37001, uyum yükümlülüklerinin tamamını kapsayan [ISO 37301 uyum yönetim sistemi](/hizmetler/iso-37301-danismanligi) ile birlikte uygulanabilir. Ekip eğitimi için [ISO 37001 rüşvetle mücadele eğitimi](/egitimler/iso-37001-rusvetle-mucadele-egitimi) sayfamıza bakabilirsiniz.\n\nISO 37001:2016 belgesi olan kuruluşların 2025 sürümüne geçişi 28 Şubat 2027'ye kadar tamamlaması gerekir. Ayrıntılar [ISO 37001:2025 geçiş duyurumuzda](/duyurular/iso-37001-2025-gecis-son-tarih) yer alır.",
    faydalar: [
      "Rüşvet risklerinin süreç, ülke ve iş ortağı bazında görünür hale gelmesi",
      "İş ortakları için kayıtlı durum tespiti ve sözleşme şartları",
      "Hediye, ağırlama, bağış ve sponsorlukta açık ve uygulanabilir kurallar",
      "Güvenli ihbar kanalı ve tarafsız soruşturma süreci",
      "Ödeme ve satın alma süreçlerinde finansal kontroller",
      "Kamu ihalelerinde ve uluslararası müşterilerin uyum şartlarında güven",
    ],
    surec: [
      { baslik: "Rüşvet Riski Değerlendirmesi", aciklama: "Süreçler, iş ortakları, pazarlar ve hassas pozisyonlar rüşvet riski açısından değerlendirilir." },
      { baslik: "Sistem Kurulumu", aciklama: "Politika, uyum fonksiyonu, durum tespiti, hediye-ağırlama kuralları ve finansal kontroller oluşturulur." },
      { baslik: "İhbar ve Eğitim", aciklama: "İhbar kanalı ve soruşturma süreci kurulur; çalışanlara ve hassas pozisyonlara eğitim verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Kontrollerin etkinliği izlenir; iç tetkik ve yönetimin gözden geçirmesi tamamlanır." },
    ],
    karsilastirma: {
      baslik: "ISO 37001 ile ISO 37301 arasındaki fark",
      aciklama: "İki standart birbirini tamamlar; biri yalnızca rüşvet riskine, diğeri tüm uyum yükümlülüklerine odaklanır.",
      sutunlar: ["Konu", "ISO 37001", "ISO 37301"],
      satirlar: [
        ["Kapsam", "Rüşvetle mücadele", "Tüm uyum yükümlülükleri (yasal, sözleşmesel, etik)"],
        ["Risk", "Rüşvet riski değerlendirmesi", "Uyum riski değerlendirmesi"],
        ["Özgün şartlar", "İş ortağı durum tespiti, hediye-ağırlama, finansal kontroller", "Uyum yükümlülükleri envanteri, uyum kültürü"],
        ["Birlikte kullanım", "ISO 37301 içinde rüşvet modülü olarak yer alabilir", "ISO 37001'i de kapsayan çatı sistem olabilir"],
      ],
    },
    sss: [
      {
        soru: "ISO 37001 danışmanlığı nedir?",
        cevap:
          "ISO 37001 danışmanlığı, bir kuruluşun rüşveti önlemek ve tespit etmek için ISO 37001 standardına uygun rüşvetle mücadele yönetim sistemi kurması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışmanlık; rüşvet riski değerlendirmesi, politika ve kontrollerin kurulması, durum tespiti, ihbar kanalı, eğitim ve iç tetkik çalışmalarını kapsar.",
      },
      {
        soru: "ISO 37001 belgesi rüşvet olmayacağını garanti eder mi?",
        cevap:
          "Hayır. Hiçbir yönetim sistemi rüşvet riskini tamamen ortadan kaldıramaz. ISO 37001, kuruluşun rüşveti önlemek, tespit etmek ve rüşvet şüphesine karşı doğru hareket etmek için makul ve orantılı önlemleri aldığını gösterir.",
      },
      {
        soru: "Durum tespiti (due diligence) nedir?",
        cevap:
          "Durum tespiti, rüşvet riski taşıyan iş ortakları, projeler veya pozisyonlar hakkında karar vermeden önce yapılan incelemedir. İş ortağının sahiplik yapısı, itibarı, geçmişi ve kamu görevlileriyle ilişkileri gibi konular değerlendirilir; kapsamı riskin büyüklüğüyle orantılı tutulur.",
      },
      {
        soru: "ISO 37001'de hediye ve ağırlama yasak mıdır?",
        cevap:
          "Hayır. Standart hediye ve ağırlamayı yasaklamaz; bunların rüşvet amacı taşımaması veya öyle algılanmaması için kurallar konmasını ister. Tutar sınırları, onay süreci, kayıt tutma ve kamu görevlilerine yönelik özel kurallar kuruluşun risk değerlendirmesine göre belirlenir.",
      },
      {
        soru: "ISO 37001 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; kuruluşun büyüklüğüne, faaliyet gösterdiği ülke ve sektörlerin risk düzeyine, iş ortağı sayısına ve mevcut etik ve uyum çalışmalarının olgunluğuna göre değişir. Kesin süre, ön değerlendirmeden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "Danışmanlık ISO 37001 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO 37001 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "iso-37301-danismanligi",
    kod: "ISO 37301",
    kategori: "Danışmanlık",
    baslik: "ISO 37301 Danışmanlığı",
    seoTitle: "ISO 37301 Danışmanlığı: Uyum Yönetim Sistemi Kurulumu",
    seoAciklama:
      "ISO 37301 danışmanlığı nedir, süreç nasıl ilerler? Uyum yükümlülükleri envanteri, uyum riski değerlendirmesi, uyum fonksiyonu, uyum kültürü ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Yasal, sözleşmesel ve etik yükümlülüklerinizi tek bir sistemde yönetmenizi sağlayan uyum yönetim sistemini ISO 37301 şartlarına göre kurmanız ve belgelendirme denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "uyum",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 37301 danışmanlık", "Uyum yönetim sistemi danışmanlığı", "Compliance yönetim sistemi danışmanlığı", "ISO 37301 belgesi danışmanlığı"],
    hedefKitle: ["Düzenlemeye tabi sektörlerdeki şirketler", "Halka açık ve kurumsal yönetim ilkelerine tabi şirketler", "Çok uluslu şirketlerin tedarikçileri", "Holding ve grup şirketleri"],
    giris:
      "ISO 37301 danışmanlığı, bir kuruluşun yasal düzenlemelerden, sözleşmelerden, lisanslardan ve kendi etik kurallarından doğan uyum yükümlülüklerini tek bir uyum yönetim sistemiyle yönetmesi için ISO 37301 standardına göre sistem kurması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. Çalışmanın sonunda kuruluş; hangi yükümlülüklere tabi olduğunu bilen, uyumsuzluk risklerini değerlendiren ve uyumu düzenli olarak izleyen bir sisteme sahip olur.\n\n" +
      "DVN Cert çalışmalarında uyum yükümlülükleri envanteri çıkarılır ve her yükümlülük bir süreç sahibine bağlanır. Uyum riski değerlendirmesi yapılır, uyum politikası ve uyum fonksiyonunun yetki ve bağımsızlığı tanımlanır, mevzuat değişikliklerinin takibi, uyum izleme ve raporlama, ihbar kanalı ve soruşturma süreçleri kurulur. Standardın önem verdiği uyum kültürü; yönetimin tutumu, eğitimler ve performans değerlendirmesiyle desteklenir.\n\n" +
      "ISO 37301, rüşvetle mücadele için [ISO 37001](/hizmetler/iso-37001-danismanligi), kişisel veriler için [ISO 27701](/hizmetler/iso-27701-danismanligi) gibi konuya özgü sistemlerin çatısı olarak kullanılabilir. Ekip eğitimi için [ISO 37301 uyum yönetim sistemi eğitimi](/egitimler/iso-37301-uyum-yonetim-sistemi-egitimi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Tüm uyum yükümlülüklerinin tek bir envanterde ve sorumlusuyla takibi",
      "Mevzuat değişikliklerinin sistematik izlenmesi",
      "Uyumsuzluk risklerinin önceden tespit edilmesi ve önlenmesi",
      "Yönetim kuruluna düzenli ve güvenilir uyum raporlaması",
      "Güvenli ihbar kanalı ve tarafsız soruşturma süreci",
      "Düzenleyicilerin, yatırımcıların ve müşterilerin uyum beklentilerine yanıt",
    ],
    surec: [
      { baslik: "Uyum Yükümlülükleri", aciklama: "Yasal, sözleşmesel ve gönüllü yükümlülükler envantere alınır; süreç sahiplerine bağlanır." },
      { baslik: "Uyum Riski Değerlendirmesi", aciklama: "Uyumsuzluk riskleri değerlendirilir; kontroller ve öncelikler belirlenir." },
      { baslik: "Sistem ve Kültür", aciklama: "Uyum politikası, uyum fonksiyonu, izleme, raporlama ve ihbar süreçleri kurulur; eğitimler verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Uyum performansı değerlendirilir; iç tetkik ve yönetimin gözden geçirmesi tamamlanır." },
    ],
    karsilastirma: {
      baslik: "ISO 37301 ile ISO 37001 arasındaki fark",
      aciklama: "ISO 37301 tüm uyum yükümlülüklerini, ISO 37001 yalnızca rüşvet riskini konu alır.",
      sutunlar: ["Konu", "ISO 37301", "ISO 37001"],
      satirlar: [
        ["Kapsam", "Tüm uyum yükümlülükleri", "Rüşvetle mücadele"],
        ["Temel araç", "Uyum yükümlülükleri envanteri ve uyum riski değerlendirmesi", "Rüşvet riski değerlendirmesi ve durum tespiti"],
        ["Kimler için uygun", "Çok sayıda düzenlemeye tabi kuruluşlar", "Rüşvet riski yüksek pazar ve süreçlerde çalışan kuruluşlar"],
        ["Birlikte kullanım", "Çatı sistem olarak", "Rüşvet modülü olarak"],
      ],
    },
    sss: [
      {
        soru: "ISO 37301 danışmanlığı nedir?",
        cevap:
          "ISO 37301 danışmanlığı, bir kuruluşun yasal, sözleşmesel ve etik yükümlülüklerini yöneten bir uyum yönetim sistemini ISO 37301 standardına göre kurması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışmanlık; uyum yükümlülükleri envanteri, uyum riski değerlendirmesi, uyum fonksiyonunun yapılandırılması, izleme ve raporlama, eğitim ve iç tetkik çalışmalarını kapsar.",
      },
      {
        soru: "Uyum yükümlülüğü nedir?",
        cevap:
          "Uyum yükümlülüğü, kuruluşun uymak zorunda olduğu veya uymayı gönüllü olarak taahhüt ettiği şartlardır. Kanunlar, yönetmelikler, izin ve lisans koşulları, sözleşmeler, sektörel kurallar ve kuruluşun kendi etik kuralları bu kapsama girer.",
      },
      {
        soru: "ISO 37301 ile ISO 19600 arasındaki fark nedir?",
        cevap:
          "ISO 19600 uyum yönetimi için yalnızca rehberlik sunan bir standarttı. ISO 37301 onun yerini almış ve şart içeren, belgelendirme denetimine konu olabilen bir yönetim sistemi standardı haline gelmiştir.",
      },
      {
        soru: "Uyum fonksiyonu kimdir?",
        cevap:
          "Uyum fonksiyonu, uyum yönetim sisteminin işletilmesinden sorumlu kişi veya birimdir. ISO 37301, bu fonksiyonun yeterli yetki, kaynak ve bağımsızlığa sahip olmasını ve üst yönetime doğrudan erişebilmesini ister. Küçük kuruluşlarda bu görev mevcut bir yöneticiye verilebilir.",
      },
      {
        soru: "ISO 37301 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; kuruluşun tabi olduğu düzenlemelerin sayısına ve karmaşıklığına, faaliyet gösterdiği ülke ve sektörlere ve mevcut uyum çalışmalarının olgunluğuna göre değişir. Kesin süre, ön değerlendirmeden sonra hazırlanan iş planıyla verilir.",
      },
      {
        soru: "Danışmanlık ISO 37301 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO 37301 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "iso-42001-danismanligi",
    kod: "ISO/IEC 42001",
    kategori: "Danışmanlık",
    baslik: "ISO 42001 Danışmanlığı",
    seoTitle: "ISO 42001 Danışmanlığı: Yapay Zekâ Yönetim Sistemi Kurulumu",
    seoAciklama:
      "ISO 42001 danışmanlığı nedir, kimler için gerekir? Yapay zekâ yönetim sistemi, yapay zekâ risk ve etki değerlendirmesi, Ek A kontrolleri, AB Yapay Zekâ Yasası ile ilişkisi ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Yapay zekâ sistemlerini geliştiren, sağlayan veya kullanan kuruluşların sorumlu yapay zekâ yönetimini ISO/IEC 42001 şartlarına göre kurması ve belgelendirme denetimine hazırlanması için uzman danışmanlık.",
    ikon: "yapayzeka",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 42001 danışmanlık", "Yapay zekâ yönetim sistemi danışmanlığı", "AIMS danışmanlığı", "Sorumlu yapay zekâ danışmanlığı"],
    hedefKitle: ["Yapay zekâ ürünü geliştiren yazılım şirketleri", "Yapay zekâyı müşteri hizmetlerinde ve karar süreçlerinde kullanan şirketler", "Finans, sağlık, insan kaynakları ve kamu hizmetlerinde yapay zekâ kullananlar", "AB pazarına yapay zekâ sistemi sunan firmalar"],
    giris:
      "ISO 42001 danışmanlığı, yapay zekâ sistemlerini geliştiren, sağlayan veya kullanan bir kuruluşun bu sistemleri güvenli, şeffaf ve sorumlu biçimde yönetmesi için ISO/IEC 42001 standardına uygun bir yapay zekâ yönetim sistemi kurması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. ISO/IEC 42001, yapay zekâ için yayımlanmış ilk belgelendirilebilir yönetim sistemi standardıdır.\n\n" +
      "DVN Cert çalışmaya kuruluşta kullanılan ve geliştirilen yapay zekâ sistemlerinin envanteriyle başlar: hangi sistemin hangi amaçla, hangi veriyle çalıştığı ve kimin üzerinde etkisi olduğu belirlenir. Ardından yapay zekâ risk değerlendirmesi ve yapay zekâ sistemi etki değerlendirmesi yapılır; veri kalitesi, insan gözetimi, şeffaflık, açıklanabilirlik, yanlılık, güvenlik ve tedarikçi modelleri gibi konularda Ek A kontrolleri kuruluşa göre seçilir ve uygulanabilirlik bildirgesinde gerekçelendirilir.\n\n" +
      "AB Yapay Zekâ Yasası (AI Act) kapsamındaki yükümlülükler, ISO 42001 belgesiyle otomatik olarak karşılanmış sayılmaz; ancak standardın risk yönetimi, dokümantasyon ve insan gözetimi şartları bu yükümlülüklere hazırlık için sağlam bir temel sunar. Sistem, [ISO 27001](/hizmetler/iso-27001-danismanligi) ve [ISO 27701](/hizmetler/iso-27701-danismanligi) ile birlikte kurulabilir. Ekip eğitimi için [ISO 42001 yapay zekâ yönetim sistemi eğitimi](/egitimler/iso-42001-yapay-zeka-yonetim-sistemi-egitimi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Kuruluşta kullanılan yapay zekâ sistemlerinin envanteri ve sorumluları",
      "Yapay zekâya özgü risklerin ve insanlar üzerindeki etkilerin değerlendirilmesi",
      "Veri kalitesi, yanlılık, şeffaflık ve insan gözetimi için tanımlı kontroller",
      "Üçüncü taraf yapay zekâ modelleri ve tedarikçileri için değerlendirme kuralları",
      "AB Yapay Zekâ Yasası ve benzeri düzenlemelere hazırlık",
      "Müşterilerin ve yatırımcıların sorumlu yapay zekâ beklentilerine yanıt",
    ],
    surec: [
      { baslik: "Yapay Zekâ Envanteri", aciklama: "Geliştirilen, satın alınan ve kullanılan yapay zekâ sistemleri; amaçları, verileri ve etkilenen taraflarıyla listelenir." },
      { baslik: "Risk ve Etki Değerlendirmesi", aciklama: "Yapay zekâ riskleri ve sistemlerin bireyler ile toplum üzerindeki etkileri değerlendirilir." },
      { baslik: "Kontrollerin Uygulanması", aciklama: "Politika, roller, yaşam döngüsü süreçleri ve Ek A kontrolleri kurulur; ekiplere eğitim verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Kontrollerin etkinliği izlenir; iç tetkik ve yönetimin gözden geçirmesi tamamlanır." },
    ],
    karsilastirma: {
      baslik: "ISO 42001 ile AB Yapay Zekâ Yasası arasındaki fark",
      aciklama: "Biri gönüllü bir yönetim sistemi standardı, diğeri bağlayıcı bir düzenlemedir; birbirini tamamlar.",
      sutunlar: ["Konu", "ISO/IEC 42001", "AB Yapay Zekâ Yasası"],
      satirlar: [
        ["Niteliği", "Gönüllü uluslararası yönetim sistemi standardı", "Avrupa Birliği'nde bağlayıcı düzenleme"],
        ["Kapsam", "Kuruluşun tüm yapay zekâ sistemlerinin yönetimi", "Risk sınıfına göre yasaklı, yüksek riskli ve diğer sistemler"],
        ["Odak", "Risk yönetimi, etki değerlendirmesi, kontroller ve sürekli iyileştirme", "Ürün ve kullanım düzeyinde yasal yükümlülükler"],
        ["Doğrulama", "Belgelendirme denetimi", "Uygunluk değerlendirmesi ve piyasa gözetimi"],
      ],
    },
    sss: [
      {
        soru: "ISO 42001 danışmanlığı nedir?",
        cevap:
          "ISO 42001 danışmanlığı, yapay zekâ sistemlerini geliştiren, sağlayan veya kullanan bir kuruluşun ISO/IEC 42001 standardına uygun bir yapay zekâ yönetim sistemi kurması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışmanlık; yapay zekâ envanteri, risk ve etki değerlendirmesi, kontrollerin seçilmesi ve uygulanması, eğitim ve iç tetkik çalışmalarını kapsar.",
      },
      {
        soru: "ISO 42001 kimler için uygundur?",
        cevap:
          "ISO/IEC 42001; yapay zekâ ürünü geliştiren yazılım şirketlerinden, yapay zekâyı müşteri hizmetleri, işe alım, kredi değerlendirme veya üretim süreçlerinde kullanan kuruluşlara kadar, büyüklüğü ve sektörü ne olursa olsun yapay zekâ sistemi sağlayan veya kullanan her kuruluşa uygulanabilir.",
      },
      {
        soru: "Yapay zekâ sistemi etki değerlendirmesi nedir?",
        cevap:
          "Yapay zekâ sistemi etki değerlendirmesi, bir yapay zekâ sisteminin kullanımının bireyler, gruplar ve toplum üzerinde doğurabileceği olası sonuçların incelenmesidir. Ayrımcılık, mahremiyet, güvenlik ve temel haklar gibi konular değerlendirilir; sonuçlar sistemin tasarımına ve kontrollerine yansıtılır.",
      },
      {
        soru: "ISO 42001 belgesi AB Yapay Zekâ Yasası'na uyum sağlar mı?",
        cevap:
          "Tek başına sağlamaz. AB Yapay Zekâ Yasası, sistemin risk sınıfına göre kendine özgü yükümlülükler getirir. ISO 42001 ise risk yönetimi, dokümantasyon, veri yönetişimi ve insan gözetimi gibi konularda bu yükümlülüklere hazırlık için yönetim çerçevesi sunar.",
      },
      {
        soru: "Hazır yapay zekâ araçlarını kullanan bir şirket ISO 42001 uygulayabilir mi?",
        cevap:
          "Evet. Standart yalnızca yapay zekâ geliştirenler için değildir. Üçüncü taraf yapay zekâ araçlarını veya modellerini kullanan bir kuruluş da bu araçların nerede ve nasıl kullanıldığını, hangi verilerin paylaşıldığını ve çıktıların nasıl denetlendiğini ISO 42001 ile yönetebilir.",
      },
      {
        soru: "Danışmanlık ISO 42001 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını denetimi yapan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin ISO/IEC 42001 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "karbon-ayak-izi-danismanligi",
    kod: "ISO 14064-1",
    kategori: "Danışmanlık",
    baslik: "Karbon Ayak İzi Danışmanlığı (ISO 14064-1 ve ISO 14067)",
    seoTitle: "Karbon Ayak İzi Danışmanlığı: ISO 14064-1 Sera Gazı Envanteri ve ISO 14067",
    seoAciklama:
      "Karbon ayak izi danışmanlığı nedir? ISO 14064-1'e göre kurumsal sera gazı envanteri, ISO 14067'ye göre ürün karbon ayak izi hesaplama, raporlama ve doğrulamaya hazırlık.",
    kisaAciklama:
      "Kurumsal sera gazı envanterinizi ISO 14064-1'e, ürün karbon ayak izinizi ISO 14067'ye göre hesaplamanız, raporlamanız ve bağımsız doğrulamaya hazırlanmanız için uzman danışmanlık.",
    ikon: "karbon",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["ISO 14064 danışmanlığı", "ISO 14064-1 sera gazı envanteri danışmanlığı", "Kurumsal karbon ayak izi hesaplama", "ISO 14067 ürün karbon ayak izi danışmanlığı"],
    hedefKitle: ["AB'ye ihracat yapan üreticiler", "Müşterilerinden emisyon verisi istenen tedarikçiler", "Sürdürülebilirlik raporu hazırlayan şirketler", "Karbon azaltım hedefi belirleyen kuruluşlar"],
    giris:
      "Karbon ayak izi danışmanlığı, bir kuruluşun faaliyetlerinden veya ürünlerinden kaynaklanan sera gazı emisyonlarını uluslararası standartlara göre hesaplaması, raporlaması ve bağımsız doğrulamaya hazırlanması için verilen uzman desteğidir. Kurumsal düzeyde ISO 14064-1, ürün düzeyinde ise ISO 14067 standardı esas alınır.\n\n" +
      "ISO 14064-1'e göre kurumsal sera gazı envanterinde önce kuruluş ve raporlama sınırları belirlenir. Emisyonlar; doğrudan emisyonlar, satın alınan enerjiden kaynaklanan dolaylı emisyonlar, ulaşım, kullanılan ürünler, kuruluşun ürünlerinin kullanımı ve diğer kaynaklar olmak üzere kategoriler halinde hesaplanır. DVN Cert çalışmalarında yakıt, elektrik, soğutucu gaz, proses ve lojistik verilerinin toplanması için veri toplama planı hazırlanır, uygun emisyon faktörleri seçilir, hesaplamalar ve belirsizlik değerlendirmesi yapılır, sera gazı raporu ISO 14064-3'e göre yapılacak doğrulamaya hazır hale getirilir.\n\n" +
      "Ürün karbon ayak izinde ISO 14067'ye göre hammadde temininden üretime, dağıtımdan kullanım ve kullanım sonrasına kadar yaşam döngüsü aşamaları değerlendirilir. Bu veriler, AB'ye ihracatta [SKDM (CBAM)](/hizmetler/skdm-cbam-danismanligi) beyanları ve [TSRS](/hizmetler/tsrs-surdurulebilirlik-raporlama-danismanligi) kapsamındaki iklim raporlaması için de temel oluşturur. Ekip eğitimi için [ISO 14064-1 kurumsal karbon ayak izi eğitimi](/egitimler/iso-14064-1-kurumsal-karbon-ayak-izi-egitimi) ve [ISO 14067 ürün karbon ayak izi eğitimi](/egitimler/iso-14067-urun-karbon-ayak-izi-egitimi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Kurumsal ve ürün düzeyinde güvenilir, tekrarlanabilir emisyon hesabı",
      "Emisyon kaynaklarının ve en büyük azaltım fırsatlarının görünür hale gelmesi",
      "Müşterilerin ve AB'li alıcıların emisyon verisi taleplerine hazır yanıt",
      "SKDM, TSRS ve sürdürülebilirlik raporlarında tutarlı veri",
      "Bağımsız doğrulamaya hazır sera gazı raporu ve kanıt dosyası",
      "Ölçülebilir karbon azaltım hedefleri ve izleme düzeni",
    ],
    surec: [
      { baslik: "Sınırların Belirlenmesi", aciklama: "Kuruluş ve raporlama sınırları, raporlama yılı ve kapsama alınacak emisyon kategorileri belirlenir." },
      { baslik: "Veri Toplama", aciklama: "Yakıt, enerji, proses, soğutucu gaz, lojistik ve satın alma verileri için veri toplama planı uygulanır." },
      { baslik: "Hesaplama ve Rapor", aciklama: "Emisyon faktörleri seçilir, emisyonlar hesaplanır, belirsizlik değerlendirilir ve sera gazı raporu hazırlanır." },
      { baslik: "Doğrulamaya Hazırlık", aciklama: "Hesap dosyası ve kanıtlar gözden geçirilir; bağımsız doğrulama için eksikler kapatılır." },
    ],
    karsilastirma: {
      baslik: "ISO 14064-1 ile ISO 14067 arasındaki fark",
      aciklama: "Biri kuruluşun, diğeri tek bir ürünün karbon ayak izini hesaplar.",
      sutunlar: ["Konu", "ISO 14064-1", "ISO 14067"],
      satirlar: [
        ["Hesaplanan", "Kuruluşun toplam sera gazı emisyonları", "Bir ürünün yaşam döngüsü boyunca karbon ayak izi"],
        ["Sınır", "Kuruluş ve raporlama sınırları", "Beşikten kapıya veya beşikten mezara yaşam döngüsü"],
        ["Çıktı", "Kurumsal sera gazı envanteri ve raporu", "Ürün karbon ayak izi çalışma raporu"],
        ["Kullanım", "Sürdürülebilirlik raporu, azaltım hedefleri, TSRS", "Ürün beyanları, müşteri talepleri, SKDM ve ürün karşılaştırmaları"],
      ],
    },
    sss: [
      {
        soru: "Karbon ayak izi danışmanlığı nedir?",
        cevap:
          "Karbon ayak izi danışmanlığı, bir kuruluşun veya ürünün sera gazı emisyonlarını ISO 14064-1 veya ISO 14067 gibi uluslararası standartlara göre hesaplaması, raporlaması ve bağımsız doğrulamaya hazırlanması için aldığı uzman desteğidir. Danışmanlık; sınırların belirlenmesi, veri toplama, hesaplama, raporlama ve doğrulamaya hazırlık aşamalarını kapsar.",
      },
      {
        soru: "ISO 14064-1'de emisyon kategorileri nelerdir?",
        cevap:
          "ISO 14064-1 emisyonları altı kategoride ele alır: doğrudan emisyonlar, ithal edilen enerjiden kaynaklanan dolaylı emisyonlar, ulaşımdan kaynaklanan dolaylı emisyonlar, kuruluşun kullandığı ürünlerden kaynaklanan dolaylı emisyonlar, kuruluşun ürünlerinin kullanımıyla ilişkili dolaylı emisyonlar ve diğer kaynaklardan dolaylı emisyonlar.",
      },
      {
        soru: "Karbon ayak izi belgesi alınır mı?",
        cevap:
          "Karbon ayak izi için yönetim sistemi belgesi değil, doğrulama beyanı alınır. Kuruluşun hazırladığı sera gazı raporu, ISO 14064-3'e göre bağımsız bir doğrulama kuruluşu tarafından incelenir ve sonucunda doğrulama beyanı düzenlenir.",
      },
      {
        soru: "Kapsam 1, kapsam 2 ve kapsam 3 ne demektir?",
        cevap:
          "Bu terimler GHG Protokolü'nden gelir. Kapsam 1 kuruluşun kendi kaynaklarından doğrudan emisyonları, kapsam 2 satın alınan elektrik ve ısıdan kaynaklanan dolaylı emisyonları, kapsam 3 ise tedarik zinciri ve ürün kullanımı gibi diğer dolaylı emisyonları ifade eder. ISO 14064-1'in kategorileri bu yapıyla eşleştirilebilir.",
      },
      {
        soru: "Karbon ayak izi hesabı ne kadar sürer?",
        cevap:
          "Süre; tesis sayısına, kapsama alınan emisyon kategorilerine, özellikle tedarik zinciri verilerine erişime ve mevcut kayıtların düzenine göre değişir. Doğrudan emisyonlar ve enerji kaynaklı emisyonlar genellikle daha hızlı hesaplanır. Kesin süre, sınırlar ve veri durumu netleştikten sonra verilir.",
      },
      {
        soru: "Danışmanlık doğrulamanın olumlu sonuçlanmasını garanti eder mi?",
        cevap:
          "Hayır. Doğrulama kararını bağımsız doğrulama kuruluşu verir. Danışmanlığın sağladığı güvence, hesaplamaların ilgili standarda uygun yapılması ve raporun kanıtlarıyla birlikte doğrulamaya hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "skdm-cbam-danismanligi",
    kod: "SKDM (CBAM)",
    kategori: "Danışmanlık",
    baslik: "SKDM (CBAM) Danışmanlığı",
    seoTitle: "SKDM (CBAM) Danışmanlığı: Sınırda Karbon Düzenleme Mekanizması ve Emisyon Verisi",
    seoAciklama:
      "SKDM (CBAM) danışmanlığı nedir, ihracatçıyı nasıl etkiler? Kapsamdaki ürünler, gömülü emisyon hesabı, AB'li ithalatçıya veri sağlanması ve doğrulamaya hazırlık.",
    kisaAciklama:
      "AB'ye demir-çelik, alüminyum, çimento, gübre, hidrojen veya elektrik ihraç eden firmaların Sınırda Karbon Düzenleme Mekanizması (SKDM/CBAM) kapsamında gömülü emisyonlarını hesaplaması ve AB'li alıcılara doğru veri sunması için uzman danışmanlık.",
    ikon: "karbon",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["CBAM danışmanlığı", "SKDM danışmanlığı", "Sınırda Karbon Düzenleme Mekanizması danışmanlığı", "CBAM gömülü emisyon hesaplama"],
    hedefKitle: ["AB'ye demir-çelik ve alüminyum ürünleri ihraç eden üreticiler", "Çimento ve gübre üreticileri", "Bu ürünleri işleyerek ihraç eden alt sektör üreticileri", "AB'li ithalatçılara emisyon verisi sağlaması istenen tedarikçiler"],
    giris:
      "SKDM (CBAM) danışmanlığı, Avrupa Birliği'nin Sınırda Karbon Düzenleme Mekanizması kapsamındaki ürünleri AB'ye ihraç eden firmaların, bu ürünlerin üretiminden kaynaklanan gömülü emisyonları AB kurallarına göre hesaplaması, AB'li ithalatçıya doğru ve kanıtlanabilir veri sunması ve doğrulamaya hazırlanması için verilen uzman desteğidir. Mekanizma; demir-çelik, alüminyum, çimento, gübre, hidrojen ve elektrik sektörlerindeki belirli ürünleri ve bunların bazı türev ürünlerini kapsar.\n\n" +
      "Geçiş döneminin ardından 1 Ocak 2026 itibarıyla kesin dönem başlamıştır. Bu dönemde yükümlülük AB'deki ithalatçıya aittir; ancak ithalatçı, beyanında Türkiye'deki üreticinin tesis düzeyindeki gerçek emisyon verisine ihtiyaç duyar. Gerçek ve doğrulanmış veri sunulamadığında varsayılan değerler kullanılır ve bu genellikle ithalatçının maliyetini, dolayısıyla ihracatçının rekabet gücünü olumsuz etkiler.\n\n" +
      "DVN Cert çalışmalarında kapsamdaki ürünlerin gümrük tarife kodları belirlenir, tesis ve üretim prosesleri tanımlanır, doğrudan ve dolaylı emisyonlar ile öncül malzemelerin gömülü emisyonları AB metodolojisine göre hesaplanır, izleme planı ve veri kayıt düzeni kurulur, AB'li alıcıya iletilecek emisyon veri formu ve kanıt dosyası hazırlanır. Hesaplamalar [karbon ayak izi](/hizmetler/karbon-ayak-izi-danismanligi) ve [ISO 50001 enerji yönetimi](/hizmetler/iso-50001-danismanligi) çalışmalarıyla tutarlı tutulur.",
    faydalar: [
      "Kapsamdaki ürünlerin ve yükümlülüklerin net olarak belirlenmesi",
      "AB metodolojisine uygun, tesis düzeyinde gömülü emisyon hesabı",
      "Varsayılan değerler yerine gerçek veriyle AB'li alıcının maliyetinin düşürülmesi",
      "Doğrulamaya hazır izleme planı, kayıtlar ve kanıt dosyası",
      "AB'li müşterilerle güvenilir ve sürdürülebilir ticari ilişki",
      "Emisyon azaltım fırsatlarının ve karbon maliyetinin görünür hale gelmesi",
    ],
    surec: [
      { baslik: "Kapsam Tespiti", aciklama: "İhraç edilen ürünlerin gümrük tarife kodları incelenir; SKDM kapsamındaki ürünler ve tesisler belirlenir." },
      { baslik: "İzleme Planı", aciklama: "Üretim prosesleri, sistem sınırları, veri kaynakları ve ölçüm yöntemleri tanımlanır." },
      { baslik: "Emisyon Hesabı", aciklama: "Doğrudan, dolaylı ve öncül malzeme emisyonları hesaplanır; ürün başına gömülü emisyon bulunur." },
      { baslik: "Raporlama ve Doğrulamaya Hazırlık", aciklama: "AB'li alıcıya iletilecek veri formu ve kanıt dosyası hazırlanır; doğrulama için eksikler kapatılır." },
    ],
    karsilastirma: {
      baslik: "SKDM'de ithalatçı ve ihracatçının rolü",
      aciklama: "Yasal yükümlülük AB'deki ithalatçıya aittir; doğru verinin kaynağı ise üretici ihracatçıdır.",
      sutunlar: ["Konu", "AB'deki ithalatçı", "Türkiye'deki üretici ihracatçı"],
      satirlar: [
        ["Yasal yükümlülük", "Yetkili SKDM beyancısı olmak, beyan vermek ve sertifika teslim etmek", "Doğrudan yasal yükümlülüğü yoktur"],
        ["İhtiyaç", "Ürün başına doğru gömülü emisyon verisi", "Bu veriyi hesaplamak ve kanıtlamak"],
        ["Veri yoksa", "Varsayılan değerler kullanılır, maliyet artabilir", "Fiyat rekabetinde ve müşteri ilişkisinde dezavantaj"],
        ["Doğrulama", "Doğrulanmış veriyi beyanında kullanır", "Tesis verilerini doğrulamaya hazır tutar"],
      ],
    },
    sss: [
      {
        soru: "SKDM (CBAM) nedir?",
        cevap:
          "SKDM (Sınırda Karbon Düzenleme Mekanizması, İngilizce kısaltmasıyla CBAM), Avrupa Birliği'nin karbon yoğun belirli ürünlerin ithalatında, ürünün üretiminden kaynaklanan gömülü emisyonlar için karbon maliyeti uygulayan düzenlemesidir. Amacı, AB içindeki üreticilerle AB dışındaki üreticiler arasında karbon maliyeti açısından eşitlik sağlamak ve karbon kaçağını önlemektir.",
      },
      {
        soru: "SKDM hangi ürünleri kapsar?",
        cevap:
          "SKDM; demir-çelik, alüminyum, çimento, gübre, hidrojen ve elektrik sektörlerinde, AB düzenlemesinin ekinde gümrük tarife kodlarıyla listelenen ürünleri kapsar. Vida, cıvata ve bazı demir-çelik eşyalar gibi türev ürünler de listede yer alabilir. Ürünün kapsamda olup olmadığı tarife koduna göre belirlenir.",
      },
      {
        soru: "SKDM Türk ihracatçıyı nasıl etkiler?",
        cevap:
          "Yasal yükümlülük AB'deki ithalatçıya aittir; ancak ithalatçı, karbon maliyetini hesaplamak için üreticinin gerçek emisyon verisine ihtiyaç duyar. Veri sağlanamazsa varsayılan değerler kullanılır ve bu genellikle maliyeti artırır. Bu nedenle doğru ve doğrulanabilir emisyon verisi sunabilen ihracatçılar AB pazarında avantaj sağlar.",
      },
      {
        soru: "Gömülü emisyon nedir?",
        cevap:
          "Gömülü emisyon, bir ürünün üretimi sırasında ortaya çıkan sera gazı emisyonlarıdır. Tesisteki yakıt ve proses kaynaklı doğrudan emisyonları, belirli ürünlerde tüketilen elektrikten kaynaklanan dolaylı emisyonları ve üretimde kullanılan öncül malzemelerin emisyonlarını kapsar; ürün tonu başına ifade edilir.",
      },
      {
        soru: "SKDM emisyon verisinin doğrulanması gerekir mi?",
        cevap:
          "Kesin dönemde ithalatçının beyanında gerçek emisyonları kullanabilmesi için bu verilerin AB kurallarına göre yetkilendirilmiş bağımsız bir doğrulayıcı tarafından doğrulanması gerekir. Danışmanlık, izleme planı ve kayıtları bu doğrulamaya hazır hale getirir.",
      },
      {
        soru: "SKDM danışmanlığı kimler için gerekir?",
        cevap:
          "AB'ye kapsamdaki ürünleri doğrudan ihraç eden üreticiler, bu ürünleri AB'ye satan firmalara hammadde veya ara ürün tedarik eden üreticiler ve AB'li müşterisinden emisyon verisi talebi alan firmalar için gerekir. Kapsamın tespiti ilk adımdır.",
      },
    ],
  },
  {
    slug: "tsrs-surdurulebilirlik-raporlama-danismanligi",
    kod: "TSRS",
    kategori: "Danışmanlık",
    baslik: "TSRS Sürdürülebilirlik Raporlama Danışmanlığı",
    seoTitle: "TSRS Danışmanlığı: TSRS 1 ve TSRS 2 Sürdürülebilirlik Raporu Hazırlığı",
    seoAciklama:
      "TSRS danışmanlığı nedir, kimler için zorunlu? TSRS 1 genel şartlar ve TSRS 2 iklimle ilgili açıklamalar, risk ve fırsatlar, sera gazı emisyonları, rapor hazırlığı ve güvence denetimine hazırlık.",
    kisaAciklama:
      "Türkiye Sürdürülebilirlik Raporlama Standartları (TSRS 1 ve TSRS 2) kapsamında sürdürülebilirlik raporunuzu hazırlamanız ve sürdürülebilirlik güvence denetimine hazırlanmanız için uzman danışmanlık.",
    ikon: "analiz",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["TSRS danışmanlığı", "TSRS raporlama danışmanlığı", "Sürdürülebilirlik raporlama danışmanlığı", "TSRS 2 iklim raporlaması"],
    hedefKitle: ["KGK eşiklerine göre TSRS raporlamasına tabi şirketler", "Halka açık şirketler, bankalar ve finans kuruluşları", "TSRS raporlayan şirketlere tedarik yapan firmalar", "Gönüllü sürdürülebilirlik raporu hazırlayan şirketler"],
    giris:
      "TSRS sürdürülebilirlik raporlama danışmanlığı, bir şirketin Kamu Gözetimi, Muhasebe ve Denetim Standartları Kurumu (KGK) tarafından yayımlanan Türkiye Sürdürülebilirlik Raporlama Standartlarına uygun sürdürülebilirlik raporunu hazırlaması ve sürdürülebilirlik güvence denetimine hazırlanması için verilen uzman desteğidir. TSRS, uluslararası IFRS S1 ve IFRS S2 standartlarıyla uyumludur ve iki standarttan oluşur: genel şartları belirleyen TSRS 1 ve iklimle ilgili açıklamaları düzenleyen TSRS 2.\n\n" +
      "TSRS'nin odağı, sürdürülebilirlikle ilgili risk ve fırsatların şirketin finansal durumu, performansı ve nakit akışları üzerindeki etkisidir. Açıklamalar dört başlıkta yapılır: yönetişim, strateji, risk yönetimi ile metrikler ve hedefler. DVN Cert çalışmalarında iklimle ilgili fiziksel ve geçiş riskleri ile fırsatlar belirlenir, senaryo analizi ve iklim dayanıklılığı değerlendirmesi yapılır, kapsam 1, kapsam 2 ve kapsam 3 sera gazı emisyonları hesaplanır, hedefler ve göstergeler tanımlanır, rapor finansal tablolarla tutarlı biçimde yazılır.\n\n" +
      "Raporlama zorunluluğu KGK'nın belirlediği eşiklere ve şirket türüne göre belirlenir; kapsamdaki şirketlerin raporları bağımsız sürdürülebilirlik güvence denetimine tabidir. Raporlama yükümlülüğü olmayan şirketler de müşterilerinin veya finans kuruluşlarının talebi üzerine TSRS uyumlu veri sunmaya başlamıştır. Emisyon hesabı için [karbon ayak izi danışmanlığı](/hizmetler/karbon-ayak-izi-danismanligi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "TSRS 1 ve TSRS 2 şartlarına uygun, güvence denetimine hazır rapor",
      "İklimle ilgili risk ve fırsatların finansal etkileriyle birlikte değerlendirilmesi",
      "Kapsam 1, 2 ve 3 sera gazı emisyonlarının tutarlı hesabı",
      "Yönetim kurulunun sürdürülebilirlik gözetiminin yapılandırılması",
      "Finans kuruluşlarının ve yatırımcıların veri taleplerine hazır yanıt",
      "Yıldan yıla tekrarlanabilir veri toplama ve raporlama düzeni",
    ],
    surec: [
      { baslik: "Boşluk Analizi", aciklama: "Raporlama yükümlülüğü, mevcut veriler, yönetişim yapısı ve önceki raporlar TSRS şartlarıyla karşılaştırılır." },
      { baslik: "Risk ve Fırsatlar", aciklama: "Sürdürülebilirlik ve iklimle ilgili riskler ve fırsatlar belirlenir; senaryo analizi ve finansal etki değerlendirmesi yapılır." },
      { baslik: "Metrikler ve Emisyonlar", aciklama: "Sera gazı emisyonları ve diğer göstergeler hesaplanır; hedefler tanımlanır, veri toplama düzeni kurulur." },
      { baslik: "Rapor ve Güvence Hazırlığı", aciklama: "Rapor yazılır, finansal tablolarla tutarlılığı kontrol edilir; güvence denetimi için kanıt dosyası hazırlanır." },
    ],
    karsilastirma: {
      baslik: "TSRS 1 ile TSRS 2 arasındaki fark",
      aciklama: "İki standart birlikte uygulanır; TSRS 1 çerçeveyi, TSRS 2 iklim açıklamalarını belirler.",
      sutunlar: ["Konu", "TSRS 1", "TSRS 2"],
      satirlar: [
        ["Kapsam", "Sürdürülebilirlikle ilgili tüm risk ve fırsatlar", "İklimle ilgili risk ve fırsatlar"],
        ["İçerik", "Genel şartlar, önemlilik, raporun yapısı ve sunumu", "Fiziksel ve geçiş riskleri, senaryo analizi, sera gazı emisyonları"],
        ["Uluslararası karşılığı", "IFRS S1", "IFRS S2"],
        ["Temel çıktı", "Raporun çerçevesi ve genel açıklamalar", "İklim açıklamaları ve kapsam 1, 2, 3 emisyonları"],
      ],
    },
    sss: [
      {
        soru: "TSRS nedir?",
        cevap:
          "TSRS (Türkiye Sürdürülebilirlik Raporlama Standartları), Kamu Gözetimi, Muhasebe ve Denetim Standartları Kurumu tarafından yayımlanan ve uluslararası IFRS S1 ve IFRS S2 standartlarıyla uyumlu sürdürülebilirlik raporlama standartlarıdır. TSRS 1 genel şartları, TSRS 2 ise iklimle ilgili açıklamaları düzenler.",
      },
      {
        soru: "TSRS raporlaması kimler için zorunludur?",
        cevap:
          "Zorunluluk, KGK'nın yayımladığı kararlarla belirlenir. Aktif toplamı, net satış hasılatı ve çalışan sayısı gibi büyüklük eşiklerini aşan şirketler ile halka açık şirketler, bankalar ve bazı finans kuruluşları kapsamdadır. Eşikler ve uygulama takvimi KGK tarafından güncellenebildiği için şirketin kapsamda olup olmadığı güncel karara göre değerlendirilmelidir.",
      },
      {
        soru: "TSRS'de finansal önemlilik ne demektir?",
        cevap:
          "TSRS, sürdürülebilirlik konularını şirketin finansal durumu, performansı, nakit akışları, finansmana erişimi ve sermaye maliyeti üzerindeki etkisi açısından ele alır. Bir bilgi, yatırımcıların ve kredi verenlerin kararlarını etkileyebilecekse önemli kabul edilir ve raporda açıklanır.",
      },
      {
        soru: "TSRS raporu denetlenir mi?",
        cevap:
          "Evet. Zorunlu kapsamdaki şirketlerin sürdürülebilirlik raporları, KGK düzenlemelerine göre yetkilendirilmiş bağımsız denetçiler tarafından sürdürülebilirlik güvence denetimine tabidir. Danışmanlık, raporu ve kanıt dosyasını bu denetime hazır hale getirir.",
      },
      {
        soru: "Kapsam 3 emisyonlarını raporlamak zorunlu mu?",
        cevap:
          "TSRS 2, kapsam 1 ve kapsam 2'nin yanında kapsam 3 emisyonlarının da açıklanmasını ister; ancak ilk raporlama dönemleri için geçiş kolaylıkları tanınmıştır. Uygulanacak geçiş hükümleri KGK düzenlemelerine göre değerlendirilir.",
      },
      {
        soru: "Raporlama yükümlülüğü olmayan şirket TSRS danışmanlığı alır mı?",
        cevap:
          "Evet. TSRS raporlayan büyük şirketler kapsam 3 emisyonları için tedarikçilerinden veri ister; bankalar da kredi süreçlerinde sürdürülebilirlik verisi talep eder. Bu taleplere hazırlanmak isteyen şirketler gönüllü olarak TSRS uyumlu raporlama yapabilir.",
      },
    ],
  },
  {
    slug: "as9100-danismanligi",
    kod: "AS9100",
    kategori: "Danışmanlık",
    baslik: "AS9100 Danışmanlığı",
    seoTitle: "AS9100 Danışmanlığı: Havacılık, Uzay ve Savunma Kalite Yönetim Sistemi",
    seoAciklama:
      "AS9100 danışmanlığı nedir, kimler için gerekir? Havacılık, uzay ve savunma sanayisinde kalite yönetim sistemi, konfigürasyon yönetimi, ilk parça muayenesi, sahte parça önleme ve belgelendirme denetimine hazırlık.",
    kisaAciklama:
      "Havacılık, uzay ve savunma tedarik zincirindeki kuruluşların kalite yönetim sistemini AS9100 şartlarına göre kurması ve belgelendirme denetimine hazırlanması için uzman danışmanlık.",
    ikon: "kalite",
    guncellenme: "2026-12-22",
    alternatifAdlar: ["AS9100 danışmanlık", "AS9100D danışmanlığı", "Havacılık kalite yönetim sistemi danışmanlığı", "Savunma sanayi kalite yönetim sistemi danışmanlığı"],
    hedefKitle: ["Havacılık ve savunma sanayisine parça üreten firmalar", "Talaşlı imalat, kaplama, ısıl işlem ve kompozit üreticileri", "Ana yüklenicilerin tedarikçi olma şartı istediği firmalar", "Havacılık tasarım ve mühendislik firmaları"],
    giris:
      "AS9100 danışmanlığı, havacılık, uzay ve savunma tedarik zincirindeki bir kuruluşun kalite yönetim sistemini AS9100 standardının şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için verilen uzman desteğidir. AS9100, ISO 9001'in tüm şartlarını içerir ve bunlara sektörün ürün güvenliği ve güvenilirlik beklentilerinden doğan ek şartları ekler.\n\n" +
      "DVN Cert çalışmalarında havacılık müşterilerinin denetimde baktığı konulara odaklanılır: operasyonel risk yönetimi, konfigürasyon yönetimi, ürün güvenliği, sahte veya şüpheli parçaların önlenmesi, yabancı madde hasarının (FOD) önlenmesi, AS9102'ye göre ilk parça muayenesi, özel proseslerin kontrolü, zamanında teslimat ve ürün uygunluğu performansının izlenmesi, insan faktörleri ve dış tedarikçilerin kontrolü. Müşteri ve ana yüklenici şartları sisteme yerleştirilir.\n\n" +
      "AS9100 belgesi, Uluslararası Havacılık Kalite Grubu (IAQG) şeması kapsamında tanınan bağımsız belgelendirme kuruluşlarınca yürütülen denetimle alınır ve belgelendirilmiş kuruluşlar sektörün ortak veritabanında (OASIS) yer alır. Otomotiv sektöründe benzer bir yapı için [IATF 16949 danışmanlığı](/hizmetler/iatf-16949-danismanligi), temel kalite yönetim sistemi için [ISO 9001 danışmanlığı](/hizmetler/iso-9001-danismanligi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Havacılık ve savunma ana yüklenicilerinin tedarikçi şartlarına uyum",
      "Konfigürasyon yönetimi ve izlenebilirlikle kontrol altında ürün",
      "Sahte parça ve yabancı madde hasarı risklerinin önlenmesi",
      "AS9102'ye uygun ilk parça muayenesi düzeni",
      "Zamanında teslimat ve ürün uygunluğu performansının ölçülmesi",
      "Özel proseslerde ve dış tedarikçilerde güçlendirilmiş kontrol",
    ],
    surec: [
      { baslik: "Boşluk Analizi", aciklama: "Mevcut sistem; AS9100, ISO 9001 ve müşteri şartlarıyla karşılaştırılır; eksikler ve iş planı çıkarılır." },
      { baslik: "Sistem Kurulumu", aciklama: "Operasyonel risk, konfigürasyon yönetimi, ürün güvenliği, sahte parça, FOD ve ilk parça muayenesi süreçleri oluşturulur." },
      { baslik: "Uygulama ve Eğitim", aciklama: "Sistem sahada çalıştırılır; ekiplere AS9100 ve iç tetkik eğitimleri verilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Süreç bazlı iç tetkik, performans değerlendirmesi ve yönetimin gözden geçirmesi tamamlanır." },
    ],
    karsilastirma: {
      baslik: "AS9100 ile ISO 9001 arasındaki fark",
      aciklama: "AS9100, ISO 9001'in yerine geçmez; ISO 9001 şartlarının üzerine havacılık, uzay ve savunmaya özgü şartlar ekler.",
      sutunlar: ["Konu", "ISO 9001", "AS9100"],
      satirlar: [
        ["Kapsam", "Her sektördeki kuruluş", "Havacılık, uzay ve savunma tedarik zinciri"],
        ["Ek şartlar", "Yok", "Ürün güvenliği, konfigürasyon yönetimi, sahte parça, FOD, ilk parça muayenesi"],
        ["Performans", "Kuruluşun belirlediği göstergeler", "Zamanında teslimat ve ürün uygunluğu zorunlu izlenir"],
        ["Belgelendirme", "Bağımsız belgelendirme kuruluşu", "IAQG şeması kapsamında tanınan belgelendirme kuruluşu"],
        ["Kayıt", "Belgelendirme kuruluşunun kaydı", "Sektör veritabanı OASIS"],
      ],
    },
    sss: [
      {
        soru: "AS9100 danışmanlığı nedir?",
        cevap:
          "AS9100 danışmanlığı, havacılık, uzay ve savunma tedarik zincirindeki bir kuruluşun kalite yönetim sistemini AS9100 standardının şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışmanlık; boşluk analizi, sektöre özgü süreçlerin kurulması, eğitim ve iç tetkik çalışmalarını kapsar.",
      },
      {
        soru: "AS9100 kimler için gereklidir?",
        cevap:
          "AS9100; havacılık, uzay ve savunma sanayisi için parça, malzeme, montaj veya hizmet sağlayan üreticiler, özel proses firmaları ve tasarım kuruluşları için gereklidir. Pek çok ana yüklenici, tedarikçisinden AS9100 belgesini tedarikçi olma şartı olarak ister.",
      },
      {
        soru: "AS9100, AS9110 ve AS9120 arasındaki fark nedir?",
        cevap:
          "AS9100 üretim ve tasarım yapan kuruluşlar için, AS9110 havacılık bakım kuruluşları için, AS9120 ise havacılık parçalarının distribütörleri ve stokistleri için hazırlanmış kalite yönetim sistemi standartlarıdır. Üçü de ISO 9001 temellidir.",
      },
      {
        soru: "İlk parça muayenesi (FAI) nedir?",
        cevap:
          "İlk parça muayenesi, yeni bir ürünün veya üretim sürecinde önemli bir değişikliğin ardından üretilen ilk parçanın tüm tasarım ve mühendislik şartlarını karşıladığının belgelenmesidir. Havacılık sektöründe AS9102 standardına göre yapılır ve kayıt altına alınır.",
      },
      {
        soru: "AS9100 danışmanlığı ne kadar sürer?",
        cevap:
          "Süre; ürün ve proses çeşitliliğine, özel proseslere, müşteri şartlarına ve mevcut kalite sisteminin olgunluğuna göre değişir. ISO 9001 belgesi olan bir kuruluşta çalışma sektöre özgü şartlara odaklandığı için daha kısa sürer. Kesin süre, boşluk analizinden sonra verilir.",
      },
      {
        soru: "Danışmanlık AS9100 belgesi alınmasını garanti eder mi?",
        cevap:
          "Hayır. Belgelendirme kararını, denetimi yapan ve IAQG şeması kapsamında tanınan bağımsız belgelendirme kuruluşu verir. Danışmanlığın sağladığı güvence, sistemin AS9100 şartlarına uygun kurulması ve denetime hazır hale gelmesidir.",
      },
    ],
  },
  {
    slug: "ce-belgesi-danismanligi",
    kod: "CE İşareti",
    kategori: "Ürün Belgelendirme",
    baslik: "CE Belgesi Danışmanlığı",
    seoTitle: "CE Belgesi Danışmanlığı: CE İşareti, Teknik Dosya ve Risk Değerlendirmesi",
    seoAciklama: "CE belgesi nedir, hangi ürünler için zorunlu? Yönetmelik tespiti, risk değerlendirmesi, teknik dosya, AB uygunluk beyanı ve onaylanmış kuruluş süreci.",
    kisaAciklama: "Ürününüzün hangi yönetmeliğe girdiğini belirlemeniz, risk değerlendirmesini ve teknik dosyasını hazırlamanız, AB uygunluk beyanını düzenleyip CE işaretini doğru şekilde iliştirmeniz için uzman danışmanlık.",
    ikon: "uyum",
    guncellenme: "2026-12-23",
    alternatifAdlar: ["CE danışmanlığı", "CE işareti danışmanlığı", "CE teknik dosya hazırlama", "CE belgelendirme danışmanlığı"],
    hedefKitle: ["Makine ve ekipman üreticileri", "Elektrikli ve elektronik ürün üreticileri", "Ürünlerini AB'ye ihraç eden firmalar", "CE işaretli ürün ithal eden firmalar"],
    giris: "CE belgesi danışmanlığı, bir ürünün tabi olduğu teknik mevzuatın belirlenmesi, risk değerlendirmesinin ve teknik dosyasının hazırlanması, AB uygunluk beyanının düzenlenmesi ve CE işaretinin kurallara uygun iliştirilmesi için üreticiye verilen uzman desteğidir. CE işareti, ürünün ilgili mevzuatın güvenlik, sağlık ve çevre şartlarını karşıladığını gösterir; ürünü piyasaya arz eden üretici bu uygunluğun sorumluluğunu üstlenir.\n\nPiyasada \"CE belgesi\" denilen şey çoğu zaman tek bir belge değildir. Uygunluğun temelini teknik dosya ve üreticinin imzaladığı AB uygunluk beyanı oluşturur. Bazı ürün gruplarında bunlara, ilgili mevzuat kapsamında yetkilendirilmiş bir onaylanmış kuruluşun değerlendirmesi ve düzenlediği belge de eklenir. Bu nedenle ilk adım, ürünün hangi yönetmeliğe girdiğini ve hangi uygunluk değerlendirme yolunun geçerli olduğunu doğru belirlemektir.\n\nMakine üreticileri için önemli bir değişiklik var: 16 Ekim 2026'da Resmî Gazete'de yayımlanan [Makine Emniyeti Yönetmeliği (2023/1230/AB)](https://www.resmigazete.gov.tr/eskiler/2026/10/20261016-12.htm), 20 Ocak 2027'de 2006/42/AT sayılı eski yönetmeliğin yerini alıyor. Bu tarihten önce eski yönetmeliğe uygun olarak piyasaya arz edilmiş makineler piyasada bulundurulmaya devam edebilir; sonrasında arz edilecek makinelerin teknik dosyası ve uygunluk beyanı yeni yönetmeliğe göre hazırlanmalıdır.\n\nDVN Cert çalışmalarında ürün ve kullanım amacı incelenir, geçerli yönetmelikler ile uyumlaştırılmış standartlar belirlenir, risk değerlendirmesi yapılır, gerekli testler planlanır ve teknik dosya oluşturulur. Onaylanmış kuruluş gereken ürünlerde başvuru dosyası hazırlanır ve değerlendirme sürecinde üreticiye destek verilir. Seri üretimde uygunluğun korunması için çalışma [ISO 9001 kalite yönetim sistemi](/hizmetler/iso-9001-danismanligi), tıbbi cihazlarda ise [ISO 13485](/hizmetler/iso-13485-danismanligi) ile birlikte yürütülebilir.\n\nAB dışı pazarlar için [UKCA işareti danışmanlığı](/hizmetler/ukca-isareti-danismanligi) ve [EAC belgesi danışmanlığı](/hizmetler/eac-belgesi-danismanligi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Ürünün tabi olduğu yönetmeliklerin ve standartların baştan doğru belirlenmesi",
      "Piyasa gözetimi ve denetiminde sunulabilecek eksiksiz bir teknik dosya",
      "Tasarım aşamasında görülen riskler sayesinde sonradan yapılacak değişikliklerin azalması",
      "Gereksiz test ve onaylanmış kuruluş başvurularından kaçınma",
      "Makinelerde 20 Ocak 2027'de uygulanmaya başlayacak yeni yönetmeliğe hazırlık",
      "AB'li alıcıların istediği uygunluk beyanı, kılavuz ve etiket bilgilerinin hazır olması",
    ],
    surec: [
      {
        baslik: "Mevzuat Tespiti",
        aciklama: "Ürün, kullanım amacı ve hedef pazar incelenir; geçerli yönetmelikler, standartlar ve uygunluk değerlendirme yolu belirlenir.",
      },
      {
        baslik: "Risk Değerlendirmesi ve Testler",
        aciklama: "Tehlikeler ve alınacak önlemler belirlenir; gerekli testler planlanır, sonuçlar değerlendirilir.",
      },
      {
        baslik: "Teknik Dosya",
        aciklama: "Çizimler, hesaplar, test raporları, risk değerlendirmesi, kullanım kılavuzu ve etiket bilgileri tek dosyada toplanır.",
      },
      {
        baslik: "Uygunluk Beyanı ve CE İşareti",
        aciklama: "Gerekiyorsa onaylanmış kuruluş süreci tamamlanır; AB uygunluk beyanı düzenlenir ve CE işareti ürüne iliştirilir.",
      },
    ],
    altKartlar: {
      etiket: "CE MEVZUATI",
      baslik: "Ürününüz hangi direktif veya yönetmeliğe giriyor?",
      aciklama: "Her mevzuatın kapsamı, uygunluk değerlendirme yolu ve teknik dosya şartları ayrı sayfada anlatılıyor.",
      kartlar: ceKartlari,
    },
    karsilastirma: {
      baslik: "Hangi ürünlerde CE işareti gerekir, onaylanmış kuruluş ne zaman devreye girer?",
      aciklama: "Tablo sık karşılaşılan ürün gruplarını özetler. Bir ürün aynı anda birden fazla yönetmeliğe girebilir; kesin yol, ürünün özelliklerine göre belirlenir.",
      sutunlar: ["Ürün grubu", "İlgili AB mevzuatı", "Onaylanmış kuruluş gerekir mi?"],
      satirlar: [
        ["Makineler", "2006/42/AT; 20 Ocak 2027'den itibaren 2023/1230/AB", "Makinelerin çoğunda hayır; yönetmelik ekinde sayılan yüksek riskli gruplarda gerekebilir"],
        ["Alçak gerilimli elektrikli ürünler", "2014/35/AB", "Hayır, üretici kendi değerlendirmesini yapar"],
        ["Elektromanyetik uyumluluk (EMC)", "2014/30/AB", "Zorunlu değildir, üretici isterse başvurabilir"],
        ["Telsiz ve kablosuz ürünler", "2014/53/AB", "İlgili uyumlaştırılmış standartlar tam uygulanmadığında gerekebilir"],
        ["Kişisel koruyucu donanımlar", "(AB) 2016/425", "Kategori I için hayır, Kategori II ve III için evet"],
        ["Basınçlı ekipmanlar", "2014/68/AB", "Kategori I için hayır, Kategori II, III ve IV için evet"],
        ["Gaz yakan cihazlar", "(AB) 2016/426", "Evet"],
        ["Tıbbi cihazlar", "(AB) 2017/745", "Sınıf I cihazların çoğu dışında evet"],
        ["Oyuncaklar", "2009/48/AT", "Uyumlaştırılmış standartlar tam uygulanmadığında evet"],
        ["Asansörler", "2014/33/AB", "Evet"],
        ["Patlayıcı ortam ekipmanı (ATEX)", "2014/34/AB", "Kategori 1 için evet; Kategori 2 için ekipman türüne göre değişir; Kategori 3 için hayır"],
        ["Yapı malzemeleri", "305/2011/AB; AB'de aşamalı olarak (AB) 2024/3110", "Sistem 1+, 1, 2+ ve 3 için evet, Sistem 4 için hayır"],
      ],
    },
    sss: [
      { soru: "CE belgesi İngiltere ve Rusya'da geçerli mi?", cevap: "Birleşik Krallık birçok ürün grubunda CE işaretini kabul eder; alternatif olarak UKCA işareti kullanılabilir. Rusya ve Kazakistan'ın da üyesi olduğu Avrasya Ekonomik Birliği ise CE işaretini kabul etmez, EAC belgesi ister." },
      {
        soru: "CE belgesi nedir?",
        cevap: "CE belgesi, ürünün ilgili teknik mevzuata uygunluğunu gösteren belgeler için kullanılan yaygın addır. Resmî karşılığı, üreticinin düzenlediği AB uygunluk beyanıdır ve bu beyan teknik dosyaya dayanır. Mevzuatın üçüncü taraf değerlendirmesi istediği ürünlerde, onaylanmış kuruluşun düzenlediği belge de gerekir.",
      },
      {
        soru: "CE işareti hangi ürünler için zorunludur?",
        cevap: "CE işareti, yalnızca CE işaretlemesi öngören bir teknik mevzuatın kapsamındaki ürünler için zorunludur. Makineler, elektrikli ve elektronik ürünler, kişisel koruyucu donanımlar, basınçlı ekipmanlar, gaz yakan cihazlar, tıbbi cihazlar, oyuncaklar ve piller başlıca örneklerdir. Kapsam dışındaki bir ürüne CE işareti konulması yasaktır.",
      },
      {
        soru: "CE teknik dosyasında neler bulunur?",
        cevap: "Teknik dosyada genel olarak ürün tanımı, tasarım ve imalat çizimleri, risk değerlendirmesi, uygulanan standartların listesi, hesaplar ve test raporları, kullanım kılavuzu, etiket bilgileri ve AB uygunluk beyanı bulunur. Ayrıntılı içerik, ürünün tabi olduğu yönetmelikte belirlenir.",
      },
      {
        soru: "Üretici CE işaretini kendisi koyabilir mi?",
        cevap: "Evet. Mevzuatın onaylanmış kuruluş zorunluluğu getirmediği ürünlerde üretici uygunluk değerlendirmesini kendisi yapar, teknik dosyayı hazırlar, AB uygunluk beyanını imzalar ve CE işaretini iliştirir. Onaylanmış kuruluş gereken ürünlerde işaret, değerlendirme olumlu tamamlandıktan sonra konulur.",
      },
      {
        soru: "CE belgesinin geçerlilik süresi var mı?",
        cevap: "AB uygunluk beyanının genel bir bitiş tarihi yoktur; ürün, mevzuat veya uygulanan standartlar değiştiğinde güncellenmesi gerekir. Onaylanmış kuruluşların düzenlediği belgelerde ise süre belirtilebilir. Teknik dosya ve uygunluk beyanı, ilgili yönetmelik farklı bir süre öngörmüyorsa ürünün piyasaya arzından itibaren on yıl saklanır.",
      },
      {
        soru: "Makineler için yeni yönetmelik ne zaman uygulanacak?",
        cevap: "Makine Emniyeti Yönetmeliği (2023/1230/AB) 16 Ekim 2026'da yayımlandı ve temel hükümleri 20 Ocak 2027'de yürürlüğe girecek. Bu tarihten önce eski yönetmeliğe uygun olarak piyasaya arz edilmiş ürünler piyasada bulundurulmaya devam edebilir. Bu tarihten sonra arz edilecek makinelerin yeni yönetmeliğe uygun olması gerekir.",
      },
      {
        soru: "CE işareti ürüne nasıl konulur?",
        cevap: "CE işareti ürüne görünür, okunaklı ve silinmez biçimde, ürün piyasaya arz edilmeden önce konulur. İlgili mevzuatta farklı bir hüküm yoksa yüksekliği en az 5 mm olmalıdır. Mevzuat gerektiriyorsa onaylanmış kuruluşun kimlik numarası da işaretin yanında yer alır.",
      },
      {
        soru: "CE belgesi danışmanlığının maliyeti ve süresi neye bağlıdır?",
        cevap: "Maliyet ve süre; ürünün tabi olduğu yönetmelik sayısına, risk düzeyine, gereken testlere, mevcut teknik dokümanların durumuna ve onaylanmış kuruluş gerekip gerekmediğine bağlıdır. Ürün bilgileri incelendikten sonra kapsam ve iş planı netleştirilir.",
      },
    ],
  },
  // CE direktif ve yönetmelik sayfaları (lib/hizmetler-ce.ts)
  ...ceHizmetleri,
  // Gıda, tekstil, sosyal uygunluk ve orman ürünleri programları (lib/hizmetler-uluslararasi.ts)
  ...uluslararasiHizmetler,
  {
    slug: "sistem-belgelendirme",
    kategori: "Sistem Belgelendirme",
    baslik: "Sistem Belgelendirme",
    seoTitle: "Sistem Belgelendirme: ISO 9001, 27001, 22000 ve Diğerleri",
    seoAciklama: "ISO belgelendirme hangi standartları kapsar? Kalite, çevre, bilgi güvenliği, gıda ve uyum sistemleri ile karbon ve su ayak izi doğrulaması, süreç ve karşılaştırma tablosu.",
    kisaAciklama:
      "Kalite, çevre, iş güvenliği, enerji, bilgi güvenliği, gıda ve uyum sistemlerinde belgelendirme; karbon ve su ayak izinde doğrulama.",
    ikon: "sistem",
    gorsel: "/gorseller/hizmetler/sistem-belgelendirme.webp",
    giris:
      "DVN Cert olarak tarafsız ve profesyonel belgelendirme çözümleri sunuyoruz. Deneyimli denetçi kadromuzla yönetim sistemi belgelendirme süreçlerinizi şeffaf ve etkin bir şekilde yönetiyoruz.\n\n" +
      "Kalite, çevre, iş sağlığı ve güvenliği, enerji, bilgi güvenliği, gıda güvenliği, tıbbi cihaz, iş sürekliliği ve uyum alanlarındaki yönetim sistemi standartlarında, kuruluşunuzun uluslararası standartlara uyumunu bağımsızlık ve gizlilik ilkeleriyle değerlendiriyoruz. Kurumsal karbon ayak izi, ürün karbon ayak izi ve su ayak izi çalışmaları ise yönetim sistemi belgesiyle değil, doğrulama beyanıyla sonuçlanır.",
    faydalar: [
      "Farklı yönetim sistemi standartları için tek başvuru noktası",
      "Uluslararası standartlara göre düzenlenen sertifikalar",
      "Tarafsız, bağımsız ve gizlilik esaslı süreç",
      "Deneyimli denetçi kadrosu",
      "Şeffaf ve izlenebilir denetim adımları",
    ],
    surec: isoSurec,
    altStandartlar: ["iso-9001", "iso-14001", "iso-45001", "iso-50001", ...belgelendirmeSluglari],
    karsilastirma: {
      baslik: "Hangi ihtiyaç için hangi standart uygundur?",
      sutunlar: ["İhtiyaç", "Standart", "Sonuç"],
      satirlar: [
        ["Kalite, çevre, iş güvenliği, enerji", "ISO 9001, ISO 14001, ISO 45001, ISO 50001", "Yönetim sistemi belgesi"],
        ["Bilgi güvenliği ve kişisel veriler", "ISO 27001, ISO 27701", "Yönetim sistemi belgesi"],
        ["Bulut hizmetleri", "ISO 27017, ISO 27018", "ISO 27001 ile birlikte değerlendirme"],
        ["BT hizmetleri ve yapay zekâ", "ISO 20000-1, ISO 42001", "Yönetim sistemi belgesi"],
        ["İş sürekliliği", "ISO 22301", "Yönetim sistemi belgesi"],
        ["Gıda ve tıbbi cihaz", "ISO 22000, ISO 13485", "Yönetim sistemi belgesi"],
        ["Rüşvetle mücadele ve uyum", "ISO 37001, ISO 37301", "Yönetim sistemi belgesi"],
        ["Müşteri şikâyetleri", "ISO 10002", "Kılavuza göre değerlendirme"],
        ["Karbon ayak izi", "ISO 14064-1, ISO 14067", "Doğrulama beyanı"],
        ["Su ayak izi", "ISO 14046", "Doğrulama beyanı"],
      ],
    },
    sss: [
      {
        soru: "Sistem belgelendirmesi hangi standartları kapsıyor?",
        cevap:
          "Kalite (ISO 9001), çevre (ISO 14001), iş sağlığı ve güvenliği (ISO 45001), enerji (ISO 50001), bilgi güvenliği (ISO 27001 ve ISO 27701), BT hizmetleri (ISO 20000-1), yapay zekâ (ISO 42001), iş sürekliliği (ISO 22301), gıda güvenliği (ISO 22000), tıbbi cihaz (ISO 13485), rüşvetle mücadele (ISO 37001) ve uyum (ISO 37301) standartlarını kapsar. Karbon ve su ayak izi için doğrulama yapılır.",
      },
      {
        soru: "Birden fazla standardı tek denetimde birlikte belgelendirebilir miyiz?",
        cevap:
          "Evet. Standartların ortak üst yapısı (Annex SL) sayesinde birden fazla yönetim sistemi, tek bir entegre denetim programıyla birlikte belgelendirilebilir. Bu yaklaşım denetim süresini ve maliyetini azaltır, doküman ve süreç yönetimini kolaylaştırır.",
      },
      {
        soru: "Belgelendirme süreci hangi aşamalardan oluşur?",
        cevap:
          "Süreç; başvuru ve sözleşme, Aşama 1 (doküman ve hazırlık incelemesi), Aşama 2 (yerinde belgelendirme denetimi) ve tetkik ekibinden bağımsız bir belgelendirme kararı adımlarından oluşur. Olumlu karar sonrası uluslararası geçerli sertifikanız düzenlenir.",
      },
      {
        soru: "Sistem belgesi kaç yıl geçerlidir?",
        cevap:
          "Sertifikanın geçerlilik süresi 3 yıldır. Bu süre boyunca her yıl bir gözetim denetimi yapılır; üçüncü yılın sonunda yeniden belgelendirme denetimiyle belge yenilenir.",
      },
    ],
  },
  {
    slug: "iso-9001",
    kod: "ISO 9001:2026",
    kategori: "Sistem Belgelendirme",
    baslik: "ISO 9001 Kalite Yönetim Sistemi",
    kisaAciklama:
      "Müşteri memnuniyeti ve süreç verimliliğini esas alan, dünyada en yaygın kalite yönetim sistemi standardı.",
    ikon: "kalite",
    giris:
      "ISO 9001; işletmelerin müşteri memnuniyetini artırmak, süreçlerini iyileştirmek ve uluslararası kabul görmüş kalite standartlarına uyum sağlamak amacıyla uyguladığı en yaygın kalite yönetim sistemi standardıdır.\n\n" +
      "Müşteri odaklılık, liderlik, çalışan katılımı, süreç yaklaşımı, sürekli iyileştirme ve kanıta dayalı karar verme ilkeleri üzerine kuruludur. Belgelendirme sürecinde kuruluşun kalite yönetim sistemi; tarafsızlık, bağımsızlık ve gizlilik ilkeleriyle standardın gerekliliklerine göre değerlendirilir.",
    faydalar: [
      "Müşteri memnuniyetini artırma ve şikayetleri azaltma",
      "Süreçleri standartlaştırarak verimlilik sağlama",
      "Sürekli iyileştirme kültürünü geliştirme",
      "Ulusal ve uluslararası pazarda güvenilirlik kazanma",
      "Riskleri proaktif şekilde yönetme",
    ],
    surec: isoSurec,
  },
  {
    slug: "iso-14001",
    kod: "ISO 14001:2026",
    kategori: "Sistem Belgelendirme",
    baslik: "ISO 14001 Çevre Yönetim Sistemi",
    kisaAciklama:
      "Çevresel etkileri sistematik biçimde yöneten ve yasal uyumu güvence altına alan çevre yönetim sistemi standardı.",
    ikon: "cevre",
    giris:
      "ISO 14001; kuruluşların çevresel etkilerini sistematik şekilde yönetmesini, yasal gerekliliklere uyum sağlamasını ve çevre performansını sürekli iyileştirmesini hedefleyen uluslararası bir standarttır.\n\n" +
      "Temel amaç; doğal kaynak kullanımını optimize etmek, atıkları azaltmak ve kirliliği önlemektir. Bu sayede kuruluşlar çevresel sorumluluklarını yerine getirirken operasyonel maliyetlerini de düşürebilir.",
    faydalar: [
      "Çevresel riskleri azaltma ve yönetme",
      "Yasal mevzuata uyum sağlama",
      "Kaynak verimliliği ile maliyetleri düşürme",
      "Müşteri ve paydaşlar nezdinde güvenilirlik kazanma",
      "Sürdürülebilir kalkınma hedeflerine katkı",
    ],
    surec: isoSurec,
  },
  {
    slug: "iso-45001",
    kod: "ISO 45001:2018",
    kategori: "Sistem Belgelendirme",
    baslik: "ISO 45001 İş Sağlığı ve Güvenliği Yönetim Sistemi",
    kisaAciklama:
      "Çalışan sağlığı ve güvenliğini koruyan, iş kazaları ve meslek hastalıklarını önlemeye yönelik İSG yönetim sistemi standardı.",
    ikon: "isg",
    giris:
      "ISO 45001; kuruluşların çalışan sağlığı ve güvenliğini korumak, iş kazalarını ve meslek hastalıklarını önlemek, güvenli bir çalışma ortamı oluşturmak amacıyla uyguladığı uluslararası yönetim sistemi standardıdır.\n\n" +
      "Risk temelli düşünme, tehlikelerin ortadan kaldırılması, yasal uyum ve sürekli iyileştirme prensipleri üzerine kuruludur. Çalışan katılımını esas alarak güvenlik kültürünü güçlendirir.",
    faydalar: [
      "İş kazalarını ve meslek hastalıklarını azaltma",
      "Çalışanların güvenliğini ve motivasyonunu artırma",
      "Yasal mevzuata uyumu sağlama",
      "Kurumsal itibarı ve paydaş güvenini güçlendirme",
      "İş gücü kayıplarını ve buna bağlı maliyetleri azaltma",
    ],
    surec: isoSurec,
  },
  {
    slug: "iso-50001",
    kod: "ISO 50001:2018",
    kategori: "Sistem Belgelendirme",
    baslik: "ISO 50001 Enerji Yönetim Sistemi",
    kisaAciklama:
      "Enerji verimliliğini artıran, tüketimi ve karbon salımını azaltan enerji yönetim sistemi standardı.",
    ikon: "enerji",
    giris:
      "ISO 50001; işletmelere enerji verimliliği, enerji tasarrufu ve karbon ayak izinin azaltılması konularında yol gösteren uluslararası bir yönetim sistemi standardıdır.\n\n" +
      "Sistematik bir enerji yönetimi yaklaşımıyla enerji performansının sürekli iyileştirilmesini hedefler; bu da hem maliyet kontrolü hem de sürdürülebilirlik açısından önemli kazanımlar sağlar.",
    faydalar: [
      "Enerji tüketimini ve maliyetleri azaltma",
      "Enerji verimliliğini artırma",
      "Karbon salımını ve çevresel etkileri azaltma",
      "Yasal ve diğer enerji ile ilgili gerekliliklere uyum sağlama",
      "Kurumsal sürdürülebilirlik hedeflerine katkıda bulunma",
    ],
    surec: isoSurec,
  },
  // ISO 27001 ailesi, süreklilik, gıda, uyum, karbon ve su ayak izi (lib/hizmetler-belgelendirme.ts)
  ...belgelendirmeHizmetleri,
  {
    slug: "ikinci-taraf-denetim",
    kategori: "İkinci Taraf Denetim",
    baslik: "İkinci Taraf Denetim",
    seoTitle: "İkinci Taraf Denetim (2. Taraf Denetim) Nedir? Türleri ve Hizmeti",
    seoAciklama:
      "İkinci taraf denetim; tedarikçi, fason üretici, şube, franchise ve bayilerin müşteri kuruluş adına denetlenmesidir. Türleri, kriterleri, rapor ve süreç.",
    alternatifAdlar: ["2. taraf denetim", "2. taraf denetimi", "İkinci taraf denetimi", "Second-party audit", "Müşteri denetimi", "İş ortağı denetimi"],
    hedefKitle: [
      "Satın alma ve tedarik zinciri yöneticileri",
      "Kalite yöneticileri",
      "Zincir mağaza, franchise ve bayi ağı yöneten markalar",
      "Üretici firmalar",
    ],
    guncellenme: "2026-12-03",
    kisaAciklama:
      "Tedarikçi, fason üretici, alt yüklenici, şube, franchise ve bayilerinizi sizin kriterlerinize göre bağımsız tetkikçilerle denetliyor, puanlanmış raporla sunuyoruz.",
    ikon: "denetim",
    gorsel: "/gorseller/hizmetler/tedarikci-denetimi.webp",
    giris:
      "İkinci taraf denetim (2. taraf denetim), bir kuruluşun kendisiyle sözleşme ilişkisi bulunan bir tarafı (tedarikçisini, fason üreticisini, alt yüklenicisini, şubesini, franchise alanını veya bayisini) kendi belirlediği kriterlere göre denetlemesi ya da bağımsız bir denetim kuruluşuna denetletmesidir. Denetim müşteri kuruluş adına yapılır ve sonucunda sertifika değil, puanlanmış bir denetim raporu düzenlenir.\n\n" +
      "Denetimler denetimi kimin yaptığına göre üçe ayrılır: birinci taraf denetim kuruluşun kendi iç denetimidir, üçüncü taraf denetim ise bağımsız bir belgelendirme kuruluşunun sertifikayla sonuçlanan denetimidir. İkinci taraf denetim bu ikisinin arasında durur: denetleyen, denetlenenle ticari ilişkisi olan müşteri taraftır. Ayrıntılı karşılaştırma için [birinci, ikinci ve üçüncü taraf denetim farkı](/blog/birinci-ikinci-ucuncu-taraf-denetim-farki) yazımıza bakabilirsiniz.\n\n" +
      "İkinci taraf denetimin en yaygın türü [tedarikçi denetimi](/hizmetler/tedarikci-denetimi)dir; satın alınan ürün ve hizmetin kalitesini etkileyen tedarikçi, [fason üretici](/blog/fason-uretici-denetimi) ve alt yükleniciler bu kapsamda denetlenir. Markanın kendi işlettiği ya da franchise modelindeki satış noktaları için [şube ve mağaza denetimi](/hizmetler/sube-denetimi) ve [franchise denetimi](/blog/franchise-denetimi-nedir), bağımsız iş ortaklarının işlettiği satış, servis ve dağıtım noktaları için [bayi denetimi](/hizmetler/bayi-denetimi) uygulanır. Yerinde ziyaretin zor olduğu durumlarda denetimin bir bölümü [uzaktan](/blog/uzaktan-tedarikci-denetimi) yürütülebilir.\n\n" +
      "Denetim kriterleri müşteri kuruluşun ihtiyacına göre belirlenir: tedarikçi şartnamesi, sözleşme şartları, marka ve operasyon standartları, yasal yükümlülükler ile ISO 9001, ISO 14001, ISO 45001, IATF 16949 ve VDA 6.3 gibi standartların ilgili maddeleri bir arada kullanılabilir. Denetimin planlanması, yürütülmesi ve raporlanmasında yönetim sistemleri denetim kılavuzu ISO 19011 esas alınır. ISO 9001 madde 8.4, dış tedarikçilerin risk temelli kontrolünü istediği için ikinci taraf denetim, belgeli kuruluşların tedarikçi kontrolünde en çok başvurduğu yöntemdir; ayrıntısı [ISO 9001'de tedarikçi denetimi zorunlu mu](/blog/iso-9001-tedarikci-denetimi-zorunlu-mu) yazımızda.\n\n" +
      "Bağımsız bir kuruluşa yaptırılan ikinci taraf denetim, iç ekiplerin ticari ilişkiden etkilenebilen değerlendirmesine göre daha tarafsızdır; tüm tedarikçi, şube veya bayilerin aynı kontrol listesi ve puanlama mantığıyla karşılaştırılmasını sağlar. Denetim firması seçerken nelere bakılacağını [tedarikçi denetim firması nasıl seçilir](/blog/tedarikci-denetim-firmasi-nasil-secilir) yazımızda ele aldık.\n\n" +
      "DVN Cert'in ana faaliyeti ISO 9001, ISO 14001, ISO 45001 ve ISO 50001 yönetim sistemi belgelendirmesidir. Belgelendirme tetkiklerini yürüten sektörel uzman tetkikçi kadromuzla ikinci taraf denetimleri de tarafsızlık, bağımsızlık ve gizlilik ilkeleriyle yürütür; tüm denetimleri DBYS (Denetim ve Belgelendirme Yönetim Sistemi) üzerinden online yönetiriz.",
    karsilastirma: {
      baslik: "Birinci, ikinci ve üçüncü taraf denetim farkı",
      aciklama: "Üç denetim türü, denetimi kimin yaptığına, neye göre yapıldığına ve sonucunda ne çıktığına göre ayrılır.",
      sutunlar: ["Kriter", "Birinci taraf (iç denetim)", "İkinci taraf denetim", "Üçüncü taraf (belgelendirme denetimi)"],
      satirlar: [
        ["Denetimi kim yapar?", "Kuruluşun kendi iç denetçileri", "Müşteri kuruluş veya onun adına bağımsız denetim kuruluşu", "Bağımsız belgelendirme kuruluşu"],
        ["Denetlenen kim?", "Kuruluşun kendisi", "Tedarikçi, fason üretici, alt yüklenici, şube, franchise alan veya bayi", "Belgelendirme başvurusu yapan kuruluş"],
        ["Neye göre denetlenir?", "Kuruluşun kendi yönetim sistemi ve prosedürleri", "Müşterinin kriterleri, sözleşme ve marka standartları, ilgili ISO standartları", "İlgili ISO standardının gereklilikleri"],
        ["Sonucunda ne çıkar?", "İç denetim raporu ve düzeltici faaliyetler", "Puanlanmış denetim raporu; onay, gelişim planı veya ret kararına girdi", "Belgelendirme kararı ve sertifika"],
        ["Yol gösteren standart", "ISO 19011", "ISO 19011", "ISO/IEC 17021-1 (belgelendirme kuruluşu için)"],
      ],
    },
    altKartlar: {
      etiket: "İKİNCİ TARAF DENETİM TÜRLERİ",
      baslik: "Hangi tarafları denetliyoruz?",
      aciklama: "İkinci taraf denetim, denetlenen tarafa göre farklı adlar alır; yöntem aynıdır, kriterler ve odak değişir.",
      kartlar: [
        { baslik: "Tedarikçi Denetimi", aciklama: "Ürün ve hizmet aldığınız tedarikçilerin kalite, çevre, İSG ve sözleşme şartlarına uygunluğu.", href: "/hizmetler/tedarikci-denetimi", ikon: "denetim" },
        { baslik: "Fason Üretici ve Alt Yüklenici Denetimi", aciklama: "Sizin adınıza üretim veya hizmet yapan firmaların süreç, kayıt ve kalite kontrolleri.", href: "/blog/fason-uretici-denetimi", ikon: "kalite" },
        { baslik: "Şube ve Mağaza Denetimi", aciklama: "Zincir işletmelerin satış noktalarında marka standardı, hijyen, İSG ve operasyon uyumu.", href: "/hizmetler/sube-denetimi", ikon: "denetim" },
        { baslik: "Franchise Denetimi", aciklama: "Franchise alanların operasyon el kitabı, ürün ve görsel kimlik standartlarına uyumu.", href: "/blog/franchise-denetimi-nedir", ikon: "sistem" },
        { baslik: "Bayi Denetimi", aciklama: "Bayi, yetkili satıcı, yetkili servis ve distribütörlerin bayi sözleşmesine ve servis standartlarına uyumu.", href: "/hizmetler/bayi-denetimi", ikon: "denetim" },
        { baslik: "Uzaktan (Online) Denetim", aciklama: "Doküman, kayıt ve görüşmelerin video konferansla yürütüldüğü uzaktan veya karma denetim.", href: "/blog/uzaktan-tedarikci-denetimi", ikon: "sistem" },
      ],
    },
    faydalar: [
      "Tedarikçi, şube ve bayilerin sizin kriterlerinize göre bağımsız ve kanıta dayalı değerlendirilmesi",
      "Tüm denetlenen taraflarda aynı kontrol listesi ve puanlama ile karşılaştırılabilir veri",
      "Tedarik zinciri ve satış ağındaki risklerin sorun yaşanmadan önce tespiti",
      "ISO 9001 madde 8.4 kapsamında dış tedarikçi kontrolüne nesnel kanıt",
      "Onay, gelişim planı, teşvik veya sözleşme kararlarına savunulabilir dayanak",
      "Sektörel uzman tetkikçilerle yerinde, uzaktan veya karma denetim",
      "DBYS ile online planlama, kanıtlı bulgular, uygunsuzluk takibi ve rapor onayı",
      "Puanlanmış, önceliklendirilmiş ve uygulanabilir denetim raporu",
    ],
    surec: [
      { baslik: "Kapsam ve Kriterler", aciklama: "Denetlenecek taraflar, kriterler, kontrol listesi ve puanlama ağırlıkları birlikte belirlenir." },
      { baslik: "Saha Denetimi", aciklama: "Denetlenen tarafta faaliyetler gözlemlenir, kayıt ve dokümanlar incelenir, görüşmeler yapılır." },
      { baslik: "Raporlama", aciklama: "Bulgular kanıtlarıyla puanlanır; DBYS üzerinden online onaylanan rapor paylaşılır." },
      { baslik: "Takip", aciklama: "Düzeltici faaliyetler izlenir; gerektiğinde doğrulama denetimi yapılır." },
    ],
    sss: [
      {
        soru: "İkinci taraf denetim nedir?",
        cevap:
          "İkinci taraf denetim, bir kuruluşun tedarikçisini, fason üreticisini, alt yüklenicisini, şubesini, franchise alanını veya bayisini kendi belirlediği kriterlere göre denetlemesi ya da bağımsız bir denetim kuruluşuna denetletmesidir. Sonucunda sertifika değil, puanlanmış bir denetim raporu düzenlenir.",
      },
      {
        soru: "İkinci taraf denetimi kim yapar?",
        cevap:
          "Denetimi, denetlenen tarafla ticari ilişkisi olan müşteri kuruluşun kendi denetçileri ya da müşteri kuruluş adına çalışan bağımsız bir denetim kuruluşu yapar. Bağımsız kuruluşa yaptırılan denetim, ticari ilişkiden kaynaklanan etkiyi azaltır ve tüm tarafların aynı ölçütle karşılaştırılmasını sağlar.",
      },
      {
        soru: "Birinci, ikinci ve üçüncü taraf denetim arasındaki fark nedir?",
        cevap:
          "Birinci taraf denetim kuruluşun kendi iç denetimidir. İkinci taraf denetim, müşterinin tedarikçisini veya iş ortağını kendi kriterlerine göre denetlemesidir ve rapor üretir. Üçüncü taraf denetim ise bağımsız bir belgelendirme kuruluşunun ISO standardına göre yaptığı ve sertifikayla sonuçlanan denetimdir.",
      },
      {
        soru: "İkinci taraf denetim türleri nelerdir?",
        cevap:
          "Denetlenen tarafa göre başlıca türler tedarikçi denetimi, fason üretici ve alt yüklenici denetimi, şube ve mağaza denetimi, franchise denetimi ve bayi (yetkili satıcı, yetkili servis, distribütör) denetimidir. Her biri yerinde, uzaktan veya karma yöntemle yürütülebilir.",
      },
      {
        soru: "İkinci taraf denetim hangi standarda göre yapılır?",
        cevap:
          "İkinci taraf denetim için tek bir zorunlu standart yoktur; kriterleri müşteri kuruluş belirler. Tedarikçi şartnamesi, sözleşme ve marka standartları, yasal yükümlülükler ile ISO 9001, ISO 14001, ISO 45001, IATF 16949 veya VDA 6.3 gibi standartların ilgili maddeleri kullanılabilir. Denetimin nasıl yürütüleceğine ise ISO 19011 yol gösterir.",
      },
      {
        soru: "İkinci taraf denetim sonucunda sertifika verilir mi?",
        cevap:
          "Hayır. İkinci taraf denetimin çıktısı puanlanmış bir denetim raporudur; müşteri kuruluş bu rapora göre tedarikçiyi onaylar, gelişim planı ister veya ilişkiyi sonlandırır. Sertifika yalnızca üçüncü taraf belgelendirme denetiminde düzenlenir.",
      },
      {
        soru: "ISO 9001 belgeli tedarikçi ayrıca denetlenmeli mi?",
        cevap:
          "Gerekebilir. ISO 9001 belgesi tedarikçinin bir kalite yönetim sistemi işlettiğini gösterir, ancak sizin ürününüze özel teknik şartları, sözleşme yükümlülüklerini ve kritik süreç kontrollerini karşıladığını garanti etmez. Kritik tedarikçilerde ikinci taraf denetim bu boşluğu kapatır.",
      },
      {
        soru: "İkinci taraf denetimin ücreti neye göre belirlenir?",
        cevap:
          "Ücret; denetlenecek taraf ve tesis sayısına, konumlarına, denetim kapsamına ve kriterlerine, sahada geçecek gün sayısına ve denetimin yerinde, uzaktan veya karma yapılmasına göre belirlenir. Kapsam netleştikten sonra kuruluşunuza özel teklif hazırlanır.",
      },
      {
        soru: "İkinci taraf denetimler online takip edilebilir mi?",
        cevap:
          "Evet. DVN Cert ikinci taraf denetimleri DBYS (Denetim ve Belgelendirme Yönetim Sistemi) üzerinden yönetir: planlama, denetçi ataması, soru listeleri üzerinden kanıtlı bulgular, uygunsuzluk takibi ve raporların online onayı tek sistemde yürür; müşteriler raporlara anında erişir.",
      },
    ],
  },
  {
    slug: "tedarikci-denetimi",
    kategori: "Denetim",
    baslik: "Tedarikçi Denetimi",
    seoTitle: "Tedarikçi Denetimi ve İkinci Taraf Denetim",
    alternatifAdlar: ["İkinci taraf denetim", "2. taraf denetim", "Tedarikçi denetimi hizmeti", "Fason üretici denetimi", "Supplier audit", "Second-party audit"],
    karsilastirma: {
      baslik: "Birinci, ikinci ve üçüncü taraf denetim karşılaştırması",
      aciklama: "Tedarikçi denetimi ikinci taraf denetimdir: denetimi, tedarikçiden ürün veya hizmet alan müşteri kuruluş ya da onun adına bağımsız bir denetim kuruluşu yapar.",
      sutunlar: ["Kriter", "Birinci taraf (iç denetim)", "İkinci taraf (tedarikçi denetimi)", "Üçüncü taraf (belgelendirme denetimi)"],
      satirlar: [
        ["Denetimi kim yapar?", "Kuruluşun kendi iç denetçileri", "Müşteri kuruluş veya onun adına bağımsız denetim kuruluşu", "Bağımsız belgelendirme kuruluşu"],
        ["Neye göre denetlenir?", "Kuruluşun kendi yönetim sistemi ve prosedürleri", "Müşterinin kriterleri, sözleşme şartları ve ilgili standartlar (ISO 9001, IATF 16949, VDA 6.3 vb.)", "İlgili ISO standardının gereklilikleri"],
        ["Sonucunda ne çıkar?", "İç denetim raporu ve düzeltici faaliyetler", "Puanlanmış denetim raporu; tedarikçi onayı, gelişim planı veya ret kararına girdi", "Belgelendirme kararı ve sertifika"],
        ["Kapsam", "Kuruluşun tüm süreçleri", "Satın alınan ürün veya hizmeti etkileyen süreçler", "Belgelendirme kapsamındaki yönetim sistemi"],
        ["Sıklık", "İç denetim programına göre", "Tedarikçinin risk düzeyine göre müşterinin belirlediği aralıkta", "Yıllık gözetim, üç yılda bir yeniden belgelendirme"],
      ],
    },
    guncellenme: "2026-11-12",
    hedefKitle: ["Üretici firmalar", "Satın alma ve tedarik zinciri yöneticileri", "Kalite yöneticileri", "Perakende ve marka sahipleri"],
    seoAciklama:
      "Bağımsız tedarikçi denetimi (ikinci taraf denetim): tedarikçi, fason üretici ve alt yüklenicilerinizi yerinde denetliyor, ayrıntılı rapor sunuyoruz.",
    kisaAciklama:
      "Tedarikçi, fason üretici ve alt yüklenicilerinizi kalite, çevre, İSG ve sözleşme şartlarına uygunluk açısından yerinde ve bağımsızca denetliyoruz.",
    ikon: "denetim",
    gorsel: "/gorseller/hizmetler/tedarikci-denetimi.webp",
    giris:
      "Tedarikçi denetimi ([ikinci taraf denetim](/hizmetler/ikinci-taraf-denetim)); bir kuruluşun mal veya hizmet satın aldığı tedarikçilerini, fason üreticilerini, alt yüklenicilerini ve iş ortaklarını belirlenen standartlara, sözleşme şartlarına ve yasal gerekliliklere uygunluk açısından yerinde değerlendirmesidir. Denetim müşteri kuruluş adına yapılır ve sonucunda sertifika değil, puanlanmış bir denetim raporu düzenlenir; tedarik zincirindeki riskleri yönetmenin en etkili yollarından biridir. İç denetim ve belgelendirme denetimiyle karşılaştırması için [birinci, ikinci ve üçüncü taraf denetim farkı](/blog/birinci-ikinci-ucuncu-taraf-denetim-farki) yazımıza bakabilirsiniz.\n\n" +
      "Tedarikçi beyanları, anketler ve belgeler tek başına yeterli güvence sağlamaz. Bağımsız bir tedarikçi denetimi; üretim koşullarını, kalite kontrol uygulamalarını, kayıtları ve yasal uyumu sahada kanıta dayalı olarak doğrular. Böylece tedarikçi seçimi, onayı ve performans değerlendirmesi kararlarınızı nesnel verilere dayandırırsınız. Tedarikçi denetiminin iç denetim ve belgelendirme denetiminden farkını [tedarikçi denetimi nedir](/blog/tedarikci-denetimi-nedir) yazımızda ele aldık.\n\n" +
      "Tedarikçi denetimi; yeni tedarikçi onayı öncesinde, kritik tedarikçilerin periyodik izlenmesinde, kalite şikâyeti veya uygunsuzluk sonrasında ve yeni bir sözleşme başlamadan önce planlanabilir. Denetim kriterleri ISO 9001, ISO 14001, ISO 45001 gibi standartlardan, müşteri ve sektör şartlarından ya da doğrudan sizin tedarikçi şartnamenizden oluşabilir. Sürecin adım adım nasıl yürütüldüğünü [tedarikçi denetimi nasıl yapılır](/blog/tedarikci-denetimi-nasil-yapilir), hangi başlıkların değerlendirildiğini [tedarikçi denetimi kontrol listesi](/blog/tedarikci-denetimi-kontrol-listesi) ve puanlamanın nasıl yapıldığını [tedarikçi değerlendirme kriterleri](/blog/tedarikci-degerlendirme-kriterleri) yazılarımızda bulabilirsiniz. ISO 9001 madde 8.4 açısından hangi tedarikçilerin denetlenmesi gerektiğini [ISO 9001'de tedarikçi denetimi zorunlu mu](/blog/iso-9001-tedarikci-denetimi-zorunlu-mu), sahada sorulan soruları [tedarikçi denetiminde sorulacak sorular](/blog/tedarikci-denetimi-sorulari), raporun yapısını ise [tedarikçi denetim raporu](/blog/tedarikci-denetim-raporu) yazımızda ele aldık.\n\n" +
      "Sektörünüze özgü denetim başlıkları için [gıda tedarikçi denetimi](/blog/gida-tedarikci-denetimi), [tekstil tedarikçi denetimi](/blog/tekstil-tedarikci-denetimi) ve [otomotiv tedarikçi denetimi](/blog/otomotiv-tedarikci-denetimi) rehberlerimize göz atabilirsiniz. Sizin adınıza üretim yapan firmalar için [fason üretici denetimi](/blog/fason-uretici-denetimi), yerinde ziyaretin zor olduğu durumlar için [uzaktan tedarikçi denetimi](/blog/uzaktan-tedarikci-denetimi) yazılarımız yol gösterir. Aynı bağımsız denetim yaklaşımını zincir mağaza, bayi ve franchise ağınıza uygulamak için [şube ve mağaza denetimi](/hizmetler/sube-denetimi) hizmetimizi inceleyebilirsiniz.\n\n" +
      "Tedarikçi denetimlerinizin tamamı DBYS (Denetim ve Belgelendirme Yönetim Sistemi) üzerinden online yönetilir: denetim planlaması, denetçi ataması, soru listeleri üzerinden kanıtlarıyla birlikte bulguların yazılması ve takibi, uygunsuzluk takibi, hakediş takibi ve denetim raporlarının müşteri ve denetim kuruluşu tarafından online onaylanması tek sistemde, hızlı ve düzenli biçimde yürür. Ayrıntılar için [tedarikçi denetim yönetimi yazılımı](/blog/tedarikci-denetim-yonetimi-yazilimi) yazımıza bakabilirsiniz.\n\n" +
      "DVN Cert olarak tedarikçi denetimlerini tarafsızlık, bağımsızlık ve gizlilik ilkeleriyle yürütür; bulguları ayrıntılı, önceliklendirilmiş ve uygulanabilir bir tedarikçi denetim raporuyla paylaşırız.",
    faydalar: [
      "Tedarikçi ve fason üreticilerin belirlenen kriterlere uygunluğunun bağımsızca değerlendirilmesi",
      "Kalite, çevre, İSG ve sektörel gerekliliklere uyumun yerinde, kanıta dayalı kontrolü",
      "Tedarik zinciri risklerinin erken tespit edilmesi ve azaltılması",
      "Sözleşme ve tedarikçi şartnamesi yükümlülüklerinin yerine getirildiğinin doğrulanması",
      "Tedarikçi seçimi, onayı ve performans değerlendirmesine nesnel veri sağlanması",
      "Puanlanmış tedarikçi denetim raporu ve düzeltici faaliyet takibi",
      "DBYS ile tüm denetimlerin online, hızlı ve düzenli yönetimi; raporların online onayı",
      "Yerinde veya uzaktan (online) denetim seçenekleriyle esnek planlama",
      "Marka itibarının ve müşteri güveninin korunması",
    ],
    platform: {
      etiket: "DBYS İLE ONLINE DENETİM YÖNETİMİ",
      baslik: "Tedarikçi denetimleriniz tek sistemde, online ve düzenli",
      aciklama:
        "Tedarikçi denetimlerinizi DBYS (Denetim ve Belgelendirme Yönetim Sistemi) üzerinden yönetiyoruz. Planlamadan rapor onayına kadar her adım online ilerler; e-posta ve Excel dosyaları arasında kaybolan bilgi, bekleyen onay ve unutulan uygunsuzluk kalmaz. Denetim raporlarınıza ve denetimle ilgili tüm ayrıntılara sistem üzerinden anında ulaşırsınız.",
      ozellikler: [
        { baslik: "Denetim planlaması", aciklama: "Denetlenecek tedarikçiler, kapsam, kriterler ve tarihler sistemde planlanır; takvim tek ekrandan izlenir." },
        { baslik: "Denetçi ataması", aciklama: "Her denetime yetkin denetçi atanır; sorumluluklar açıkça görünür." },
        { baslik: "Soru listeleri ve kanıtlı bulgular", aciklama: "Denetim soru listeleri üzerinden yürütülür; bulgular kanıtlarıyla birlikte yazılır ve takip edilir." },
        { baslik: "Uygunsuzluk takibi", aciklama: "Uygunsuzluklar kapanana kadar sistemde görünür kalır; düzeltici faaliyetler izlenir." },
        { baslik: "Online rapor onayı", aciklama: "Denetim raporları müşteri ve denetim kuruluşu tarafından sistem üzerinden online onaylanır." },
        { baslik: "Hakediş takibi", aciklama: "Tamamlanan denetimlere ait hakedişler sistem üzerinden düzenli olarak takip edilir." },
      ],
    },
    surec: [
      { baslik: "Planlama", aciklama: "Denetlenecek tedarikçiler, kapsam, kriterler ve kontrol listesi belirlenir." },
      { baslik: "Saha Denetimi", aciklama: "Tedarikçi tesisinde faaliyetler gözlemlenir, kayıt ve dokümanlar incelenir." },
      { baslik: "Raporlama", aciklama: "Bulgular puanlanır ve ayrıntılı tedarikçi denetim raporuyla paylaşılır." },
      { baslik: "Takip", aciklama: "Tedarikçinin düzeltici faaliyetleri izlenir, gerekirse doğrulama denetimi yapılır." },
    ],
    sss: [
      {
        soru: "Tedarikçi denetimi nedir?",
        cevap:
          "Tedarikçi denetimi, bir kuruluşun mal veya hizmet aldığı tedarikçilerini, fason üreticilerini ve alt yüklenicilerini; belirlenen standartlara, sözleşme şartlarına ve yasal gerekliliklere uygunluk açısından yerinde değerlendirmesidir. Denetim, müşteri konumundaki kuruluş adına yürütülür ve 2. taraf denetimi olarak da adlandırılır.",
      },
      {
        soru: "İkinci taraf denetim nedir?",
        cevap:
          "İkinci taraf denetim, bir kuruluşun tedarikçisini, fason üreticisini, alt yüklenicisini veya bayi ve şubelerini kendi belirlediği kriterlere göre denetlemesidir; en yaygın örneği tedarikçi denetimidir. Birinci taraf denetim kuruluşun kendi iç denetimi, üçüncü taraf denetim ise bağımsız bir belgelendirme kuruluşunun sertifikayla sonuçlanan denetimidir.",
      },
      {
        soru: "Tedarikçi denetimi neden yapılır?",
        cevap:
          "Satın alınan ürün ve hizmetlerin kalitesi doğrudan sizin ürününüzü ve itibarınızı etkiler. Tedarikçi denetimi; kalite, teslimat, yasal uyum, çevre ve İSG risklerini sorun yaşanmadan önce tespit etmenizi, tedarikçi seçimi ve onayını nesnel verilere dayandırmanızı ve sözleşme şartlarına uyumu doğrulamanızı sağlar.",
      },
      {
        soru: "Tedarikçi denetimi hangi durumlarda yapılır?",
        cevap:
          "Yeni bir tedarikçi onaylanmadan önce, kritik tedarikçilerin periyodik izlenmesinde, kalite şikâyeti veya tekrarlayan uygunsuzluk sonrasında, yeni bir sözleşme ya da ürün devreye alınmadan önce ve tedarik zincirinde kalite, çevre ve İSG risklerinin yönetilmesi gerektiğinde tedarikçi denetimi yapılır.",
      },
      {
        soru: "Tedarikçi denetimi nasıl yapılır?",
        cevap:
          "Süreç; kapsam, kriter ve kontrol listesinin belirlendiği planlama, tedarikçi tesisinde faaliyetlerin gözlemlendiği ve kayıtların incelendiği saha denetimi, bulguların puanlanarak raporlandığı raporlama ve düzeltici faaliyetlerin izlendiği takip aşamalarından oluşur.",
      },
      {
        soru: "Tedarikçi denetimi hangi kriterlere göre yapılır?",
        cevap:
          "Denetim, kuruluşunuzun belirlediği şartlar ve kontrol listeleri doğrultusunda yapılır. Kriterler; ilgili ISO standartları (ör. ISO 9001 kalite, ISO 14001 çevre, ISO 45001 İSG), sektörel gereklilikler, tedarikçi şartnamesi, sözleşme şartları ve yasal yükümlülüklerden oluşabilir.",
      },
      {
        soru: "Fason üretici ve alt yüklenici denetimi de bu kapsamda mı?",
        cevap:
          "Evet. Sizin adınıza üretim yapan fason üreticiler, alt yükleniciler, depolama ve lojistik hizmet sağlayıcıları da tedarikçi denetimi kapsamında değerlendirilebilir.",
      },
      {
        soru: "Tedarikçi denetimi ile belgelendirme denetimi aynı şey midir?",
        cevap:
          "Hayır. Belgelendirme denetimi, bağımsız bir belgelendirme kuruluşunun standart şartlarına göre yaptığı ve sonunda sertifika düzenlenen denetimdir. Tedarikçi denetiminde ise amaç, tedarikçinizin sizin belirlediğiniz kriterlere uygunluğunu doğrulamaktır; sonucunda sertifika değil, ayrıntılı bir denetim raporu sunulur. Tedarikçinin ISO belgesi olması, sizin özel şartlarınızı karşıladığı anlamına gelmez.",
      },
      {
        soru: "ISO 9001'de tedarikçi denetimi zorunlu mu?",
        cevap:
          "Her tedarikçi için zorunlu değildir. ISO 9001 madde 8.4, dış tedarikçilerin risk temelli olarak değerlendirilmesini, seçilmesini, izlenmesini ve kontrol edilmesini ister. Ürün kalitesini doğrudan etkileyen kritik tedarikçilerde bu kontrolün en güçlü ve en çok kabul gören yolu tedarikçi denetimidir.",
      },
      {
        soru: "Tedarikçi denetimi ne kadar sürer?",
        cevap:
          "Süre; tedarikçinin büyüklüğüne, denetim kapsamına ve değerlendirilecek süreç sayısına göre değişir. Tek bir tesisin saha denetimi genellikle 1-2 gün sürer; planlama ve raporlama bu sürenin dışındadır. Kapsam netleştikten sonra net bir zaman planı paylaşılır.",
      },
      {
        soru: "Tedarikçi denetimi ücreti neye göre belirlenir?",
        cevap:
          "Ücret; denetlenecek tedarikçi ve tesis sayısına, tesislerin konumuna, denetim kapsamına ve kriterlerine, sahada geçecek gün sayısına ve denetimin yerinde, uzaktan veya karma yapılmasına göre belirlenir. Kapsam netleştikten sonra size özel teklif hazırlanır.",
      },
      {
        soru: "Tedarikçi denetimlerini online takip edebilir miyim?",
        cevap:
          "Evet. DVN Cert tedarikçi denetimlerini DBYS (Denetim ve Belgelendirme Yönetim Sistemi) üzerinden yönetir. Denetim planlaması, denetçi ataması, soru listeleri üzerinden kanıtlarıyla birlikte bulgular, uygunsuzluk takibi ve hakediş takibi sistemde yürür; denetim raporları müşteri ve denetim kuruluşu tarafından online onaylanır.",
      },
      {
        soru: "Tedarikçi denetim raporu neler içerir?",
        cevap:
          "Rapor; denetim kapsamı ve kriterleri, tedarikçinin aldığı puan, tespit edilen bulgular ve uygunsuzluklar, bunların önem/öncelik seviyeleri, destekleyici kanıtlar ve önerilen düzeltici faaliyetleri içerir. Birden fazla tedarikçi denetlendiğinde karşılaştırmalı özet de sunulur.",
      },
      {
        soru: "Uzaktan (online) tedarikçi denetimi mümkün müdür?",
        cevap:
          "Evet. Doküman incelemesi ve görüşmeler video konferans ve ekran paylaşımıyla uzaktan yürütülebilir. Ancak üretim ve saha koşullarının yerinde gözlemlenmesi gereken durumlarda yerinde denetim önerilir; çoğu zaman yerinde ve uzaktan adımları birleştiren karma bir yaklaşım uygulanır.",
      },
    ],
  },
  {
    slug: "sube-denetimi",
    kategori: "Denetim",
    baslik: "Şube ve Mağaza Denetimi",
    seoTitle: "Şube ve Mağaza Denetimi Hizmeti",
    alternatifAdlar: ["Mağaza denetimi", "Franchise denetimi", "Satış noktası denetimi", "Zincir mağaza denetimi", "Store audit", "Franchise audit"],
    karsilastirma: {
      baslik: "İç kontrol, gizli müşteri ve bağımsız şube denetimi",
      aciklama: "Üç yöntem farklı soruları yanıtlar; bağımsız şube denetimi, tüm şubeleri aynı kontrol listesiyle ve kanıta dayalı olarak karşılaştırılabilir kılar.",
      sutunlar: ["Kriter", "Bölge müdürü / iç kontrol", "Gizli müşteri", "Bağımsız şube denetimi"],
      satirlar: [
        ["Odak", "Günlük operasyon ve satış hedefleri", "Müşterinin yaşadığı hizmet deneyimi", "Marka standardı, hijyen, İSG, operasyon ve kayıtlar"],
        ["Tarafsızlık", "Şubeyle iş ilişkisi içinde; zamanla rutinleşebilir", "Bağımsız", "Bağımsız"],
        ["Arka plan erişimi", "Var", "Yok; yalnızca müşteri alanı", "Var; depo, mutfak, kayıtlar ve belgeler dahil"],
        ["Kanıt", "Çoğunlukla gözlem notları", "Senaryo bazlı deneyim raporu", "Puanlı kontrol listesi, fotoğraf ve kayıt kanıtı"],
        ["Şubeler arası karşılaştırma", "Denetleyene göre değişebilir", "Senaryoyla sınırlı", "Tüm şubelerde aynı ölçüt ve puanlama"],
      ],
    },
    guncellenme: "2026-11-12",
    hedefKitle: ["Perakende ve market zincirleri", "Restoran ve kafe zincirleri", "Franchise ağları", "Çok şubeli işletmeler"],
    seoAciklama:
      "Zincir işletmeler, bayi ve franchise ağları için bağımsız şube ve mağaza denetimi: marka standardı, hijyen ve İSG uyumu, puanlı ve fotoğraflı rapor.",
    kisaAciklama:
      "Zincir mağaza, bayi ve franchise ağlarınızdaki şubeleri; marka standartlarına, hizmet kalitesine, hijyen ve operasyonel kurallara uygunluk açısından yerinde ve bağımsızca denetliyoruz.",
    ikon: "denetim",
    gorsel: "/gorseller/hizmetler/sube-denetimi.webp",
    giris:
      "Şube denetimi (mağaza denetimi); zincir işletmelerin, bayi ve franchise ağlarının kendi şubelerini veya iş ortaklarının işlettiği satış noktalarını belirlenen marka standartlarına, operasyonel prosedürlere, hijyen ve güvenlik kurallarına uygunluk açısından bağımsız olarak değerlendirmesidir. Franchise denetimi ve satış noktası denetimi de bu hizmetin kapsamındadır; bağımsız iş ortaklarının işlettiği satış ve servis noktaları için ayrıca [bayi denetimi](/hizmetler/bayi-denetimi) hizmetimizi sunuyoruz. Şube denetimi, denetimin marka adına ve markanın kriterlerine göre yapıldığı bir [ikinci taraf denetim](/hizmetler/ikinci-taraf-denetim) türüdür.\n\n" +
      "Çok şubeli yapılarda hizmet kalitesini her noktada aynı seviyede tutmak markaların en büyük zorluklarından biridir. Bölge müdürlerinin yaptığı iç kontroller zamanla rutinleşir ve şubeler arasında karşılaştırılabilir veri üretmez. Bağımsız bir denetçinin aynı kontrol listesiyle yaptığı düzenli şube denetimleri; standartlardan sapmaları erken tespit eder, şubeler arası tutarlılığı artırır ve müşteri deneyimini korur.\n\n" +
      "Denetimde tipik olarak mağaza düzeni ve görsel marka uyumu, ürün teşhiri ve fiyat etiketleri, hijyen ve gıda güvenliği, stok ve son kullanma tarihi kontrolleri, iş sağlığı ve güvenliği, kasa ve nakit prosedürleri, personel görünümü ve müşteri karşılama standartları değerlendirilir. Kontrol listesi markanıza özel hazırlanır; hangi başlıkların yer aldığını [şube denetimi kontrol listesi](/blog/sube-denetimi-kontrol-listesi) yazımızda ayrıntılı ele aldık.\n\n" +
      "Franchise denetimi, şube denetiminin franchise sözleşmesine odaklanan biçimidir. Franchise veren marka; franchise alanın işlettiği noktada operasyon el kitabına, görsel kimlik ve ürün standartlarına, onaylı tedarikçi ve ürün kullanımına, eğitim yükümlülüklerine ve hijyen-güvenlik kurallarına uyulup uyulmadığını bağımsız bir denetçiyle doğrular. Denetim sonuçları, franchise alanlarla yapılan performans görüşmelerine, destek ve eğitim planlarına ve gerektiğinde sözleşme yaptırımlarına nesnel bir dayanak sağlar.\n\n" +
      "Şube denetimi; perakende ve market zincirleri, restoran ve kafe zincirleri, akaryakıt istasyonları, yetkili servis ve bayi ağları, eczane, optik, kozmetik ve eğitim zincirleri gibi çok noktalı tüm yapılarda uygulanır. Denetimin nasıl planlandığını [şube ve mağaza denetimi rehberi](/blog/sube-magaza-denetimi-rehberi) yazımızda anlattık. Aynı bağımsız yaklaşımı tedarik zincirinize uygulamak için [tedarikçi denetimi](/hizmetler/tedarikci-denetimi) hizmetimizi inceleyebilirsiniz.\n\n" +
      "DVN Cert olarak şube ve mağaza denetimlerini, kuruluşunuzun belirlediği kontrol listeleri ve marka standartları doğrultusunda; tarafsızlık ve gizlilik ilkeleriyle yürütür, bulguları şube bazında puanlanmış ve fotoğraflı bir denetim raporuyla paylaşırız.",
    faydalar: [
      "Tüm şubelerde tutarlı hizmet kalitesi ve marka deneyimi",
      "Marka standartlarından ve operasyonel prosedürlerden sapmaların erken tespiti",
      "Hijyen, iş sağlığı ve güvenliği ile yasal gerekliliklere uyumun yerinde kontrolü",
      "Bayi ve franchise ağında sözleşme şartlarına uyumun bağımsız doğrulanması",
      "Şubeler arası karşılaştırılabilir, puanlanmış performans verisi",
      "Fotoğraflı ve önceliklendirilmiş rapor ile düzeltici faaliyet takibi",
      "Sezon ve kampanya dönemleri öncesinde hazırlık ve uygunluk denetimleri",
      "Coğrafi olarak dağınık ağlarda merkezi, tutarlı ve karşılaştırılabilir görünürlük",
    ],
    surec: [
      { baslik: "Kriterlerin Belirlenmesi", aciklama: "Marka standartları, şube denetim formu ve puanlama kriterleri birlikte netleştirilir." },
      { baslik: "Saha Denetimi", aciklama: "Şubeler yerinde ziyaret edilir; operasyon, hijyen ve müşteri deneyimi gözlemlenir." },
      { baslik: "Raporlama", aciklama: "Bulgular puanlanmış, fotoğraflı ve şube bazında karşılaştırmalı raporla paylaşılır." },
      { baslik: "Takip", aciklama: "Düzeltici faaliyetlerin uygulanması izlenir, gerektiğinde tekrar denetim yapılır." },
    ],
    sss: [
      {
        soru: "Şube denetimi nedir?",
        cevap:
          "Şube denetimi (mağaza denetimi), çok şubeli bir işletmenin veya franchise/bayi ağının; şubelerini marka standartlarına, operasyonel prosedürlere ve hijyen-güvenlik kurallarına uygunluk açısından bağımsız olarak değerlendirmesidir.",
      },
      {
        soru: "Şube denetiminde neler kontrol edilir?",
        cevap:
          "Tipik başlıklar; mağaza düzeni ve görsel marka uyumu, ürün teşhiri ve fiyat etiketleri, hijyen ve gıda güvenliği, stok ve son kullanma tarihi kontrolleri, iş sağlığı ve güvenliği, kasa ve nakit prosedürleri, personel görünümü ve müşteri karşılama standartlarıdır. Kontrol listesi markanın kendi standartlarına göre özelleştirilir.",
      },
      {
        soru: "Şube denetimi ile gizli müşteri (mystery shopper) aynı şey midir?",
        cevap:
          "Hayır. Gizli müşteri kimliğini gizleyerek yalnızca müşteri deneyimini ölçer. Şube denetimi ise kimliği açık, kontrol listesine dayalı; operasyon, hijyen, güvenlik, stok ve marka uyumu gibi alanları kapsamlı ve kanıta dayalı biçimde değerlendiren yapılandırılmış bir denetimdir.",
      },
      {
        soru: "Bayi ve franchise denetimi de bu kapsamda mıdır?",
        cevap:
          "Evet. Markanın belirlediği standartlara uyumun bağımsızca doğrulanması gereken franchise ağları şube denetimi kapsamında değerlendirilir. Bağımsız işletmelerin yürüttüğü satış, servis ve dağıtım noktaları için ise bayi sözleşmesine ve satış-servis standartlarına odaklanan Bayi Denetimi hizmetimizi sunuyoruz.",
      },
      {
        soru: "Franchise denetimi nedir?",
        cevap:
          "Franchise denetimi, franchise veren markanın, franchise alanın işlettiği noktada operasyon el kitabına, görsel kimlik ve ürün standartlarına, onaylı tedarikçi kullanımına, eğitim yükümlülüklerine ve hijyen-güvenlik kurallarına uyumunu bağımsız bir denetçiyle doğrulatmasıdır. Sonuçlar puanlanmış ve fotoğraflı raporla paylaşılır; franchise alanla yapılacak performans görüşmelerine nesnel dayanak oluşturur.",
      },
      {
        soru: "Şube denetim formu (kontrol listesi) kim tarafından hazırlanır?",
        cevap:
          "Kontrol listesi, markanızın standartları ve öncelikleri esas alınarak sizinle birlikte hazırlanır. Hazır bir şube denetim formunuz varsa doğrudan kullanılabilir; yoksa sektörünüze uygun başlıklar ve puanlama ağırlıkları birlikte belirlenir.",
      },
      {
        soru: "Habersiz şube denetimi yapılabilir mi?",
        cevap:
          "Evet. Şubelerin günlük olağan işleyişini görmek için habersiz denetimler planlanabilir. Habersiz ve önceden bildirilen denetimlerin oranı, markanın hedeflerine göre belirlenir.",
      },
      {
        soru: "Denetim raporu neler içerir?",
        cevap:
          "Rapor; şube bazında puanlama, tespit edilen uygunsuzluklar, destekleyici fotoğraflar, öncelik seviyeleri ve önerilen düzeltici faaliyetleri içerir. Birden çok şubenin karşılaştırılabildiği özet tablolar da sunulur.",
      },
      {
        soru: "Şube denetimi ne sıklıkla yapılmalıdır?",
        cevap:
          "Sıklık; sektöre, şube sayısına ve risk düzeyine göre belirlenir. Perakende ve yeme-içme gibi hızlı değişen ortamlarda periyodik (örneğin çeyreklik veya aylık) denetimler tercih edilir; kritik dönemlerde habersiz denetimler de planlanabilir. En etkili yaklaşım, düzenli aralıklarla ve belirli bir örnekleme mantığıyla tüm ağı kapsamaktır.",
      },
      {
        soru: "Şube denetimi yerinde mi yoksa uzaktan mı yapılır?",
        cevap:
          "Şube denetimi ağırlıklı olarak yerinde yürütülür; çünkü hijyen, görsel düzen, stok ve müşteri deneyimi gibi unsurların gözlemlenmesi gerekir. Bununla birlikte doküman ve kayıt incelemesi ya da kamera üzerinden bazı kontroller uzaktan (online) tamamlanabilir; ihtiyaca göre karma bir model uygulanır.",
      },
      {
        soru: "Hangi sektörlerde şube denetimi uygulanır?",
        cevap:
          "Şube ve mağaza denetimi; perakende zincirleri, marketler, restoran-kafe (HORECA) işletmeleri, akaryakıt istasyonları, yetkili servisler, bankacılık ve finans şubeleri ile sağlık, güzellik ve eğitim zincirleri başta olmak üzere, çok noktalı ve marka standartlarını her şubede aynı seviyede tutması gereken tüm sektörlerde uygulanır.",
      },
    ],
  },
  {
    slug: "bayi-denetimi",
    kategori: "Denetim",
    baslik: "Bayi Denetimi",
    seoTitle: "Bayi Denetimi: Bağımsız Bayi Ağı Denetimi",
    alternatifAdlar: [
      "Bayi ağı denetimi",
      "Yetkili satıcı denetimi",
      "Yetkili servis denetimi",
      "Distribütör denetimi",
      "Dealer audit",
      "Dealer network audit",
    ],
    karsilastirma: {
      baslik: "Saha ekibi ziyareti ile bağımsız bayi denetimi",
      aciklama: "Saha ekibi ilişkiyi ve satışı geliştirir; bağımsız bayi denetimi ise sözleşme ve marka standardına uyumu tarafsız biçimde doğrular. İkisi birbirinin yerine değil, birlikte kullanılır.",
      sutunlar: ["Kriter", "Marka saha ekibi ziyareti", "Bağımsız bayi denetimi"],
      satirlar: [
        ["Temel amaç", "Satış geliştirme ve bayi ilişkisini yönetme", "Sözleşme, marka standardı ve servis kalitesine uyumu doğrulama"],
        ["Bayiyle ilişki", "Ticari ve kişisel ilişki içinde", "Ticari ilişkisi olmayan bağımsız denetçi"],
        ["Ölçüt tutarlılığı", "Ziyaret edene göre değişebilir", "Tüm bayilerde aynı kontrol listesi ve puanlama"],
        ["Kanıt", "Çoğunlukla ziyaret notları", "Puanlı rapor, fotoğraf ve kayıt kanıtı"],
        ["Yaptırım kararlarında kullanım", "Taraf olduğu için itiraza açık", "Bağımsız rapor olarak daha kolay savunulur"],
      ],
    },
    guncellenme: "2026-11-12",
    hedefKitle: [
      "Bayi ağı yöneten üretici ve markalar",
      "Otomotiv, beyaz eşya ve elektronik markaları",
      "Akaryakıt ve enerji dağıtım şirketleri",
      "Distribütör ve yetkili servis ağları",
    ],
    seoAciklama:
      "Bayi ve yetkili servis ağınız için bağımsız bayi denetimi: sözleşme ve marka standardı uyumu, satış ve servis kalitesi, puanlı ve fotoğraflı rapor.",
    kisaAciklama:
      "Bayi, yetkili satıcı, yetkili servis ve distribütör ağınızı; bayi sözleşmesine, marka standartlarına, satış ve servis kalitesine uygunluk açısından yerinde ve bağımsızca denetliyoruz.",
    ikon: "denetim",
    giris:
      "Bayi denetimi; bir üreticinin veya markanın, kendi adına satış, servis ya da dağıtım yapan bağımsız işletmeleri (bayi, yetkili satıcı, yetkili servis, distribütör) bayi sözleşmesine, marka standartlarına, satış ve servis prosedürlerine ve yasal yükümlülüklere uygunluk açısından yerinde değerlendirmesidir. Denetlenen taraf markanın iş ortağı olduğu ve denetim marka adına yürütüldüğü için bayi denetimi bir [ikinci taraf denetim](/hizmetler/ikinci-taraf-denetim)dir.\n\n" +
      "Bayiler markanın müşteriyle buluştuğu noktadır; ancak bayi, markanın değil kendi sahibinin işletmesidir. Bu nedenle şirketin kendi şubelerinde uygulanan doğrudan yönetim araçları bayide aynı etkiyi göstermez. Bölge satış ekiplerinin ziyaretleri ise çoğu zaman ticari ilişkinin gölgesinde kalır ve bayiler arasında karşılaştırılabilir veri üretmez. Bağımsız bir denetçinin aynı kontrol listesiyle yürüttüğü bayi denetimi; standartlardan sapmaları kanıtıyla ortaya koyar, bayiler arasında adil bir kıyas sağlar ve teşvik, prim veya sözleşme kararlarına nesnel bir dayanak oluşturur.\n\n" +
      "Bayi denetiminde tipik olarak şu başlıklar değerlendirilir: bayi sözleşmesindeki yükümlülükler (yetki bölgesi, asgari stok, personel ve eğitim şartları), görsel kimlik ve showroom standartları, ürün teşhiri ve fiyatlandırma, satış süreci ve müşteri karşılama, satış sonrası hizmet ve servis süreçleri, orijinal yedek parça ve onaylı ürün kullanımı, garanti işlemleri ve kayıtları, müşteri şikâyetlerinin yönetimi, iş sağlığı ve güvenliği, çevre ve atık yönetimi ile ticari ve yasal belgelerin geçerliliği. Kontrol listesi markanızın bayi standartlarına göre birlikte hazırlanır; sık kullanılan başlıkları [bayi denetimi kontrol listesi](/blog/bayi-denetimi-kontrol-listesi) yazımızda ayrıntılı ele aldık.\n\n" +
      "Bayi denetimi; otomotiv ve iş makinesi bayileri, beyaz eşya ve elektronik yetkili satıcıları, akaryakıt ve LPG istasyonları, tarım makineleri ve gübre-ilaç bayileri, yapı malzemeleri ve mobilya bayileri, telekom ve bankacılık acenteleri ile yetkili servis ağları gibi bağımsız iş ortaklarıyla çalışan tüm dağıtım modellerinde uygulanır. Şirketin kendi işlettiği ya da franchise modelindeki satış noktaları için [şube ve mağaza denetimi](/hizmetler/sube-denetimi), tedarik zincirinin üretim tarafı için ise [tedarikçi denetimi](/hizmetler/tedarikci-denetimi) hizmetimizi inceleyebilirsiniz.\n\n" +
      "DVN Cert olarak bayi denetimlerini markanızın belirlediği kriterler doğrultusunda; tarafsızlık, bağımsızlık ve gizlilik ilkeleriyle yürütür, bulguları bayi bazında puanlanmış, fotoğraflı ve önceliklendirilmiş bir denetim raporuyla paylaşırız. Birden çok bayi denetlendiğinde bölge ve ağ genelinde karşılaştırmalı özet sunarız.",
    faydalar: [
      "Bayi sözleşmesindeki yükümlülüklere uyumun bağımsız ve kanıta dayalı doğrulanması",
      "Tüm bayilerde tutarlı marka deneyimi, satış ve servis kalitesi",
      "Bayiler arası adil ve karşılaştırılabilir, puanlanmış performans verisi",
      "Teşvik, prim, yetki ve sözleşme yenileme kararlarına nesnel dayanak",
      "Orijinal parça, onaylı ürün ve garanti süreçlerindeki suistimal risklerinin erken tespiti",
      "İSG, çevre ve yasal gerekliliklere uyumun yerinde kontrolü",
      "Fotoğraflı ve önceliklendirilmiş rapor ile düzeltici faaliyet takibi",
      "Satış ekibinin ticari ilişkisinden ayrışan, tarafsız bir değerlendirme",
    ],
    surec: [
      { baslik: "Kriterlerin Belirlenmesi", aciklama: "Bayi sözleşmesi, marka standartları, bayi denetim formu ve puanlama ağırlıkları birlikte netleştirilir." },
      { baslik: "Saha Denetimi", aciklama: "Bayi yerinde ziyaret edilir; showroom, satış, servis, stok ve kayıtlar gözlemlenip incelenir." },
      { baslik: "Raporlama", aciklama: "Bulgular bayi bazında puanlanmış, fotoğraflı ve ağ genelinde karşılaştırmalı raporla paylaşılır." },
      { baslik: "Takip", aciklama: "Bayinin düzeltici faaliyetleri izlenir; gerektiğinde doğrulama denetimi yapılır." },
    ],
    sss: [
      {
        soru: "Bayi denetimi nedir?",
        cevap:
          "Bayi denetimi, bir markanın kendi adına satış, servis veya dağıtım yapan bağımsız işletmeleri (bayi, yetkili satıcı, yetkili servis, distribütör) bayi sözleşmesine, marka standartlarına, satış ve servis prosedürlerine ve yasal yükümlülüklere uygunluk açısından yerinde ve bağımsız olarak değerlendirmesidir.",
      },
      {
        soru: "Bayi denetimi ile şube denetimi arasındaki fark nedir?",
        cevap:
          "Şube denetimi, markanın kendi işlettiği veya franchise modelindeki satış noktalarını operasyon ve marka standartlarına göre değerlendirir. Bayi denetiminde ise denetlenen işletme bağımsız bir iş ortağıdır; denetim bayi sözleşmesindeki yükümlülüklere, yetki ve stok şartlarına, satış sonrası hizmet, garanti ve orijinal parça kullanımına daha fazla odaklanır.",
      },
      {
        soru: "Bayi denetimi ikinci taraf denetim midir?",
        cevap:
          "Evet. Denetim, bayi ile sözleşme ilişkisi olan marka adına ve markanın belirlediği kriterlere göre yürütüldüğü için ikinci taraf denetimdir. Sonucunda sertifika değil, puanlanmış bir bayi denetim raporu düzenlenir.",
      },
      {
        soru: "Bayi denetiminde neler kontrol edilir?",
        cevap:
          "Tipik başlıklar; bayi sözleşmesi yükümlülükleri, görsel kimlik ve showroom standartları, ürün teşhiri ve fiyatlandırma, satış süreci ve müşteri karşılama, satış sonrası hizmet ve servis süreçleri, orijinal yedek parça ve onaylı ürün kullanımı, garanti kayıtları, müşteri şikâyetlerinin yönetimi, iş sağlığı ve güvenliği ile ticari ve yasal belgelerdir. Kontrol listesi markanın kendi bayi standartlarına göre özelleştirilir.",
      },
      {
        soru: "Hangi sektörlerde bayi denetimi yapılır?",
        cevap:
          "Otomotiv ve iş makinesi bayileri, beyaz eşya ve elektronik yetkili satıcıları, akaryakıt ve LPG istasyonları, tarım makineleri ve tarım girdisi bayileri, yapı malzemeleri ve mobilya bayileri, telekom ve finans acenteleri ile yetkili servis ağları gibi bağımsız iş ortaklarıyla çalışan tüm sektörlerde bayi denetimi uygulanır.",
      },
      {
        soru: "Bayi denetimi neden bağımsız bir kuruluşa yaptırılmalı?",
        cevap:
          "Bölge satış ekipleri bayiyle ticari bir ilişki içindedir; bu durum değerlendirmenin tarafsızlığını ve bayiler arası karşılaştırılabilirliği zayıflatabilir. Bağımsız bir denetçi tüm bayileri aynı kontrol listesi ve puanlama mantığıyla, kanıta dayalı olarak değerlendirir; sonuçlar teşvik, prim ve sözleşme kararlarında daha kolay savunulur.",
      },
      {
        soru: "Habersiz bayi denetimi yapılabilir mi?",
        cevap:
          "Evet, bayi sözleşmesi denetim hakkını tanıyorsa habersiz denetim planlanabilir. Habersiz ve önceden bildirilen denetimlerin oranı markanın hedeflerine göre belirlenir; servis ve kayıt incelemesi gerektiren denetimlerde çoğunlukla önceden bildirim tercih edilir.",
      },
      {
        soru: "Bayi denetimi ne sıklıkla yapılmalıdır?",
        cevap:
          "Sıklık; bayi sayısına, satış hacmine, risk düzeyine ve önceki denetim sonuçlarına göre belirlenir. Yaygın uygulama, tüm bayilerin yılda en az bir kez denetlenmesi; düşük puan alan veya şikâyet yoğunluğu olan bayilerde ise takip denetimlerinin daha sık planlanmasıdır.",
      },
      {
        soru: "Bayi denetim raporu neler içerir?",
        cevap:
          "Rapor; bayinin toplam ve başlık bazında puanını, tespit edilen uygunsuzlukları, destekleyici fotoğrafları, öncelik seviyelerini ve önerilen düzeltici faaliyetleri içerir. Birden çok bayi denetlendiğinde bölge ve ağ genelinde karşılaştırmalı özet tablolar da sunulur.",
      },
      {
        soru: "Bayi denetimi ücreti neye göre belirlenir?",
        cevap:
          "Ücret; denetlenecek bayi sayısına ve coğrafi dağılımına, kontrol listesinin kapsamına, bayi başına sahada geçecek süreye ve denetim sıklığına göre belirlenir. Kapsam netleştikten sonra size özel teklif hazırlanır.",
      },
    ],
  },
];

export function hizmetGetir(slug: string): Hizmet | undefined {
  return hizmetler.find((h) => h.slug === slug);
}

export function hizmetlerKategoriye(kategori: string): Hizmet[] {
  return hizmetler.filter((h) => h.kategori === kategori);
}

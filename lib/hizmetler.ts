/**
 * DVN Cert - Hizmetler (merkezi veri)
 *
 * Tüm hizmet detay sayfaları (/hizmetler/[slug]) ve /hizmetler hub sayfası
 * bu listeden beslenir. İçerik değişirse SADECE burası değişir.
 */

export type SurecAdimi = { baslik: string; aciklama: string };

export type Hizmet = {
  slug: string;
  /** Standart kodu, ör. "ISO 9001:2026" (varsa) */
  kod?: string;
  /** Gruplama için: "Danışmanlık" | "Sistem Belgelendirme" | "İkinci Taraf Denetim" | "Denetim" */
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
        { baslik: "ISO 14001 Danışmanlığı", aciklama: "Çevre yönetim sistemi, çevre boyutları ve uyum yükümlülükleri.", href: "/hizmetler/iso-14001-danismanligi", ikon: "cevre" },
        { baslik: "ISO 45001 Danışmanlığı", aciklama: "İş sağlığı ve güvenliği yönetim sistemi, tehlike ve risk yönetimi.", href: "/hizmetler/iso-45001-danismanligi", ikon: "isg" },
        { baslik: "ISO 50001 Danışmanlığı", aciklama: "Enerji yönetim sistemi, enerji gözden geçirmesi ve performans göstergeleri.", href: "/hizmetler/iso-50001-danismanligi", ikon: "enerji" },
        { baslik: "IATF 16949 Danışmanlığı", aciklama: "Otomotiv kalite yönetim sistemi, müşteri özel şartları ve core tools.", href: "/hizmetler/iatf-16949-danismanligi", ikon: "otomotiv" },
        { baslik: "ISO 27001 Danışmanlığı", aciklama: "Bilgi güvenliği yönetim sistemi, risk değerlendirmesi ve Ek A kontrolleri.", href: "/hizmetler/iso-27001-danismanligi", ikon: "bilgi" },
        { baslik: "ISO 22000 Danışmanlığı", aciklama: "Gıda güvenliği yönetim sistemi, ön gereksinim programları ve HACCP.", href: "/hizmetler/iso-22000-danismanligi", ikon: "gida" },
        { baslik: "ISO 13485 Danışmanlığı", aciklama: "Tıbbi cihaz kalite yönetim sistemi, risk yönetimi ve validasyon.", href: "/hizmetler/iso-13485-danismanligi", ikon: "lab" },
        { baslik: "Entegre Yönetim Sistemi Danışmanlığı", aciklama: "Birden fazla standardın ortak süreçlerle tek sistemde kurulması.", href: "/hizmetler/entegre-yonetim-sistemi-danismanligi", ikon: "sistem" },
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
      "ISO 9001 belgesini yenilemek ya da standardın yeni sürümüne geçmek isteyen kuruluşlar için de mevcut sistemi gözden geçirir, eksikleri kapatır ve ekipleri yeni şartlara göre eğitiriz. Belgelendirme sürecinin kendisi hakkında bilgi için [ISO 9001 belgelendirme](/hizmetler/iso-9001) sayfamıza bakabilirsiniz.",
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
    guncellenme: "2026-12-22",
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
    slug: "sistem-belgelendirme",
    kategori: "Sistem Belgelendirme",
    baslik: "Sistem Belgelendirme",
    kisaAciklama:
      "ISO 9001, 14001, 45001 ve 50001 yönetim sistemleri belgelendirmesini şeffaf ve etkin bir süreçle yönetiyoruz.",
    ikon: "sistem",
    gorsel: "/gorseller/hizmetler/sistem-belgelendirme.webp",
    giris:
      "DVN Cert olarak tarafsız ve profesyonel belgelendirme çözümleri sunuyoruz. Deneyimli denetçi kadromuzla yönetim sistemi belgelendirme süreçlerinizi şeffaf ve etkin bir şekilde yönetiyoruz.\n\n" +
      "Kapsamımızdaki dört temel yönetim sistemi standardında, kuruluşunuzun uluslararası standartlara uyumunu bağımsızlık ve gizlilik ilkeleriyle değerlendiriyoruz.",
    faydalar: [
      "Tek noktadan dört yönetim sistemi belgelendirmesi",
      "Uluslararası standartlara göre düzenlenen sertifikalar",
      "Tarafsız, bağımsız ve gizlilik esaslı süreç",
      "Deneyimli denetçi kadrosu",
      "Şeffaf ve izlenebilir denetim adımları",
    ],
    surec: isoSurec,
    altStandartlar: ["iso-9001", "iso-14001", "iso-45001", "iso-50001"],
    sss: [
      {
        soru: "Sistem belgelendirmesi hangi standartları kapsıyor?",
        cevap:
          "DVN Cert, dört yönetim sistemi standardında belgelendirme yapar: ISO 9001 (Kalite), ISO 14001 (Çevre), ISO 45001 (İş Sağlığı ve Güvenliği) ve ISO 50001 (Enerji). Bu standartların her biri için ayrı ayrı veya birlikte başvurabilirsiniz.",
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

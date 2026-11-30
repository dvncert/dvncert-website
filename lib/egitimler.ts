/**
 * DVN Cert - Eğitimler (merkezi veri)
 *
 * Tüm eğitim detay sayfaları (/egitimler/[slug]) ve /egitimler hub sayfası bu
 * listeden beslenir (hizmetler gibi lib'den; DB senkronu gerekmez).
 *
 * KURAL: Tüm eğitimler GENEL KATILIMA AÇIKTIR. Kurum bazlı / firmaya özel grup
 * eğitimi YAPILMAZ. İçerikte bu çerçeve korunmalıdır.
 *
 * Belge çerçevesi: Katılımcılara "DVN Cert katılım belgesi" verilir; IRCA /
 * Exemplar Global gibi üçüncü taraf onay iddiası YAPILMAZ.
 *
 * giris alanı: paragraflar boş satır (\n\n) ile ayrılır; satır içi link için
 * markdown `[metin](/yol)` kullanılır (IcerikMetin render eder).
 */

export type EgitimSSS = { soru: string; cevap: string };

export type Egitim = {
  slug: string;
  /** Gruplama anahtarı — GRUPLAR listesinde tanımlı olmalı (ör. "ISO 9001", "Kalite Araçları", "Otomotiv") */
  standart: string;
  /** "Temel" | "İç Tetkikçi" | "Baş Denetçi" | "Tetkik" | "Entegre" | "Uygulama" | "Bilgilendirme" */
  seviye: string;
  baslik: string;
  /** Standart kodu, ör. "ISO 9001:2015" */
  kod?: string;
  ikon: string;
  /** Kapak görseli yolu (/gorseller/egitimler/<slug>.webp). Boşsa otomatik kapak gösterilir. */
  gorsel?: string;
  sure: string;
  yontem: string;
  onKosul: string;
  katilimBelgesi: string;
  kimlerKatilabilir: string;
  seoTitle: string;
  seoAciklama: string;
  kisaAciklama: string;
  giris: string;
  kazanimlar: string[];
  konular: string[];
  sss: EgitimSSS[];
  /** İlgili belgelendirme hizmeti slug'ı (iç linkleme) */
  ilgiliHizmet?: string;
  /** İlgili eğitim slug'ları */
  ilgiliEgitimler?: string[];
  /** İlgili blog slug'ları */
  ilgiliBloglar?: string[];
};

// ---- Ortak metinler (genel katılım / belge çerçevesi) ----
const YONTEM = "Çevrim içi (canlı online) veya yüz yüze sınıf ortamında, genel katılıma açık olarak düzenlenir.";
const BELGE = "Eğitimi tamamlayan katılımcılara DVN Cert katılım belgesi verilir.";
const ON_KOSUL_YOK = "Ön koşul bulunmamaktadır; konuya ilgi duyan herkes katılabilir.";
const ON_KOSUL_IC = "İlgili standardın temel düzeyde bilinmesi önerilir (zorunlu değildir).";
const ON_KOSUL_BAS = "İlgili standardın ve yönetim sistemi tetkikinin temel düzeyde bilinmesi önerilir.";

// ---- 2026 revizyonları (ISO 9001:2026 — 2026-09, 6. baskı; ISO 14001:2026 — 2026-04, 4. baskı) ----
// Geçiş: her iki standart için üç yıllık geçiş süresi. Kesin tarihler uluslararası
// geçiş dokümanlarıyla netleşir; sayfalarda gün bazlı tarih verilmez.
const GECIS_9001 =
  "ISO 9001'in yeni sürümü ISO 9001:2026, Eylül 2026'da yayımlandı. ISO 9001:2015 sertifikaları için üç yıllık bir geçiş süresi öngörülmektedir; eğitim içeriğimiz yeni sürüme göre güncellenmiştir ve 2015 sürümünden farkları ayrıca işlenir.";
const GECIS_14001 =
  "ISO 14001'in yeni sürümü ISO 14001:2026, Nisan 2026'da yayımlandı. ISO 14001:2015 sertifikaları için üç yıllık bir geçiş süresi öngörülmektedir; eğitim içeriğimiz yeni sürüme göre güncellenmiştir ve 2015 sürümünden farkları ayrıca işlenir.";
const DEGISIKLIK_9001 =
  "ISO 9001:2026 ile gelen değişiklikler: kalite kültürü ve etik davranış, risk ve fırsatların ayrı ele alınması, değişikliklerin planlanması ve iklim değişikliğinin kuruluş bağlamına dahil edilmesi";
const DEGISIKLIK_14001 =
  "ISO 14001:2026 ile gelen değişiklikler: genişleyen çevresel koşullar, çevresel risk ve fırsatlar, değişikliklerin planlanması ve dışarıdan sağlanan proses, ürün ve hizmetlerin kontrolü";
const GECIS_KONU_9001 = "ISO 9001:2015'ten ISO 9001:2026'ya geçiş: fark analizi ve geçiş tetkiki";
const GECIS_KONU_14001 = "ISO 14001:2015'ten ISO 14001:2026'ya geçiş: fark analizi ve geçiş tetkiki";
function sssGecis(std: "ISO 9001" | "ISO 14001"): EgitimSSS {
  const ay = std === "ISO 9001" ? "Eylül" : "Nisan";
  return {
    soru: `Eğitim ${std}:2026 sürümüne göre mi veriliyor?`,
    cevap: `Evet. ${std}:2026, ${ay} 2026'da yayımlandı ve eğitim içeriğimiz yeni sürüme göre güncellendi. ${std}:2015 ile çalışan katılımcılar için iki sürüm arasındaki farklar ve geçiş süreci de eğitimde ayrıca ele alınır.`,
  };
}

// ---- Konu omurgaları (standart konuları + seviye konuları) ----
function konuTemel(std: string[]): string[] {
  return [
    "Standardın amacı, kapsamı ve sağladığı faydalar",
    "Uyumlaştırılmış yapı (Harmonized Structure, Annex SL) ve madde yapısı",
    "Terimler ve tanımlar",
    ...std,
    "PUKÖ (Planla-Uygula-Kontrol Et-Önlem Al) döngüsü ve sürekli iyileştirme",
    "Dokümante edilmiş bilgi ve belgelendirmeye hazırlık",
  ];
}
function konuIc(std: string[]): string[] {
  return [
    ...std,
    "Tetkik prensipleri ve ISO 19011 yaklaşımı",
    "Tetkik programı, planı ve kontrol listelerinin hazırlanması",
    "Saha tetkik teknikleri: görüşme, gözlem ve objektif kanıt toplama",
    "Uygunsuzlukların tespiti, sınıflandırılması ve yazılması",
    "İç tetkik raporlama ve düzeltici faaliyet takibi",
  ];
}
function konuBas(std: string[]): string[] {
  return [
    ...std,
    "Tetkik sürecinin başlatılmasından takibine kadar tüm döngü",
    "Tetkik ekibi liderliği ve baş tetkikçinin sorumlulukları",
    "Açılış ve kapanış toplantılarının yönetimi",
    "Belgelendirme (3. taraf) tetkik süreci ve aşamaları (Aşama 1 / Aşama 2)",
    "Uygunsuzluk sınıflandırma, tetkikçi yetkinliği ve tarafsızlık",
  ];
}

// Standart bazlı konu kümeleri
const K9001 = [
  DEGISIKLIK_9001,
  "Müşteri odağı, liderlik, kalite kültürü ve kalite politikası",
  "Süreç yaklaşımı ve kalite hedefleri",
  "Risk ve fırsatların ele alınması",
  "Operasyon, tasarım ve tedarik (dış kaynak) kontrolü",
  "Performans değerlendirme ve sürekli iyileştirme",
];
const K14001 = [
  DEGISIKLIK_14001,
  "Çevre boyutlarının ve etkilerinin belirlenmesi",
  "Uygunluk yükümlülükleri (yasal ve diğer gereklilikler)",
  "Yaşam döngüsü perspektifi",
  "Acil duruma hazırlık ve müdahale",
  "Çevre performansının izlenmesi ve değerlendirilmesi",
];
const K45001 = [
  "Tehlike tanımlama ve risk değerlendirme",
  "Çalışanların katılımı ve danışma",
  "Yasal ve diğer İSG gereklilikleri",
  "Olay araştırma, düzeltici faaliyet ve sürekli iyileştirme",
  "İSG performansının izlenmesi ve ölçülmesi",
];
const K50001 = [
  "Enerji gözden geçirme (enerji etüdü)",
  "Enerji performans göstergeleri (EnPI) ve enerji baz çizgisi (EnB)",
  "Enerji verimliliği fırsatlarının belirlenmesi",
  "Enerji amaçları, hedefleri ve eylem planları",
  "Enerji performansının izlenmesi, ölçülmesi ve doğrulanması",
];

// ---- SSS üretici (kurs adına göre kişiselleştirir; ek olarak her kursa özgü 1 soru inline eklenir) ----
function sssOrtak(ad: string, sure: string, onKosul: string): EgitimSSS[] {
  return [
    { soru: `${ad} kaç gün sürüyor?`, cevap: `${ad} ${sure} olarak planlanır. Program çevrim içi veya yüz yüze, genel katılıma açık biçimde yürütülür.` },
    { soru: `${ad} online olarak alınabilir mi?`, cevap: `Evet. ${ad} çevrim içi (canlı online) ya da yüz yüze sınıf ortamında düzenlenir; her iki seçenek de genel katılıma açıktır.` },
    { soru: "Eğitime kimler katılabilir?", cevap: `Eğitimlerimiz genel katılıma açıktır; ilgilenen herkes bireysel olarak kayıt olabilir. ${onKosul}` },
    { soru: "Eğitim sonunda belge veriliyor mu?", cevap: BELGE },
  ];
}

export const egitimler: Egitim[] = [
  // ===================== ISO 9001 =====================
  {
    slug: "iso-9001-temel-egitimi",
    standart: "ISO 9001",
    seviye: "Temel",
    baslik: "ISO 9001 Temel Eğitimi",
    kod: "ISO 9001:2026",
    ikon: "kalite",
    gorsel: "/gorseller/egitimler/iso-9001-temel-egitimi.webp",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Kalite yönetim sistemini öğrenmek, kurmak veya sürdürmek isteyen herkes; kalite ekibi adayları ve standartla ilk kez tanışacak katılımcılar.",
    seoTitle: "ISO 9001:2026 Temel Eğitimi (Bilinçlendirme)",
    seoAciklama: "ISO 9001:2026 Kalite Yönetim Sistemi temel eğitimi: yeni sürümün gereklilikleri, 2015 sürümünden farklar ve geçiş. Çevrim içi veya yüz yüze, genel katılım.",
    kisaAciklama: "ISO 9001:2026 Kalite Yönetim Sistemi'nin gerekliliklerini, 2015 sürümünden farklarını ve uygulama mantığını kavratan temel eğitim.",
    giris:
      "ISO 9001 Temel Eğitimi, dünyanın en yaygın yönetim sistemi standardı olan ISO 9001'in güncel sürümü ISO 9001:2026'nın gerekliliklerini ve uygulama mantığını baştan sona kavramanızı sağlar. Standardın terminolojisi, madde yapısı ve kalite yönetimi ilkeleri uygulama örnekleriyle ele alınır.\n\n" +
      GECIS_9001 + "\n\n" +
      "Genel katılıma açık bu program; kalite yönetim sistemini öğrenmek, kurmak veya sürdürmek isteyen herkes için uygundur ve [ISO 9001 belgelendirme](/hizmetler/iso-9001) sürecine sağlam bir temel oluşturur. Bir sonraki adım için [ISO 9001 İç Tetkikçi Eğitimi](/egitimler/iso-9001-ic-tetkikci-egitimi) ile devam edebilirsiniz.",
    kazanimlar: [
      "ISO 9001:2026'nın amacını, kapsamını ve faydalarını açıklayabilme",
      "2015 sürümünden farkları ve geçiş sürecini açıklayabilme",
      "Madde bazlı gereklilikleri ve kalite yönetimi kavramlarını anlama",
      "Süreç yaklaşımı, risk temelli düşünme ve PUKÖ döngüsünü yorumlayabilme",
      "Standardın kuruluştaki uygulamasını değerlendirebilme",
      "Belgelendirme sürecine hazırlık için sağlam bir temel oluşturma",
    ],
    konular: konuTemel(K9001),
    sss: [
      ...sssOrtak("ISO 9001 Temel Eğitimi", "1 gün", ON_KOSUL_YOK),
      sssGecis("ISO 9001"),
      { soru: "ISO 9001 Temel Eğitimi ile İç Tetkikçi Eğitimi arasındaki fark nedir?", cevap: "Temel eğitim standardın gerekliliklerini öğretir; İç Tetkikçi Eğitimi ise bu gereklilikleri tetkik etmeyi (denetlemeyi) öğretir. Tetkik yapacaksanız temel eğitimin ardından İç Tetkikçi Eğitimi önerilir." },
    ],
    ilgiliHizmet: "iso-9001",
    ilgiliEgitimler: ["iso-9001-ic-tetkikci-egitimi", "iso-9001-bas-denetci-egitimi", "entegre-yonetim-sistemi-egitimi"],
    ilgiliBloglar: ["entegre-yonetim-sistemi-nedir"],
  },
  {
    slug: "iso-9001-ic-tetkikci-egitimi",
    standart: "ISO 9001",
    seviye: "İç Tetkikçi",
    baslik: "ISO 9001 İç Tetkikçi Eğitimi",
    kod: "ISO 9001:2026",
    ikon: "kalite",
    gorsel: "/gorseller/egitimler/iso-9001-ic-tetkikci-egitimi.webp",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_IC,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Kuruluşunda iç tetkik (iç denetim) yapacak veya yapan kişiler, kalite yönetim sistemi sorumluları ve süreç sahipleri.",
    seoTitle: "ISO 9001:2026 İç Tetkikçi (İç Denetçi) Eğitimi",
    seoAciklama: "ISO 9001:2026 iç tetkikçi eğitimi: ISO 19011'e göre tetkik planlama, yürütme, uygunsuzluk yazma ve raporlama; yeni sürüm şartları. Çevrim içi veya yüz yüze.",
    kisaAciklama: "ISO 19011 esaslı; ISO 9001 kalite yönetim sisteminde iç tetkik planlama, yürütme ve raporlama becerisi kazandıran eğitim.",
    giris:
      "ISO 9001 İç Tetkikçi Eğitimi, kalite yönetim sisteminizin iç tetkiklerini ISO 19011 rehberliğinde planlayıp yürütecek yetkinliği kazandırır. Tetkik sorularının hazırlanmasından uygunsuzlukların yazılmasına kadar tüm iç tetkik süreci uygulamalı olarak işlenir.\n\n" +
      GECIS_9001 + " İç tetkiklerin yeni şartlara göre yürütülmesi, geçiş hazırlığının da temel adımıdır.\n\n" +
      "Genel katılıma açık bu program, [ISO 9001 belgelendirme](/hizmetler/iso-9001) öncesi zorunlu olan iç tetkik gerekliliğini karşılamanıza yardımcı olur. Belgelendirme tetkikine hazırlık için [belgelendirme denetimine hazırlık](/blog/belgelendirme-denetimine-hazirlik) yazımızı da inceleyebilirsiniz.",
    kazanimlar: [
      "ISO 19011'e göre iç tetkik programı ve planı hazırlama",
      "ISO 9001:2026 gerekliliklerine göre tetkik sorusu ve kontrol listesi oluşturma",
      "Yeni sürümle gelen şartları (kalite kültürü, risk ve fırsatlar, değişiklik planlaması) tetkik edebilme",
      "Objektif kanıt toplama ve uygunsuzluk tespit etme",
      "Uygunsuzlukları doğru sınıflandırıp etkili biçimde yazabilme",
      "İç tetkik raporu hazırlama ve düzeltici faaliyetleri takip etme",
    ],
    konular: konuIc(["ISO 9001:2026 gerekliliklerinin tetkik bakışıyla gözden geçirilmesi", DEGISIKLIK_9001, "Süreç yaklaşımının tetkikte uygulanması", GECIS_KONU_9001]),
    sss: [
      ...sssOrtak("ISO 9001 İç Tetkikçi Eğitimi", "2 gün", ON_KOSUL_IC),
      sssGecis("ISO 9001"),
      { soru: "İç tetkikçi olmak için ISO 9001 Temel Eğitimi şart mı?", cevap: "Zorunlu değildir ancak önerilir. Standardın gerekliliklerine hâkim katılımcılar tetkik tekniklerine daha hızlı odaklanır. Temel bilgisi olmayanlar için önce ISO 9001 Temel Eğitimi tavsiye edilir." },
    ],
    ilgiliHizmet: "iso-9001",
    ilgiliEgitimler: ["iso-9001-temel-egitimi", "iso-9001-bas-denetci-egitimi", "iso-19011-tetkik-egitimi"],
    ilgiliBloglar: ["belgelendirme-denetimine-hazirlik"],
  },
  {
    slug: "iso-9001-bas-denetci-egitimi",
    standart: "ISO 9001",
    seviye: "Baş Denetçi",
    baslik: "ISO 9001 Baş Denetçi Eğitimi",
    kod: "ISO 9001:2026",
    ikon: "kalite",
    gorsel: "/gorseller/egitimler/iso-9001-bas-denetci-egitimi.webp",
    sure: "5 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_BAS,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Denetçi/baş denetçi olmayı hedefleyen profesyoneller, yönetim sistemi danışmanları ve deneyimli kalite uzmanları.",
    seoTitle: "ISO 9001:2026 Baş Denetçi Eğitimi (Lead Auditor)",
    seoAciklama: "ISO 9001:2026 baş denetçi (lead auditor) eğitimi: tetkik ekibi yönetimi, tüm tetkik döngüsü, belgelendirme ve geçiş tetkiki. Çevrim içi veya yüz yüze.",
    kisaAciklama: "ISO 9001 kalite yönetim sisteminde tetkik ekibi yönetme ve tetkikin tüm döngüsünü yürütme yetkinliği kazandıran ileri düzey eğitim.",
    giris:
      "ISO 9001 Baş Denetçi Eğitimi, kalite yönetim sistemi tetkiklerini bir ekip lideri olarak baştan sona yönetecek ileri düzey yetkinliği kazandırır. Tetkikin başlatılmasından raporlama ve takibine kadar tüm döngü, belgelendirme (3. taraf) tetkik süreci perspektifiyle uygulamalı işlenir.\n\n" +
      GECIS_9001 + " Geçiş tetkikinin nasıl planlanıp yürütüldüğü de programın parçasıdır.\n\n" +
      "Genel katılıma açık bu program; [ISO 9001 belgelendirme](/hizmetler/iso-9001) süreçlerini derinlemesine anlamak ve denetçilik kariyeri hedeflemek isteyenler içindir. Tetkik metodolojisi için [ISO 19011 Tetkik Eğitimi](/egitimler/iso-19011-tetkik-egitimi) tamamlayıcı niteliktedir.",
    kazanimlar: [
      "Tetkik ekibini yönetme ve baş tetkikçi rolünü üstlenme",
      "ISO 9001:2026 tetkikinin tüm döngüsünü planlama ve yürütme",
      "2015 sürümünden geçiş tetkikini planlama ve değerlendirme",
      "Açılış ve kapanış toplantılarını etkin biçimde yönetme",
      "Uygunsuzlukları sınıflandırma ve düzeltici faaliyetleri değerlendirme",
      "Belgelendirme tetkik süreçlerini ve tetkikçi tarafsızlığını kavrama",
    ],
    konular: konuBas(["ISO 9001:2026 gerekliliklerinin ileri düzeyde tetkik edilmesi", DEGISIKLIK_9001, "Tetkik kanıtı ve bulgu değerlendirmede karar verme", GECIS_KONU_9001]),
    sss: [
      ...sssOrtak("ISO 9001 Baş Denetçi Eğitimi", "5 gün", ON_KOSUL_BAS),
      sssGecis("ISO 9001"),
      { soru: "Baş Denetçi Eğitimi ile İç Tetkikçi Eğitimi arasındaki fark nedir?", cevap: "İç Tetkikçi Eğitimi kuruluş içi tetkiklere odaklanır. Baş Denetçi Eğitimi ise tetkik ekibi liderliği, belgelendirme (3. taraf) tetkik süreci ve daha kapsamlı bir tetkik metodolojisi içerir; süresi de daha uzundur." },
    ],
    ilgiliHizmet: "iso-9001",
    ilgiliEgitimler: ["iso-9001-ic-tetkikci-egitimi", "iso-19011-tetkik-egitimi", "iso-9001-temel-egitimi"],
    ilgiliBloglar: ["belgelendirme-denetimine-hazirlik", "iso-belgesi-gecerlilik-ve-yenileme"],
  },

  // ===================== ISO 14001 =====================
  {
    slug: "iso-14001-temel-egitimi",
    standart: "ISO 14001",
    seviye: "Temel",
    baslik: "ISO 14001 Temel Eğitimi",
    kod: "ISO 14001:2026",
    ikon: "cevre",
    gorsel: "/gorseller/egitimler/iso-14001-temel-egitimi.webp",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Çevre yönetim sistemini öğrenmek, kurmak veya sürdürmek isteyen herkes; çevre ve sürdürülebilirlik ekibi adayları.",
    seoTitle: "ISO 14001:2026 Temel Eğitimi (Bilinçlendirme)",
    seoAciklama: "ISO 14001:2026 Çevre Yönetim Sistemi temel eğitimi: çevre boyutları, uygunluk yükümlülükleri, yeni sürümdeki değişiklikler ve geçiş. Çevrim içi veya yüz yüze.",
    kisaAciklama: "ISO 14001:2026 Çevre Yönetim Sistemi'nin gerekliliklerini, 2015 sürümünden farklarını ve çevre yönetimi yaklaşımını kavratan temel eğitim.",
    giris:
      "ISO 14001 Temel Eğitimi, çevre yönetim sisteminin gerekliliklerini, çevre boyutları ve etkileri ile yaşam döngüsü perspektifini uygulama örnekleriyle kavramanızı sağlar. Standardın madde yapısı ve uygunluk yükümlülükleri ayrıntılı ele alınır.\n\n" +
      GECIS_14001 + " Değişikliklerin ayrıntısı için [ISO 14001:2026 değişiklikler ve geçiş](/blog/iso-14001-2026-degisiklikler-ve-gecis) yazımıza bakabilirsiniz.\n\n" +
      "Genel katılıma açık bu program; [ISO 14001 belgelendirme](/hizmetler/iso-14001) sürecine temel hazırlık sağlar. Tetkik yetkinliği için [ISO 14001 İç Tetkikçi Eğitimi](/egitimler/iso-14001-ic-tetkikci-egitimi) ile devam edebilirsiniz.",
    kazanimlar: [
      "ISO 14001:2026'nın amacını, kapsamını ve faydalarını açıklayabilme",
      "2015 sürümünden farkları ve geçiş sürecini açıklayabilme",
      "Çevre boyutları ve etkilerini belirleyebilme",
      "Uygunluk yükümlülüklerini ve yaşam döngüsü perspektifini anlama",
      "Standardın kuruluştaki uygulamasını değerlendirebilme",
      "Belgelendirme sürecine hazırlık için temel oluşturma",
    ],
    konular: konuTemel(K14001),
    sss: [
      ...sssOrtak("ISO 14001 Temel Eğitimi", "1 gün", ON_KOSUL_YOK),
      sssGecis("ISO 14001"),
      { soru: "ISO 14001 eğitimi ISO 9001 ile birlikte alınabilir mi?", cevap: "Evet. Birden fazla standardı tek sistemde yönetmek isteyenler için Entegre Yönetim Sistemi Eğitimi de uygundur; ISO 9001 ve ISO 45001 ile ortak yapıyı birlikte ele alır." },
    ],
    ilgiliHizmet: "iso-14001",
    ilgiliEgitimler: ["iso-14001-ic-tetkikci-egitimi", "iso-14001-bas-denetci-egitimi", "entegre-yonetim-sistemi-egitimi"],
    ilgiliBloglar: ["entegre-yonetim-sistemi-nedir"],
  },
  {
    slug: "iso-14001-ic-tetkikci-egitimi",
    standart: "ISO 14001",
    seviye: "İç Tetkikçi",
    baslik: "ISO 14001 İç Tetkikçi Eğitimi",
    kod: "ISO 14001:2026",
    ikon: "cevre",
    gorsel: "/gorseller/egitimler/iso-14001-ic-tetkikci-egitimi.webp",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_IC,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Çevre yönetim sisteminde iç tetkik yapacak/yapan kişiler ve çevre yönetim sistemi sorumluları.",
    seoTitle: "ISO 14001:2026 İç Tetkikçi (İç Denetçi) Eğitimi",
    seoAciklama: "ISO 14001:2026 iç tetkikçi (iç denetçi) eğitimi. ISO 19011'e göre çevre yönetim sistemi iç tetkiki, yeni sürüm şartları ve raporlama; genel katılıma açık.",
    kisaAciklama: "ISO 19011 esaslı; ISO 14001 çevre yönetim sisteminde iç tetkik yürütme becerisi kazandıran eğitim.",
    giris:
      "ISO 14001 İç Tetkikçi Eğitimi, çevre yönetim sisteminizin iç tetkiklerini ISO 19011 rehberliğinde planlayıp yürütecek yetkinliği kazandırır. Çevre boyutları, uygunluk yükümlülükleri ve performans göstergeleri tetkik bakışıyla ele alınır.\n\n" +
      GECIS_14001 + " Yeni sürüm, iç tetkiklerde tetkik amaçlarının da açıkça tanımlanmasını beklemektedir.\n\n" +
      "Genel katılıma açık bu program, [ISO 14001 belgelendirme](/hizmetler/iso-14001) öncesi gerekli iç tetkik şartını karşılamanıza yardımcı olur.",
    kazanimlar: [
      "ISO 19011'e göre çevre yönetim sistemi iç tetkik planı hazırlama",
      "ISO 14001:2026 gerekliliklerine göre tetkik sorusu ve kontrol listesi oluşturma",
      "Yeni sürümle gelen şartları (çevresel koşullar, risk ve fırsatlar, değişiklik planlaması) tetkik edebilme",
      "Çevre boyutları ve uygunluk yükümlülüklerini tetkik etme",
      "Uygunsuzlukları sınıflandırıp etkili biçimde yazabilme",
      "İç tetkik raporu hazırlama ve düzeltici faaliyetleri takip etme",
    ],
    konular: konuIc(["ISO 14001:2026 gerekliliklerinin tetkik bakışıyla gözden geçirilmesi", DEGISIKLIK_14001, "Çevre boyutları ve uygunluk yükümlülüklerinin tetkiki", GECIS_KONU_14001]),
    sss: [
      ...sssOrtak("ISO 14001 İç Tetkikçi Eğitimi", "2 gün", ON_KOSUL_IC),
      sssGecis("ISO 14001"),
      { soru: "Çevre mevzuatı bilgisi gerekli mi?", cevap: "Temel düzeyde uygunluk yükümlülükleri kavramı eğitimde ele alınır. Derinlemesine mevzuat uzmanlığı şart değildir; tetkik, uygunluğun nasıl değerlendirileceğine odaklanır." },
    ],
    ilgiliHizmet: "iso-14001",
    ilgiliEgitimler: ["iso-14001-temel-egitimi", "iso-14001-bas-denetci-egitimi", "iso-19011-tetkik-egitimi"],
    ilgiliBloglar: ["belgelendirme-denetimine-hazirlik"],
  },
  {
    slug: "iso-14001-bas-denetci-egitimi",
    standart: "ISO 14001",
    seviye: "Baş Denetçi",
    baslik: "ISO 14001 Baş Denetçi Eğitimi",
    kod: "ISO 14001:2026",
    ikon: "cevre",
    gorsel: "/gorseller/egitimler/iso-14001-bas-denetci-egitimi.webp",
    sure: "5 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_BAS,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Çevre alanında denetçi/baş denetçi olmayı hedefleyenler, danışmanlar ve deneyimli çevre yönetimi uzmanları.",
    seoTitle: "ISO 14001:2026 Baş Denetçi Eğitimi (Lead Auditor)",
    seoAciklama: "ISO 14001:2026 baş denetçi (lead auditor) eğitimi. Tetkik ekibi yönetimi, tüm tetkik döngüsü, belgelendirme ve geçiş tetkiki; genel katılıma açık.",
    kisaAciklama: "ISO 14001 çevre yönetim sisteminde tetkik ekibi yönetme ve tetkikin tüm döngüsünü yürütme yetkinliği kazandıran ileri düzey eğitim.",
    giris:
      "ISO 14001 Baş Denetçi Eğitimi, çevre yönetim sistemi tetkiklerini bir ekip lideri olarak baştan sona yönetecek ileri düzey yetkinliği kazandırır. Tüm tetkik döngüsü, belgelendirme (3. taraf) tetkik süreci perspektifiyle uygulamalı işlenir.\n\n" +
      GECIS_14001 + " Geçiş tetkikinin nasıl planlanıp yürütüldüğü de programın parçasıdır.\n\n" +
      "Genel katılıma açık bu program; [ISO 14001 belgelendirme](/hizmetler/iso-14001) süreçlerini derinlemesine anlamak ve çevre denetçiliği kariyeri hedeflemek isteyenler içindir.",
    kazanimlar: [
      "Tetkik ekibini yönetme ve baş tetkikçi rolünü üstlenme",
      "ISO 14001:2026 tetkikinin tüm döngüsünü planlama ve yürütme",
      "2015 sürümünden geçiş tetkikini planlama ve değerlendirme",
      "Açılış ve kapanış toplantılarını etkin biçimde yönetme",
      "Uygunsuzlukları sınıflandırma ve düzeltici faaliyetleri değerlendirme",
      "Belgelendirme tetkik süreçlerini ve tetkikçi tarafsızlığını kavrama",
    ],
    konular: konuBas(["ISO 14001:2026 gerekliliklerinin ileri düzeyde tetkik edilmesi", DEGISIKLIK_14001, "Çevre performansı ve uygunluk değerlendirmede karar verme", GECIS_KONU_14001]),
    sss: [
      ...sssOrtak("ISO 14001 Baş Denetçi Eğitimi", "5 gün", ON_KOSUL_BAS),
      sssGecis("ISO 14001"),
      { soru: "ISO 9001 baş denetçisiysem ISO 14001 için tekrar mı eğitim almalıyım?", cevap: "Tetkik metodolojisi ortak olsa da her standardın gereklilikleri farklıdır. ISO 14001'in çevre boyutları ve uygunluk yükümlülükleri gibi konularına özgü yetkinlik için standarda özel eğitim önerilir." },
    ],
    ilgiliHizmet: "iso-14001",
    ilgiliEgitimler: ["iso-14001-ic-tetkikci-egitimi", "iso-19011-tetkik-egitimi", "iso-14001-temel-egitimi"],
    ilgiliBloglar: ["belgelendirme-denetimine-hazirlik"],
  },

  // ===================== ISO 45001 =====================
  {
    slug: "iso-45001-temel-egitimi",
    standart: "ISO 45001",
    seviye: "Temel",
    baslik: "ISO 45001 Temel Eğitimi",
    kod: "ISO 45001:2018",
    ikon: "isg",
    gorsel: "/gorseller/egitimler/iso-45001-temel-egitimi.webp",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "İş sağlığı ve güvenliği yönetim sistemini öğrenmek isteyen herkes; İSG ekibi adayları ve ilgili profesyoneller.",
    seoTitle: "ISO 45001 Temel Eğitimi (Bilinçlendirme)",
    seoAciklama: "ISO 45001:2018 İSG Yönetim Sistemi temel eğitimi: tehlike tanımlama, risk değerlendirme ve uygulama. Çevrim içi veya yüz yüze, genel katılım.",
    kisaAciklama: "ISO 45001:2018 İSG Yönetim Sistemi'nin gerekliliklerini ve risk temelli İSG yaklaşımını kavratan temel eğitim.",
    giris:
      "ISO 45001 Temel Eğitimi, iş sağlığı ve güvenliği yönetim sisteminin gerekliliklerini; tehlike tanımlama, risk değerlendirme ve çalışan katılımı kavramlarıyla birlikte kavramanızı sağlar. Standardın madde yapısı ve yasal gereklilikler uygulama örnekleriyle ele alınır.\n\n" +
      "Genel katılıma açık bu program; [ISO 45001 belgelendirme](/hizmetler/iso-45001) sürecine temel hazırlık sağlar. Tetkik yetkinliği için [ISO 45001 İç Tetkikçi Eğitimi](/egitimler/iso-45001-ic-tetkikci-egitimi) ile devam edebilirsiniz.",
    kazanimlar: [
      "ISO 45001:2018'in amacını, kapsamını ve faydalarını açıklayabilme",
      "Tehlike tanımlama ve risk değerlendirme mantığını anlama",
      "Çalışan katılımı ve yasal gereklilikler kavramlarını yorumlayabilme",
      "Standardın kuruluştaki uygulamasını değerlendirebilme",
      "Belgelendirme sürecine hazırlık için temel oluşturma",
    ],
    konular: konuTemel(K45001),
    sss: [
      ...sssOrtak("ISO 45001 Temel Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "ISO 45001 eğitimi İSG uzmanlığı yerine geçer mi?", cevap: "Hayır. Bu eğitim ISO 45001 yönetim sistemi standardını öğretir; yasal İSG uzmanlık belgesinin (İSG profesyoneli) yerine geçmez. İkisi birbirini tamamlar." },
    ],
    ilgiliHizmet: "iso-45001",
    ilgiliEgitimler: ["iso-45001-ic-tetkikci-egitimi", "iso-45001-bas-denetci-egitimi", "entegre-yonetim-sistemi-egitimi"],
    ilgiliBloglar: ["entegre-yonetim-sistemi-nedir"],
  },
  {
    slug: "iso-45001-ic-tetkikci-egitimi",
    standart: "ISO 45001",
    seviye: "İç Tetkikçi",
    baslik: "ISO 45001 İç Tetkikçi Eğitimi",
    kod: "ISO 45001:2018",
    ikon: "isg",
    gorsel: "/gorseller/egitimler/iso-45001-ic-tetkikci-egitimi.webp",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_IC,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "İSG yönetim sisteminde iç tetkik yapacak/yapan kişiler, İSG sorumluları ve uzmanları.",
    seoTitle: "ISO 45001 İç Tetkikçi (İç Denetçi) Eğitimi",
    seoAciklama: "ISO 45001:2018 iç tetkikçi (iç denetçi) eğitimi. ISO 19011'e göre İSG yönetim sistemi iç tetkiki planlama, yürütme ve raporlama; genel katılıma açık.",
    kisaAciklama: "ISO 19011 esaslı; ISO 45001 İSG yönetim sisteminde iç tetkik yürütme becerisi kazandıran eğitim.",
    giris:
      "ISO 45001 İç Tetkikçi Eğitimi, İSG yönetim sisteminizin iç tetkiklerini ISO 19011 rehberliğinde planlayıp yürütecek yetkinliği kazandırır. Tehlike, risk ve yasal gereklilikler tetkik bakışıyla uygulamalı ele alınır.\n\n" +
      "Genel katılıma açık bu program, [ISO 45001 belgelendirme](/hizmetler/iso-45001) öncesi gerekli iç tetkik şartını karşılamanıza yardımcı olur.",
    kazanimlar: [
      "ISO 19011'e göre İSG iç tetkik planı hazırlama",
      "ISO 45001 gerekliliklerine göre tetkik sorusu ve kontrol listesi oluşturma",
      "Tehlike, risk ve yasal uygunluğu tetkik etme",
      "Uygunsuzlukları sınıflandırıp etkili biçimde yazabilme",
      "İç tetkik raporu hazırlama ve düzeltici faaliyetleri takip etme",
    ],
    konular: konuIc(["ISO 45001 gerekliliklerinin tetkik bakışıyla gözden geçirilmesi", "Tehlike, risk ve çalışan katılımının tetkiki"]),
    sss: [
      ...sssOrtak("ISO 45001 İç Tetkikçi Eğitimi", "2 gün", ON_KOSUL_IC),
      { soru: "İç tetkik ile saha İSG denetimi aynı şey mi?", cevap: "Hayır. İç tetkik, yönetim sisteminin ISO 45001 gerekliliklerine uygunluğunu değerlendirir; saha İSG denetimi ise operasyonel güvenlik koşullarına odaklanır. Bu eğitim yönetim sistemi iç tetkikini öğretir." },
    ],
    ilgiliHizmet: "iso-45001",
    ilgiliEgitimler: ["iso-45001-temel-egitimi", "iso-45001-bas-denetci-egitimi", "iso-19011-tetkik-egitimi"],
    ilgiliBloglar: ["belgelendirme-denetimine-hazirlik"],
  },
  {
    slug: "iso-45001-bas-denetci-egitimi",
    standart: "ISO 45001",
    seviye: "Baş Denetçi",
    baslik: "ISO 45001 Baş Denetçi Eğitimi",
    kod: "ISO 45001:2018",
    ikon: "isg",
    gorsel: "/gorseller/egitimler/iso-45001-bas-denetci-egitimi.webp",
    sure: "5 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_BAS,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "İSG alanında denetçi/baş denetçi olmayı hedefleyenler, danışmanlar ve deneyimli İSG uzmanları.",
    seoTitle: "ISO 45001 Baş Denetçi Eğitimi (Lead Auditor)",
    seoAciklama: "ISO 45001:2018 baş denetçi (lead auditor) eğitimi. Tetkik ekibi yönetimi, tüm tetkik döngüsü ve belgelendirme süreci; genel katılıma açık.",
    kisaAciklama: "ISO 45001 İSG yönetim sisteminde tetkik ekibi yönetme ve tetkikin tüm döngüsünü yürütme yetkinliği kazandıran ileri düzey eğitim.",
    giris:
      "ISO 45001 Baş Denetçi Eğitimi, İSG yönetim sistemi tetkiklerini bir ekip lideri olarak baştan sona yönetecek ileri düzey yetkinliği kazandırır. Tüm tetkik döngüsü, belgelendirme (3. taraf) tetkik süreci perspektifiyle uygulamalı işlenir.\n\n" +
      "Genel katılıma açık bu program; [ISO 45001 belgelendirme](/hizmetler/iso-45001) süreçlerini derinlemesine anlamak ve İSG denetçiliği kariyeri hedeflemek isteyenler içindir.",
    kazanimlar: [
      "Tetkik ekibini yönetme ve baş tetkikçi rolünü üstlenme",
      "ISO 45001 tetkikinin tüm döngüsünü planlama ve yürütme",
      "Açılış ve kapanış toplantılarını etkin biçimde yönetme",
      "Uygunsuzlukları sınıflandırma ve düzeltici faaliyetleri değerlendirme",
      "Belgelendirme tetkik süreçlerini ve tetkikçi tarafsızlığını kavrama",
    ],
    konular: konuBas(["ISO 45001 gerekliliklerinin ileri düzeyde tetkik edilmesi", "İSG performansı ve olay yönetiminin değerlendirilmesi"]),
    sss: [
      ...sssOrtak("ISO 45001 Baş Denetçi Eğitimi", "5 gün", ON_KOSUL_BAS),
      { soru: "Eğitim hangi sektörler için geçerli?", cevap: "ISO 45001 sektörden bağımsız bir standarttır; eğitim tetkik metodolojisini tüm sektörlere uygulanabilir biçimde öğretir. Katılımcılar kendi sektörlerinden örneklerle çalışabilir." },
    ],
    ilgiliHizmet: "iso-45001",
    ilgiliEgitimler: ["iso-45001-ic-tetkikci-egitimi", "iso-19011-tetkik-egitimi", "iso-45001-temel-egitimi"],
    ilgiliBloglar: ["belgelendirme-denetimine-hazirlik"],
  },

  // ===================== ISO 50001 =====================
  {
    slug: "iso-50001-temel-egitimi",
    standart: "ISO 50001",
    seviye: "Temel",
    baslik: "ISO 50001 Temel Eğitimi",
    kod: "ISO 50001:2018",
    ikon: "enerji",
    gorsel: "/gorseller/egitimler/iso-50001-temel-egitimi.webp",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Enerji yönetim sistemini öğrenmek isteyen herkes; enerji yöneticileri, enerji verimliliği ve sürdürülebilirlik ile ilgilenen profesyoneller.",
    seoTitle: "ISO 50001 Temel Eğitimi (Bilinçlendirme)",
    seoAciklama: "ISO 50001:2018 Enerji Yönetim Sistemi temel eğitimi. Enerji gözden geçirme, EnPI ve enerji verimliliği; çevrim içi veya yüz yüze, genel katılıma açık.",
    kisaAciklama: "ISO 50001:2018 Enerji Yönetim Sistemi'nin gerekliliklerini ve enerji performansı yaklaşımını kavratan temel eğitim.",
    giris:
      "ISO 50001 Temel Eğitimi, enerji yönetim sisteminin gerekliliklerini; enerji gözden geçirme (etüt), enerji performans göstergeleri (EnPI) ve enerji baz çizgisi (EnB) kavramlarıyla birlikte kavramanızı sağlar. Standardın madde yapısı uygulama örnekleriyle işlenir.\n\n" +
      "Genel katılıma açık bu program; [ISO 50001 belgelendirme](/hizmetler/iso-50001) sürecine temel hazırlık sağlar. Tetkik yetkinliği için [ISO 50001 İç Tetkikçi Eğitimi](/egitimler/iso-50001-ic-tetkikci-egitimi) ile devam edebilirsiniz.",
    kazanimlar: [
      "ISO 50001:2018'in amacını, kapsamını ve faydalarını açıklayabilme",
      "Enerji gözden geçirme ve EnPI/EnB kavramlarını anlama",
      "Enerji verimliliği fırsatlarını tanıyabilme",
      "Standardın kuruluştaki uygulamasını değerlendirebilme",
      "Belgelendirme sürecine hazırlık için temel oluşturma",
    ],
    konular: konuTemel(K50001),
    sss: [
      ...sssOrtak("ISO 50001 Temel Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "ISO 50001 enerji verimliliği yasal yükümlülükleriyle ilişkili mi?", cevap: "ISO 50001, enerji performansını sistemli biçimde yönetmenin uluslararası çerçevesidir ve enerji verimliliği çalışmalarını destekler. Eğitim, standardın gerekliliklerine odaklanır; ulusal mevzuat ayrıca değerlendirilmelidir." },
    ],
    ilgiliHizmet: "iso-50001",
    ilgiliEgitimler: ["iso-50001-ic-tetkikci-egitimi", "iso-50001-bas-denetci-egitimi", "entegre-yonetim-sistemi-egitimi"],
    ilgiliBloglar: ["entegre-yonetim-sistemi-nedir"],
  },
  {
    slug: "iso-50001-ic-tetkikci-egitimi",
    standart: "ISO 50001",
    seviye: "İç Tetkikçi",
    baslik: "ISO 50001 İç Tetkikçi Eğitimi",
    kod: "ISO 50001:2018",
    ikon: "enerji",
    gorsel: "/gorseller/egitimler/iso-50001-ic-tetkikci-egitimi.webp",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_IC,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Enerji yönetim sisteminde iç tetkik yapacak/yapan kişiler ve enerji yöneticileri.",
    seoTitle: "ISO 50001 İç Tetkikçi (İç Denetçi) Eğitimi",
    seoAciklama: "ISO 50001:2018 iç tetkikçi (iç denetçi) eğitimi. ISO 19011'e göre enerji yönetim sistemi iç tetkiki planlama, yürütme ve raporlama; genel katılıma açık.",
    kisaAciklama: "ISO 19011 esaslı; ISO 50001 enerji yönetim sisteminde iç tetkik yürütme becerisi kazandıran eğitim.",
    giris:
      "ISO 50001 İç Tetkikçi Eğitimi, enerji yönetim sisteminizin iç tetkiklerini ISO 19011 rehberliğinde planlayıp yürütecek yetkinliği kazandırır. Enerji gözden geçirme, EnPI ve enerji performansı tetkik bakışıyla uygulamalı ele alınır.\n\n" +
      "Genel katılıma açık bu program, [ISO 50001 belgelendirme](/hizmetler/iso-50001) öncesi gerekli iç tetkik şartını karşılamanıza yardımcı olur.",
    kazanimlar: [
      "ISO 19011'e göre enerji yönetim sistemi iç tetkik planı hazırlama",
      "ISO 50001 gerekliliklerine göre tetkik sorusu ve kontrol listesi oluşturma",
      "Enerji performansı ve EnPI'leri tetkik etme",
      "Uygunsuzlukları sınıflandırıp etkili biçimde yazabilme",
      "İç tetkik raporu hazırlama ve düzeltici faaliyetleri takip etme",
    ],
    konular: konuIc(["ISO 50001 gerekliliklerinin tetkik bakışıyla gözden geçirilmesi", "Enerji performansı ve EnPI'lerin tetkiki"]),
    sss: [
      ...sssOrtak("ISO 50001 İç Tetkikçi Eğitimi", "2 gün", ON_KOSUL_IC),
      { soru: "Enerji performansının tetkiki diğer standartlardan farklı mı?", cevap: "Evet, ISO 50001'in ayırt edici yönü enerji performansının sürekli iyileştirilmesini kanıtlarla değerlendirmesidir. Eğitim, EnPI ve baz çizgisi üzerinden performans iyileşmesini nasıl tetkik edeceğinizi öğretir." },
    ],
    ilgiliHizmet: "iso-50001",
    ilgiliEgitimler: ["iso-50001-temel-egitimi", "iso-50001-bas-denetci-egitimi", "iso-19011-tetkik-egitimi"],
    ilgiliBloglar: ["belgelendirme-denetimine-hazirlik"],
  },
  {
    slug: "iso-50001-bas-denetci-egitimi",
    standart: "ISO 50001",
    seviye: "Baş Denetçi",
    baslik: "ISO 50001 Baş Denetçi Eğitimi",
    kod: "ISO 50001:2018",
    ikon: "enerji",
    gorsel: "/gorseller/egitimler/iso-50001-bas-denetci-egitimi.webp",
    sure: "5 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_BAS,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Enerji alanında denetçi/baş denetçi olmayı hedefleyenler, danışmanlar ve deneyimli enerji yönetimi uzmanları.",
    seoTitle: "ISO 50001 Baş Denetçi Eğitimi (Lead Auditor)",
    seoAciklama: "ISO 50001:2018 baş denetçi (lead auditor) eğitimi. Tetkik ekibi yönetimi, tüm tetkik döngüsü ve belgelendirme süreci; genel katılıma açık.",
    kisaAciklama: "ISO 50001 enerji yönetim sisteminde tetkik ekibi yönetme ve tetkikin tüm döngüsünü yürütme yetkinliği kazandıran ileri düzey eğitim.",
    giris:
      "ISO 50001 Baş Denetçi Eğitimi, enerji yönetim sistemi tetkiklerini bir ekip lideri olarak baştan sona yönetecek ileri düzey yetkinliği kazandırır. Tüm tetkik döngüsü, belgelendirme (3. taraf) tetkik süreci perspektifiyle uygulamalı işlenir.\n\n" +
      "Genel katılıma açık bu program; [ISO 50001 belgelendirme](/hizmetler/iso-50001) süreçlerini derinlemesine anlamak ve enerji denetçiliği kariyeri hedeflemek isteyenler içindir.",
    kazanimlar: [
      "Tetkik ekibini yönetme ve baş tetkikçi rolünü üstlenme",
      "ISO 50001 tetkikinin tüm döngüsünü planlama ve yürütme",
      "Enerji performansının iyileştirildiğini kanıtlarla değerlendirme",
      "Uygunsuzlukları sınıflandırma ve düzeltici faaliyetleri değerlendirme",
      "Belgelendirme tetkik süreçlerini ve tetkikçi tarafsızlığını kavrama",
    ],
    konular: konuBas(["ISO 50001 gerekliliklerinin ileri düzeyde tetkik edilmesi", "Enerji performansı doğrulama ve EnPI değerlendirmede karar verme"]),
    sss: [
      ...sssOrtak("ISO 50001 Baş Denetçi Eğitimi", "5 gün", ON_KOSUL_BAS),
      { soru: "ISO 50001 baş denetçi eğitimi teknik enerji bilgisi gerektirir mi?", cevap: "Temel düzeyde enerji kavramları eğitimde ele alınır. İleri teknik enerji mühendisliği bilgisi şart olmamakla birlikte, enerji performansı konularına aşinalık katılımcıya avantaj sağlar." },
    ],
    ilgiliHizmet: "iso-50001",
    ilgiliEgitimler: ["iso-50001-ic-tetkikci-egitimi", "iso-19011-tetkik-egitimi", "iso-50001-temel-egitimi"],
    ilgiliBloglar: ["belgelendirme-denetimine-hazirlik", "iso-belgesi-gecerlilik-ve-yenileme"],
  },

  // ===================== ISO 19011 =====================
  {
    slug: "iso-19011-tetkik-egitimi",
    standart: "ISO 19011",
    seviye: "Tetkik",
    baslik: "ISO 19011 Yönetim Sistemleri Tetkik Eğitimi",
    kod: "ISO 19011:2018",
    ikon: "denetim",
    gorsel: "/gorseller/egitimler/iso-19011-tetkik-egitimi.webp",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_IC,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Her tür yönetim sistemi tetkiki yapacak iç tetkikçiler, tetkik programı yöneticileri ve denetim metodolojisini öğrenmek isteyenler.",
    seoTitle: "ISO 19011 Tetkik Eğitimi (Yönetim Sistemleri Denetimi)",
    seoAciklama: "ISO 19011:2018 yönetim sistemleri tetkik eğitimi. Tetkik prensipleri, tetkik programı yönetimi, tetkik faaliyetleri ve tetkikçi yetkinliği; genel katılıma açık.",
    kisaAciklama: "Yönetim sistemi türünden bağımsız; ISO 19011:2018 tetkik prensipleri, programı ve metodolojisini kazandıran eğitim.",
    giris:
      "ISO 19011 Tetkik Eğitimi, herhangi bir yönetim sistemi standardının tetkikinde geçerli olan ortak tetkik prensiplerini, tetkik programı yönetimini ve tetkik faaliyetlerini kazandırır. ISO 9001, 14001, 45001 ve 50001 dâhil tüm yönetim sistemlerinin tetkikinde uygulanabilir.\n\n" +
      "Genel katılıma açık bu program; iç tetkikçi ve baş denetçi eğitimlerinin metodolojik temelini oluşturur. Tetkikin uygulamada nasıl işlediğine dair [tedarikçi denetimi nedir](/blog/tedarikci-denetimi-nedir) yazımız da tamamlayıcıdır.",
    kazanimlar: [
      "ISO 19011 tetkik prensiplerini açıklayabilme",
      "Tetkik programı oluşturma ve yönetme",
      "Tetkik faaliyetlerini (başlatma, hazırlık, saha, raporlama) planlama",
      "Objektif kanıt toplama ve bulgu oluşturma",
      "Tetkikçi yetkinliğini ve davranışlarını değerlendirme",
    ],
    konular: [
      "ISO 19011:2018'in amacı ve kapsamı",
      "Tetkik prensipleri (bütünlük, adil sunum, mesleki özen, gizlilik, bağımsızlık, kanıta dayalılık, risk temelli yaklaşım)",
      "Tetkik programının yönetimi",
      "Tetkik faaliyetlerinin yürütülmesi: başlatma, hazırlık, saha tetkiki, raporlama, takip",
      "Tetkik bulgularının ve uygunsuzlukların oluşturulması",
      "Tetkikçi yetkinliği ve yetkinliğin değerlendirilmesi",
      "Uzaktan (online) tetkik teknikleri",
    ],
    sss: [
      ...sssOrtak("ISO 19011 Tetkik Eğitimi", "2 gün", ON_KOSUL_IC),
      { soru: "ISO 19011 bir belgelendirme standardı mıdır?", cevap: "Hayır. ISO 19011 belgelendirilebilir bir standart değil, yönetim sistemleri tetkiki için bir kılavuzdur. Tetkik prensiplerini ve metodolojisini tanımlar; bu eğitim de o metodolojiyi öğretir." },
      { soru: "Bu eğitim hangi standartların tetkikinde işime yarar?", cevap: "Tüm yönetim sistemi standartlarında (ISO 9001, 14001, 45001, 50001 ve diğerleri). ISO 19011 ortak tetkik metodolojisini verdiği için standarda özel iç tetkikçi/baş denetçi eğitimlerinin temelidir." },
    ],
    ilgiliHizmet: "sistem-belgelendirme",
    ilgiliEgitimler: ["iso-9001-ic-tetkikci-egitimi", "iso-9001-bas-denetci-egitimi", "entegre-yonetim-sistemi-egitimi"],
    ilgiliBloglar: ["tedarikci-denetimi-nedir", "belgelendirme-denetimine-hazirlik"],
  },

  // ===================== Entegre YS =====================
  {
    slug: "entegre-yonetim-sistemi-egitimi",
    standart: "Entegre YS",
    seviye: "Entegre",
    baslik: "Entegre Yönetim Sistemi (ISO 9001-14001-45001) Eğitimi",
    ikon: "sistem",
    gorsel: "/gorseller/egitimler/entegre-yonetim-sistemi-egitimi.webp",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_IC,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Birden fazla ISO standardını tek sistemde yöneten/yönetmek isteyen yönetim sistemi sorumluları, kalite-çevre-İSG ekipleri.",
    seoTitle: "Entegre Yönetim Sistemi Eğitimi (ISO 9001-14001-45001)",
    seoAciklama: "Entegre Yönetim Sistemi eğitimi: ISO 9001, 14001 ve 45001'i Annex SL yapısında birleştirme ve entegre tetkik. Çevrim içi veya yüz yüze.",
    kisaAciklama: "ISO 9001, 14001 ve 45001'i tek bir entegre yönetim sistemi çatısında birleştirme ve yönetme yaklaşımını kazandıran eğitim.",
    giris:
      "Entegre Yönetim Sistemi Eğitimi; ISO 9001 (kalite), ISO 14001 (çevre) ve ISO 45001 (İSG) standartlarını Annex SL ortak üst yapısı sayesinde tek bir yönetim sistemi çatısında nasıl birleştireceğinizi öğretir. Ortak ve standarda özgü gereklilikler karşılaştırmalı olarak ele alınır.\n\n" +
      "Genel katılıma açık bu program, tek denetimle birden çok standardı belgelendirmenin avantajlarını anlatır; ayrıntı için [entegre yönetim sistemi nedir](/blog/entegre-yonetim-sistemi-nedir) yazımıza ve [sistem belgelendirme](/hizmetler/sistem-belgelendirme) hizmetimize bakabilirsiniz.",
    kazanimlar: [
      "Annex SL ortak üst yapısını (HLS) ve standartların örtüşen maddelerini kavrama",
      "ISO 9001, 14001 ve 45001'in ortak ve farklı gerekliliklerini karşılaştırma",
      "Entegre bir yönetim sistemi kurma ve sürdürme yaklaşımını anlama",
      "Tek bir entegre tetkikle birden çok standardı değerlendirme",
      "Entegre belgelendirmenin zaman ve maliyet avantajlarını yorumlama",
    ],
    konular: [
      "Annex SL / yüksek seviye yapı (HLS) ve ortak terimler",
      "ISO 9001, 14001 ve 45001 maddelerinin karşılaştırmalı haritası",
      "Ortak süreçler: liderlik, risk ve fırsatlar, dokümante bilgi, iç tetkik",
      "Standarda özgü gereklilikler ve farkların yönetimi",
      "Entegre yönetim sisteminin kurulması ve sürdürülmesi",
      "Entegre tetkik planlaması ve yürütülmesi",
      "Entegre belgelendirme süreci ve avantajları",
    ],
    sss: [
      ...sssOrtak("Entegre Yönetim Sistemi Eğitimi", "2 gün", ON_KOSUL_IC),
      { soru: "Entegre eğitim için her üç standardı da bilmek gerekir mi?", cevap: "Standartların temel düzeyde bilinmesi faydalıdır ancak zorunlu değildir. Eğitim ortak yapıyı temel alır; tek tek standartlara derinlemesine hâkim olmayanlar için ilgili temel eğitimler de önerilir." },
      { soru: "ISO 50001 de entegrasyona dâhil edilebilir mi?", cevap: "Evet. Enerji yoğun kuruluşlar ISO 50001 enerji yönetim sistemini de aynı çatıya ekleyebilir. Eğitim, en yaygın 9001-14001-45001 üçlüsüne odaklanır; ek standartların entegrasyon mantığı da aktarılır." },
    ],
    ilgiliHizmet: "sistem-belgelendirme",
    ilgiliEgitimler: ["iso-9001-temel-egitimi", "iso-14001-temel-egitimi", "iso-45001-temel-egitimi"],
    ilgiliBloglar: ["entegre-yonetim-sistemi-nedir"],
  },

  // ===================== ISO/IEC 27001 =====================
  {
    slug: "iso-27001-temel-egitimi",
    standart: "ISO 27001",
    seviye: "Temel",
    baslik: "ISO 27001 Bilgi Güvenliği Temel Eğitimi",
    kod: "ISO/IEC 27001:2022",
    ikon: "bilgi",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Bilgi güvenliği yönetim sistemini öğrenmek, kurmak veya sürdürmek isteyen herkes; BT, bilgi güvenliği, kalite ve uyum ekipleri.",
    seoTitle: "ISO 27001 Temel Eğitimi (Bilgi Güvenliği)",
    seoAciklama: "ISO/IEC 27001:2022 bilgi güvenliği yönetim sistemi temel eğitimi: risk değerlendirme, Ek A kontrolleri ve uygulanabilirlik bildirgesi. Çevrim içi veya yüz yüze.",
    kisaAciklama: "ISO/IEC 27001:2022 bilgi güvenliği yönetim sisteminin şartlarını, risk yaklaşımını ve Ek A kontrollerini kavratan temel eğitim.",
    giris:
      "ISO 27001 Bilgi Güvenliği Temel Eğitimi, ISO/IEC 27001:2022 standardının şartlarını ve bilgi varlıklarının gizlilik, bütünlük ve erişilebilirliğini koruyan yönetim sistemi yaklaşımını kavramanızı sağlar. Bilgi güvenliği risk değerlendirmesi ve risk işleme, Ek A kontrolleri ve uygulanabilirlik bildirgesi uygulama örnekleriyle ele alınır.\n\n" +
      "Genel katılıma açık bu program; bilgi güvenliği yönetim sistemiyle ilk kez tanışacak katılımcılar ve sistemi kuracak ekipler için uygundur. Standardın genel çerçevesi için [ISO 27001 nedir](/blog/iso-27001-nedir-bilgi-guvenligi-yonetim-sistemi) yazımıza, tetkik yetkinliği için [ISO 27001 İç Tetkikçi Eğitimi](/egitimler/iso-27001-ic-tetkikci-egitimi) programına bakabilirsiniz.",
    kazanimlar: [
      "ISO/IEC 27001:2022'nin amacını, kapsamını ve şartlarını açıklayabilme",
      "Bilgi varlıklarını ve bilgi güvenliği risklerini belirleyebilme",
      "Risk değerlendirme ve risk işleme sürecini uygulayabilme",
      "Ek A kontrollerini ve uygulanabilirlik bildirgesini yorumlayabilme",
      "Bilgi güvenliği yönetim sisteminin kuruluştaki uygulamasını değerlendirebilme",
    ],
    konular: konuTemel([
      "Bilgi güvenliğinin temel kavramları: gizlilik, bütünlük ve erişilebilirlik",
      "Kuruluşun bağlamı, kapsam ve ilgili taraflar",
      "Bilgi güvenliği risk değerlendirmesi ve risk işleme",
      "Ek A kontrolleri: kurumsal, insan, fiziksel ve teknolojik kontroller",
      "Uygulanabilirlik bildirgesi (SoA) ve bilgi güvenliği hedefleri",
    ]),
    sss: [
      ...sssOrtak("ISO 27001 Bilgi Güvenliği Temel Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "Bu eğitim için teknik BT bilgisi gerekli mi?", cevap: "Hayır. ISO 27001 bir yönetim sistemi standardıdır; eğitim teknik uygulamadan çok risk temelli yönetim yaklaşımına odaklanır. BT dışındaki birimlerden katılımcılar da rahatlıkla takip edebilir." },
    ],
    ilgiliEgitimler: ["iso-27001-ic-tetkikci-egitimi", "iso-31000-risk-yonetimi-egitimi", "iso-19011-tetkik-egitimi"],
    ilgiliBloglar: ["iso-27001-nedir-bilgi-guvenligi-yonetim-sistemi"],
  },
  {
    slug: "iso-27001-ic-tetkikci-egitimi",
    standart: "ISO 27001",
    seviye: "İç Tetkikçi",
    baslik: "ISO 27001 İç Tetkikçi Eğitimi",
    kod: "ISO/IEC 27001:2022",
    ikon: "bilgi",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_IC,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Bilgi güvenliği yönetim sisteminde iç tetkik yapacak veya yapan kişiler, bilgi güvenliği ve uyum sorumluları.",
    seoTitle: "ISO 27001 İç Tetkikçi (İç Denetçi) Eğitimi",
    seoAciklama: "ISO/IEC 27001:2022 iç tetkikçi eğitimi: ISO 19011'e göre bilgi güvenliği iç tetkiki, Ek A kontrollerinin tetkiki ve raporlama. Çevrim içi veya yüz yüze.",
    kisaAciklama: "ISO 19011 esaslı; ISO/IEC 27001 bilgi güvenliği yönetim sisteminde iç tetkik planlama, yürütme ve raporlama becerisi kazandıran eğitim.",
    giris:
      "ISO 27001 İç Tetkikçi Eğitimi, bilgi güvenliği yönetim sisteminizin iç tetkiklerini ISO 19011 rehberliğinde planlayıp yürütecek yetkinliği kazandırır. Risk değerlendirmesinin, uygulanabilirlik bildirgesinin ve Ek A kontrollerinin etkinliğinin nasıl tetkik edileceği uygulamalı olarak işlenir.\n\n" +
      "Genel katılıma açık bu program, standardın zorunlu tuttuğu iç tetkik şartını karşılamanıza yardımcı olur. Standardın şartlarına yeni başlayanlar için önce [ISO 27001 Bilgi Güvenliği Temel Eğitimi](/egitimler/iso-27001-temel-egitimi) önerilir.",
    kazanimlar: [
      "ISO 19011'e göre bilgi güvenliği iç tetkik programı ve planı hazırlama",
      "Risk değerlendirmesi ve uygulanabilirlik bildirgesini tetkik edebilme",
      "Ek A kontrollerinin uygulanmasını ve etkinliğini kanıtlarla değerlendirme",
      "Uygunsuzlukları sınıflandırıp etkili biçimde yazabilme",
      "İç tetkik raporu hazırlama ve düzeltici faaliyetleri takip etme",
    ],
    konular: konuIc([
      "ISO/IEC 27001:2022 şartlarının tetkik bakışıyla gözden geçirilmesi",
      "Risk değerlendirmesi, risk işleme planı ve uygulanabilirlik bildirgesinin tetkiki",
      "Ek A kontrollerinin tetkikinde kanıt toplama",
    ]),
    sss: [
      ...sssOrtak("ISO 27001 İç Tetkikçi Eğitimi", "2 gün", ON_KOSUL_IC),
      { soru: "Bilgi güvenliği tetkikinde teknik testler yapılıyor mu?", cevap: "Yönetim sistemi tetkiki; kayıt inceleme, görüşme ve gözlemle kontrollerin uygulandığını ve etkin olduğunu doğrular. Sızma testi gibi teknik testler tetkikin kendisi değil, tetkikte kanıt olarak incelenebilecek faaliyetlerdir." },
    ],
    ilgiliEgitimler: ["iso-27001-temel-egitimi", "iso-19011-tetkik-egitimi", "iso-31000-risk-yonetimi-egitimi"],
    ilgiliBloglar: ["iso-27001-nedir-bilgi-guvenligi-yonetim-sistemi", "ic-denetci-ic-tetkikci-egitimi-nedir"],
  },

  // ===================== ISO 22000 =====================
  {
    slug: "iso-22000-temel-egitimi",
    standart: "ISO 22000",
    seviye: "Temel",
    baslik: "ISO 22000 Gıda Güvenliği Temel Eğitimi",
    kod: "ISO 22000:2018",
    ikon: "gida",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Gıda zincirinde yer alan kuruluşlardan gıda güvenliği ekibi üyeleri, kalite ve üretim sorumluları ve gıda güvenliği yönetim sistemini öğrenmek isteyen herkes.",
    seoTitle: "ISO 22000 Temel Eğitimi (Gıda Güvenliği)",
    seoAciklama: "ISO 22000:2018 gıda güvenliği yönetim sistemi temel eğitimi: HACCP ilkeleri, ön koşul programları, OPRP ve KKN. Çevrim içi veya yüz yüze, genel katılım.",
    kisaAciklama: "ISO 22000:2018 gıda güvenliği yönetim sisteminin şartlarını, HACCP ilkelerini ve ön koşul programlarını kavratan temel eğitim.",
    giris:
      "ISO 22000 Gıda Güvenliği Temel Eğitimi, ISO 22000:2018 standardının şartlarını ve gıda zincirindeki tehlikelerin kontrolüne yönelik yönetim sistemi yaklaşımını kavramanızı sağlar. HACCP ilkeleri, ön koşul programları (ÖKP), operasyonel ön koşul programları (OÖKP) ve kritik kontrol noktaları (KKN) uygulama örnekleriyle ele alınır.\n\n" +
      "Genel katılıma açık bu program; gıda güvenliği ekibinde yer alan veya yer alacak katılımcılar için uygundur. Standardın genel çerçevesi için [ISO 22000 gıda güvenliği yönetim sistemi](/blog/iso-22000-gida-guvenligi-yonetim-sistemi) yazımıza bakabilirsiniz.",
    kazanimlar: [
      "ISO 22000:2018'in amacını, kapsamını ve şartlarını açıklayabilme",
      "Gıda güvenliği tehlikelerini belirleyip değerlendirebilme",
      "Ön koşul programları, OÖKP ve KKN ayrımını yapabilme",
      "HACCP planı ve tehlike kontrol planının mantığını kavrama",
      "Gıda güvenliği yönetim sisteminin kuruluştaki uygulamasını değerlendirebilme",
    ],
    konular: konuTemel([
      "Gıda zincirinde gıda güvenliği ve tehlike türleri",
      "Planlama ve kontrol için iki PUKÖ döngüsü: kurumsal ve operasyonel",
      "Ön koşul programları (ÖKP) ve izlenebilirlik",
      "Tehlike analizi, OÖKP ve kritik kontrol noktaları (KKN)",
      "Acil durumlara hazırlık, geri çağırma ve doğrulama faaliyetleri",
    ]),
    sss: [
      ...sssOrtak("ISO 22000 Gıda Güvenliği Temel Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "ISO 22000 ile HACCP arasındaki fark nedir?", cevap: "HACCP, gıda güvenliği tehlikelerini belirleyip kontrol eden bir yöntemdir. ISO 22000 ise HACCP ilkelerini ön koşul programları ve yönetim sistemi şartlarıyla birleştiren kapsamlı bir yönetim sistemi standardıdır." },
    ],
    ilgiliEgitimler: ["iso-22000-ic-tetkikci-egitimi", "iso-19011-tetkik-egitimi", "kok-neden-analizi-8d-egitimi"],
    ilgiliBloglar: ["iso-22000-gida-guvenligi-yonetim-sistemi", "gida-tedarikci-denetimi"],
  },
  {
    slug: "iso-22000-ic-tetkikci-egitimi",
    standart: "ISO 22000",
    seviye: "İç Tetkikçi",
    baslik: "ISO 22000 İç Tetkikçi Eğitimi",
    kod: "ISO 22000:2018",
    ikon: "gida",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_IC,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Gıda güvenliği yönetim sisteminde iç tetkik yapacak veya yapan kişiler, gıda güvenliği ekip liderleri ve kalite sorumluları.",
    seoTitle: "ISO 22000 İç Tetkikçi (İç Denetçi) Eğitimi",
    seoAciklama: "ISO 22000:2018 iç tetkikçi eğitimi: ISO 19011'e göre gıda güvenliği iç tetkiki, ÖKP, OÖKP ve KKN tetkiki ve raporlama. Çevrim içi veya yüz yüze.",
    kisaAciklama: "ISO 19011 esaslı; ISO 22000 gıda güvenliği yönetim sisteminde iç tetkik planlama, yürütme ve raporlama becerisi kazandıran eğitim.",
    giris:
      "ISO 22000 İç Tetkikçi Eğitimi, gıda güvenliği yönetim sisteminizin iç tetkiklerini ISO 19011 rehberliğinde planlayıp yürütecek yetkinliği kazandırır. Ön koşul programlarının, tehlike analizinin ve tehlike kontrol planının sahada nasıl tetkik edileceği uygulamalı olarak işlenir.\n\n" +
      "Genel katılıma açık bu program, iç tetkik şartını karşılamanıza ve gıda güvenliği ekibinin tetkik yetkinliğini güçlendirmenize yardımcı olur. Tedarik zincirindeki denetimler için [gıda tedarikçi denetimi](/blog/gida-tedarikci-denetimi) yazımız tamamlayıcıdır.",
    kazanimlar: [
      "ISO 19011'e göre gıda güvenliği iç tetkik programı ve planı hazırlama",
      "Ön koşul programlarını sahada tetkik edebilme",
      "Tehlike analizi, OÖKP ve KKN uygulamasını kanıtlarla değerlendirme",
      "Uygunsuzlukları sınıflandırıp etkili biçimde yazabilme",
      "İç tetkik raporu hazırlama ve düzeltici faaliyetleri takip etme",
    ],
    konular: konuIc([
      "ISO 22000:2018 şartlarının tetkik bakışıyla gözden geçirilmesi",
      "Ön koşul programlarının saha tetkiki",
      "Tehlike analizi ve tehlike kontrol planının (OÖKP ve KKN) tetkiki",
    ]),
    sss: [
      ...sssOrtak("ISO 22000 İç Tetkikçi Eğitimi", "2 gün", ON_KOSUL_IC),
      { soru: "Gıda sektöründe çalışmayanlar katılabilir mi?", cevap: "Evet. Eğitim genel katılıma açıktır. Gıda zincirine hizmet veren ambalaj, lojistik veya temizlik firmalarından katılımcılar da gıda güvenliği tetkik yaklaşımını öğrenebilir." },
    ],
    ilgiliEgitimler: ["iso-22000-temel-egitimi", "iso-19011-tetkik-egitimi", "kok-neden-analizi-8d-egitimi"],
    ilgiliBloglar: ["gida-tedarikci-denetimi", "ic-denetci-ic-tetkikci-egitimi-nedir"],
  },

  // ===================== Müşteri memnuniyeti ve risk =====================
  {
    slug: "iso-10002-musteri-memnuniyeti-egitimi",
    standart: "Müşteri ve Risk",
    seviye: "Temel",
    baslik: "ISO 10002 Müşteri Memnuniyeti ve Şikâyet Yönetimi Eğitimi",
    kod: "ISO 10002:2018",
    ikon: "musteri",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Müşteri hizmetleri, satış sonrası, kalite ve çağrı merkezi ekipleri; şikâyet yönetim sürecini kurmak veya iyileştirmek isteyen herkes.",
    seoTitle: "ISO 10002 Eğitimi (Müşteri Memnuniyeti ve Şikâyet Yönetimi)",
    seoAciklama: "ISO 10002:2018 müşteri memnuniyeti ve şikâyet yönetimi eğitimi: şikâyet yönetim süreci, yol gösterici ilkeler ve performans izleme. Çevrim içi veya yüz yüze.",
    kisaAciklama: "ISO 10002:2018 rehberliğinde müşteri şikâyetlerini etkin, adil ve izlenebilir biçimde yönetme yaklaşımını kazandıran eğitim.",
    giris:
      "ISO 10002 Müşteri Memnuniyeti ve Şikâyet Yönetimi Eğitimi, müşteri şikâyetlerinin alınmasından kapatılmasına kadar tüm sürecin ISO 10002:2018 rehberliğinde nasıl tasarlanıp yürütüleceğini anlatır. Şikâyetin bir iyileştirme fırsatına dönüştürülmesi ve müşteri memnuniyetinin ölçülmesi uygulama örnekleriyle ele alınır.\n\n" +
      "Genel katılıma açık bu program, ISO 9001'in müşteri odağı ve müşteri memnuniyeti şartlarıyla birlikte uygulanabilir. Kalite yönetim sistemi temeli için [ISO 9001 Temel Eğitimi](/egitimler/iso-9001-temel-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "Şikâyet yönetiminin yol gösterici ilkelerini açıklayabilme",
      "Şikâyetin alınmasından kapatılmasına kadar süreci tasarlayabilme",
      "Şikâyetleri değerlendirip önceliklendirebilme ve yanıtlayabilme",
      "Şikâyet verilerini analiz ederek iyileştirmeye dönüştürebilme",
      "Şikâyet yönetim sürecinin performansını izleyip değerlendirebilme",
    ],
    konular: [
      "ISO 10002:2018'in amacı, kapsamı ve ISO 9001 ile ilişkisi",
      "Yol gösterici ilkeler: erişilebilirlik, duyarlılık, nesnellik, gizlilik ve hesap verebilirlik",
      "Şikâyet yönetim çerçevesi: politika, sorumluluklar ve kaynaklar",
      "Şikâyet süreci: alma, kayıt, değerlendirme, yanıt, kapatma",
      "Müşteriyle iletişim ve şikâyetin geri bildirime dönüştürülmesi",
      "Şikâyet verilerinin analizi ve müşteri memnuniyetinin ölçülmesi",
      "Şikâyet yönetim sürecinin izlenmesi, tetkiki ve iyileştirilmesi",
    ],
    sss: [
      ...sssOrtak("ISO 10002 Müşteri Memnuniyeti Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "ISO 10002 bir şartlar standardı mıdır?", cevap: "ISO 10002 bir kılavuz standarttır; şikâyet yönetimi için yol gösterici ilkeler ve uygulama önerileri sunar. Kuruluşlar bu rehberliği ISO 9001 kalite yönetim sistemiyle birlikte uygulayabilir." },
    ],
    ilgiliHizmet: "iso-9001",
    ilgiliEgitimler: ["iso-9001-temel-egitimi", "kok-neden-analizi-8d-egitimi", "iso-31000-risk-yonetimi-egitimi"],
  },
  {
    slug: "iso-31000-risk-yonetimi-egitimi",
    standart: "Müşteri ve Risk",
    seviye: "Temel",
    baslik: "ISO 31000 Risk Yönetimi Eğitimi",
    kod: "ISO 31000:2018",
    ikon: "risk",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Yöneticiler, yönetim sistemi sorumluları, iç kontrol ve uyum ekipleri; kurumsal risk yönetimi yaklaşımını öğrenmek isteyen herkes.",
    seoTitle: "ISO 31000 Risk Yönetimi Eğitimi",
    seoAciklama: "ISO 31000:2018 risk yönetimi eğitimi: ilkeler, çerçeve ve risk yönetimi süreci; risk değerlendirme ve risk işleme. Çevrim içi veya yüz yüze, genel katılım.",
    kisaAciklama: "ISO 31000:2018 ilkeleri, çerçevesi ve süreciyle kurum genelinde risk yönetimi yaklaşımını kazandıran eğitim.",
    giris:
      "ISO 31000 Risk Yönetimi Eğitimi, risk yönetiminin ilkelerini, kuruluşa yerleştirilmesini sağlayan çerçeveyi ve risk yönetimi sürecini ISO 31000:2018 rehberliğinde anlatır. Risklerin tanımlanması, analizi, değerlendirilmesi ve işlenmesi örnek vakalar üzerinden uygulanır.\n\n" +
      "Genel katılıma açık bu program, yönetim sistemi standartlarının \"risk ve fırsatların ele alınması\" şartlarına sağlam bir yöntem temeli oluşturur. Tedarik zinciri riskleri için [tedarik zinciri risk yönetimi](/blog/tedarik-zinciri-risk-yonetimi) yazımız tamamlayıcıdır.",
    kazanimlar: [
      "Risk yönetiminin ilkelerini ve çerçevesini açıklayabilme",
      "Kapsam, bağlam ve risk kriterlerini belirleyebilme",
      "Riskleri tanımlayıp analiz edebilme ve değerlendirebilme",
      "Risk işleme seçeneklerini belirleyip eylem planı oluşturabilme",
      "Risk yönetimini izleme, gözden geçirme ve raporlama süreçlerine bağlayabilme",
    ],
    konular: [
      "ISO 31000:2018'in amacı, kapsamı ve temel terimler",
      "Risk yönetiminin ilkeleri",
      "Risk yönetimi çerçevesi: liderlik, tasarım, uygulama, değerlendirme ve iyileştirme",
      "Risk yönetimi süreci: iletişim ve danışma, kapsam, bağlam ve kriterler",
      "Risk değerlendirme: risk tanımlama, risk analizi ve risk değerlendirmesi",
      "Risk işleme, izleme ve gözden geçirme, kayıt ve raporlama",
      "Risk değerlendirme teknikleri ve yönetim sistemlerinde risk temelli düşünme",
    ],
    sss: [
      ...sssOrtak("ISO 31000 Risk Yönetimi Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "ISO 31000 belgelendirilebilir mi?", cevap: "Hayır. ISO 31000 bir kılavuz standarttır ve belgelendirme amacı taşımaz. Eğitim, risk yönetimini kurum genelinde ve ISO 9001, 14001, 45001 gibi yönetim sistemlerinde uygulamak için gereken yöntemi kazandırır." },
    ],
    ilgiliEgitimler: ["iso-27001-temel-egitimi", "fmea-egitimi", "iso-10002-musteri-memnuniyeti-egitimi"],
    ilgiliBloglar: ["tedarik-zinciri-risk-yonetimi"],
  },

  // ===================== Kalite araçları =====================
  {
    slug: "kok-neden-analizi-8d-egitimi",
    standart: "Kalite Araçları",
    seviye: "Uygulama",
    baslik: "Kök Neden Analizi ve 8D Problem Çözme Eğitimi",
    ikon: "analiz",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Kalite, üretim, müşteri temsilciliği ve tedarikçi kalite ekipleri; uygunsuzluk ve müşteri şikâyetlerini kalıcı olarak çözmek isteyen herkes.",
    seoTitle: "Kök Neden Analizi ve 8D Eğitimi",
    seoAciklama: "Kök neden analizi ve 8D eğitimi: 5 Neden, balık kılçığı (Ishikawa), kontrol altına alma, düzeltici faaliyet ve 8D raporu. Çevrim içi veya yüz yüze.",
    kisaAciklama: "Uygunsuzluk ve şikâyetleri kök nedenine inerek kalıcı biçimde çözmek için 8D yöntemini ve kök neden analizi tekniklerini kazandıran eğitim.",
    giris:
      "Kök Neden Analizi ve 8D Problem Çözme Eğitimi, bir uygunsuzluğun belirtisini değil kök nedenini bulup kalıcı olarak ortadan kaldırmayı amaçlayan disiplinli bir problem çözme yaklaşımı kazandırır. Ekip kurmaktan problemi tanımlamaya, geçici önlemden kalıcı düzeltici faaliyete ve tekrarın önlenmesine kadar 8D'nin her adımı gerçek vakalar üzerinden uygulanır.\n\n" +
      "Genel katılıma açık bu program; müşteri şikâyetlerine 8D raporu hazırlayan tedarikçiler ve iç tetkik bulgularını kalıcı olarak kapatmak isteyen kuruluşlar için uygundur. Denetim bulgularının nasıl sınıflandırıldığı için [majör ve minör uygunsuzluk](/blog/major-minor-uygunsuzluk-nedir) yazımıza bakabilirsiniz.",
    kazanimlar: [
      "Problemi ölçülebilir ve net biçimde tanımlayabilme",
      "Geçici kontrol altına alma ile kalıcı düzeltici faaliyeti ayırt edebilme",
      "5 Neden ve balık kılçığı diyagramıyla kök nedene ulaşabilme",
      "Düzeltici faaliyetin etkinliğini doğrulayabilme ve tekrarı önleyebilme",
      "Müşteriye sunulacak 8D raporunu eksiksiz hazırlayabilme",
    ],
    konular: [
      "Problem çözmede disiplinli yaklaşım ve 8D'nin yapısı",
      "D1–D2: Ekibin oluşturulması ve problemin tanımlanması (5N1K, olan/olmayan analizi)",
      "D3: Geçici önlemler ve kontrol altına alma",
      "D4: Kök neden analizi: 5 Neden, balık kılçığı (Ishikawa) ve kaçış noktası",
      "D5–D6: Kalıcı düzeltici faaliyetlerin seçilmesi, uygulanması ve doğrulanması",
      "D7–D8: Tekrarın önlenmesi, öğrenilen dersler ve ekibin takdir edilmesi",
      "8D raporunun hazırlanması ve sık yapılan hatalar",
    ],
    sss: [
      ...sssOrtak("Kök Neden Analizi ve 8D Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "8D yalnızca otomotiv sektöründe mi kullanılır?", cevap: "Hayır. 8D otomotivde yaygınlaşmış olsa da her sektörde uygunsuzluk, müşteri şikâyeti ve tetkik bulgularının kalıcı çözümü için kullanılabilen genel bir problem çözme yöntemidir." },
    ],
    ilgiliHizmet: "iso-9001",
    ilgiliEgitimler: ["yedi-temel-kalite-araci-egitimi", "fmea-egitimi", "iso-9001-ic-tetkikci-egitimi"],
    ilgiliBloglar: ["major-minor-uygunsuzluk-nedir"],
  },
  {
    slug: "fmea-egitimi",
    standart: "Kalite Araçları",
    seviye: "Uygulama",
    baslik: "FMEA Eğitimi (AIAG & VDA)",
    kod: "AIAG & VDA FMEA",
    ikon: "analiz",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Tasarım, proses, kalite ve üretim mühendisleri; otomotiv ve diğer sektörlerde risk analizi yapan ekipler.",
    seoTitle: "FMEA Eğitimi (AIAG & VDA, DFMEA ve PFMEA)",
    seoAciklama: "AIAG & VDA FMEA eğitimi: 7 adımlı yaklaşım, DFMEA, PFMEA, eylem önceliği (AP) ve uygulamalı FMEA çalışması. Çevrim içi veya yüz yüze, genel katılım.",
    kisaAciklama: "AIAG & VDA FMEA el kitabının 7 adımlı yaklaşımıyla tasarım ve proses hata türleri ve etkileri analizini uygulamalı olarak kazandıran eğitim.",
    giris:
      "FMEA Eğitimi, ürün ve proseslerde ortaya çıkabilecek hataları henüz oluşmadan belirleyip önlemeye yönelik hata türleri ve etkileri analizini AIAG & VDA FMEA el kitabının yaklaşımıyla anlatır. Tasarım FMEA (DFMEA) ve proses FMEA (PFMEA), 7 adımlı yöntem ve eylem önceliği (AP) değerlendirmesi örnek bir ürün üzerinde uygulamalı olarak çalışılır.\n\n" +
      "Genel katılıma açık bu program, IATF 16949 kapsamında çalışan otomotiv tedarikçileri başta olmak üzere risk temelli ürün ve proses geliştirme yapan tüm kuruluşlar için uygundur. Çekirdek araçların bütünü için [APQP, PPAP ve Kontrol Planı Eğitimi](/egitimler/apqp-ppap-kontrol-plani-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "AIAG & VDA FMEA'nın 7 adımlı yaklaşımını uygulayabilme",
      "Yapı, fonksiyon ve hata analizini sistematik biçimde kurabilme",
      "Şiddet, oluşma ve tespit değerlendirmesi yapabilme",
      "Eylem önceliğine (AP) göre iyileştirme faaliyetlerini belirleyebilme",
      "DFMEA ve PFMEA çıktılarını kontrol planına bağlayabilme",
    ],
    konular: [
      "FMEA'nın amacı, türleri (DFMEA, PFMEA, FMEA-MSR) ve AIAG & VDA yaklaşımı",
      "Adım 1: Planlama ve hazırlık",
      "Adım 2–3: Yapı analizi ve fonksiyon analizi",
      "Adım 4: Hata analizi (hata etkisi, hata türü, hata nedeni)",
      "Adım 5: Risk analizi: şiddet, oluşma, tespit ve eylem önceliği (AP)",
      "Adım 6–7: Optimizasyon ve sonuçların dokümantasyonu",
      "FMEA ile kontrol planı ve proses akış şeması arasındaki bağlantı",
    ],
    sss: [
      ...sssOrtak("FMEA Eğitimi", "2 gün", ON_KOSUL_YOK),
      { soru: "Eski RPN yaklaşımı ile eylem önceliği (AP) arasındaki fark nedir?", cevap: "RPN, şiddet, oluşma ve tespit puanlarının çarpımına dayanır ve farklı riskleri aynı sayıyla gösterebilir. AIAG & VDA yaklaşımındaki eylem önceliği ise şiddeti öne alarak hangi risklerde öncelikle önlem alınması gerektiğini Yüksek, Orta ve Düşük olarak belirler." },
    ],
    ilgiliHizmet: "tedarikci-denetimi",
    ilgiliEgitimler: ["apqp-ppap-kontrol-plani-egitimi", "spc-msa-egitimi", "iatf-16949-temel-egitimi"],
    ilgiliBloglar: ["otomotiv-tedarikci-denetimi"],
  },
  {
    slug: "spc-msa-egitimi",
    standart: "Kalite Araçları",
    seviye: "Uygulama",
    baslik: "SPC ve MSA Eğitimi",
    ikon: "analiz",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Kalite kontrol, proses ve üretim mühendisleri, metroloji ve laboratuvar sorumluları; ölçüm ve proses verisiyle karar veren ekipler.",
    seoTitle: "SPC ve MSA Eğitimi (Proses Kontrol ve Ölçüm Analizi)",
    seoAciklama: "SPC ve MSA eğitimi: kontrol kartları, proses yeterliliği (Cp, Cpk, Pp, Ppk), Gage R&R, sapma, doğrusallık ve kararlılık. Çevrim içi veya yüz yüze.",
    kisaAciklama: "İstatistiksel proses kontrol (SPC) ve ölçüm sistemleri analizi (MSA) ile proses değişkenliğini ve ölçüm güvenilirliğini yönetmeyi kazandıran eğitim.",
    giris:
      "SPC ve MSA Eğitimi, proses verisine dayanarak doğru karar vermenin iki temelini birlikte ele alır: ölçüm sisteminizin güvenilir olup olmadığını gösteren ölçüm sistemleri analizi (MSA) ve prosesin kararlı ve yeterli olup olmadığını gösteren istatistiksel proses kontrol (SPC). Kontrol kartları, proses yeterlilik indeksleri ve Gage R&R çalışmaları örnek veri setleri üzerinde uygulanır.\n\n" +
      "Genel katılıma açık bu program, otomotiv çekirdek araçlarını uygulayan tedarikçiler ve seri üretimde proses kontrolünü güçlendirmek isteyen tüm kuruluşlar için uygundur. Risk analizi için [FMEA Eğitimi](/egitimler/fmea-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "Ölçüm sisteminin sapma, doğrusallık ve kararlılığını değerlendirebilme",
      "Gage R&R çalışması yapıp sonucunu kabul kriterlerine göre yorumlayabilme",
      "Uygun kontrol kartını seçip kurabilme ve yorumlayabilme",
      "Özel ve genel neden değişkenliğini ayırt edebilme",
      "Cp, Cpk, Pp ve Ppk ile proses yeterliliğini hesaplayıp değerlendirebilme",
    ],
    konular: [
      "Değişkenlik kavramı ve veriye dayalı karar verme",
      "MSA: ölçüm sistemi değişkenliği, sapma, doğrusallık ve kararlılık",
      "Gage R&R (ortalama-açıklık ve ANOVA yöntemleri) ve kabul kriterleri",
      "Özellik (attribute) ölçüm sistemlerinin analizi",
      "SPC: değişken ve özellik kontrol kartları",
      "Kontrol kartlarının yorumlanması ve proses dışı durumlara tepki",
      "Proses yeterliliği ve performansı: Cp, Cpk, Pp, Ppk",
    ],
    sss: [
      ...sssOrtak("SPC ve MSA Eğitimi", "2 gün", ON_KOSUL_YOK),
      { soru: "Eğitimde yazılım kullanılıyor mu?", cevap: "Hesaplamalar örnek veri setleri üzerinde elektronik tablo ile adım adım yapılır; amaç yöntemi kavramaktır. Katılımcılar aynı yaklaşımı kendi istatistik yazılımlarında uygulayabilir." },
    ],
    ilgiliHizmet: "tedarikci-denetimi",
    ilgiliEgitimler: ["fmea-egitimi", "apqp-ppap-kontrol-plani-egitimi", "yedi-temel-kalite-araci-egitimi"],
    ilgiliBloglar: ["otomotiv-tedarikci-denetimi"],
  },
  {
    slug: "yedi-temel-kalite-araci-egitimi",
    standart: "Kalite Araçları",
    seviye: "Uygulama",
    baslik: "7 Temel Kalite Aracı Eğitimi",
    ikon: "analiz",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Üretim ve hizmet sektöründen kalite, süreç iyileştirme ve operasyon ekipleri; veriye dayalı iyileştirme yapmak isteyen herkes.",
    seoTitle: "7 Temel Kalite Aracı Eğitimi",
    seoAciklama: "7 temel kalite aracı eğitimi: kontrol formu, histogram, Pareto, sebep-sonuç diyagramı, dağılım diyagramı, kontrol kartı ve tabakalaşma. Online veya yüz yüze.",
    kisaAciklama: "Kontrol formundan Pareto analizine, sebep-sonuç diyagramından kontrol kartına yedi temel kalite aracıyla veriye dayalı iyileştirmeyi kazandıran eğitim.",
    giris:
      "7 Temel Kalite Aracı Eğitimi, kalite problemlerinin büyük bölümünü çözmeye yeten basit ama güçlü araçları uygulamalı olarak öğretir. Veri toplamadan önceliklendirmeye, neden analizinden prosesin izlenmesine kadar her araç PUKÖ döngüsü içinde nerede kullanılacağıyla birlikte ele alınır.\n\n" +
      "Genel katılıma açık bu program, kalite çemberleri ve iyileştirme ekipleri için iyi bir başlangıçtır. Problemleri yapılandırılmış bir yöntemle kalıcı olarak çözmek için [Kök Neden Analizi ve 8D Eğitimi](/egitimler/kok-neden-analizi-8d-egitimi) ile devam edebilirsiniz.",
    kazanimlar: [
      "Doğru veriyi doğru biçimde toplayabilme",
      "Pareto analiziyle iyileştirme önceliklerini belirleyebilme",
      "Sebep-sonuç diyagramıyla olası nedenleri sistematik biçimde sıralayabilme",
      "Histogram, dağılım diyagramı ve kontrol kartını yorumlayabilme",
      "Araçları PUKÖ döngüsü içinde bir iyileştirme projesinde kullanabilme",
    ],
    konular: [
      "Veriye dayalı iyileştirme ve PUKÖ döngüsü",
      "Kontrol formu (veri toplama formu) ve tabakalaşma",
      "Histogram ve dağılımın yorumlanması",
      "Pareto analizi ile önceliklendirme",
      "Sebep-sonuç (balık kılçığı / Ishikawa) diyagramı",
      "Dağılım (serpme) diyagramı ve ilişki analizi",
      "Kontrol kartına giriş ve örnek iyileştirme çalışması",
    ],
    sss: [
      ...sssOrtak("7 Temel Kalite Aracı Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "İstatistik bilgisi gerekli mi?", cevap: "Hayır. Araçlar temel matematik bilgisiyle uygulanabilecek şekilde anlatılır. Daha ileri istatistiksel yöntemler için SPC ve MSA Eğitimi önerilir." },
    ],
    ilgiliHizmet: "iso-9001",
    ilgiliEgitimler: ["kok-neden-analizi-8d-egitimi", "spc-msa-egitimi", "iso-9001-temel-egitimi"],
  },

  // ===================== Otomotiv (IATF 16949) =====================
  {
    slug: "iatf-16949-temel-egitimi",
    standart: "Otomotiv",
    seviye: "Temel",
    baslik: "IATF 16949 Temel Eğitimi",
    kod: "IATF 16949:2016",
    ikon: "otomotiv",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: "ISO 9001'in temel düzeyde bilinmesi önerilir (zorunlu değildir).",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Otomotiv tedarik zincirindeki kuruluşlardan kalite, üretim, mühendislik ve satın alma ekipleri; IATF 16949'a geçmeye hazırlanan kuruluşlar.",
    seoTitle: "IATF 16949 Temel Eğitimi (Otomotiv Kalite Yönetim Sistemi)",
    seoAciklama: "IATF 16949:2016 temel eğitimi: ISO 9001'e ek otomotiv şartları, müşteriye özel şartlar, çekirdek araçlar ve ürün güvenliği. Çevrim içi veya yüz yüze.",
    kisaAciklama: "IATF 16949:2016 otomotiv kalite yönetim sistemi şartlarını, müşteriye özel şartları ve çekirdek araçlarla ilişkisini kavratan temel eğitim.",
    giris:
      "IATF 16949 Temel Eğitimi, otomotiv sektörünün kalite yönetim sistemi standardı IATF 16949:2016'nın şartlarını ve ISO 9001 ile birlikte nasıl uygulandığını anlatır. Müşteriye özel şartlar (CSR), ürün güvenliği, tedarikçi geliştirme, garanti yönetimi ve otomotiv çekirdek araçlarının sistemdeki yeri uygulama örnekleriyle ele alınır.\n\n" +
      "Genel katılıma açık bu program, otomotiv müşterilerine parça veya hizmet sağlayan kuruluşlar için uygundur. Otomotiv tedarikçilerinin nasıl denetlendiğini [otomotiv tedarikçi denetimi](/blog/otomotiv-tedarikci-denetimi) yazımızda bulabilirsiniz. IATF 16949 belgelendirmesi yalnızca IATF tarafından tanınan belgelendirme kuruluşlarınca yapılır; bu eğitim belgelendirme değil yetkinlik kazandırma amaçlıdır.",
    kazanimlar: [
      "IATF 16949'un ISO 9001 ile ilişkisini ve yapısını açıklayabilme",
      "Otomotive özgü ek şartları yorumlayabilme",
      "Müşteriye özel şartların sisteme nasıl dahil edileceğini kavrama",
      "Çekirdek araçların (APQP, PPAP, FMEA, SPC, MSA) sistemdeki yerini anlama",
      "Otomotiv proses yaklaşımıyla süreçleri tanımlayabilme",
    ],
    konular: [
      "IATF 16949'un amacı, kapsamı ve ISO 9001 ile birlikte uygulanması",
      "Otomotiv proses yaklaşımı ve süreç (kaplumbağa) diyagramları",
      "Müşteriye özel şartlar (CSR) ve müşteri odaklı süreçler",
      "Ürün güvenliği, tasarım ve geliştirme ile ürün onay süreci",
      "Tedarikçi seçimi, izleme ve tedarikçi geliştirme",
      "Üretim kontrolü, uygun olmayan ürün, garanti yönetimi ve problem çözme",
      "Çekirdek araçlara genel bakış: APQP, PPAP, FMEA, SPC, MSA",
    ],
    sss: [
      ...sssOrtak("IATF 16949 Temel Eğitimi", "2 gün", "ISO 9001'in temel düzeyde bilinmesi önerilir (zorunlu değildir)."),
      { soru: "IATF 16949 tek başına uygulanabilir mi?", cevap: "Hayır. IATF 16949, ISO 9001 ile birlikte uygulanan otomotive özgü ek şartları içerir; standardı uygulayan kuruluş ISO 9001 şartlarını da karşılamak zorundadır." },
    ],
    ilgiliHizmet: "tedarikci-denetimi",
    ilgiliEgitimler: ["iatf-16949-ic-tetkikci-egitimi", "apqp-ppap-kontrol-plani-egitimi", "fmea-egitimi"],
    ilgiliBloglar: ["otomotiv-tedarikci-denetimi", "vda-6-3-nedir"],
  },
  {
    slug: "iatf-16949-ic-tetkikci-egitimi",
    standart: "Otomotiv",
    seviye: "İç Tetkikçi",
    baslik: "IATF 16949 İç Tetkikçi Eğitimi",
    kod: "IATF 16949:2016",
    ikon: "otomotiv",
    sure: "3 gün",
    yontem: YONTEM,
    onKosul: "IATF 16949 ve ISO 9001 şartlarının temel düzeyde bilinmesi önerilir.",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Otomotiv tedarikçilerinde kalite yönetim sistemi tetkiki, üretim prosesi tetkiki veya ürün tetkiki yapacak iç tetkikçiler.",
    seoTitle: "IATF 16949 İç Tetkikçi Eğitimi (Sistem, Proses, Ürün)",
    seoAciklama: "IATF 16949:2016 iç tetkikçi eğitimi: kalite yönetim sistemi tetkiki, üretim prosesi tetkiki ve ürün tetkiki; müşteriye özel şartlar ve çekirdek araçlar.",
    kisaAciklama: "IATF 16949'un istediği kalite yönetim sistemi, üretim prosesi ve ürün tetkiklerini yürütecek iç tetkikçi yetkinliğini kazandıran eğitim.",
    giris:
      "IATF 16949 İç Tetkikçi Eğitimi, standardın iç tetkik programında yer alması gereken üç tetkik türünü uygulamalı olarak öğretir: kalite yönetim sistemi tetkiki, üretim prosesi tetkiki ve ürün tetkiki. Otomotiv proses yaklaşımı, müşteriye özel şartlar ve çekirdek araçlar tetkikçinin bakış açısıyla ele alınır; tetkik kanıtlarının nasıl toplanacağı vaka çalışmalarıyla işlenir.\n\n" +
      "Genel katılıma açık bu program, IATF 16949'un iç tetkikçi yetkinliği beklentisine yönelik bilgi altyapısı sağlar. Standardın şartlarına yeni başlayanlar için önce [IATF 16949 Temel Eğitimi](/egitimler/iatf-16949-temel-egitimi) önerilir.",
    kazanimlar: [
      "Otomotiv proses yaklaşımıyla tetkik planlayabilme",
      "Kalite yönetim sistemi, üretim prosesi ve ürün tetkikini yürütebilme",
      "Müşteriye özel şartları ve çekirdek araçları tetkikte değerlendirebilme",
      "Objektif kanıt toplayıp uygunsuzlukları doğru yazabilme",
      "Tetkik raporu hazırlayıp düzeltici faaliyetleri takip edebilme",
    ],
    konular: konuIc([
      "IATF 16949 iç tetkik programı ve iç tetkikçi yetkinliği",
      "Otomotiv proses yaklaşımıyla kalite yönetim sistemi tetkiki",
      "Üretim prosesi tetkiki: proses akışı, PFMEA ve kontrol planı üzerinden tetkik",
      "Ürün tetkiki ve müşteriye özel şartların tetkiki",
    ]),
    sss: [
      ...sssOrtak("IATF 16949 İç Tetkikçi Eğitimi", "3 gün", "IATF 16949 ve ISO 9001 şartlarının temel düzeyde bilinmesi önerilir."),
      { soru: "IATF 16949 iç tetkikçisi olmak için çekirdek araçları bilmek gerekir mi?", cevap: "Evet. Standart, iç tetkikçilerin müşteriye özel şartları ve tetkik kapsamıyla ilgili çekirdek araçları anlamasını bekler. Bu nedenle FMEA, SPC-MSA ve APQP-PPAP eğitimleri iç tetkikçi eğitimini tamamlar." },
    ],
    ilgiliHizmet: "tedarikci-denetimi",
    ilgiliEgitimler: ["iatf-16949-temel-egitimi", "vda-6-3-bilgilendirme-egitimi", "fmea-egitimi"],
    ilgiliBloglar: ["otomotiv-tedarikci-denetimi", "ic-denetci-ic-tetkikci-egitimi-nedir"],
  },
  {
    slug: "apqp-ppap-kontrol-plani-egitimi",
    standart: "Otomotiv",
    seviye: "Uygulama",
    baslik: "APQP, PPAP ve Kontrol Planı Eğitimi",
    ikon: "otomotiv",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Otomotiv tedarikçilerinde proje, kalite, ürün ve proses mühendisleri; yeni parça devreye alma ve müşteri onayı süreçlerinde görev alanlar.",
    seoTitle: "APQP, PPAP ve Kontrol Planı Eğitimi",
    seoAciklama: "APQP, PPAP ve kontrol planı eğitimi: ileri ürün kalite planlamasının fazları, PPAP dosyası ve sunum seviyeleri, kontrol planı hazırlama. Online veya yüz yüze.",
    kisaAciklama: "Yeni ürünün planlamadan seri üretime sorunsuz geçişi için APQP fazlarını, PPAP onay dosyasını ve kontrol planını uygulamalı olarak kazandıran eğitim.",
    giris:
      "APQP, PPAP ve Kontrol Planı Eğitimi, otomotivde yeni bir parçanın planlamadan seri üretime taşınmasını sağlayan üç çekirdek aracı birlikte ele alır. İleri ürün kalite planlamasının (APQP) fazları, üretim parçası onay prosesi (PPAP) dosyasının içeriği ve sunum seviyeleri ile prototip, ön seri ve seri üretim kontrol planları uygulamalı olarak çalışılır.\n\n" +
      "Genel katılıma açık bu program, müşterisine PPAP sunan veya tedarikçisinden PPAP talep eden kuruluşlar için uygundur. Risk analizi adımı için [FMEA Eğitimi](/egitimler/fmea-egitimi), ölçüm ve proses yeterliliği için [SPC ve MSA Eğitimi](/egitimler/spc-msa-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "APQP fazlarını ve her fazın girdi ve çıktılarını açıklayabilme",
      "Proje zaman planını ve fizibilite değerlendirmesini kurgulayabilme",
      "PPAP dosyasının elemanlarını ve sunum seviyelerini yorumlayabilme",
      "Proses akış şeması, PFMEA ve kontrol planı arasındaki bağı kurabilme",
      "Prototip, ön seri ve seri üretim kontrol planı hazırlayabilme",
    ],
    konular: [
      "Otomotiv çekirdek araçları ve APQP'nin yeri",
      "APQP fazları: planlama, ürün tasarımı ve geliştirme, proses tasarımı ve geliştirme, ürün ve proses doğrulama, geri bildirim ve düzeltici faaliyet",
      "Fizibilite, özel karakteristikler ve proje takibi",
      "Proses akış şeması, PFMEA ve kontrol planı bütünlüğü",
      "Kontrol planı türleri ve kontrol planı hazırlama",
      "PPAP: dosya elemanları, parça sunum garantisi (PSW) ve sunum seviyeleri",
      "Müşteri onayı, değişiklik yönetimi ve yeniden PPAP gerektiren durumlar",
    ],
    sss: [
      ...sssOrtak("APQP, PPAP ve Kontrol Planı Eğitimi", "2 gün", ON_KOSUL_YOK),
      { soru: "PPAP sunum seviyesini kim belirler?", cevap: "Sunum seviyesini müşteri belirler. Seviye; müşteriye hangi belgelerin gönderileceğini ve hangilerinin tedarikçide hazır tutulacağını tanımlar. Müşteri aksini belirtmedikçe genellikle varsayılan seviye uygulanır." },
    ],
    ilgiliHizmet: "tedarikci-denetimi",
    ilgiliEgitimler: ["fmea-egitimi", "spc-msa-egitimi", "iatf-16949-temel-egitimi"],
    ilgiliBloglar: ["otomotiv-tedarikci-denetimi"],
  },
  {
    slug: "vda-6-3-bilgilendirme-egitimi",
    standart: "Otomotiv",
    seviye: "Bilgilendirme",
    baslik: "VDA 6.3 Proses Denetimi Bilgilendirme Eğitimi",
    kod: "VDA 6.3",
    ikon: "otomotiv",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: "Otomotiv kalite yönetimi ve proses tetkiki konusunda temel bilgi önerilir.",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "VDA 6.3 proses denetimine hazırlanan otomotiv tedarikçileri, tedarikçi kalite mühendisleri ve proses tetkiki yapan iç tetkikçiler.",
    seoTitle: "VDA 6.3 Proses Denetimi Bilgilendirme Eğitimi",
    seoAciklama: "VDA 6.3 proses denetimi bilgilendirme eğitimi: P1–P7 süreç elemanları, soru kataloğu, puanlama ve A/B/C sınıflandırma, denetime hazırlık. Online veya yüz yüze.",
    kisaAciklama: "VDA 6.3 proses denetiminin yapısını, soru kataloğunu ve puanlama mantığını; tedarikçinin denetime hazırlanması açısından anlatan bilgilendirme eğitimi.",
    giris:
      "VDA 6.3 Proses Denetimi Bilgilendirme Eğitimi, Alman otomotiv sektörünün proses denetimi standardının yapısını, P1–P7 süreç elemanlarını, soru kataloğunu ve puanlama yöntemini anlatır. Denetimin nasıl yürüdüğü, hangi kanıtların beklendiği ve sonuçların nasıl sınıflandırıldığı, müşterisinden VDA 6.3 denetimi alacak bir tedarikçinin hazırlığı açısından ele alınır.\n\n" +
      "Bu program bilgilendirme amaçlıdır; VDA QMC tarafından lisanslanan ve sınavla sonuçlanan sertifikalı VDA 6.3 proses denetçisi eğitimi değildir. Standardın özeti için [VDA 6.3 nedir](/blog/vda-6-3-nedir) yazımıza, otomotiv tedarikçi denetimlerimiz için [tedarikçi denetimi](/hizmetler/tedarikci-denetimi) hizmetimize bakabilirsiniz.",
    kazanimlar: [
      "VDA 6.3'ün amacını, kapsamını ve uygulama alanlarını açıklayabilme",
      "P1–P7 süreç elemanlarının içeriğini yorumlayabilme",
      "Soru kataloğuna göre beklenen kanıtları değerlendirebilme",
      "Puanlama ve A/B/C sınıflandırma mantığını kavrama",
      "Kuruluşu VDA 6.3 proses denetimine hazırlamak için eylem planı oluşturabilme",
    ],
    konular: [
      "VDA 6.3'ün amacı, kapsamı ve IATF 16949 ile ilişkisi",
      "P1 potansiyel analizi ve P2 proje yönetimi",
      "P3–P4 ürün ve proses geliştirmenin planlanması ve gerçekleştirilmesi",
      "P5 tedarikçi yönetimi",
      "P6 seri üretim proses analizi: proses girdileri, iş içerikleri, destek süreçler, kaynaklar, etkinlik ve çıktılar",
      "P7 müşteri desteği, müşteri memnuniyeti ve hizmet",
      "Puanlama, A/B/C sınıflandırma ve sınıf düşürme kuralları; denetime hazırlık",
    ],
    sss: [
      ...sssOrtak("VDA 6.3 Bilgilendirme Eğitimi", "2 gün", "Otomotiv kalite yönetimi ve proses tetkiki konusunda temel bilgi önerilir."),
      { soru: "Bu eğitimle VDA 6.3 denetçi sertifikası alınır mı?", cevap: "Hayır. Sertifikalı VDA 6.3 proses denetçisi eğitimi ve sınavı VDA QMC ve lisanslı ortakları tarafından verilir. Bu program; denetimin yapısını, beklentilerini ve hazırlık adımlarını anlatan bilgilendirme eğitimidir ve katılım belgesiyle sonuçlanır." },
    ],
    ilgiliHizmet: "tedarikci-denetimi",
    ilgiliEgitimler: ["iatf-16949-ic-tetkikci-egitimi", "apqp-ppap-kontrol-plani-egitimi", "fmea-egitimi"],
    ilgiliBloglar: ["vda-6-3-nedir", "otomotiv-tedarikci-denetimi"],
  },

  // ===================== Enerji verimliliği, su ve karbon =====================
  {
    slug: "enerji-verimliligi-enerji-etudu-egitimi",
    standart: "Sürdürülebilirlik",
    seviye: "Uygulama",
    baslik: "Enerji Verimliliği ve Enerji Etüdü Eğitimi (ISO 50002)",
    kod: "ISO 50002",
    ikon: "enerji",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Enerji yöneticileri, bakım ve tesis mühendisleri, ISO 50001 ekipleri; enerji tüketimini azaltmak isteyen kuruluşlar.",
    seoTitle: "Enerji Verimliliği ve Enerji Etüdü Eğitimi (ISO 50002)",
    seoAciklama: "Enerji verimliliği ve enerji etüdü eğitimi: ISO 50002 yaklaşımıyla etüt planlama, ölçüm, verimlilik fırsatları ve tasarrufun doğrulanması. Çevrim içi veya yüz yüze.",
    kisaAciklama: "ISO 50002 yaklaşımıyla enerji etüdünü planlama, verimlilik fırsatlarını belirleme ve tasarrufu ekonomik olarak değerlendirmeyi kazandıran eğitim.",
    giris:
      "Enerji Verimliliği ve Enerji Etüdü Eğitimi, bir tesisteki enerji kullanımını sistematik biçimde inceleyip verimlilik fırsatlarını belirlemeye yönelik enerji etüdü sürecini ISO 50002 yaklaşımıyla anlatır. Etüdün planlanması, veri toplama ve ölçüm, saha incelemesi, fırsatların ekonomik değerlendirmesi ve raporlama örnek bir tesis üzerinden çalışılır.\n\n" +
      "Genel katılıma açık bu program, ISO 50001 enerji yönetim sistemindeki enerji gözden geçirmesini güçlendirir. Yönetim sistemi tarafı için [ISO 50001 Temel Eğitimi](/egitimler/iso-50001-temel-egitimi) ve [ISO 50001 belgelendirme](/hizmetler/iso-50001) hizmetimize bakabilirsiniz.",
    kazanimlar: [
      "Enerji etüdünün kapsamını, sınırlarını ve hedeflerini belirleyebilme",
      "Enerji verisini toplayıp ölçüm planı oluşturabilme",
      "Önemli enerji kullanımlarını ve verimlilik fırsatlarını belirleyebilme",
      "Fırsatları tasarruf ve geri ödeme süresi açısından değerlendirebilme",
      "Enerji etüdü raporu hazırlayıp tasarrufun doğrulanmasını planlayabilme",
    ],
    konular: [
      "Enerji verimliliği kavramları ve enerji etüdünün ISO 50001 ile ilişkisi",
      "ISO 50002 yaklaşımı: etüt planlama, açılış toplantısı ve veri toplama",
      "Ölçüm planı, saha incelemesi ve enerji dengesi",
      "Yaygın verimlilik fırsatları: basınçlı hava, motorlar ve sürücüler, aydınlatma, ısıtma-soğutma, atık ısı geri kazanımı",
      "Fırsatların ekonomik değerlendirmesi: tasarruf, yatırım ve geri ödeme süresi",
      "Enerji etüdü raporu ve kapanış toplantısı",
      "Enerji performansı iyileştirmesinin ölçülmesi ve doğrulanması",
    ],
    sss: [
      ...sssOrtak("Enerji Verimliliği ve Enerji Etüdü Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "Enerji etüdü ile enerji gözden geçirmesi aynı şey mi?", cevap: "Benzer amaçlara hizmet ederler ancak aynı değildir. Enerji gözden geçirmesi ISO 50001'in şartı olan ve enerji kullanımını sürekli analiz eden bir süreçtir; enerji etüdü ise belirli bir kapsamda verimlilik fırsatlarını ayrıntılı olarak ortaya koyan yapılandırılmış bir incelemedir ve gözden geçirmeye önemli bir girdi sağlar." },
    ],
    ilgiliHizmet: "iso-50001",
    ilgiliEgitimler: ["iso-50001-temel-egitimi", "iso-14064-1-kurumsal-karbon-ayak-izi-egitimi", "iso-46001-su-verimliligi-egitimi"],
    ilgiliBloglar: ["iso-50001-belgelendirme-enerji-yonetim-sistemi"],
  },
  {
    slug: "iso-46001-su-verimliligi-egitimi",
    standart: "Sürdürülebilirlik",
    seviye: "Temel",
    baslik: "ISO 46001 Su Verimliliği Yönetim Sistemi Eğitimi",
    kod: "ISO 46001:2019",
    ikon: "su",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Su yoğun sektörlerde tesis, çevre ve sürdürülebilirlik sorumluları; su tüketimini sistematik olarak azaltmak isteyen kuruluşlar.",
    seoTitle: "ISO 46001 Su Verimliliği Yönetim Sistemi Eğitimi",
    seoAciklama: "ISO 46001:2019 su verimliliği yönetim sistemi eğitimi: su gözden geçirmesi, su verimliliği hedefleri, ölçme, izleme ve iyileştirme. Çevrim içi veya yüz yüze.",
    kisaAciklama: "ISO 46001:2019 ile su kullanımını ölçme, izleme ve sistematik olarak azaltmaya yönelik su verimliliği yönetim sistemi yaklaşımını kazandıran eğitim.",
    giris:
      "ISO 46001 Su Verimliliği Yönetim Sistemi Eğitimi, kuruluşların su kullanımını sistematik biçimde ölçüp izlemesine ve verimliliği sürekli artırmasına yönelik ISO 46001:2019 standardının şartlarını anlatır. Su gözden geçirmesi, su kullanım dengesi, verimlilik fırsatları ve performans göstergeleri uygulama örnekleriyle ele alınır.\n\n" +
      "Genel katılıma açık bu program, ISO 14001 çevre yönetim sistemiyle aynı uyumlaştırılmış yapıyı paylaştığından mevcut sistemlere kolayca entegre edilebilir. Çevre yönetim sistemi temeli için [ISO 14001 Temel Eğitimi](/egitimler/iso-14001-temel-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "ISO 46001:2019'un amacını, kapsamını ve şartlarını açıklayabilme",
      "Su gözden geçirmesi yapıp su kullanım dengesini kurabilme",
      "Su verimliliği hedefleri ve performans göstergeleri belirleyebilme",
      "Su tasarrufu, geri kazanım ve yeniden kullanım fırsatlarını değerlendirebilme",
      "Su verimliliğini izleme, ölçme ve raporlama süreçlerine bağlayabilme",
    ],
    konular: konuTemel([
      "Su verimliliğinin önemi ve kuruluş için su riskleri",
      "Su gözden geçirmesi: su kaynakları, kullanım alanları ve su dengesi",
      "Su verimliliği hedefleri, göstergeleri ve eylem planları",
      "Ölçme ve izleme: sayaçlandırma, kayıp ve kaçak tespiti",
      "Tasarruf, geri kazanım ve yeniden kullanım fırsatları",
    ]),
    sss: [
      ...sssOrtak("ISO 46001 Su Verimliliği Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "ISO 46001 ile ISO 14001 birlikte uygulanabilir mi?", cevap: "Evet. İki standart da uyumlaştırılmış yapıyı (Annex SL) kullandığı için su verimliliği yönetimi mevcut çevre yönetim sistemine entegre edilebilir; ortak süreçler tekrar kurulmadan kullanılabilir." },
    ],
    ilgiliHizmet: "iso-14001",
    ilgiliEgitimler: ["iso-14001-temel-egitimi", "enerji-verimliligi-enerji-etudu-egitimi", "iso-14064-1-kurumsal-karbon-ayak-izi-egitimi"],
  },
  {
    slug: "iso-14064-1-kurumsal-karbon-ayak-izi-egitimi",
    standart: "Sürdürülebilirlik",
    seviye: "Uygulama",
    baslik: "ISO 14064-1 Kurumsal Karbon Ayak İzi Eğitimi",
    kod: "ISO 14064-1:2018",
    ikon: "karbon",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Sürdürülebilirlik, çevre ve enerji sorumluları; kurumsal sera gazı envanteri hazırlayacak veya müşterilerine karbon verisi sunacak kuruluşlar.",
    seoTitle: "ISO 14064-1 Kurumsal Karbon Ayak İzi Eğitimi",
    seoAciklama: "ISO 14064-1:2018 kurumsal karbon ayak izi eğitimi: sera gazı envanteri, sınırlar, doğrudan ve dolaylı emisyonlar, hesaplama, raporlama ve doğrulama.",
    kisaAciklama: "ISO 14064-1:2018'e göre kurumsal sera gazı envanterini sınırlarıyla belirleme, hesaplama ve raporlamayı uygulamalı olarak kazandıran eğitim.",
    giris:
      "ISO 14064-1 Kurumsal Karbon Ayak İzi Eğitimi, bir kuruluşun sera gazı emisyonlarını ISO 14064-1:2018'e göre nasıl envanterleyeceğini adım adım anlatır. Kurumsal ve raporlama sınırlarının belirlenmesi, doğrudan ve dolaylı emisyon kategorileri, emisyon faktörleriyle hesaplama, baz yıl ve belirsizlik değerlendirmesi örnek bir kuruluş verisiyle çalışılır.\n\n" +
      "Genel katılıma açık bu program, müşterilerinden ve yatırımcılardan karbon verisi talebi alan kuruluşlar için uygundur. Ürün bazında hesaplama için [ISO 14067 Ürün Karbon Ayak İzi Eğitimi](/egitimler/iso-14067-urun-karbon-ayak-izi-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "Sera gazı envanterinin ilkelerini ve ISO 14064-1 yapısını açıklayabilme",
      "Kurumsal ve raporlama sınırlarını belirleyebilme",
      "Doğrudan ve dolaylı emisyon kaynaklarını kategorilere ayırabilme",
      "Faaliyet verisi ve emisyon faktörleriyle emisyonları hesaplayabilme",
      "Sera gazı raporu hazırlayıp doğrulamaya hazırlanabilme",
    ],
    konular: [
      "İklim değişikliği, sera gazları ve küresel ısınma potansiyeli (GWP)",
      "ISO 14064 serisi: envanter (14064-1), proje (14064-2) ve doğrulama (14064-3)",
      "Sera gazı envanterinin ilkeleri: ilgililik, tamlık, tutarlılık, doğruluk ve şeffaflık",
      "Kurumsal sınırlar (kontrol ve pay yaklaşımları) ve raporlama sınırları",
      "Emisyon kategorileri: doğrudan emisyonlar, ithal enerjiden kaynaklanan dolaylı emisyonlar ve diğer dolaylı emisyonlar",
      "Hesaplama: faaliyet verisi, emisyon faktörleri, baz yıl ve belirsizlik",
      "Sera gazı raporu, iyileştirme hedefleri ve doğrulamaya hazırlık",
    ],
    sss: [
      ...sssOrtak("ISO 14064-1 Kurumsal Karbon Ayak İzi Eğitimi", "2 gün", ON_KOSUL_YOK),
      { soru: "ISO 14064-1 ile GHG Protocol arasındaki ilişki nedir?", cevap: "İki çerçeve de kurumsal sera gazı envanteri için kullanılır ve büyük ölçüde uyumludur. GHG Protocol emisyonları Kapsam 1, 2 ve 3 olarak gruplarken ISO 14064-1:2018 doğrudan ve dolaylı emisyonları kategoriler hâlinde sınıflandırır; eğitimde iki gruplama arasındaki eşleşme de gösterilir." },
    ],
    ilgiliHizmet: "iso-14001",
    ilgiliEgitimler: ["iso-14067-urun-karbon-ayak-izi-egitimi", "enerji-verimliligi-enerji-etudu-egitimi", "iso-14001-temel-egitimi"],
  },
  {
    slug: "iso-14067-urun-karbon-ayak-izi-egitimi",
    standart: "Sürdürülebilirlik",
    seviye: "Uygulama",
    baslik: "ISO 14067 Ürün Karbon Ayak İzi Eğitimi",
    kod: "ISO 14067:2018",
    ikon: "karbon",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: "Kurumsal karbon ayak izi kavramlarının temel düzeyde bilinmesi önerilir (zorunlu değildir).",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Ürün geliştirme, sürdürülebilirlik ve ihracat ekipleri; müşterilerine ürün bazında karbon verisi sunması gereken üreticiler.",
    seoTitle: "ISO 14067 Ürün Karbon Ayak İzi Eğitimi",
    seoAciklama: "ISO 14067:2018 ürün karbon ayak izi eğitimi: yaşam döngüsü yaklaşımı, fonksiyonel birim, sistem sınırları, ürün kategori kuralları ve raporlama.",
    kisaAciklama: "ISO 14067:2018'e göre bir ürünün yaşam döngüsü boyunca karbon ayak izini hesaplama ve raporlama yaklaşımını kazandıran eğitim.",
    giris:
      "ISO 14067 Ürün Karbon Ayak İzi Eğitimi, bir ürünün hammaddeden kullanım ömrünün sonuna kadar yaşam döngüsü boyunca oluşan sera gazı emisyonlarının ISO 14067:2018'e göre nasıl hesaplanacağını anlatır. Fonksiyonel birim, sistem sınırları, veri kalitesi, ürün kategori kuralları ve kısmi karbon ayak izi örnek bir ürün üzerinden çalışılır.\n\n" +
      "Genel katılıma açık bu program, müşterilerinden ürün bazında emisyon verisi talep edilen üreticiler için uygundur. Kuruluş genelindeki envanter için [ISO 14064-1 Kurumsal Karbon Ayak İzi Eğitimi](/egitimler/iso-14064-1-kurumsal-karbon-ayak-izi-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "Ürün karbon ayak izinin yaşam döngüsü yaklaşımını açıklayabilme",
      "Fonksiyonel birim ve sistem sınırlarını belirleyebilme",
      "Yaşam döngüsü aşamalarına göre veri toplayıp emisyonları hesaplayabilme",
      "Ürün kategori kurallarının ve veri kalitesinin önemini kavrama",
      "Ürün karbon ayak izi çalışmasını raporlayıp iletebilme",
    ],
    konular: [
      "Ürün karbon ayak izi ve yaşam döngüsü değerlendirmesi (ISO 14040/14044) ilişkisi",
      "Kurumsal ve ürün karbon ayak izi arasındaki fark",
      "Amaç ve kapsam: fonksiyonel birim, beyan edilen birim ve sistem sınırları",
      "Beşikten kapıya ve beşikten mezara yaklaşımları; kısmi karbon ayak izi",
      "Envanter analizi: birincil ve ikincil veri, veri kalitesi ve tahsis",
      "Ürün kategori kuralları (PCR) ve sonuçların yorumlanması",
      "Raporlama ve sonuçların müşterilerle paylaşılması",
    ],
    sss: [
      ...sssOrtak("ISO 14067 Ürün Karbon Ayak İzi Eğitimi", "1 gün", "Kurumsal karbon ayak izi kavramlarının temel düzeyde bilinmesi önerilir (zorunlu değildir)."),
      { soru: "Ürün karbon ayak izi neden önem kazanıyor?", cevap: "Müşteriler, özellikle ihracat yapılan pazarlarda, tedarikçilerinden ürün bazında emisyon verisi talep etmeye başlamıştır. Ürün karbon ayak izi bu talebe ölçülebilir ve karşılaştırılabilir bir yanıt verir, aynı zamanda emisyonların en yoğun olduğu aşamaları göstererek azaltım önceliklerini belirler." },
    ],
    ilgiliHizmet: "iso-14001",
    ilgiliEgitimler: ["iso-14064-1-kurumsal-karbon-ayak-izi-egitimi", "iso-14001-temel-egitimi", "enerji-verimliligi-enerji-etudu-egitimi"],
  },
  // ===================== Gıda güvenliği: HACCP =====================
  {
    slug: "haccp-egitimi",
    standart: "ISO 22000",
    seviye: "Uygulama",
    baslik: "HACCP Eğitimi (Tehlike Analizi ve Kritik Kontrol Noktaları)",
    kod: "Codex HACCP",
    ikon: "gida",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Gıda üretim, depolama, toplu tüketim ve gıda ambalajı sektörlerinden HACCP ekibi üyeleri, kalite ve üretim sorumluları.",
    seoTitle: "HACCP Eğitimi (Tehlike Analizi ve Kritik Kontrol Noktaları)",
    seoAciklama: "HACCP eğitimi: Codex Alimentarius'un 7 ilkesi ve 12 uygulama adımı, tehlike analizi, kritik kontrol noktaları, kritik limitler ve doğrulama. Online veya yüz yüze.",
    kisaAciklama: "Codex Alimentarius'un 7 ilkesi ve 12 uygulama adımıyla HACCP planı hazırlama ve uygulama yetkinliği kazandıran eğitim.",
    giris:
      "HACCP Eğitimi, gıda güvenliği tehlikelerini sistematik olarak belirleyip kontrol altına alan HACCP yöntemini Codex Alimentarius'un 7 ilkesi ve 12 uygulama adımıyla anlatır. HACCP ekibinin kurulmasından akış şemasının doğrulanmasına, kritik kontrol noktalarının belirlenmesinden izleme ve doğrulama faaliyetlerine kadar bir HACCP planı örnek bir ürün üzerinde hazırlanır.\n\n" +
      "Genel katılıma açık bu program, ISO 22000 gıda güvenliği yönetim sisteminin operasyonel temelini oluşturur. Yönetim sistemi tarafı için [ISO 22000 Gıda Güvenliği Temel Eğitimi](/egitimler/iso-22000-temel-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "HACCP'nin 7 ilkesini ve 12 uygulama adımını açıklayabilme",
      "Ürün tanımı ve akış şeması hazırlayıp sahada doğrulayabilme",
      "Biyolojik, kimyasal, fiziksel ve alerjen tehlikelerini analiz edebilme",
      "Kritik kontrol noktalarını, kritik limitleri ve izleme yöntemlerini belirleyebilme",
      "Düzeltici faaliyet, doğrulama ve kayıt sistemini kurgulayabilme",
    ],
    konular: [
      "Gıda güvenliği tehlikeleri ve ön koşul programlarının (ÖKP) rolü",
      "HACCP ekibi, ürün tanımı ve amaçlanan kullanım",
      "Akış şemasının hazırlanması ve yerinde doğrulanması",
      "İlke 1: Tehlike analizi ve kontrol önlemleri",
      "İlke 2–3: Kritik kontrol noktaları (karar ağacı) ve kritik limitler",
      "İlke 4–5: İzleme sistemi ve düzeltici faaliyetler",
      "İlke 6–7: Doğrulama, dokümantasyon ve kayıtlar",
    ],
    sss: [
      ...sssOrtak("HACCP Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "HACCP ile ISO 22000 aynı şey mi?", cevap: "Hayır. HACCP, tehlikeleri belirleyip kontrol eden bir yöntemdir. ISO 22000 ise HACCP ilkelerini ön koşul programları ve yönetim sistemi şartlarıyla birleştiren kapsamlı bir yönetim sistemi standardıdır." },
    ],
    ilgiliEgitimler: ["iso-22000-temel-egitimi", "iso-22000-ic-tetkikci-egitimi", "kok-neden-analizi-8d-egitimi"],
    ilgiliBloglar: ["iso-22000-gida-guvenligi-yonetim-sistemi", "gida-tedarikci-denetimi"],
  },

  // ===================== İş sürekliliği ve uyum =====================
  {
    slug: "iso-22301-is-surekliligi-egitimi",
    standart: "Süreklilik ve Uyum",
    seviye: "Temel",
    baslik: "ISO 22301 İş Sürekliliği Yönetim Sistemi Eğitimi",
    kod: "ISO 22301:2019",
    ikon: "sureklilik",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "İş sürekliliği, risk, BT ve operasyon sorumluları; kesinti ve krizlere karşı dayanıklılığını artırmak isteyen kuruluşlar.",
    seoTitle: "ISO 22301 İş Sürekliliği Eğitimi",
    seoAciklama: "ISO 22301:2019 iş sürekliliği yönetim sistemi eğitimi: iş etki analizi, risk değerlendirme, süreklilik stratejileri, planlar ve tatbikatlar. Online veya yüz yüze.",
    kisaAciklama: "ISO 22301:2019 ile kesintilere hazırlanma, iş etki analizi yapma ve iş sürekliliği planlarını kurup test etme yaklaşımını kazandıran eğitim.",
    giris:
      "ISO 22301 İş Sürekliliği Eğitimi, kuruluşun kritik faaliyetlerini bir kesinti, afet veya kriz anında kabul edilebilir düzeyde sürdürebilmesi için gereken yönetim sistemini ISO 22301:2019 şartlarıyla anlatır. İş etki analizi, risk değerlendirmesi, süreklilik stratejileri, iş sürekliliği planları ve tatbikat programı örnek senaryolarla çalışılır.\n\n" +
      "Genel katılıma açık bu program, risk yönetimi ve bilgi güvenliğiyle doğal bir bütün oluşturur. Risk yaklaşımı için [ISO 31000 Risk Yönetimi Eğitimi](/egitimler/iso-31000-risk-yonetimi-egitimi), bilgi varlıkları için [ISO 27001 Temel Eğitimi](/egitimler/iso-27001-temel-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "ISO 22301:2019'un amacını, kapsamını ve şartlarını açıklayabilme",
      "İş etki analizi yapıp kritik faaliyetleri ve öncelikleri belirleyebilme",
      "Kesinti risklerini değerlendirip süreklilik stratejileri seçebilme",
      "İş sürekliliği planı ve müdahale yapısı kurgulayabilme",
      "Tatbikat ve testlerle planların etkinliğini değerlendirebilme",
    ],
    konular: konuTemel([
      "İş sürekliliği kavramları ve kuruluşun dayanıklılığı",
      "İş etki analizi: kritik faaliyetler, maksimum kabul edilebilir kesinti süresi ve kurtarma hedefleri",
      "Kesinti riskinin değerlendirilmesi",
      "İş sürekliliği stratejileri, çözümleri ve kaynak ihtiyaçları",
      "İş sürekliliği planları, müdahale yapısı, iletişim, tatbikat ve testler",
    ]),
    sss: [
      ...sssOrtak("ISO 22301 İş Sürekliliği Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "İş sürekliliği yalnızca BT felaket kurtarma mıdır?", cevap: "Hayır. BT felaket kurtarma iş sürekliliğinin bir parçasıdır. ISO 22301; insan, tesis, tedarikçi ve bilgi dahil kuruluşun tüm kritik faaliyetlerinin kesinti anında sürdürülmesini kapsar." },
    ],
    ilgiliEgitimler: ["iso-31000-risk-yonetimi-egitimi", "iso-27001-temel-egitimi", "iso-37301-uyum-yonetim-sistemi-egitimi"],
    ilgiliBloglar: ["tedarik-zinciri-risk-yonetimi"],
  },
  {
    slug: "iso-37001-rusvetle-mucadele-egitimi",
    standart: "Süreklilik ve Uyum",
    seviye: "Temel",
    baslik: "ISO 37001 Rüşvetle Mücadele Yönetim Sistemi Eğitimi",
    kod: "ISO 37001",
    ikon: "uyum",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Uyum, hukuk, iç denetim, satın alma ve insan kaynakları sorumluları; rüşvet riskini sistematik olarak yönetmek isteyen kuruluşlar.",
    seoTitle: "ISO 37001 Rüşvetle Mücadele Eğitimi",
    seoAciklama: "ISO 37001 rüşvetle mücadele eğitimi: rüşvet riski değerlendirmesi, durum tespiti, finansal ve finansal olmayan kontroller, bildirim. Online veya yüz yüze.",
    kisaAciklama: "ISO 37001 şartlarıyla rüşvet riskini değerlendirme, önleme, tespit etme ve bildirim mekanizmalarını kurma yaklaşımını kazandıran eğitim.",
    giris:
      "ISO 37001 Rüşvetle Mücadele Eğitimi, kuruluşların rüşveti önlemesine, tespit etmesine ve rüşvete karşı müdahale etmesine yönelik yönetim sistemi şartlarını anlatır. Rüşvet riski değerlendirmesi, iş ortakları için durum tespiti (due diligence), hediye ve ağırlama kuralları, finansal ve finansal olmayan kontroller ile şüphelerin bildirimi örnek vakalarla ele alınır.\n\n" +
      "Genel katılıma açık bu program, uyum yönetiminin bütününü ele alan [ISO 37301 Uyum Yönetim Sistemi Eğitimi](/egitimler/iso-37301-uyum-yonetim-sistemi-egitimi) ile birlikte değerlendirilebilir.",
    kazanimlar: [
      "ISO 37001'in amacını, kapsamını ve şartlarını açıklayabilme",
      "Kuruluşa özgü rüşvet risklerini değerlendirebilme",
      "İş ortakları ve personel için durum tespiti uygulayabilme",
      "Finansal ve finansal olmayan kontrolleri kurgulayabilme",
      "Bildirim, soruşturma ve uyum fonksiyonunun rolünü kavrama",
    ],
    konular: konuTemel([
      "Rüşvet kavramı, türleri ve kuruluşa etkileri",
      "Rüşvetle mücadele politikası, üst yönetim taahhüdü ve uyum fonksiyonu",
      "Rüşvet riski değerlendirmesi",
      "Durum tespiti, hediye, ağırlama, bağış ve sponsorluk kontrolleri",
      "Finansal ve finansal olmayan kontroller, bildirim ve soruşturma",
    ]),
    sss: [
      ...sssOrtak("ISO 37001 Rüşvetle Mücadele Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "ISO 37001 yasal yükümlülüklerin yerine geçer mi?", cevap: "Hayır. ISO 37001 rüşvetle mücadeleye yönelik bir yönetim sistemi çerçevesi sunar; kuruluşun tabi olduğu yasal düzenlemelere uyum yükümlülüğünü ortadan kaldırmaz, bu yükümlülüklerin sistematik biçimde yönetilmesine yardımcı olur." },
    ],
    ilgiliEgitimler: ["iso-37301-uyum-yonetim-sistemi-egitimi", "iso-31000-risk-yonetimi-egitimi", "iso-22301-is-surekliligi-egitimi"],
  },
  {
    slug: "iso-37301-uyum-yonetim-sistemi-egitimi",
    standart: "Süreklilik ve Uyum",
    seviye: "Temel",
    baslik: "ISO 37301 Uyum Yönetim Sistemi Eğitimi",
    kod: "ISO 37301:2021",
    ikon: "uyum",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Uyum, hukuk, iç kontrol ve risk yönetimi sorumluları; yasal ve gönüllü yükümlülüklerini sistematik olarak yönetmek isteyen kuruluşlar.",
    seoTitle: "ISO 37301 Uyum Yönetim Sistemi Eğitimi",
    seoAciklama: "ISO 37301:2021 uyum yönetim sistemi eğitimi: uyum yükümlülükleri, uyum riski, uyum kültürü, kontroller ve raporlama. Çevrim içi veya yüz yüze, genel katılım.",
    kisaAciklama: "ISO 37301:2021 ile uyum yükümlülüklerini belirleme, uyum riskini yönetme ve kurum genelinde uyum kültürü oluşturma yaklaşımını kazandıran eğitim.",
    giris:
      "ISO 37301 Uyum Yönetim Sistemi Eğitimi, kuruluşun yasal düzenlemelerden, sözleşmelerden ve gönüllü taahhütlerden doğan uyum yükümlülüklerini sistematik biçimde yönetmesine yönelik ISO 37301:2021 şartlarını anlatır. Uyum yükümlülüklerinin belirlenmesi, uyum riski değerlendirmesi, uyum kültürü, kontroller ve uyumsuzlukların yönetimi örnek vakalarla ele alınır.\n\n" +
      "Genel katılıma açık bu program, rüşvetle mücadele için [ISO 37001 Eğitimi](/egitimler/iso-37001-rusvetle-mucadele-egitimi) ve risk yöntemi için [ISO 31000 Risk Yönetimi Eğitimi](/egitimler/iso-31000-risk-yonetimi-egitimi) ile tamamlanabilir.",
    kazanimlar: [
      "ISO 37301:2021'in amacını, kapsamını ve şartlarını açıklayabilme",
      "Uyum yükümlülüklerini belirleyip kayıt altına alabilme",
      "Uyum risklerini değerlendirip kontrolleri kurgulayabilme",
      "Uyum kültürü ve uyum fonksiyonunun rolünü kavrama",
      "Uyumsuzlukları, bildirimleri ve raporlamayı yönetebilme",
    ],
    konular: konuTemel([
      "Uyum kavramı, yönetişim ve uyum kültürü",
      "Uyum yükümlülüklerinin belirlenmesi ve güncel tutulması",
      "Uyum riski değerlendirmesi",
      "Uyum fonksiyonu, roller, yetkinlik ve farkındalık",
      "Kontroller, bildirim mekanizmaları, soruşturma ve uyum performansının raporlanması",
    ]),
    sss: [
      ...sssOrtak("ISO 37301 Uyum Yönetim Sistemi Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "ISO 37301 ile ISO 37001 arasındaki fark nedir?", cevap: "ISO 37001 yalnızca rüşvet riskine odaklanır. ISO 37301 ise kuruluşun tüm uyum yükümlülüklerini kapsayan genel bir uyum yönetim sistemi sunar; iki standart aynı yapıyı paylaştığı için birlikte uygulanabilir." },
    ],
    ilgiliEgitimler: ["iso-37001-rusvetle-mucadele-egitimi", "iso-31000-risk-yonetimi-egitimi", "iso-27001-temel-egitimi"],
  },

  // ===================== Kalite araçları: Yalın ve Six Sigma =====================
  {
    slug: "yalin-uretim-5s-kaizen-egitimi",
    standart: "Kalite Araçları",
    seviye: "Uygulama",
    baslik: "Yalın Üretim, 5S ve Kaizen Eğitimi",
    ikon: "analiz",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Üretim, operasyon, kalite ve sürekli iyileştirme ekipleri; israfı azaltıp verimliliği artırmak isteyen her sektörden katılımcılar.",
    seoTitle: "Yalın Üretim, 5S ve Kaizen Eğitimi",
    seoAciklama: "Yalın üretim, 5S ve Kaizen eğitimi: 8 israf türü, değer akışı, 5S uygulaması, standart iş ve Kaizen ile sürekli iyileştirme. Çevrim içi veya yüz yüze.",
    kisaAciklama: "Yalın düşünce, israfın ortadan kaldırılması, 5S ve Kaizen ile iş yerinde sürekli iyileştirme kültürü oluşturmayı kazandıran eğitim.",
    giris:
      "Yalın Üretim, 5S ve Kaizen Eğitimi, müşteriye değer katmayan faaliyetleri (israfı) görmeyi ve ortadan kaldırmayı amaçlayan yalın düşünce yaklaşımını uygulamalı olarak anlatır. İsraf türleri, değer akışı haritalama, 5S uygulaması, standart iş ve Kaizen çalışmaları örnek bir süreç üzerinde ele alınır.\n\n" +
      "Genel katılıma açık bu program yalnızca üretim için değil, ofis ve hizmet süreçleri için de uygundur. Veriye dayalı iyileştirme için [7 Temel Kalite Aracı Eğitimi](/egitimler/yedi-temel-kalite-araci-egitimi) ve [Six Sigma Yeşil Kuşak Eğitimi](/egitimler/six-sigma-yesil-kusak-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "Yalın düşüncenin ilkelerini ve değer kavramını açıklayabilme",
      "Süreçlerdeki israf türlerini tespit edebilme",
      "Basit bir değer akışı haritası çıkarabilme",
      "5S'i bir çalışma alanında uygulayıp sürdürülebilir kılabilme",
      "Kaizen çalışmasını planlayıp yürütebilme",
    ],
    konular: [
      "Yalın düşüncenin ilkeleri: değer, değer akışı, akış, çekme ve mükemmellik",
      "İsraf türleri ve israfın tespiti",
      "Değer akışı haritalama (VSM) ile mevcut ve hedef durum",
      "5S: Ayıkla, Düzenle, Temizle, Standartlaştır, Sürdür",
      "Standart iş, görsel yönetim ve hata önleme (poka-yoke)",
      "Kaizen: küçük adımlarla sürekli iyileştirme ve Kaizen etkinliği",
      "Yalın uygulamaların ölçülmesi ve sürdürülmesi",
    ],
    sss: [
      ...sssOrtak("Yalın Üretim, 5S ve Kaizen Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "Yalın yaklaşım hizmet sektöründe uygulanabilir mi?", cevap: "Evet. Bekleme, gereksiz onay, tekrar işlem ve fazla belge gibi israflar ofis ve hizmet süreçlerinde de yaygındır. Eğitimde üretim dışındaki süreçlere yönelik örnekler de ele alınır." },
    ],
    ilgiliHizmet: "iso-9001",
    ilgiliEgitimler: ["six-sigma-yesil-kusak-egitimi", "yedi-temel-kalite-araci-egitimi", "kok-neden-analizi-8d-egitimi"],
  },
  {
    slug: "six-sigma-yesil-kusak-egitimi",
    standart: "Kalite Araçları",
    seviye: "Uygulama",
    baslik: "Six Sigma Yeşil Kuşak Eğitimi",
    ikon: "analiz",
    sure: "4 gün",
    yontem: YONTEM,
    onKosul: "Temel istatistik ve kalite araçlarına aşinalık önerilir (zorunlu değildir).",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Kalite, proses ve üretim mühendisleri, süreç iyileştirme ekipleri; veriye dayalı iyileştirme projesi yürütmek isteyen profesyoneller.",
    seoTitle: "Six Sigma Yeşil Kuşak (Green Belt) Eğitimi",
    seoAciklama: "Six Sigma Yeşil Kuşak eğitimi: DMAIC yöntemi, proje seçimi, ölçüm, veri analizi, hipotez testleri, iyileştirme ve kontrol. Proje odaklı, online veya yüz yüze.",
    kisaAciklama: "DMAIC yöntemiyle veriye dayalı süreç iyileştirme projesi yürütme yetkinliği kazandıran Six Sigma Yeşil Kuşak eğitimi.",
    giris:
      "Six Sigma Yeşil Kuşak Eğitimi, süreçlerdeki değişkenliği ve hataları veriye dayanarak azaltmayı amaçlayan Six Sigma yaklaşımını DMAIC (Tanımla, Ölç, Analiz Et, İyileştir, Kontrol Et) yöntemiyle anlatır. Proje seçiminden kontrol planına kadar her aşama, katılımcıların kendi süreçlerine uyarlayabileceği örnek bir iyileştirme projesi üzerinden işlenir.\n\n" +
      "Genel katılıma açık bu program, kalite araçlarını bir proje disiplini içinde kullanmak isteyenler içindir. İstatistiksel temel için [SPC ve MSA Eğitimi](/egitimler/spc-msa-egitimi), israf odaklı iyileştirme için [Yalın Üretim, 5S ve Kaizen Eğitimi](/egitimler/yalin-uretim-5s-kaizen-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "Six Sigma felsefesini ve DMAIC yöntemini açıklayabilme",
      "İyileştirme projesi seçip proje beratını hazırlayabilme",
      "Ölçüm sistemini doğrulayıp süreç performansını ölçebilme",
      "Temel istatistiksel analizlerle kök nedenleri doğrulayabilme",
      "İyileştirmeleri uygulayıp kontrol planıyla kalıcı hâle getirebilme",
    ],
    konular: [
      "Six Sigma felsefesi, roller (Sarı, Yeşil, Kara Kuşak) ve proje yaklaşımı",
      "Tanımla: proje beratı, müşterinin sesi (VOC) ve SIPOC",
      "Ölç: veri toplama planı, ölçüm sistemi analizi ve süreç yeterliliği",
      "Analiz Et: grafik analizler, korelasyon, regresyon ve hipotez testlerine giriş",
      "İyileştir: çözüm üretme, seçme ve pilot uygulama",
      "Kontrol Et: kontrol planı, kontrol kartları ve standartlaştırma",
      "Proje sunumu ve kazanımların ölçülmesi",
    ],
    sss: [
      ...sssOrtak("Six Sigma Yeşil Kuşak Eğitimi", "4 gün", "Temel istatistik ve kalite araçlarına aşinalık önerilir (zorunlu değildir)."),
      { soru: "Eğitim sonunda kuşak sertifikası veriliyor mu?", cevap: "Eğitimi tamamlayan katılımcılara DVN Cert katılım belgesi verilir. Six Sigma kuşak unvanları için tek bir uluslararası yetkili kuruluş bulunmadığından, belge eğitimin kapsamını ve süresini gösterir." },
    ],
    ilgiliHizmet: "iso-9001",
    ilgiliEgitimler: ["yalin-uretim-5s-kaizen-egitimi", "spc-msa-egitimi", "yedi-temel-kalite-araci-egitimi"],
  },

  // ===================== Sürdürülebilirlik: su ayak izi =====================
  {
    slug: "iso-14046-su-ayak-izi-egitimi",
    standart: "Sürdürülebilirlik",
    seviye: "Uygulama",
    baslik: "ISO 14046 Su Ayak İzi Eğitimi",
    kod: "ISO 14046:2014",
    ikon: "su",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Sürdürülebilirlik, çevre ve ürün geliştirme ekipleri; su kullanımının çevresel etkisini ölçmek ve raporlamak isteyen kuruluşlar.",
    seoTitle: "ISO 14046 Su Ayak İzi Eğitimi",
    seoAciklama: "ISO 14046:2014 su ayak izi eğitimi: yaşam döngüsü yaklaşımı, su kullanımı envanteri, su kıtlığı ve su kalitesi etkileri, raporlama. Online veya yüz yüze.",
    kisaAciklama: "ISO 14046:2014'e göre ürün, süreç veya kuruluş düzeyinde su ayak izi değerlendirmesi yapma yaklaşımını kazandıran eğitim.",
    giris:
      "ISO 14046 Su Ayak İzi Eğitimi, bir ürünün, sürecin veya kuruluşun suyla ilgili potansiyel çevresel etkilerinin yaşam döngüsü yaklaşımıyla nasıl değerlendirileceğini ISO 14046:2014'e göre anlatır. Amaç ve kapsam, su kullanımı envanteri, su kıtlığı ve su kalitesine ilişkin etki değerlendirmesi ve sonuçların raporlanması örnek bir ürün üzerinden çalışılır.\n\n" +
      "Genel katılıma açık bu program, su yönetimini sistem tarafında ele alan [ISO 46001 Su Verimliliği Eğitimi](/egitimler/iso-46001-su-verimliligi-egitimi) ve karbon tarafındaki [ISO 14067 Ürün Karbon Ayak İzi Eğitimi](/egitimler/iso-14067-urun-karbon-ayak-izi-egitimi) ile tamamlanır.",
    kazanimlar: [
      "Su ayak izinin yaşam döngüsü yaklaşımını açıklayabilme",
      "Amaç, kapsam, fonksiyonel birim ve sistem sınırlarını belirleyebilme",
      "Su kullanımı ve su emisyonları envanterini oluşturabilme",
      "Su kıtlığı ve su kalitesine ilişkin etkileri yorumlayabilme",
      "Su ayak izi çalışmasını raporlayıp sınırlılıklarını açıklayabilme",
    ],
    konular: [
      "Su ayak izi kavramı ve yaşam döngüsü değerlendirmesi (ISO 14040/14044) ilişkisi",
      "Amaç ve kapsam: fonksiyonel birim, sistem sınırları ve coğrafi kapsam",
      "Su kullanımı envanteri: su kaynakları, tüketim ve su emisyonları",
      "Etki değerlendirmesi: su kıtlığı ayak izi ve su kalitesiyle ilgili etkiler",
      "Ürün, süreç ve kuruluş düzeyinde su ayak izi",
      "Yorumlama, raporlama ve kritik gözden geçirme",
    ],
    sss: [
      ...sssOrtak("ISO 14046 Su Ayak İzi Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "Su ayak izi yalnızca tüketilen su miktarı mıdır?", cevap: "Hayır. ISO 14046'ya göre su ayak izi yalnızca hacim değil; suyun kullanıldığı bölgedeki kıtlık durumu ve su kalitesine etkiler gibi çevresel etkileri de değerlendirir." },
    ],
    ilgiliHizmet: "iso-14001",
    ilgiliEgitimler: ["iso-46001-su-verimliligi-egitimi", "iso-14067-urun-karbon-ayak-izi-egitimi", "iso-14064-1-kurumsal-karbon-ayak-izi-egitimi"],
  },

  // ===================== Uygunluk değerlendirme: laboratuvar ve belgelendirme kuruluşları =====================
  {
    slug: "iso-17025-laboratuvar-egitimi",
    standart: "Uygunluk Değerlendirme",
    seviye: "Temel",
    baslik: "ISO/IEC 17025 Laboratuvar Yetkinliği Eğitimi",
    kod: "ISO/IEC 17025:2017",
    ikon: "lab",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Deney ve kalibrasyon laboratuvarlarının yöneticileri, kalite sorumluları ve teknik personeli; akreditasyona hazırlanan laboratuvarlar.",
    seoTitle: "ISO/IEC 17025 Eğitimi (Deney ve Kalibrasyon Laboratuvarları)",
    seoAciklama: "ISO/IEC 17025:2017 eğitimi: tarafsızlık, yapısal ve kaynak şartları, metot validasyonu, ölçüm belirsizliği, geçerlilik güvencesi ve raporlama. Online veya yüz yüze.",
    kisaAciklama: "ISO/IEC 17025:2017 ile deney ve kalibrasyon laboratuvarlarının yetkinlik, tarafsızlık ve tutarlı çalışma şartlarını kavratan eğitim.",
    giris:
      "ISO/IEC 17025 Laboratuvar Yetkinliği Eğitimi, deney ve kalibrasyon laboratuvarlarının teknik yetkinliğini, tarafsızlığını ve tutarlı çalışmasını gösteren ISO/IEC 17025:2017 şartlarını anlatır. Genel, yapısal, kaynak, proses ve yönetim sistemi şartları; metot doğrulama ve validasyonu, ölçüm belirsizliği, ölçümsel izlenebilirlik ve sonuçların geçerliliğinin güvencesi uygulama örnekleriyle ele alınır.\n\n" +
      "Genel katılıma açık bu program, laboratuvarlarda iç tetkik ve akreditasyon hazırlığı yapan ekipler için uygundur. Tetkik metodolojisi için [ISO 19011 Tetkik Eğitimi](/egitimler/iso-19011-tetkik-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "ISO/IEC 17025:2017'nin yapısını ve şartlarını açıklayabilme",
      "Tarafsızlık ve gizlilik risklerini değerlendirebilme",
      "Metot doğrulama ve validasyonunun gereklerini kavrama",
      "Ölçüm belirsizliği ve ölçümsel izlenebilirliğin önemini yorumlayabilme",
      "Sonuçların geçerliliğinin güvencesi ve raporlama şartlarını uygulayabilme",
    ],
    konular: [
      "ISO/IEC 17025:2017'nin amacı, kapsamı ve risk temelli yaklaşımı",
      "Genel şartlar: tarafsızlık ve gizlilik",
      "Yapısal ve kaynak şartları: personel, tesis, ekipman, ölçümsel izlenebilirlik",
      "Proses şartları: talep ve teklif, metot seçimi, doğrulama ve validasyon, numune alma",
      "Ölçüm belirsizliği ve karar kuralları",
      "Sonuçların geçerliliğinin güvencesi, raporlama, şikâyet ve uygun olmayan iş",
      "Yönetim sistemi şartları ve laboratuvarda iç tetkik",
    ],
    sss: [
      ...sssOrtak("ISO/IEC 17025 Laboratuvar Yetkinliği Eğitimi", "2 gün", ON_KOSUL_YOK),
      { soru: "ISO/IEC 17025 ile ISO 9001 arasındaki fark nedir?", cevap: "ISO 9001 kuruluşun kalite yönetim sistemini değerlendirir. ISO/IEC 17025 ise laboratuvarın belirli deney ve kalibrasyonları teknik olarak yetkin biçimde ve geçerli sonuçlarla yapabildiğini gösteren şartları içerir ve laboratuvar akreditasyonunun temelidir." },
    ],
    ilgiliEgitimler: ["iso-19011-tetkik-egitimi", "spc-msa-egitimi", "iso-17021-1-belgelendirme-kurulusu-egitimi"],
  },
  {
    slug: "iso-17021-1-belgelendirme-kurulusu-egitimi",
    standart: "Uygunluk Değerlendirme",
    seviye: "Temel",
    baslik: "ISO/IEC 17021-1 Belgelendirme Kuruluşu Şartları Eğitimi",
    kod: "ISO/IEC 17021-1",
    ikon: "denetim",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: "Yönetim sistemi standartları ve tetkik konusunda temel bilgi önerilir.",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Belgelendirme kuruluşlarının yöneticileri, kalite sorumluları, planlama ve belgelendirme karar personeli ile tetkikçileri; sektöre yeni katılan profesyoneller.",
    seoTitle: "ISO/IEC 17021-1 Eğitimi (Belgelendirme Kuruluşu Şartları)",
    seoAciklama: "ISO/IEC 17021-1 eğitimi: tarafsızlık, yetkinlik yönetimi, tetkik programı, belgelendirme kararı, askıya alma, şikâyet ve itiraz. Online veya yüz yüze.",
    kisaAciklama: "Yönetim sistemi belgelendirmesi yapan kuruluşların uyması gereken ISO/IEC 17021-1 şartlarını belgelendirme sürecinin tamamı üzerinden anlatan eğitim.",
    giris:
      "ISO/IEC 17021-1 Belgelendirme Kuruluşu Şartları Eğitimi, yönetim sistemlerinin tetkikini ve belgelendirmesini yapan kuruluşların tarafsız, yetkin ve tutarlı çalışmasını sağlayan şartları anlatır. Tarafsızlığın yönetimi, personel yetkinliği, başvurudan belgelendirme kararına kadar belgelendirme süreci, gözetim ve yeniden belgelendirme, askıya alma ve geri çekme ile şikâyet ve itirazların ele alınması uygulamadan örneklerle işlenir.\n\n" +
      "Genel katılıma açık bu program, DVN Cert'in kendi belgelendirme faaliyetlerinde uyguladığı çerçeveye dayanır. Belgelendirme sürecinin işleyişi için [belgelendirme kararı nasıl verilir](/blog/belgelendirme-karari-nasil-verilir) ve [belgelendirmede tarafsızlık ilkesi](/blog/belgelendirmede-tarafsizlik-ilkesi) yazılarımıza bakabilirsiniz.",
    kazanimlar: [
      "ISO/IEC 17021-1'in yapısını ve belgelendirme kuruluşlarına yönelik şartlarını açıklayabilme",
      "Tarafsızlık risklerini belirleyip yönetebilme",
      "Tetkikçi ve karar personeli yetkinlik yönetimini kurgulayabilme",
      "Belgelendirme sürecinin tüm adımlarını şartlara uygun yürütebilme",
      "Askıya alma, geri çekme, şikâyet ve itiraz süreçlerini yönetebilme",
    ],
    konular: [
      "Uygunluk değerlendirme kavramları ve ISO/IEC 17000 serisi",
      "Tarafsızlık, danışmanlık yasağı ve tarafsızlık risklerinin yönetimi",
      "Yapısal şartlar, kaynak şartları ve personel yetkinlik yönetimi",
      "Başvuru, başvurunun gözden geçirilmesi ve tetkik programı",
      "Aşama 1 ve Aşama 2 tetkikleri, gözetim ve yeniden belgelendirme",
      "Belgelendirme kararı, sertifikalar, askıya alma ve geri çekme",
      "Bilgi şartları, şikâyet ve itiraz süreçleri ile yönetim sistemi şartları",
    ],
    sss: [
      ...sssOrtak("ISO/IEC 17021-1 Belgelendirme Kuruluşu Eğitimi", "2 gün", "Yönetim sistemi standartları ve tetkik konusunda temel bilgi önerilir."),
      { soru: "Bu eğitim kimler için uygundur?", cevap: "Başta belgelendirme kuruluşlarında görev alanlar olmak üzere, belgelendirme sürecini derinlemesine anlamak isteyen tetkikçiler, danışmanlar ve belgeli kuruluşların yönetim sistemi sorumluları için uygundur." },
    ],
    ilgiliEgitimler: ["tetkik-planlama-ve-tetkik-suresi-egitimi", "iso-50003-enerji-belgelendirme-egitimi", "iso-19011-tetkik-egitimi"],
    ilgiliBloglar: ["belgelendirme-karari-nasil-verilir", "belgelendirmede-tarafsizlik-ilkesi"],
  },
  {
    slug: "tetkik-planlama-ve-tetkik-suresi-egitimi",
    standart: "Uygunluk Değerlendirme",
    seviye: "Uygulama",
    baslik: "Belgelendirme Tetkik Planlama ve Tetkik Süresi Hesaplama Eğitimi",
    kod: "IAF MD 5",
    ikon: "denetim",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: "ISO/IEC 17021-1 şartlarının temel düzeyde bilinmesi önerilir.",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Belgelendirme kuruluşlarında planlama, teklif ve program yönetiminden sorumlu personel; baş tetkikçiler ve belgelendirme müdürleri.",
    seoTitle: "Tetkik Planlama ve Tetkik Süresi Eğitimi (IAF MD 5)",
    seoAciklama: "Belgelendirme tetkik planlama eğitimi: IAF MD 5 ile tetkik süresi hesaplama, çok sahalı ve entegre tetkikler, tetkik programı ve ekip ataması. Online veya yüz yüze.",
    kisaAciklama: "Belgelendirme kuruluşlarında tetkik süresinin IAF MD 5'e göre hesaplanmasını, tetkik programını ve tetkik planlamasını uygulamalı olarak kazandıran eğitim.",
    giris:
      "Belgelendirme Tetkik Planlama ve Tetkik Süresi Hesaplama Eğitimi, bir belgelendirme kuruluşunda başvurunun gözden geçirilmesinden tetkik planının hazırlanmasına kadar planlama sürecini anlatır. Tetkik süresinin etkin personel sayısı ve karmaşıklık kategorisine göre IAF MD 5 ile hesaplanması, artırma ve azaltma gerekçeleri, entegre ve çok sahalı tetkikler ile ekip ataması örnek başvurular üzerinden çalışılır.\n\n" +
      "Genel katılıma açık bu program, [ISO/IEC 17021-1 Belgelendirme Kuruluşu Şartları Eğitimi](/egitimler/iso-17021-1-belgelendirme-kurulusu-egitimi) ile birlikte en verimli sonucu verir. Konunun özeti için [tetkik süresi nasıl hesaplanır](/blog/tetkik-suresi-nasil-hesaplanir) yazımıza bakabilirsiniz.",
    kazanimlar: [
      "Başvuruyu tetkik planlaması açısından gözden geçirebilme",
      "Etkin personel sayısını belirleyip IAF MD 5 tablolarıyla tetkik süresini hesaplayabilme",
      "Tetkik süresinde artırma ve azaltma gerekçelerini doğru uygulayabilme",
      "Entegre, çok sahalı ve uzaktan tetkikleri planlayabilme",
      "Tetkik programı ve tetkik planı hazırlayıp yetkin ekip atayabilme",
    ],
    konular: [
      "Başvurunun gözden geçirilmesi ve belgelendirme kapsamının belirlenmesi",
      "Etkin personel sayısı, vardiyalar ve geçici personel",
      "IAF MD 5 ile tetkik süresi: karmaşıklık kategorileri, artırma ve azaltma faktörleri",
      "Gözetim ve yeniden belgelendirme tetkik süreleri",
      "Entegre yönetim sistemi tetkikleri ve çok sahalı belgelendirme",
      "Uzaktan tetkik ve bilgi ve iletişim teknolojilerinin kullanımı",
      "Tetkik programı, tetkik planı ve tetkik ekibinin yetkinlik eşleştirmesi",
    ],
    sss: [
      ...sssOrtak("Tetkik Planlama ve Tetkik Süresi Eğitimi", "1 gün", "ISO/IEC 17021-1 şartlarının temel düzeyde bilinmesi önerilir."),
      { soru: "Tetkik süresi neden kuruluştan kuruluşa değişir?", cevap: "Tetkik süresi; etkin personel sayısı, faaliyetlerin karmaşıklığı ve risk düzeyi, saha sayısı ve kapsam gibi faktörlere göre belirlenir. Uluslararası zorunlu dokümanlar bu hesaplamanın tabanını ve artırma-azaltma kurallarını tanımlar." },
    ],
    ilgiliEgitimler: ["iso-17021-1-belgelendirme-kurulusu-egitimi", "iso-50003-enerji-belgelendirme-egitimi", "iso-19011-tetkik-egitimi"],
    ilgiliBloglar: ["tetkik-suresi-nasil-hesaplanir", "cok-sahali-belgelendirme"],
  },
  {
    slug: "iso-50003-enerji-belgelendirme-egitimi",
    standart: "Uygunluk Değerlendirme",
    seviye: "Uygulama",
    baslik: "ISO 50003 Enerji Yönetim Sistemi Belgelendirme Şartları Eğitimi",
    kod: "ISO 50003:2021",
    ikon: "enerji",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: "ISO 50001 ve ISO/IEC 17021-1 şartlarının temel düzeyde bilinmesi önerilir.",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "ISO 50001 belgelendirmesi yapan veya yapmaya hazırlanan belgelendirme kuruluşlarının tetkikçileri, planlama ve karar personeli; enerji yönetim sistemi tetkikçileri.",
    seoTitle: "ISO 50003 Eğitimi (EnYS Belgelendirme Şartları)",
    seoAciklama: "ISO 50003:2021 eğitimi: ISO 50001 belgelendirmesine özgü şartlar, tetkik süresi, tetkikçi yetkinliği ve enerji performansı iyileştirmesinin değerlendirilmesi.",
    kisaAciklama: "ISO 50001 enerji yönetim sistemi tetkik ve belgelendirmesine özgü ISO 50003:2021 şartlarını ve enerji performansı iyileştirmesinin değerlendirilmesini anlatan eğitim.",
    giris:
      "ISO 50003 Eğitimi, ISO 50001 enerji yönetim sistemi tetkiki ve belgelendirmesi yapan kuruluşlara yönelik, ISO/IEC 17021-1'i tamamlayan özel şartları anlatır. Tetkik süresinin enerji yönetim sistemi etkin personeli ve karmaşıklık faktörlerine göre belirlenmesi, tetkikçi yetkinliği ve belgelendirme kararında enerji performansı iyileştirmesinin nasıl değerlendirileceği örnek vakalarla işlenir.\n\n" +
      "Genel katılıma açık bu program, enerji yönetim sistemi tarafı için [ISO 50001 Baş Denetçi Eğitimi](/egitimler/iso-50001-bas-denetci-egitimi), belgelendirme kuruluşu şartları için [ISO/IEC 17021-1 Eğitimi](/egitimler/iso-17021-1-belgelendirme-kurulusu-egitimi) ile tamamlanır.",
    kazanimlar: [
      "ISO 50003'ün ISO/IEC 17021-1 ile ilişkisini açıklayabilme",
      "Enerji yönetim sistemi etkin personelini ve karmaşıklığı belirleyebilme",
      "ISO 50003'e göre tetkik süresini hesaplayabilme",
      "Enerji performansı iyileştirmesinin kanıtlarını değerlendirebilme",
      "Enerji yönetim sistemi tetkikçisi için yetkinlik kriterlerini kavrama",
    ],
    konular: [
      "ISO 50003:2021'in amacı, kapsamı ve ISO/IEC 17021-1 ile ilişkisi",
      "Enerji yönetim sistemi etkin personeli ve karmaşıklık faktörleri",
      "Tetkik süresinin belirlenmesi ve çok sahalı belgelendirme",
      "Aşama 1 ve Aşama 2 tetkiklerinde enerji yönetim sistemine özgü konular",
      "Enerji performansı iyileştirmesinin gösterilmesi ve belgelendirme kararı",
      "Tetkikçi ve karar personeli yetkinlik şartları",
    ],
    sss: [
      ...sssOrtak("ISO 50003 Eğitimi", "1 gün", "ISO 50001 ve ISO/IEC 17021-1 şartlarının temel düzeyde bilinmesi önerilir."),
      { soru: "Belgeli kuruluşlar için ISO 50003 neden önemlidir?", cevap: "ISO 50003, belgelendirme kuruluşunun belge verirken ve sürdürürken enerji performansında iyileşme kanıtı aramasını gerektirir. Bu nedenle belgeli kuruluşların da tetkiklerde neyin değerlendirileceğini bilmesi hazırlığı kolaylaştırır." },
    ],
    ilgiliHizmet: "iso-50001",
    ilgiliEgitimler: ["iso-50001-bas-denetci-egitimi", "iso-17021-1-belgelendirme-kurulusu-egitimi", "tetkik-planlama-ve-tetkik-suresi-egitimi"],
    ilgiliBloglar: ["iso-50001-belgelendirme-enerji-yonetim-sistemi"],
  },

  // ===================== Yapay zekâ =====================
  {
    slug: "yapay-zeka-ile-surecleri-guclendirme-egitimi",
    standart: "Yapay Zekâ",
    seviye: "Uygulama",
    baslik: "Yapay Zekâ ile Süreçlerinizi Güçlendirin: Kalite ve Yönetim Sistemlerinde Yapay Zekâ",
    ikon: "yapayzeka",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: "Teknik veya yazılım bilgisi gerekmez.",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Kalite, çevre, İSG ve yönetim sistemi sorumluları, süreç sahipleri ve yöneticiler; günlük işlerinde yapay zekâdan güvenli ve verimli biçimde yararlanmak isteyen herkes.",
    seoTitle: "Kalite ve Yönetim Sistemlerinde Yapay Zekâ Eğitimi",
    seoAciklama: "Kalite ve yönetim sistemlerinde yapay zekâ eğitimi: etkili istem yazımı, doküman, analiz ve raporlama, veri güvenliği. Çevrim içi veya yüz yüze.",
    kisaAciklama: "Doküman hazırlamadan veri analizine, risk değerlendirmeden raporlamaya kalite ve yönetim sistemi işlerinde yapay zekâyı güvenli ve verimli kullanmayı öğreten uygulamalı eğitim.",
    giris:
      "Yapay Zekâ ile Süreçlerinizi Güçlendirin eğitimi, üretken yapay zekâ araçlarını kalite ve yönetim sistemi çalışmalarında somut faydaya dönüştürmeyi amaçlar. Prosedür ve talimat taslakları, risk değerlendirmeleri, iç tetkik soru listeleri, uygunsuzluk ve kök neden analizleri, müşteri geri bildirimlerinin sınıflandırılması ve yönetim gözden geçirme raporları gibi gerçek işler üzerinde uygulamalı olarak çalışılır.\n\n" +
      "Eğitim boyunca verimlilik kadar güvenliğe de odaklanılır: kişisel ve gizli verilerin korunması, çıktıların doğrulanması ve insan gözetiminin korunması her uygulamanın parçasıdır. Yapay zekânın kurum genelinde yönetimi için [ISO/IEC 42001 Yapay Zekâ Yönetim Sistemi Eğitimi](/egitimler/iso-42001-yapay-zeka-yonetim-sistemi-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "Üretken yapay zekânın nasıl çalıştığını ve sınırlarını açıklayabilme",
      "Etkili istem (prompt) yazarak tutarlı ve kullanılabilir çıktılar alabilme",
      "Doküman, analiz ve raporlama işlerinde yapay zekâyı uygulayabilme",
      "Yapay zekâ çıktılarını doğrulama ve kalite kontrol yöntemlerini kullanabilme",
      "Kişisel veri ve gizlilik risklerini yöneterek güvenli kullanım kuralları belirleyebilme",
    ],
    konular: [
      "Üretken yapay zekâ ve büyük dil modelleri: ne yapar, ne yapamaz",
      "Etkili istem yazımı: rol, bağlam, örnek ve çıktı biçimi",
      "Doküman hazırlama: prosedür, talimat ve form taslakları",
      "Analiz: uygunsuzluk ve şikâyet verilerinin sınıflandırılması, kök neden desteği",
      "Tetkik hazırlığı: soru listeleri, kanıt planlaması ve rapor taslakları",
      "Doğrulama, halüsinasyon riski ve insan gözetimi",
      "Kişisel verilerin korunması, gizlilik ve kurum içi kullanım politikası",
    ],
    sss: [
      ...sssOrtak("Yapay Zekâ ile Süreçlerinizi Güçlendirin Eğitimi", "1 gün", "Teknik veya yazılım bilgisi gerekmez."),
      { soru: "Eğitimde hangi yapay zekâ araçları kullanılıyor?", cevap: "Eğitim belirli bir ürüne bağlı değildir; yaygın üretken yapay zekâ asistanlarında uygulanabilecek yöntemler öğretilir. Katılımcılar öğrendiklerini kurumlarının tercih ettiği araçlarda kullanabilir." },
      { soru: "Kurum verilerini yapay zekâ araçlarına girmek güvenli mi?", cevap: "Araca ve kullanım koşullarına bağlıdır. Eğitimde hangi verilerin paylaşılmaması gerektiği, kişisel ve gizli verilerin nasıl anonimleştirileceği ve kurum içi kullanım kurallarının nasıl belirleneceği ayrıntılı olarak ele alınır." },
    ],
    ilgiliEgitimler: ["yapay-zeka-ajanlari-gelistirme-egitimi", "denetciler-icin-yapay-zeka-egitimi", "iso-42001-yapay-zeka-yonetim-sistemi-egitimi"],
  },
  {
    slug: "yapay-zeka-ajanlari-gelistirme-egitimi",
    standart: "Yapay Zekâ",
    seviye: "Uygulama",
    baslik: "Kendi Yapay Zekâ Ajanınızı Kurun: İş Süreçlerinde Yapay Zekâ Ajanları Geliştirme",
    ikon: "yapayzeka",
    sure: "2 gün",
    yontem: YONTEM,
    onKosul: "Üretken yapay zekâ araçlarını temel düzeyde kullanmış olmak önerilir; yazılım bilgisi gerekmez.",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Süreç sahipleri, kalite ve operasyon yöneticileri, iş analistleri ve dijital dönüşüm ekipleri; tekrarlayan işleri yapay zekâ ajanlarıyla otomatikleştirmek isteyenler.",
    seoTitle: "Yapay Zekâ Ajanı Geliştirme Eğitimi (İş Süreçleri için)",
    seoAciklama: "Kendi yapay zekâ ajanınızı kurun: ajan mimarisi, görev tasarımı, araç ve veri bağlantıları, kodsuz iş akışları, test, güvenlik ve insan onayı. Online veya yüz yüze.",
    kisaAciklama: "Tekrarlayan iş süreçlerini otomatikleştiren yapay zekâ ajanlarını tasarlamayı, kurmayı, test etmeyi ve güvenli biçimde işletmeyi uygulamalı olarak öğreten eğitim.",
    giris:
      "Kendi Yapay Zekâ Ajanınızı Kurun eğitimi, sohbet etmenin ötesine geçerek bir görevi adım adım planlayıp yürüten, belgeleri okuyan, sistemlere bağlanan ve sonucu raporlayan yapay zekâ ajanlarının iş süreçlerinde nasıl kullanılacağını öğretir. Katılımcılar; uygunsuzluk kaydının ön değerlendirmesi, tedarikçi belgelerinin kontrolü veya müşteri taleplerinin sınıflandırılması gibi bir iş akışı için kendi ajanlarını tasarlayıp kodsuz araçlarla kurar.\n\n" +
      "Ajanların hangi işi yapacağı kadar hangi işi yapmayacağı da tasarımın parçasıdır: yetki sınırları, insan onayı gerektiren adımlar, kayıt tutma ve test senaryoları eğitimin merkezindedir. Temel kullanım becerisi için önce [Yapay Zekâ ile Süreçlerinizi Güçlendirin](/egitimler/yapay-zeka-ile-surecleri-guclendirme-egitimi) eğitimi önerilir.",
    kazanimlar: [
      "Yapay zekâ ajanı kavramını ve sohbet asistanından farkını açıklayabilme",
      "Otomasyona uygun süreçleri seçip ajan görevini tanımlayabilme",
      "Talimat, bilgi kaynağı ve araç bağlantılarıyla bir ajan kurgulayabilme",
      "Ajanı test senaryolarıyla deneyip hatalarını giderebilme",
      "Yetki sınırları, insan onayı ve kayıt tutmayla güvenli işletim kurallarını belirleyebilme",
    ],
    konular: [
      "Yapay zekâ ajanları: planlama, araç kullanımı, hafıza ve çok adımlı görevler",
      "Otomasyona uygun süreçlerin seçimi ve fayda-risk değerlendirmesi",
      "Ajan tasarımı: rol, talimatlar, bilgi kaynakları ve çıktı biçimi",
      "Araç ve veri bağlantıları: dokümanlar, e-posta, tablolar ve iş uygulamaları",
      "Kodsuz araçlarla iş akışı kurma: örnek bir uçtan uca ajan uygulaması",
      "Test, değerlendirme ve hata ayıklama: doğruluk, tutarlılık ve sınır durumlar",
      "Güvenlik ve yönetişim: yetki sınırları, insan onayı, kayıt tutma ve veri koruma",
    ],
    sss: [
      ...sssOrtak("Yapay Zekâ Ajanı Geliştirme Eğitimi", "2 gün", "Üretken yapay zekâ araçlarını temel düzeyde kullanmış olmak önerilir; yazılım bilgisi gerekmez."),
      { soru: "Yazılım bilmeden yapay zekâ ajanı kurulabilir mi?", cevap: "Evet. Eğitimde kodsuz ve az kodlu araçlarla çalışılır; odak noktası yazılım değil, doğru görev tasarımı, doğru talimat ve güvenli işletimdir. Yazılım ekipleri aynı tasarım ilkelerini kendi geliştirme ortamlarında uygulayabilir." },
      { soru: "Ajanlar insanların yerini mi alıyor?", cevap: "Eğitimde savunulan yaklaşım, ajanların tekrarlayan ve kurala dayalı işleri üstlenmesi, karar ve onay gerektiren adımların ise insanda kalmasıdır. Her ajan tasarımında insan onayı gereken noktalar açıkça belirlenir." },
    ],
    ilgiliEgitimler: ["yapay-zeka-ile-surecleri-guclendirme-egitimi", "iso-42001-yapay-zeka-yonetim-sistemi-egitimi", "denetciler-icin-yapay-zeka-egitimi"],
  },
  {
    slug: "denetciler-icin-yapay-zeka-egitimi",
    standart: "Yapay Zekâ",
    seviye: "Uygulama",
    baslik: "Denetçiler için Yapay Zekâ: Hazırlıktan Rapora Akıllı Denetim",
    ikon: "yapayzeka",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: "Yönetim sistemi tetkiki konusunda temel bilgi önerilir.",
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "İç tetkikçiler, tedarikçi denetçileri, baş denetçiler ve denetim programı yöneticileri.",
    seoTitle: "Denetçiler için Yapay Zekâ Eğitimi (Akıllı Denetim)",
    seoAciklama: "Denetçiler için yapay zekâ eğitimi: denetim hazırlığı, doküman ön incelemesi, soru listeleri, bulgu yazımı ve rapor taslakları; tarafsızlık ve gizlilik.",
    kisaAciklama: "Denetim hazırlığından bulgu yazımına ve raporlamaya kadar denetçilerin yapay zekâyı tarafsızlık ve gizlilik ilkelerine uygun biçimde kullanmasını öğreten eğitim.",
    giris:
      "Denetçiler için Yapay Zekâ eğitimi, denetimin her aşamasında yapay zekânın nasıl destek olabileceğini denetçinin bakış açısıyla ele alır. Doküman ön incelemesi, riske dayalı soru listesi hazırlama, saha notlarının düzenlenmesi, bulguların standarda ve kanıta dayalı biçimde yazılması ve rapor taslağı oluşturma uygulamalı olarak çalışılır.\n\n" +
      "Denetimde yapay zekâ kullanımının sınırları da eğitimin ana konusudur: bulgu ve kararlar denetçiye aittir, kanıt doğrulanmadan sonuca varılmaz, denetlenen kuruluşun gizli bilgileri korunur. Tetkik metodolojisi için [ISO 19011 Tetkik Eğitimi](/egitimler/iso-19011-tetkik-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "Denetim hazırlığında doküman ön incelemesini yapay zekâ desteğiyle hızlandırabilme",
      "Riske dayalı ve kapsama uygun soru listeleri oluşturabilme",
      "Bulguları kanıta ve şarta dayalı, açık ve tutarlı biçimde yazabilme",
      "Denetim raporu taslağını hızla hazırlayıp kalite kontrolünü yapabilme",
      "Tarafsızlık, gizlilik ve kanıta dayalılık ilkelerini koruyarak yapay zekâ kullanabilme",
    ],
    konular: [
      "Denetim sürecinde yapay zekânın kullanılabileceği noktalar",
      "Doküman ön incelemesi ve standart şartlarıyla eşleştirme",
      "Riske dayalı soru listesi ve örnekleme planı hazırlama",
      "Saha notlarından bulgu yazımına: şart, kanıt ve sonuç",
      "Rapor taslağı, yönetici özeti ve düzeltici faaliyet takibi",
      "Tarafsızlık, gizlilik ve denetlenen kuruluşun verilerinin korunması",
      "Yapay zekâ çıktılarının doğrulanması ve denetçi sorumluluğu",
    ],
    sss: [
      ...sssOrtak("Denetçiler için Yapay Zekâ Eğitimi", "1 gün", "Yönetim sistemi tetkiki konusunda temel bilgi önerilir."),
      { soru: "Yapay zekâ denetim bulgusu yazabilir mi?", cevap: "Yapay zekâ, denetçinin topladığı kanıtlardan bulgu metni taslağı oluşturmaya yardımcı olabilir. Ancak bulgunun doğruluğu, sınıflandırılması ve sonucu denetçinin mesleki yargısına ve doğrulanmış kanıta dayanır; eğitimde bu sorumluluk sınırı özellikle vurgulanır." },
    ],
    ilgiliHizmet: "tedarikci-denetimi",
    ilgiliEgitimler: ["yapay-zeka-ile-surecleri-guclendirme-egitimi", "iso-19011-tetkik-egitimi", "yapay-zeka-ajanlari-gelistirme-egitimi"],
    ilgiliBloglar: ["tedarikci-denetim-raporu", "tedarikci-denetim-yonetimi-yazilimi"],
  },
  {
    slug: "iso-42001-yapay-zeka-yonetim-sistemi-egitimi",
    standart: "Yapay Zekâ",
    seviye: "Temel",
    baslik: "ISO/IEC 42001 Yapay Zekâ Yönetim Sistemi Eğitimi",
    kod: "ISO/IEC 42001:2023",
    ikon: "yapayzeka",
    sure: "1 gün",
    yontem: YONTEM,
    onKosul: ON_KOSUL_YOK,
    katilimBelgesi: BELGE,
    kimlerKatilabilir: "Yapay zekâ geliştiren veya kullanan kuruluşların yöneticileri, BT, bilgi güvenliği, uyum ve risk sorumluları.",
    seoTitle: "ISO/IEC 42001 Yapay Zekâ Yönetim Sistemi Eğitimi",
    seoAciklama: "ISO/IEC 42001:2023 yapay zekâ yönetim sistemi eğitimi: sorumlu yapay zekâ, risk ve etki değerlendirmesi, kontroller ve yaşam döngüsü yönetimi. Online veya yüz yüze.",
    kisaAciklama: "ISO/IEC 42001:2023 ile yapay zekânın kurum genelinde sorumlu, güvenli ve izlenebilir biçimde yönetilmesine yönelik yönetim sistemi şartlarını kavratan eğitim.",
    giris:
      "ISO/IEC 42001 Yapay Zekâ Yönetim Sistemi Eğitimi, yapay zekâ sistemleri geliştiren, sağlayan veya kullanan kuruluşların yapay zekâyı sorumlu ve güvenli biçimde yönetmesine yönelik ilk uluslararası yönetim sistemi standardının şartlarını anlatır. Yapay zekâ politikası, yapay zekâ risk değerlendirmesi ve sistem etki değerlendirmesi, Ek A kontrolleri ve yapay zekâ sistemlerinin yaşam döngüsü yönetimi örneklerle ele alınır.\n\n" +
      "Genel katılıma açık bu program, ISO/IEC 27001 ile aynı uyumlaştırılmış yapıyı paylaştığından mevcut bilgi güvenliği sistemlerine entegre edilebilir. Bilgi güvenliği temeli için [ISO 27001 Temel Eğitimi](/egitimler/iso-27001-temel-egitimi) tamamlayıcıdır.",
    kazanimlar: [
      "ISO/IEC 42001:2023'ün amacını, kapsamını ve şartlarını açıklayabilme",
      "Kuruluşun yapay zekâ rolünü ve bağlamını belirleyebilme",
      "Yapay zekâ risk değerlendirmesi ve sistem etki değerlendirmesi yapabilme",
      "Ek A kontrollerini ve uygulanabilirlik bildirgesini yorumlayabilme",
      "Yapay zekâ sistemlerinin yaşam döngüsünü yönetim sistemine bağlayabilme",
    ],
    konular: konuTemel([
      "Sorumlu yapay zekâ: şeffaflık, hesap verebilirlik, adillik ve insan gözetimi",
      "Kuruluşun yapay zekâ rolü, bağlamı ve yapay zekâ politikası",
      "Yapay zekâ risk değerlendirmesi ve risk işleme",
      "Yapay zekâ sistem etki değerlendirmesi",
      "Ek A kontrolleri, veri yönetimi ve yapay zekâ sistem yaşam döngüsü",
    ]),
    sss: [
      ...sssOrtak("ISO/IEC 42001 Yapay Zekâ Yönetim Sistemi Eğitimi", "1 gün", ON_KOSUL_YOK),
      { soru: "ISO/IEC 42001 yalnızca yapay zekâ geliştiren şirketler için mi?", cevap: "Hayır. Standart; yapay zekâ sistemi geliştiren, sağlayan veya iş süreçlerinde kullanan her ölçekteki kuruluşa uygulanabilir. Yapay zekâ kullanan kuruluşlar için de risk, etki ve yönetişim konularını sistematik hâle getirir." },
    ],
    ilgiliEgitimler: ["iso-27001-temel-egitimi", "yapay-zeka-ile-surecleri-guclendirme-egitimi", "yapay-zeka-ajanlari-gelistirme-egitimi"],
  },
];

// ---- Yardımcılar ----
export function egitimGetir(slug: string): Egitim | undefined {
  return egitimler.find((e) => e.slug === slug);
}

/** Bir standarda ("ISO 9001" vb.) ait eğitimleri getirir — ISO sayfası iç linkleme. */
export function egitimlerByStandart(standart: string): Egitim[] {
  return egitimler.filter((e) => e.standart === standart);
}

/** Hub için: eğitim grupları (sıra ve sayfada görünen başlık). `anahtar` = Egitim.standart */
const GRUPLAR: { anahtar: string; baslik: string }[] = [
  { anahtar: "ISO 9001", baslik: "ISO 9001 Kalite Yönetim Sistemi Eğitimleri" },
  { anahtar: "ISO 14001", baslik: "ISO 14001 Çevre Yönetim Sistemi Eğitimleri" },
  { anahtar: "ISO 45001", baslik: "ISO 45001 İş Sağlığı ve Güvenliği Eğitimleri" },
  { anahtar: "ISO 50001", baslik: "ISO 50001 Enerji Yönetim Sistemi Eğitimleri" },
  { anahtar: "ISO 27001", baslik: "ISO 27001 Bilgi Güvenliği Eğitimleri" },
  { anahtar: "ISO 22000", baslik: "Gıda Güvenliği (ISO 22000 ve HACCP) Eğitimleri" },
  { anahtar: "Müşteri ve Risk", baslik: "Müşteri Memnuniyeti ve Risk Yönetimi Eğitimleri" },
  { anahtar: "Süreklilik ve Uyum", baslik: "İş Sürekliliği, Uyum ve Rüşvetle Mücadele Eğitimleri" },
  { anahtar: "ISO 19011", baslik: "Tetkik Metodolojisi (ISO 19011) Eğitimleri" },
  { anahtar: "Entegre YS", baslik: "Entegre Yönetim Sistemi Eğitimleri" },
  { anahtar: "Kalite Araçları", baslik: "Kalite Araçları, Yalın ve Six Sigma Eğitimleri" },
  { anahtar: "Otomotiv", baslik: "Otomotiv (IATF 16949) Eğitimleri" },
  { anahtar: "Sürdürülebilirlik", baslik: "Enerji Verimliliği, Su ve Karbon Ayak İzi Eğitimleri" },
  { anahtar: "Uygunluk Değerlendirme", baslik: "Belgelendirme Kuruluşu ve Laboratuvar Eğitimleri (ISO/IEC 17021-1, 17025, ISO 50003)" },
  { anahtar: "Yapay Zekâ", baslik: "Yapay Zekâ Eğitimleri" },
];

export function egitimGruplari(): { standart: string; baslik: string; egitimler: Egitim[] }[] {
  return GRUPLAR.map((g) => ({
    standart: g.anahtar,
    baslik: g.baslik,
    egitimler: egitimler.filter((e) => e.standart === g.anahtar),
  })).filter((g) => g.egitimler.length > 0);
}

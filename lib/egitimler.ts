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
    seoTitle: "SPC ve MSA Eğitimi (İstatistiksel Proses Kontrol, Ölçüm Sistemleri Analizi)",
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
    seoTitle: "IATF 16949 İç Tetkikçi Eğitimi (Sistem, Proses ve Ürün Tetkiki)",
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
    seoTitle: "ISO 14064-1 Kurumsal Karbon Ayak İzi (Sera Gazı Envanteri) Eğitimi",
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
  { anahtar: "ISO 22000", baslik: "ISO 22000 Gıda Güvenliği Eğitimleri" },
  { anahtar: "Müşteri ve Risk", baslik: "Müşteri Memnuniyeti ve Risk Yönetimi Eğitimleri" },
  { anahtar: "ISO 19011", baslik: "Tetkik Metodolojisi (ISO 19011) Eğitimleri" },
  { anahtar: "Entegre YS", baslik: "Entegre Yönetim Sistemi Eğitimleri" },
  { anahtar: "Kalite Araçları", baslik: "Kalite Araçları ve Problem Çözme Eğitimleri" },
  { anahtar: "Otomotiv", baslik: "Otomotiv (IATF 16949) Eğitimleri" },
  { anahtar: "Sürdürülebilirlik", baslik: "Enerji Verimliliği, Su ve Karbon Ayak İzi Eğitimleri" },
];

export function egitimGruplari(): { standart: string; baslik: string; egitimler: Egitim[] }[] {
  return GRUPLAR.map((g) => ({
    standart: g.anahtar,
    baslik: g.baslik,
    egitimler: egitimler.filter((e) => e.standart === g.anahtar),
  })).filter((g) => g.egitimler.length > 0);
}

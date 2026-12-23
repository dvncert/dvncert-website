/**
 * DVN Cert - Site sabit bilgileri
 * Bu dosyadaki bilgiler tüm sayfalarda kullanılır.
 * İleride bir bilgi değişirse SADECE burası değişir.
 */

export const siteConfig = {
  // Temel kimlik
  ad: "DVN Cert",
  adUzun: "DVN Cert Belgelendirme",
  ticariUnvan: "DVN CERT Belgelendirme Hizmetleri Ltd. Şti.",
  slogan: "Danışmanlık, belgelendirme, denetim ve eğitimde sahaya dayalı yaklaşım",
  aciklamaKisa:
    "ISO 9001 başta olmak üzere yönetim sistemi danışmanlığı, belgelendirme, tedarikçi, şube ve bayi denetimleri ile eğitim hizmetleri.",
  aciklamaUzun:
    "DVN Cert, İstanbul merkezli bir danışmanlık, belgelendirme, denetim ve eğitim kuruluşudur. ISO 9001 başta olmak üzere yönetim sistemlerinin kurulması, uygulanması ve belgelendirme denetimine hazırlanması için danışmanlık verir; ISO 9001, ISO 14001, ISO 45001 ve ISO 50001 belgelendirme süreçlerini yönetir. Sektörel uzman denetçi kadrosuyla tedarikçi, şube, franchise ve bayi ağlarına yönelik ikinci taraf denetimler ile yönetim sistemi eğitimlerini açık kriterler ve izlenebilir kayıtlarla yürütür.",

  /** Ana sayfa içeriğinin son anlamlı güncellenme tarihi (YYYY-MM-DD): WebPage şemasında
   *  dateModified olarak verilir. Ana sayfa metinleri değiştiğinde güncelleyin. */
  anaSayfaGuncellenme: "2026-12-23",

  /** Kurumsal rakamlar: ana sayfada görünür, llms.txt ve şema açıklamasında da kullanılır.
   *  Değerler yönetimden alınmıştır (2026-11); değişirse yalnızca burayı güncelleyin. */
  rakamlar: [
    { deger: "300+", etiket: "müşteri" },
    { deger: "2.000+", etiket: "denetim" },
    { deger: "20+", etiket: "sektörde deneyim" },
    { deger: "10+", etiket: "yıllık denetim deneyimi" },
  ],
  rakamlarCumle:
    "DVN Cert 300'ü aşkın müşteriye hizmet vermiştir; 20'den fazla sektörde 2.000'i aşkın denetim gerçekleştirmiş, 10 yılı aşkın denetim deneyimine sahip bir kadroyla çalışır.",

  /** Blog yazılarının şemadaki yazarı (sayfada görünmez; yalnızca BlogPosting author). */
  blogYazari: { ad: "Utku Saygı", unvan: "Baş Denetçi" },

  // URL ve dil
  url: "https://www.dvncert.com",
  dbysUrl: "https://dbys.dvncert.com",
  dil: "tr-TR",
  bolge: "TR",

  // İletişim
  email: "info@dvncert.com",
  telefon: "+90 530 044 80 37",
  telefonGorunen: "+90 530 044 80 37",

  // Adres
  adres: {
    sokak: "Güzelyalı Mah. Eyüp Sultan Cad. No:32/A",
    bina: "Devran Apt.",
    ilce: "Pendik",
    il: "İstanbul",
    ulke: "Türkiye",
    posta: "34903",
  },
  adresTamMetin:
    "Güzelyalı Mah. Eyüp Sultan Cad. No:32/A Devran Apt. Pendik / İstanbul",

  // Anahtar kelimeler (SEO)
  anahtarKelimeler: [
    "ISO danışmanlığı",
    "ISO 9001 danışmanlığı",
    "yönetim sistemi danışmanlığı",
    "ISO 9001 belgelendirme",
    "ISO 14001 belgelendirme",
    "ISO 45001 belgelendirme",
    "ISO 50001 belgelendirme",
    "yönetim sistemi belgelendirme",
    "tedarikçi denetimi",
    "şube denetimi",
    "mağaza denetimi",
    "bayi denetimi",
    "ikinci taraf denetim",
    "iç denetçi eğitimi",
    "DVN Cert",
  ],

  // Sosyal medya (JSON-LD sameAs + görünür sosyal butonlar bu değerlerden beslenir;
  // admin panelden DB'ye girilirse DB önceliklidir, bkz. lib/site-ayarlari.ts)
  sosyal: {
    linkedin: "https://www.linkedin.com/company/dvncert",
    twitter: "",
    facebook: "",
    instagram: "https://www.instagram.com/dvncertification/",
  },

  // Google İşletme Profili. CID ve Knowledge
  // Graph kimliği Haritalar kaydından alınmıştır; schema sameAs/hasMap'te kullanılır.
  googleIsletme: {
    haritaUrl: "https://maps.google.com/?cid=721326908128488265",
    kgId: "/g/11yj4stvq1",
  },

  // Coğrafi koordinatlar (Google Haritalar'daki işletme kaydıyla aynı)
  konum: {
    enlem: 40.8590646,
    boylam: 29.2851273,
  },

  // Çalışma saatleri
  calismaSaatleri: {
    haftaIciAcilis: "09:00",
    haftaIciKapanis: "18:00",
    haftaSonu: "Kapalı",
  },

  // Kariyer
  kariyer: {
    // Denetçi ve Teknik Uzman başvuruları DBYS üzerinden alınır.
    // DBYS başvuru linki buraya yazılınca /kariyer sayfasındaki buton otomatik aktifleşir.
    denetciBasvuruUrl: "",
    // İdari/ofis pozisyonları (kariyer başvuru formundaki seçenekler)
    idariPozisyonlar: [
      "Planlama Uzmanı",
      "Belgelendirme / Dosya Sorumlusu",
      "Yönetim Temsilcisi",
      "Müşteri İlişkileri Uzmanı",
      "İdari İşler / Operasyon Uzmanı",
    ],
  },
};

export type SiteConfig = typeof siteConfig;

/**
 * DVN Cert - Veritabanı şeması (Drizzle ORM / Postgres)
 *
 * Admin panelinden yönetilecek içerik ve form gönderileri. Mevcut lib/*.ts
 * içeriğiyle alan adları uyumludur; seed scripti bu içeriği DB'ye taşır.
 */

import { pgTable, serial, text, integer, boolean, timestamp, jsonb, varchar, customType, primaryKey, numeric, index, type AnyPgColumn } from "drizzle-orm/pg-core";
import type { TeklifDetayi, TeklifKalemi } from "../crm/teklif";
import type { Ekstre } from "../crm/ekstre";

/** Postgres bytea (ikili veri) — yüklenen logo görselleri webp olarak burada saklanır. */
const bytea = customType<{ data: Buffer }>({
  dataType() {
    return "bytea";
  },
});

export const adminKullanicilar = pgTable("admin_kullanicilar", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  sifreHash: text("sifre_hash").notNull(),
  ad: varchar("ad", { length: 120 }),
  /** Şifrenin son değişme anı. Oturumlar buna bağlıdır: şifre değişince eski oturumlar kapanır (auth.ts). */
  sifreDegisim: timestamp("sifre_degisim", { withTimezone: true }),
  /** Son "Şifremi unuttum" maili; art arda mail gönderilmesini önler. */
  sifreIstek: timestamp("sifre_istek", { withTimezone: true }),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Admin giriş denemeleri — brute-force koruması (auth.ts). Her başarısız
 * deneme kaydedilir; IP başına belirli sürede eşik aşılırsa giriş geçici
 * kilitlenir. Erişim auth.ts'te try/catch ile korunur: bu tablo prod'da
 * henüz yoksa (db:push yapılmadıysa) giriş normal çalışmaya devam eder.
 */
export const girisDenemeleri = pgTable("giris_denemeleri", {
  id: serial("id").primaryKey(),
  ip: varchar("ip", { length: 45 }),
  email: varchar("email", { length: 255 }),
  basarili: boolean("basarili").default(false).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
});

export const duyurular = pgTable("duyurular", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  baslik: text("baslik").notNull(),
  tarih: varchar("tarih", { length: 10 }).notNull(), // YYYY-MM-DD
  kategori: varchar("kategori", { length: 80 }).notNull(),
  ozet: text("ozet").notNull(),
  icerik: text("icerik").notNull(),
  /** Manuel görsel yolu (opsiyonel). Yükleme yapılırsa gorselVeri kullanılır. */
  gorsel: text("gorsel"),
  /** Yüklenip WebP'e çevrilen kapak görseli (varsa /api/gorsel/duyuru/{id}). */
  gorselVeri: bytea("gorsel_veri"),
  /** Görsel alt metni (SEO / erişilebilirlik). */
  gorselAlt: text("gorsel_alt"),
  ilgiliHizmetler: jsonb("ilgili_hizmetler").$type<string[]>().default([]).notNull(),
  yayinda: boolean("yayinda").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

export const blogYazilari = pgTable("blog_yazilari", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  baslik: text("baslik").notNull(),
  ozet: text("ozet").notNull(),
  tarih: varchar("tarih", { length: 10 }).notNull(),
  kategori: varchar("kategori", { length: 80 }).notNull(),
  yazar: varchar("yazar", { length: 120 }),
  /** Manuel görsel yolu (opsiyonel). Yükleme yapılırsa gorselVeri kullanılır. */
  gorsel: text("gorsel"),
  /** Yüklenip WebP'e çevrilen kapak görseli (varsa /api/gorsel/blog/{id}). */
  gorselVeri: bytea("gorsel_veri"),
  /** Görsel alt metni (SEO / erişilebilirlik). */
  gorselAlt: text("gorsel_alt"),
  icerik: text("icerik").notNull(),
  ilgiliHizmetler: jsonb("ilgili_hizmetler").$type<string[]>().default([]).notNull(),
  yayinda: boolean("yayinda").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

export const yorumlar = pgTable("yorumlar", {
  id: serial("id").primaryKey(),
  isim: varchar("isim", { length: 255 }).notNull(),
  kurum: varchar("kurum", { length: 255 }),
  yorum: text("yorum").notNull(),
  puan: integer("puan"), // 1-5, opsiyonel
  tarih: varchar("tarih", { length: 10 }),
  yayinda: boolean("yayinda").default(true).notNull(),
  sira: integer("sira").default(0).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
});

export const referanslar = pgTable("referanslar", {
  id: serial("id").primaryKey(),
  ad: varchar("ad", { length: 255 }).notNull(),
  /** Manuel logo yolu (opsiyonel). Yükleme yapılırsa logoVeri kullanılır. */
  logo: text("logo"),
  /** Yüklenip webp'e çevrilen logo görseli (varsa /api/referans-logo/{id} ile sunulur). */
  logoVeri: bytea("logo_veri"),
  url: text("url"),
  yayinda: boolean("yayinda").default(true).notNull(),
  sira: integer("sira").default(0).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Site ayarları — admin panelden yönetilen anahtar/değer çiftleri.
 * Örn: "sosyal.linkedin", "sosyal.instagram". Footer ve blog "Bizi Takip Et"
 * köşesi bu tablodan okur; siteConfig.sosyal fallback olarak kalır.
 */
export const siteAyarlari = pgTable("site_ayarlari", {
  anahtar: varchar("anahtar", { length: 100 }).primaryKey(),
  deger: text("deger").notNull().default(""),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Eğitim ve etkinlikler — admin panelden yönetilir, ana sayfada yaklaşan
 * etkinlikler bölümünde gösterilir, /etkinlikler altında detay sayfaları olur.
 */
export const egitimEtkinlikleri = pgTable("egitim_etkinlikleri", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  baslik: text("baslik").notNull(),
  kategori: varchar("kategori", { length: 60 }).notNull(), // eğitim / seminer / konferans / webinar
  /** Başlangıç tarihi/saati (timestamptz). */
  baslangic: timestamp("baslangic", { withTimezone: true }).notNull(),
  /** Bitiş tarihi/saati — tek günlük etkinlikse boş. */
  bitis: timestamp("bitis", { withTimezone: true }),
  /** Yer açıklaması, örn. "İstanbul / Online" veya "Pendik Ofis". */
  yer: varchar("yer", { length: 200 }).notNull(),
  ozet: text("ozet").notNull(),
  icerik: text("icerik").notNull(),
  /** Manuel görsel yolu. */
  gorsel: text("gorsel"),
  /** Yüklenen kapak görseli (WebP). */
  gorselVeri: bytea("gorsel_veri"),
  gorselAlt: text("gorsel_alt"),
  /** Kayıt / başvuru bağlantısı (opsiyonel). */
  kayitUrl: text("kayit_url"),
  ucretli: boolean("ucretli").default(false).notNull(),
  /** SEO — boş bırakılırsa başlık/özet kullanılır. */
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  noIndex: boolean("no_index").default(false).notNull(),
  yayinda: boolean("yayinda").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Ekip üyeleri — /ekibimiz sayfasında listelenir.
 */
export const ekipUyeleri = pgTable("ekip_uyeleri", {
  id: serial("id").primaryKey(),
  ad: varchar("ad", { length: 200 }).notNull(),
  unvan: varchar("unvan", { length: 200 }).notNull(),
  uzmanlik: text("uzmanlik"),
  /** Profil fotoğrafı (yüklenince WebP'e çevrilir). */
  fotoVeri: bytea("foto_veri"),
  fotoAlt: text("foto_alt"),
  sira: integer("sira").default(0).notNull(),
  yayinda: boolean("yayinda").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Akreditasyon belgeleri — sertifika taramaları/PDF'leri.
 * KULLANILMIYOR: ilgili sayfa, admin ekranı ve dosya rotası kaldırıldı.
 * Tablo, mevcut veriyi kaybetmemek için şemada bırakıldı.
 */
export const akreditasyonBelgeleri = pgTable("akreditasyon_belgeleri", {
  id: serial("id").primaryKey(),
  ad: varchar("ad", { length: 255 }).notNull(),
  aciklama: text("aciklama"),
  kapsam: text("kapsam"),
  /** PDF veya görsel (binary). */
  belgeVeri: bytea("belge_veri"),
  /** Dosya MIME türü (örn. application/pdf, image/webp). */
  belgeMime: varchar("belge_mime", { length: 80 }),
  /** YYYY-MM-DD geçerlilik tarihi (opsiyonel). */
  gecerlilikTarihi: varchar("gecerlilik_tarihi", { length: 10 }),
  sira: integer("sira").default(0).notNull(),
  yayinda: boolean("yayinda").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Logo dosyaları — /logolarimiz sayfasında indirilebilir kart olarak gösterilir.
 */
export const logoDosyalari = pgTable("logo_dosyalari", {
  id: serial("id").primaryKey(),
  ad: varchar("ad", { length: 200 }).notNull(),
  aciklama: text("aciklama"),
  /** 'acik' / 'koyu' — önizleme zemin rengi. */
  zeminTipi: varchar("zemin_tipi", { length: 20 }).default("acik").notNull(),
  /** Dosya içeriği (binary, indirilebilir). */
  dosyaVeri: bytea("dosya_veri"),
  /** Dosya MIME türü. */
  dosyaMime: varchar("dosya_mime", { length: 80 }),
  /** Önerilen indirme dosya adı (örn. dvncert-logo-yatay.png). */
  dosyaAdi: varchar("dosya_adi", { length: 200 }),
  sira: integer("sira").default(0).notNull(),
  yayinda: boolean("yayinda").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Dokümanlar — politika, talimat, prosedür, form vb.
 */
export const dokumanlar = pgTable("dokumanlar", {
  id: serial("id").primaryKey(),
  kod: varchar("kod", { length: 50 }).notNull(),
  baslik: text("baslik").notNull(),
  aciklama: text("aciklama"),
  /** Politika / Talimat / Prosedür / Form vb. */
  kategori: varchar("kategori", { length: 60 }).notNull(),
  /** Görüntü için badge etiketi: PDF / DOCX / XLSX. */
  tip: varchar("tip", { length: 10 }).notNull(),
  dosyaVeri: bytea("dosya_veri"),
  dosyaMime: varchar("dosya_mime", { length: 80 }),
  dosyaAdi: varchar("dosya_adi", { length: 200 }),
  sira: integer("sira").default(0).notNull(),
  yayinda: boolean("yayinda").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Admin panelinden oluşturulan özel sayfalar.
 * Her sayfanın bir şablonu (sablon) var; içerik (veri) JSON olarak saklanır;
 * şablona göre dinamik /[slug] rotasında render edilir.
 */
export const ozelSayfalar = pgTable("ozel_sayfalar", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  baslik: text("baslik").notNull(),
  /** Şablon kimliği: 'metin' | 'faq' | 'kart-listesi' | ... */
  sablon: varchar("sablon", { length: 40 }).notNull(),
  /** Üst etiket (örn. "KURUMSAL") — opsiyonel. */
  ustEtiket: varchar("ust_etiket", { length: 80 }),
  /** Sayfa başlığı altında görünen açıklama (opsiyonel). */
  aciklama: text("aciklama"),
  /** Şablona göre değişen veri alanları (anahtar → değer). */
  veri: jsonb("veri").$type<Record<string, string>>().default({}).notNull(),
  /** SEO override. */
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  noIndex: boolean("no_index").default(false).notNull(),
  yayinda: boolean("yayinda").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Sayfa içerik blokları — statik sayfaların metinleri admin'den düzenlenebilir.
 * Her sayfanın hangi anahtarlara sahip olduğu kodda (lib/sayfa-icerigi.ts) tanımlı;
 * burada sadece (yol, anahtar) → değer eşlemesi tutulur. Boş kayıt = varsayılan kullanılır.
 */
export const sayfaBloklari = pgTable(
  "sayfa_bloklari",
  {
    yol: varchar("yol", { length: 200 }).notNull(),
    anahtar: varchar("anahtar", { length: 100 }).notNull(),
    deger: text("deger").notNull().default(""),
    guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.yol, t.anahtar] }) }),
);

/**
 * Sıkça sorulan sorular — /sss sayfasında listelenir.
 */
export const sssSorulari = pgTable("sss_sorulari", {
  id: serial("id").primaryKey(),
  soru: text("soru").notNull(),
  cevap: text("cevap").notNull(),
  sira: integer("sira").default(0).notNull(),
  yayinda: boolean("yayinda").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Statik sayfaların SEO override'ı. Yol (URL path) primary key.
 * Boş bırakılan alanlar için sayfanın varsayılan metadata'sı kullanılır.
 */
export const sayfaSeo = pgTable("sayfa_seo", {
  yol: varchar("yol", { length: 200 }).primaryKey(),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  noIndex: boolean("no_index").default(false).notNull(),
  /** OG/Twitter görseli (WebP, opsiyonel). */
  ogImageVeri: bytea("og_image_veri"),
  /** Sayfa içi kapak görseli (WebP, opsiyonel) — /api/gorsel/sayfa-kapak/{yol}. */
  kapakVeri: bytea("kapak_veri"),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Üst navigasyon şeridine admin panelinden eklenen ek öğeler.
 * Mevcut hardcoded menülere (Neden DVN Cert / Hizmetler / İletişim) dokunmaz;
 * bunlar nav'ın sağına/sonuna eklenir.
 */
export const ekstraMenuOgeleri = pgTable("ekstra_menu_ogeleri", {
  id: serial("id").primaryKey(),
  baslik: varchar("baslik", { length: 100 }).notNull(),
  href: text("href").notNull(),
  /** Yeni sekmede aç (dış bağlantılar için). */
  yeniSekme: boolean("yeni_sekme").default(false).notNull(),
  sira: integer("sira").default(0).notNull(),
  aktif: boolean("aktif").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Site geneli pop-up (modal) — admin panelinden tek kayıt olarak yönetilir.
 * Aktifse tüm public sayfalarda ziyaretçiye gösterilir. Görsel WebP olarak
 * saklanır ve /api/gorsel/popup/{id} ile sunulur.
 */
export const popup = pgTable("popup", {
  id: serial("id").primaryKey(),
  aktif: boolean("aktif").default(false).notNull(),
  baslik: text("baslik"),
  metin: text("metin"),
  /** Buton metni (boşsa buton gösterilmez). */
  butonYazi: varchar("buton_yazi", { length: 120 }),
  /** Buton/görsel bağlantısı. */
  butonUrl: text("buton_url"),
  /** Yüklenip WebP'e çevrilen görsel (varsa /api/gorsel/popup/{id}). */
  gorselVeri: bytea("gorsel_veri"),
  gorselAlt: text("gorsel_alt"),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

export const formGonderileri = pgTable("form_gonderileri", {
  id: serial("id").primaryKey(),
  tip: varchar("tip", { length: 40 }).notNull(), // iletisim | sikayet | kariyer
  ad: varchar("ad", { length: 255 }),
  email: varchar("email", { length: 255 }),
  telefon: varchar("telefon", { length: 60 }),
  konu: text("konu"),
  mesaj: text("mesaj"),
  ekVeri: jsonb("ek_veri").$type<Record<string, unknown>>(),
  /** Kariyer başvurusunda yüklenen CV/dosya (PDF/DOCX/XLSX). */
  dosyaVeri: bytea("dosya_veri"),
  dosyaMime: varchar("dosya_mime", { length: 100 }),
  dosyaAdi: varchar("dosya_adi", { length: 255 }),
  durum: varchar("durum", { length: 30 }).default("yeni").notNull(), // yeni | okundu | cozuldu
  /** Rate-limit + spam izleme için. */
  ip: varchar("ip", { length: 45 }),
  userAgent: text("user_agent"),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Eğitim sertifikası grupları — aynı tarihli, aynı konulu, aynı eğitmenli bir
 * eğitim oturumu. Toplu sertifika düzenlemede katılımcıların ortak bilgisi
 * burada tutulur; her katılımcının sertifikası egitimSertifikalari'ndadır.
 */
export const egitimSertifikaGruplari = pgTable("egitim_sertifika_gruplari", {
  id: serial("id").primaryKey(),
  /** Eğitimin adı (sertifikada "... Eğitimini" ifadesinden önce yazılır). */
  egitimAdi: text("egitim_adi").notNull(),
  /** YYYY-MM-DD */
  baslangicTarihi: varchar("baslangic_tarihi", { length: 10 }).notNull(),
  /** YYYY-MM-DD — tek günlük eğitimse boş. */
  bitisTarihi: varchar("bitis_tarihi", { length: 10 }),
  egitmen: varchar("egitmen", { length: 200 }).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Eğitim sertifikaları — katılımcı başına bir kayıt. Geçerlilik süresi yoktur;
 * yalnızca iptal edilebilir. sertifikaNo 8 haneli, büyük harf + rakamdan oluşur
 * ve /sertifika-sorgula/{no} (QR kodu da buraya gider) ile doğrulanır.
 */
export const egitimSertifikalari = pgTable("egitim_sertifikalari", {
  id: serial("id").primaryKey(),
  sertifikaNo: varchar("sertifika_no", { length: 8 }).notNull().unique(),
  grupId: integer("grup_id")
    .notNull()
    .references(() => egitimSertifikaGruplari.id, { onDelete: "cascade" }),
  katilimciAdi: varchar("katilimci_adi", { length: 200 }).notNull(),
  iptal: boolean("iptal").default(false).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Eğitim tanımları — sertifika formundaki "Eğitim adı" alanının otomatik
 * tamamlama listesi. Adlar sertifikaya aynen basılır ("... Eğitimini"
 * ifadesi şablonda olduğu için sonlarında "Eğitimi" yazmaz).
 */
export const egitimTanimlari = pgTable("egitim_tanimlari", {
  id: serial("id").primaryKey(),
  ad: text("ad").notNull().unique(),
  aktif: boolean("aktif").default(true).notNull(),
  sira: integer("sira").default(0).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
});

/* ================================================================
 * CRM (/crm) — müşteri, tedarikçi, iş/belge, gözetim, cari, evrak
 * Tarihler YYYY-MM-DD metin; tutarlar TL, numeric(14,2).
 * ================================================================ */

/** Cari kart: müşteri ve tedarikçi aynı yapıdadır, "tip" ile ayrılır. */
export const crmCariler = pgTable("crm_cariler", {
  id: serial("id").primaryKey(),
  /** musteri | tedarikci | danisman */
  tip: varchar("tip", { length: 12 }).notNull(),
  unvan: text("unvan").notNull(),
  vergiDairesi: varchar("vergi_dairesi", { length: 120 }),
  vergiNo: varchar("vergi_no", { length: 11 }),
  yetkili: varchar("yetkili", { length: 160 }),
  telefon: varchar("telefon", { length: 40 }),
  /** Boşsa ve telefon cep numarasıysa o kullanılır. */
  whatsapp: varchar("whatsapp", { length: 40 }),
  email: varchar("email", { length: 255 }),
  /** Müşteride fatura adresi (vergi levhasındaki). */
  adres: text("adres"),
  /** Sertifikada yazacak adresler; her satır bir adres. */
  belgeAdresleri: text("belge_adresleri"),
  iban: varchar("iban", { length: 40 }),
  notlar: text("notlar"),
  /** Tedarikçi kartı aynı zamanda danışmansa (müşteri getiriyorsa) true. */
  danismanlik: boolean("danismanlik").default(false).notNull(),
  /** Müşteriyi getiren danışman. */
  danismanId: integer("danisman_id").references((): AnyPgColumn => crmCariler.id, { onDelete: "set null" }),
  /** Doluysa kartın satış ve tahsilat kayıtları Paraşüt'ten gelir (bkz. lib/crm/parasut-esitle.ts). */
  parasutId: varchar("parasut_id", { length: 30 }).unique(),
  aktif: boolean("aktif").default(true).notNull(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/** Tedarikçiden alınan ürünler: standart + akreditasyon + KDV hariç alış fiyatı. */
export const crmTedarikciUrunleri = pgTable("crm_tedarikci_urunleri", {
  id: serial("id").primaryKey(),
  tedarikciId: integer("tedarikci_id").notNull().references(() => crmCariler.id, { onDelete: "cascade" }),
  ad: text("ad").notNull(),
  akreditasyon: varchar("akreditasyon", { length: 80 }).notNull().default(""),
  fiyat: numeric("fiyat", { precision: 14, scale: 2 }).notNull(),
  aktif: boolean("aktif").default(true).notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/** İş: bir müşteri için bir standardın belgelendirilmesi. Belge çıkınca belge alanları dolar. */
export const crmIsler = pgTable("crm_isler", {
  id: serial("id").primaryKey(),
  musteriId: integer("musteri_id").notNull().references(() => crmCariler.id),
  tedarikciId: integer("tedarikci_id").references(() => crmCariler.id),
  /**
   * Faturanın kesileceği kart; boşsa müşteri. Danışman olabilir. Tedarikçinin kendisiyse iş
   * doğrudan tedarikçi ile müşteri arasındadır ve satış tutarı tedarikçiden alınan komisyondur.
   */
  faturaCariId: integer("fatura_cari_id").references(() => crmCariler.id),
  standart: text("standart").notNull(),
  akreditasyon: varchar("akreditasyon", { length: 80 }).notNull().default(""),
  kapsam: text("kapsam"),
  /** Sertifikaya basılacak İngilizce kapsam. */
  kapsamEn: text("kapsam_en"),
  /** acik | belgelendi | iptal */
  durum: varchar("durum", { length: 12 }).notNull().default("acik"),
  /** KDV hariç. */
  satisFiyati: numeric("satis_fiyati", { precision: 14, scale: 2 }).notNull().default("0"),
  alisFiyati: numeric("alis_fiyati", { precision: 14, scale: 2 }).notNull().default("0"),
  /** Satışa fatura kesilecek mi — kesilmeyecekse KDV eklenmez, muhasebeye bildirim gitmez. */
  satisFaturali: boolean("satis_faturali").default(true).notNull(),
  /** Tedarikçi faturalı mı — faturalıysa alışa KDV eklenir. */
  alisFaturali: boolean("alis_faturali").default(true).notNull(),
  kdvOrani: integer("kdv_orani").notNull().default(20),
  /** Belgeyi düzenleyen kuruluşun adı (müşteriye giden e-postada yazar). */
  belgeKurulusu: text("belge_kurulusu"),
  belgeNo: varchar("belge_no", { length: 80 }),
  belgeTarihi: varchar("belge_tarihi", { length: 10 }),
  gecerlilikTarihi: varchar("gecerlilik_tarihi", { length: 10 }),
  notlar: text("notlar"),
  /** Muhasebeye fatura bildirimi gönderildiği ya da faturanın CRM dışında kesildiği an. */
  faturaBildirimi: timestamp("fatura_bildirimi", { withTimezone: true }),
  /** CRM'den kesilen fatura; doluysa iş yeniden faturalanamaz. */
  faturaKesimId: integer("fatura_kesim_id").references(() => crmFaturaKesimleri.id, { onDelete: "set null" }),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("crm_isler_musteri_idx").on(t.musteriId), index("crm_isler_tedarikci_idx").on(t.tedarikciId)]);

/** Planlı gözetimler ve yenileme. Müşteri, token'lı bağlantıdan yanıtlar. */
export const crmGozetimler = pgTable("crm_gozetimler", {
  id: serial("id").primaryKey(),
  isId: integer("is_id").notNull().references(() => crmIsler.id, { onDelete: "cascade" }),
  /** gozetim | yenileme */
  tur: varchar("tur", { length: 12 }).notNull(),
  sira: integer("sira").notNull(),
  planlananTarih: varchar("planlanan_tarih", { length: 10 }).notNull(),
  /** bekliyor | bildirildi | onaylandi | reddedildi | tamamlandi | birakildi (firma devam etmiyor; hiçbir takip listesinde yer almaz) */
  durum: varchar("durum", { length: 12 }).notNull().default("bekliyor"),
  token: varchar("token", { length: 64 }).notNull().unique(),
  /** Ekibe uyarısı gönderilmiş son eşik (90/60/30/0 gün). */
  ekipEsik: integer("ekip_esik"),
  /** Müşteriye otomatik gönderimde kullanılmış son eşik. */
  musteriEsik: integer("musteri_esik"),
  bildirimTarihi: timestamp("bildirim_tarihi", { withTimezone: true }),
  yanitTarihi: timestamp("yanit_tarihi", { withTimezone: true }),
  yanitNotu: text("yanit_notu"),
  tamamlanmaTarihi: varchar("tamamlanma_tarihi", { length: 10 }),
  /** İş emrinde seçilen tedarikçi ve akreditasyon; boşsa işteki geçerlidir (işteki tedarikçi ilk belgenin alışına aittir). */
  tedarikciId: integer("tedarikci_id").references(() => crmCariler.id),
  akreditasyon: varchar("akreditasyon", { length: 80 }),
  /** İş emrinin tedarikçiye gönderildiği an. */
  isEmriTarihi: timestamp("is_emri_tarihi", { withTimezone: true }),
  satisFiyati: numeric("satis_fiyati", { precision: 14, scale: 2 }).notNull().default("0"),
  alisFiyati: numeric("alis_fiyati", { precision: 14, scale: 2 }).notNull().default("0"),
  satisFaturali: boolean("satis_faturali").default(true).notNull(),
  alisFaturali: boolean("alis_faturali").default(true).notNull(),
  faturaBildirimi: timestamp("fatura_bildirimi", { withTimezone: true }),
  faturaKesimId: integer("fatura_kesim_id").references(() => crmFaturaKesimleri.id, { onDelete: "set null" }),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("crm_gozetimler_is_idx").on(t.isId), index("crm_gozetimler_tarih_idx").on(t.planlananTarih)]);

/**
 * Cari hareketleri. Bakiye = borç yönlü − alacak yönlü (bkz. lib/crm/hesap.ts).
 * Artı bakiye: cari bize borçlu. Eksi bakiye: biz cariye borçluyuz.
 */
export const crmCariHareketleri = pgTable("crm_cari_hareketleri", {
  id: serial("id").primaryKey(),
  cariId: integer("cari_id").notNull().references(() => crmCariler.id),
  isId: integer("is_id").references(() => crmIsler.id),
  /** satis | odeme | borc (borç yönlü) · alis | tahsilat | alacak (alacak yönlü) */
  tur: varchar("tur", { length: 12 }).notNull(),
  tarih: varchar("tarih", { length: 10 }).notNull(),
  aciklama: text("aciklama").notNull().default(""),
  matrah: numeric("matrah", { precision: 14, scale: 2 }).notNull(),
  kdv: numeric("kdv", { precision: 14, scale: 2 }).notNull().default("0"),
  toplam: numeric("toplam", { precision: 14, scale: 2 }).notNull(),
  /** Otomatik kayıtların anahtarı ("is:12:satis"); elle girilenlerde boş. */
  kaynak: varchar("kaynak", { length: 60 }).unique(),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("crm_cari_hareketleri_cari_idx").on(t.cariId)]);

/** Evrak künyesi; içerik crmEvrakParcalari'nda (Vercel'in 4,5 MB istek sınırı nedeniyle parçalı). */
export const crmEvraklar = pgTable("crm_evraklar", {
  id: serial("id").primaryKey(),
  cariId: integer("cari_id").notNull().references(() => crmCariler.id, { onDelete: "cascade" }),
  isId: integer("is_id").references(() => crmIsler.id, { onDelete: "set null" }),
  gozetimId: integer("gozetim_id").references(() => crmGozetimler.id, { onDelete: "set null" }),
  /** Müşterinin teklifi onayladıktan sonra yüklediği evrak. */
  teklifId: integer("teklif_id").references((): AnyPgColumn => crmTeklifler.id, { onDelete: "set null" }),
  /** vergi_levhasi | faaliyet_belgesi | imza_sirkusu | ticaret_sicil | belge | ek | fatura (Paraşüt'ten) */
  tur: varchar("tur", { length: 20 }).notNull(),
  ad: text("ad").notNull(),
  dosyaAdi: varchar("dosya_adi", { length: 255 }).notNull(),
  mime: varchar("mime", { length: 120 }).notNull(),
  boyut: integer("boyut").notNull(),
  /** Tüm parçalar yüklenip doğrulandıysa true. */
  tamam: boolean("tamam").default(false).notNull(),
  /** ekip | musteri */
  yukleyen: varchar("yukleyen", { length: 10 }).notNull(),
  /** Sertifikanın müşteriye gönderildiği an; alıcı boşsa e-posta çıkmamış, yapılacaklardan elle kaldırılmıştır. */
  epostaTarihi: timestamp("eposta_tarihi", { withTimezone: true }),
  epostaAlici: text("eposta_alici"),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("crm_evraklar_cari_idx").on(t.cariId)]);

export const crmEvrakParcalari = pgTable("crm_evrak_parcalari", {
  evrakId: integer("evrak_id").notNull().references(() => crmEvraklar.id, { onDelete: "cascade" }),
  sira: integer("sira").notNull(),
  veri: bytea("veri").notNull(),
}, (t) => [primaryKey({ columns: [t.evrakId, t.sira] })]);

/**
 * Teklif. Kalemlerin ve detayların biçimi türe göre değişir (bkz. lib/crm/teklif.ts).
 * Müşteri, token'lı bağlantıdan (/teklif-onay) görür ve yanıtlar.
 */
export const crmTeklifler = pgTable("crm_teklifler", {
  id: serial("id").primaryKey(),
  no: varchar("no", { length: 30 }).notNull().unique(),
  revizyon: integer("revizyon").notNull().default(0),
  musteriId: integer("musteri_id").notNull().references(() => crmCariler.id),
  /** sistem | urun | egitim | danismanlik | gozetim */
  tur: varchar("tur", { length: 12 }).notNull(),
  /** taslak | gonderildi | onaylandi | reddedildi */
  durum: varchar("durum", { length: 12 }).notNull().default("taslak"),
  tarih: varchar("tarih", { length: 10 }).notNull(),
  gecerlilik: varchar("gecerlilik", { length: 10 }).notNull(),
  kalemler: jsonb("kalemler").$type<TeklifKalemi[]>().notNull(),
  detay: jsonb("detay").$type<TeklifDetayi>().notNull(),
  /** Kullanılmıyor: indirim, teklif tutarı doğrudan değiştirilerek yapılır. */
  iskonto: numeric("iskonto", { precision: 5, scale: 2 }).notNull().default("0"),
  kdvOrani: integer("kdv_orani").notNull().default(20),
  odeme: text("odeme"),
  /** Her satır bir madde. */
  sartlar: text("sartlar"),
  hazirlayan: varchar("hazirlayan", { length: 160 }),
  token: varchar("token", { length: 64 }).notNull().unique(),
  gonderimTarihi: timestamp("gonderim_tarihi", { withTimezone: true }),
  /** Müşteri bağlantısının ilk açıldığı an (ekip oturumu sayılmaz). */
  goruntulenme: timestamp("goruntulenme", { withTimezone: true }),
  /** Yanıtsız teklifin süresi dolmadan ekibe haber verildiği an. */
  hatirlatma: timestamp("hatirlatma", { withTimezone: true }),
  /** Müşterinin yüklediği evrakları ekibe ilettiği an. */
  evrakBildirimi: timestamp("evrak_bildirimi", { withTimezone: true }),
  yanitTarihi: timestamp("yanit_tarihi", { withTimezone: true }),
  yanitlayan: varchar("yanitlayan", { length: 160 }),
  yanitGorev: varchar("yanit_gorev", { length: 160 }),
  yanitNotu: text("yanit_notu"),
  /** Onaydan sonra işlerin açıldığı ya da tutarın cariye işlendiği an. */
  islenme: timestamp("islenme", { withTimezone: true }),
  /** Eğitim ve danışmanlık tekliflerinde; sistem ve ürün tekliflerinin faturası işlerden kesilir. */
  faturaBildirimi: timestamp("fatura_bildirimi", { withTimezone: true }),
  faturaKesimId: integer("fatura_kesim_id").references(() => crmFaturaKesimleri.id, { onDelete: "set null" }),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("crm_teklifler_musteri_idx").on(t.musteriId)]);

/** Paraşüt'te adına fatura kesilmiş firmalar; CRM kartıyla crmCariler.parasutId üzerinden eşleşir. */
export const crmParasutCariler = pgTable("crm_parasut_cariler", {
  parasutId: varchar("parasut_id", { length: 30 }).primaryKey(),
  ad: text("ad").notNull(),
  vergiDairesi: varchar("vergi_dairesi", { length: 120 }),
  vergiNo: varchar("vergi_no", { length: 20 }),
  email: text("email"),
  telefon: varchar("telefon", { length: 40 }),
  adres: text("adres"),
  /** Eşleşmesi elle kaldırılan firma kendiliğinden yeniden eşleştirilmez. */
  otomatik: boolean("otomatik").default(true).notNull(),
});

/** Paraşüt satış faturaları. Tutarlar TL; dövizli faturada fatura kuruyla çevrilir. */
export const crmFaturalar = pgTable("crm_faturalar", {
  parasutId: varchar("parasut_id", { length: 30 }).primaryKey(),
  parasutCariId: varchar("parasut_cari_id", { length: 30 }).notNull().references(() => crmParasutCariler.parasutId, { onDelete: "cascade" }),
  no: varchar("no", { length: 60 }),
  aciklama: text("aciklama").notNull().default(""),
  tarih: varchar("tarih", { length: 10 }).notNull(),
  vade: varchar("vade", { length: 10 }),
  paraBirimi: varchar("para_birimi", { length: 3 }).notNull().default("TRL"),
  matrah: numeric("matrah", { precision: 14, scale: 2 }).notNull(),
  kdv: numeric("kdv", { precision: 14, scale: 2 }).notNull(),
  toplam: numeric("toplam", { precision: 14, scale: 2 }).notNull(),
  kalan: numeric("kalan", { precision: 14, scale: 2 }).notNull(),
  odemeler: jsonb("odemeler").$type<{ id: string; tarih: string; tutar: number }[]>().notNull(),
  /** Resmileşmiş belgenin API yolu ("e_archives/123"); taslakta boş. */
  eBelge: varchar("e_belge", { length: 60 }),
  evrakId: integer("evrak_id").references(() => crmEvraklar.id, { onDelete: "set null" }),
  /** PDF'in en son istendiği an; alınamayan dosya bir saat sonra yeniden denenir. */
  pdfDenemesi: timestamp("pdf_denemesi", { withTimezone: true }),
  /** CRM'den müşteriye en son gönderildiği an ve alıcı. */
  epostaTarihi: timestamp("eposta_tarihi", { withTimezone: true }),
  epostaAlici: text("eposta_alici"),
}, (t) => [index("crm_faturalar_cari_idx").on(t.parasutCariId)]);

/**
 * CRM'den Paraşüt'te kesilen faturalar. Kesim adım adım ilerler (bkz. lib/crm/fatura-kes.ts);
 * sayfa kapansa ya da bağlantı kopsa da kaldığı yerden sürer, ikinci fatura kesilmez.
 */
export const crmFaturaKesimleri = pgTable("crm_fatura_kesimleri", {
  id: serial("id").primaryKey(),
  cariId: integer("cari_id").notNull().references((): AnyPgColumn => crmCariler.id),
  /** Paraşüt'e gönderilen benzersiz anahtar; aynı anahtarla ikinci fatura oluşturulamaz. */
  anahtar: varchar("anahtar", { length: 36 }).notNull().unique(),
  /** suruyor | kesildi */
  durum: varchar("durum", { length: 12 }).notNull().default("suruyor"),
  tarih: varchar("tarih", { length: 10 }).notNull(),
  vade: varchar("vade", { length: 10 }).notNull(),
  aciklama: text("aciklama").notNull(),
  matrah: numeric("matrah", { precision: 14, scale: 2 }).notNull(),
  kdvOrani: integer("kdv_orani").notNull(),
  il: varchar("il", { length: 60 }).notNull(),
  ilce: varchar("ilce", { length: 60 }).notNull(),
  /** Paraşüt'teki hizmet/ürün kaydı; boşsa ilk adımda açılır. */
  urunId: varchar("urun_id", { length: 30 }),
  /** basic | commercial; yalnızca alıcı e-Fatura mükellefiyse kullanılır. */
  senaryo: varchar("senaryo", { length: 12 }).notNull(),
  parasutId: varchar("parasut_id", { length: 30 }),
  /** Resmileştirme isteği ve Paraşüt'ün iş numarası. */
  resmiDenemesi: timestamp("resmi_denemesi", { withTimezone: true }),
  isNo: varchar("is_no", { length: 60 }),
  hata: text("hata"),
  /** Aynı anda iki adımın çalışmasını önler. */
  kilit: timestamp("kilit", { withTimezone: true }),
  olusturan: varchar("olusturan", { length: 160 }),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("crm_fatura_kesimleri_cari_idx").on(t.cariId)]);

/**
 * Gönderilen cari ekstreler ve mutabakat yanıtları. Satırlar gönderim anındaki haliyle saklanır; cari sonradan
 * değişse de karşı tarafın neye yanıt verdiği bellidir. Yanıt, token'lı bağlantıdan (/mutabakat) verilir.
 */
export const crmMutabakatlar = pgTable("crm_mutabakatlar", {
  id: serial("id").primaryKey(),
  cariId: integer("cari_id").notNull().references(() => crmCariler.id),
  token: varchar("token", { length: 64 }).notNull().unique(),
  /** deneme | gonderildi | mutabik | degil */
  durum: varchar("durum", { length: 12 }).notNull(),
  ekstre: jsonb("ekstre").$type<Ekstre>().notNull(),
  alici: text("alici").notNull(),
  gonderen: varchar("gonderen", { length: 160 }),
  goruntulenme: timestamp("goruntulenme", { withTimezone: true }),
  yanitTarihi: timestamp("yanit_tarihi", { withTimezone: true }),
  yanitlayan: varchar("yanitlayan", { length: 160 }),
  yanitGorev: varchar("yanit_gorev", { length: 160 }),
  yanitNotu: text("yanit_notu"),
  /** Mutabık olunmayan yanıtın ekipçe ele alındığı an. */
  incelenme: timestamp("incelenme", { withTimezone: true }),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("crm_mutabakatlar_cari_idx").on(t.cariId)]);

/** Giden CRM e-postalarının ve elle gönderilen WhatsApp mesajlarının kaydı. */
export const crmBildirimler = pgTable("crm_bildirimler", {
  id: serial("id").primaryKey(),
  isId: integer("is_id").references(() => crmIsler.id, { onDelete: "set null" }),
  teklifId: integer("teklif_id").references(() => crmTeklifler.id, { onDelete: "set null" }),
  cariId: integer("cari_id").references(() => crmCariler.id, { onDelete: "set null" }),
  /** gozetim | fatura (muhasebeye) | efatura (müşteriye) | sertifika | mutabakat | odeme | ihtar | iptal | odemeozet | yanit | ozet | basim | teklif | deneme | ulasmadi */
  tur: varchar("tur", { length: 12 }).notNull(),
  /** eposta | whatsapp */
  kanal: varchar("kanal", { length: 10 }).notNull().default("eposta"),
  alici: text("alici").notNull(),
  konu: text("konu").notNull(),
  basarili: boolean("basarili").notNull(),
  /** Resend'in e-posta kimliği; teslim olayları (/api/eposta/olay) bununla eşleşir. */
  saglayiciId: varchar("saglayici_id", { length: 80 }),
  /** gecikti | iletildi | acildi | tiklandi | ulasmadi | spam; olay gelmediyse boş. */
  teslim: varchar("teslim", { length: 12 }),
  teslimTarihi: timestamp("teslim_tarihi", { withTimezone: true }),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
});

/** Ürün başvurusu gönderilene kadar yalnızca rastgele yükleme anahtarıyla ilişkilidir. */
export const basvuruDosyalari = pgTable("basvuru_dosyalari", {
  id: serial("id").primaryKey(),
  basvuruId: integer("basvuru_id").references(() => formGonderileri.id, { onDelete: "cascade" }),
  anahtar: varchar("anahtar", { length: 64 }).unique(),
  ad: text("ad").notNull(),
  urun: text("urun"),
  boyut: integer("boyut").notNull(),
  veri: bytea("veri").notNull(),
  ip: varchar("ip", { length: 45 }).notNull(),
  tarih: timestamp("tarih", { withTimezone: true }).defaultNow().notNull(),
}, t => [index("basvuru_dosya_form_idx").on(t.basvuruId), index("basvuru_dosya_ip_idx").on(t.ip, t.tarih)]);

/** Araştırma ajanının bulduğu firmalar (bkz. lib/crm/aday-arastirma.ts). Alan adı benzersizdir; elenen firma yeniden araştırılmaz. */
export const crmAdaylar = pgTable("crm_adaylar", {
  id: serial("id").primaryKey(),
  alanAdi: varchar("alan_adi", { length: 255 }).notNull().unique(),
  web: text("web").notNull(),
  unvan: text("unvan").notNull(),
  adres: text("adres"),
  email: varchar("email", { length: 255 }),
  telefon: varchar("telefon", { length: 60 }),
  sektor: text("sektor"),
  urunler: text("urunler"),
  /** Firmanın sitesinde görülen belgeler ve görüldükleri sayfa. */
  belgeler: jsonb("belgeler").$type<{ ad: string; kaynak: string }[]>().default([]).notNull(),
  oneriler: jsonb("oneriler").$type<{ slug: string; neden: string }[]>().default([]).notNull(),
  iletisimKaynagi: text("iletisim_kaynagi"),
  /** sirada | arastiriliyor | elendi | yeni | yazildi | ilgilendi | reddetti | gecildi | musteri */
  durum: varchar("durum", { length: 14 }).notNull().default("sirada"),
  elemeNedeni: text("eleme_nedeni"),
  deneme: integer("deneme").notNull().default(0),
  /** Rapora girdiği gün (YYYY-MM-DD). */
  arastirmaGunu: varchar("arastirma_gunu", { length: 10 }),
  yazilmaTarihi: timestamp("yazilma_tarihi", { withTimezone: true }),
  yazilanAdres: varchar("yazilan_adres", { length: 255 }),
  cariId: integer("cari_id").references(() => crmCariler.id, { onDelete: "set null" }),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/** Araştırma ajanının her adımı ve dolar olarak maliyeti. */
export const crmAdayCalismalari = pgTable("crm_aday_calismalari", {
  id: serial("id").primaryKey(),
  gun: varchar("gun", { length: 10 }).notNull(),
  /** kesif | arastirma | rapor */
  tur: varchar("tur", { length: 10 }).notNull(),
  sonuc: text("sonuc").notNull(),
  basarili: boolean("basarili").notNull(),
  maliyet: numeric("maliyet", { precision: 10, scale: 4 }).notNull().default("0"),
  olusturulma: timestamp("olusturulma", { withTimezone: true }).defaultNow().notNull(),
});

/** İzlenen ISO standartlarının son bilinen aşaması (bkz. lib/crm/iso-takip.ts). Anahtar, ISO'nun proje numarasıdır; taslak ilerledikçe kod değişir, numara değişmez. */
export const crmIsoStandartlar = pgTable("crm_iso_standartlar", {
  proje: integer("proje").primaryKey(),
  dosya: varchar("dosya", { length: 160 }).notNull(),
  kod: varchar("kod", { length: 120 }).notNull(),
  baslik: text("baslik").notNull(),
  komite: varchar("komite", { length: 60 }).notNull(),
  /** ISO aşama kodu, noktasız: 4060, 6060, 9092. */
  asama: varchar("asama", { length: 4 }).notNull(),
  yayin: varchar("yayin", { length: 10 }).notNull().default(""),
  guncellenme: timestamp("guncellenme", { withTimezone: true }).defaultNow().notNull(),
});

/** Standart değişiklikleri ve resmî duyurular; günlük e-postaya girince bildirildi olur. */
export const crmIsoOlaylar = pgTable("crm_iso_olaylar", {
  id: serial("id").primaryKey(),
  gun: varchar("gun", { length: 10 }).notNull(),
  /** standart | Global ACI | komite adı */
  kaynak: varchar("kaynak", { length: 60 }).notNull(),
  baslik: text("baslik").notNull(),
  metin: text("metin").notNull(),
  url: text("url").notNull(),
  /** Aynı olay iki kez yazılmasın: proje:aşama veya duyurunun adresi. */
  anahtar: text("anahtar").notNull().unique(),
  oncelikli: boolean("oncelikli").notNull().default(false),
  bildirildi: boolean("bildirildi").notNull().default(false),
});

/** Tek satır (id = 1): katalogun son okunan sürümü ve bilinen dosyaları (gzip). */
export const crmIsoDurum = pgTable("crm_iso_durum", {
  id: integer("id").primaryKey(),
  veriTarihi: varchar("veri_tarihi", { length: 40 }).notNull(),
  dosyalar: bytea("dosyalar").notNull(),
  kontrol: timestamp("kontrol", { withTimezone: true }),
  hata: text("hata").notNull().default(""),
  raporGunu: varchar("rapor_gunu", { length: 10 }).notNull().default(""),
});

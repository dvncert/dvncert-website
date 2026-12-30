import type { BlogYazisi } from "@/lib/blog";

/**
 * Blog yazıları için "Kaynaklar" bölümü.
 *
 * Yazının konusuna göre birincil (resmî) kaynaklar otomatik seçilir: standardın
 * ISO katalog sayfası, IATF / VDA QMC, TÜRKAK ve IAF. Görünür bölüm olarak ve
 * BlogPosting şemasında `citation` olarak yayınlanır (GEO: alıntılanabilirlik).
 *
 * Kurallar:
 * - Yalnızca doğrulanmış, resmî kuruluş adresleri eklenir; ikincil blog/haber yok.
 * - Akreditasyon kaynakları yalnızca bilgilendirme amaçlıdır; DVN Cert için
 *   akreditasyon iddiası anlamına gelmez.
 * - Yeni kaynak eklerken adresi tarayıcıda açıp başlığını doğrulayın.
 */

export type Kaynak = { ad: string; kurum: string; url: string };

const K = {
  iso9001: { ad: "ISO 9001:2026 Kalite yönetim sistemleri — Şartlar", kurum: "ISO", url: "https://www.iso.org/standard/88464.html" },
  iso14001: { ad: "ISO 14001:2026 Çevre yönetim sistemleri — Şartlar ve kullanım kılavuzu", kurum: "ISO", url: "https://www.iso.org/standard/92300.html" },
  iso45001: { ad: "ISO 45001:2018 İş sağlığı ve güvenliği yönetim sistemleri — Şartlar ve kullanım kılavuzu", kurum: "ISO", url: "https://www.iso.org/standard/63787.html" },
  iso50001: { ad: "ISO 50001:2018 Enerji yönetim sistemleri — Şartlar ve kullanım kılavuzu", kurum: "ISO", url: "https://www.iso.org/standard/69426.html" },
  iso22000: { ad: "ISO 22000:2018 Gıda güvenliği yönetim sistemleri — Gıda zincirindeki tüm kuruluşlar için şartlar", kurum: "ISO", url: "https://www.iso.org/standard/65464.html" },
  iso27001: { ad: "ISO/IEC 27001:2022 Bilgi güvenliği yönetim sistemleri — Şartlar", kurum: "ISO", url: "https://www.iso.org/standard/27001" },
  iso13485: { ad: "ISO 13485:2016 Tıbbi cihazlar — Kalite yönetim sistemleri", kurum: "ISO", url: "https://www.iso.org/obp/ui/#iso:std:iso:13485:ed-3:v1:en" },
  iso27701: { ad: "ISO/IEC 27701:2025 Kişisel veri (mahremiyet) yönetim sistemleri", kurum: "ISO", url: "https://www.iso.org/standard/27701" },
  iso22301: { ad: "ISO 22301:2019 İş sürekliliği yönetim sistemleri — Şartlar", kurum: "ISO", url: "https://www.iso.org/standard/75106.html" },
  iso37001: { ad: "ISO 37001:2025 Rüşvetle mücadele yönetim sistemleri", kurum: "ISO", url: "https://www.iso.org/standard/37001" },
  iso37301: { ad: "ISO 37301:2021 Uyum yönetim sistemleri", kurum: "ISO", url: "https://www.iso.org/standard/75080.html" },
  iso42001: { ad: "ISO/IEC 42001:2023 Yapay zekâ yönetim sistemi", kurum: "ISO", url: "https://www.iso.org/standard/42001" },
  iso14064: { ad: "ISO 14064-1:2018 Sera gazları — Kuruluş seviyesinde hesaplama ve raporlama", kurum: "ISO", url: "https://www.iso.org/standard/66453.html" },
  iso19011: { ad: "ISO 19011:2018 Yönetim sistemlerinin denetimi için kılavuz", kurum: "ISO", url: "https://www.iso.org/standard/70017.html" },
  iso17021: { ad: "ISO/IEC 17021-1:2015 Yönetim sistemlerinin denetimini ve belgelendirmesini yapan kuruluşlar için şartlar", kurum: "ISO", url: "https://www.iso.org/standard/61651.html" },
  iatf: { ad: "International Automotive Task Force (IATF 16949)", kurum: "IATF", url: "https://www.iatfglobaloversight.org/" },
  vda: { ad: "VDA Qualitätsmanagement Center (VDA 6.3 yayını)", kurum: "VDA QMC", url: "https://vda-qmc.de/en/" },
  apqp: { ad: "APQP 3. baskı ve Kontrol Planı 1. baskı", kurum: "AIAG", url: "https://aiag.org/quality/quality-core-tools/apqp" },
  ppap: { ad: "PPAP 4. baskı", kurum: "AIAG", url: "https://aiag.org/quality/quality-core-tools/ppap" },
  fmea: { ad: "AIAG & VDA FMEA El Kitabı", kurum: "AIAG", url: "https://aiag.org/quality/quality-core-tools/fmea" },
  spc: { ad: "AIAG & VDA SPC El Kitabı (Temmuz 2026)", kurum: "AIAG", url: "https://aiag.org/quality/quality-core-tools/fmea" },
  msa: { ad: "MSA 4. baskı", kurum: "AIAG", url: "https://aiag.org/quality/quality-core-tools/msa" },
  cbam: { ad: "Carbon Border Adjustment Mechanism (SKDM)", kurum: "Avrupa Komisyonu", url: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en" },
  kgk: { ad: "Kamu Gözetimi, Muhasebe ve Denetim Standartları Kurumu (TSRS)", kurum: "KGK", url: "https://www.kgk.gov.tr/" },
  turkak: { ad: "Türk Akreditasyon Kurumu", kurum: "TÜRKAK", url: "https://www.turkak.org.tr/" },
  iaf: { ad: "International Accreditation Forum", kurum: "IAF", url: "https://iaf.nu/" },
} satisfies Record<string, Kaynak>;

/** Konu eşleşmesi: [anahtar kalıp, kaynak]. Sıra = gösterim önceliği. */
const KURALLAR: [RegExp, Kaynak][] = [
  [/\b9001\b/, K.iso9001],
  [/\b14001\b|çevre yönetim/, K.iso14001],
  [/\b45001\b|iş sağlığı ve güvenliği yönetim/, K.iso45001],
  [/\b50001\b|enerji yönetim/, K.iso50001],
  [/\b22000\b|gıda güvenliği yönetim/, K.iso22000],
  [/\b27001\b|bilgi güvenliği yönetim/, K.iso27001],
  [/\b13485\b/, K.iso13485],
  [/\b27701\b/, K.iso27701],
  [/\b22301\b/, K.iso22301],
  [/\b37001\b/, K.iso37001],
  [/\b37301\b/, K.iso37301],
  [/\b42001\b/, K.iso42001],
  [/\b14064\b/, K.iso14064],
  [/apqp/, K.apqp],
  [/ppap/, K.ppap],
  [/\bfmea\b/, K.fmea],
  [/\bspc\b/, K.spc],
  [/\bmsa\b/, K.msa],
  [/iatf|16949/, K.iatf],
  [/vda/, K.vda],
  [/cbam|skdm|sınırda karbon/, K.cbam],
  [/tsrs|sürdürülebilirlik raporlama/, K.kgk],
  [/denetim|denetçi|tetkik/, K.iso19011],
  [/belgelendirme|sertifika|belge /, K.iso17021],
  [/akreditasyon|akredite|türkak/, K.turkak],
  [/akreditasyon|akredite|\biaf\b/, K.iaf],
];

/** Konu kuralı yerine kendi kaynak listesi kullanılan yazılar (metinde dayanılan mevzuat ve duyurular). */
const YAZIYA_OZEL: Record<string, Kaynak[]> = {
  "turkak-ias-farki": [
    { ad: "TÜRKAK duyurusu: Yetkisiz yapılarca verilen geçersiz belgeler, 2 Mart 2026", kurum: "TÜRKAK", url: "https://turkak.org.tr/duyurular/kamuoyuna-onemli-duyuru-yetkisiz-yapilarca-verilen-gecersiz-belgeler" },
    { ad: "Mal Alımı İhaleleri Uygulama Yönetmeliği, madde 42", kurum: "Lexpera", url: "https://www.lexpera.com.tr/mevzuat/yonetmelikler/mal-alimi-ihaleleri-uygulama-yonetmeligi-2009-27159-1-2" },
    { ad: "Hizmet Alımı İhaleleri Uygulama Yönetmeliği, madde 42", kurum: "Herpoz", url: "https://herpoz.com/mevzuat/hizmet-alimi-ihaleleri-uygulama-yonetmeligi/madde-42/pdf" },
    { ad: "IAS hakkında ve tanıma anlaşmaları", kurum: "IAS", url: "https://www.iasonline.org/?page_id=2" },
    { ad: "IAF CertSearch ile belge doğrulama", kurum: "TÜRKAK", url: "https://turkak.org.tr/haberler/iaf-cert-search-dogrulamasi-ile-yonetim-sistemi-sertifikalari-teyit-edilebilecek" },
  ],
  "ucuz-iso-belgesi-gecerli-mi": [
    { ad: "Mal Alımı İhaleleri Uygulama Yönetmeliği, madde 42", kurum: "Lexpera", url: "https://www.lexpera.com.tr/mevzuat/yonetmelikler/mal-alimi-ihaleleri-uygulama-yonetmeligi-2009-27159-1-2" },
    { ad: "Kamu İhale Genel Tebliği, madde 56", kurum: "Herpoz", url: "https://herpoz.com/mevzuat/kamu-ihale-genel-tebligi/madde-56/pdf" },
    { ad: "TÜRKAK duyurusu: Yetkisiz yapılarca verilen geçersiz belgeler, 2 Mart 2026", kurum: "TÜRKAK", url: "https://turkak.org.tr/duyurular/kamuoyuna-onemli-duyuru-yetkisiz-yapilarca-verilen-gecersiz-belgeler" },
  ],
};

const AZAMI_KAYNAK = 5;

/** Danışmanlık sayfasının konusuna (standart kodu ve başlık) uyan resmî kaynaklar. */
export function hizmetKaynaklari(hizmet: { kod?: string; baslik: string }): Kaynak[] {
  const konu = `${hizmet.kod ?? ""} ${hizmet.baslik}`.toLocaleLowerCase("tr-TR");
  return KURALLAR.filter(([kalip]) => kalip.test(konu)).map(([, kaynak]) => kaynak);
}

/**
 * Önce başlık + slug (yazının asıl konusu) eşleşen kaynaklar, ardından boş yer
 * kalırsa gövdede numarasıyla geçen standartlar eklenir. Gövdedeki her
 * "denetim" kelimesi kaynak eklemesin diye gövdede yalnızca standart
 * numaraları aranır.
 */
export function blogKaynaklari(yazi: Pick<BlogYazisi, "slug" | "baslik" | "icerik">): Kaynak[] {
  if (YAZIYA_OZEL[yazi.slug]) return YAZIYA_OZEL[yazi.slug];
  const konu = `${yazi.baslik} ${yazi.slug.replace(/-/g, " ")}`.toLocaleLowerCase("tr-TR");
  const govde = (yazi.icerik || "").toLocaleLowerCase("tr-TR");
  const sonuc: Kaynak[] = [];
  const ekle = (k: Kaynak) => {
    if (sonuc.length < AZAMI_KAYNAK && !sonuc.includes(k)) sonuc.push(k);
  };

  for (const [kalip, kaynak] of KURALLAR) if (kalip.test(konu)) ekle(kaynak);
  for (const [kalip, kaynak] of KURALLAR) {
    if (/\d{4}/.test(kalip.source) && kalip.test(govde)) ekle(kaynak);
  }
  return sonuc;
}

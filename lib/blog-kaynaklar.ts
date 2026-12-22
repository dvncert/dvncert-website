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
  iso19011: { ad: "ISO 19011:2018 Yönetim sistemlerinin denetimi için kılavuz", kurum: "ISO", url: "https://www.iso.org/standard/70017.html" },
  iso17021: { ad: "ISO/IEC 17021-1:2015 Yönetim sistemlerinin denetimini ve belgelendirmesini yapan kuruluşlar için şartlar", kurum: "ISO", url: "https://www.iso.org/standard/61651.html" },
  iatf: { ad: "International Automotive Task Force (IATF 16949)", kurum: "IATF", url: "https://www.iatfglobaloversight.org/" },
  vda: { ad: "VDA Qualitätsmanagement Center (VDA 6.3 yayını)", kurum: "VDA QMC", url: "https://vda-qmc.de/en/" },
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
  [/22000|gıda güvenliği yönetim/, K.iso22000],
  [/27001|bilgi güvenliği yönetim/, K.iso27001],
  [/iatf|16949/, K.iatf],
  [/vda/, K.vda],
  [/cbam|skdm|sınırda karbon/, K.cbam],
  [/tsrs|sürdürülebilirlik raporlama/, K.kgk],
  [/denetim|denetçi|tetkik/, K.iso19011],
  [/belgelendirme|sertifika|belge /, K.iso17021],
  [/akreditasyon|akredite|türkak/, K.turkak],
  [/akreditasyon|akredite|\biaf\b/, K.iaf],
];

const AZAMI_KAYNAK = 5;

/**
 * Önce başlık + slug (yazının asıl konusu) eşleşen kaynaklar, ardından boş yer
 * kalırsa gövdede numarasıyla geçen standartlar eklenir. Gövdedeki her
 * "denetim" kelimesi kaynak eklemesin diye gövdede yalnızca standart
 * numaraları aranır.
 */
export function blogKaynaklari(yazi: Pick<BlogYazisi, "slug" | "baslik" | "icerik">): Kaynak[] {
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

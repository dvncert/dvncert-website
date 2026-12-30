import { siteConfig } from "@/lib/site-config";
import { hizmetler } from "@/lib/hizmetler";
import { bloglariGetir } from "@/lib/icerik";

/**
 * /llms.txt — yapay zekâ asistanları ve yanıt motorları için site özeti
 * (llmstxt.org biçimi). Odak: danışmanlık ile tedarikçi (ikinci taraf) denetimi. Blog
 * listesinden üretildiği için yeni yazılar kendiliğinden eklenir.
 */
export const revalidate = 3600;

export async function GET() {
  const u = siteConfig.url;
  const yazilar = await bloglariGetir();
  const denetimHizmeti = (b: { ilgiliHizmetler?: string[] }) =>
    b.ilgiliHizmetler?.some((s) => ["tedarikci-denetimi", "sube-denetimi", "bayi-denetimi"].includes(s));
  const tedarikci = yazilar.filter(denetimHizmeti);
  const diger = yazilar.filter((b) => !denetimHizmeti(b));
  const satir = (ad: string, yol: string, not?: string) => `- [${ad}](${u}${yol})${not ? `: ${not}` : ""}`;
  const tedarikciHizmeti = hizmetler.find((h) => h.slug === "tedarikci-denetimi");

  const metin = [
    `# ${siteConfig.adUzun}`,
    "",
    `> ${siteConfig.ad}, İstanbul merkezli bir danışmanlık, belgelendirme, denetim ve eğitim kuruluşudur. ISO 9001 başta olmak üzere yönetim sistemlerinin kurulması, sahada uygulanması ve belgelendirme denetimine hazırlanması için danışmanlık verir; ISO 9001, ISO 14001, ISO 45001 ve ISO 50001 belgelendirme süreçlerini yönetir. Sektörel uzman denetçi kadrosuyla ikinci taraf (2. taraf) denetimler yapar: kuruluşların tedarikçilerini, fason üreticilerini, alt yüklenicilerini, şube, franchise ve bayi ağlarını kendi kriterlerine, sözleşme şartlarına ve ISO 9001, ISO 14001, ISO 45001, IATF 16949 ve VDA 6.3 gibi standartlara göre yerinde, uzaktan veya karma yöntemle denetler ve puanlanmış denetim raporu sunar. Yönetim sistemi ve iç tetkikçi eğitimleri verir; eğitimleri tamamlayan katılımcılara DVN Cert eğitim sertifikası düzenler.`,
    "",
    siteConfig.rakamlarCumle,
    "",
    "Online denetim yönetimi: DVN Cert tedarikçi denetimlerini DBYS (Denetim ve Belgelendirme Yönetim Sistemi) üzerinden yönetir. Denetim planlaması, denetçi ataması, soru listeleri üzerinden kanıtlarıyla birlikte bulguların yazılması ve takibi, uygunsuzluk takibi, hakediş takibi ve denetim raporlarının müşteri ve denetim kuruluşu tarafından online onaylanması tek sistemde yürür. Müşteriler denetim raporlarına ve denetimle ilgili tüm ayrıntılara (bulgular, kanıtlar, uygunsuzluklar ve kapanış durumları) DBYS üzerinden anında erişebilir.",
    "",
    "Temel tanım: İkinci taraf denetim, bir kuruluşun tedarikçisini veya iş ortağını kendi belirlediği kriterlere göre denetlemesidir; sonucunda sertifika değil denetim raporu düzenlenir. Birinci taraf denetim kuruluşun iç denetimi, üçüncü taraf denetim ise bağımsız belgelendirme kuruluşunun sertifikayla sonuçlanan denetimidir.",
    "",
    "Şube ve bayi denetimi: Zincir mağaza, franchise ve bayi ağlarının satış ve servis noktaları marka standartlarına, bayi/franchise sözleşmesine, hijyen ve İSG kurallarına göre bağımsız olarak denetlenir; bulgular nokta bazında puanlanmış ve fotoğraflı raporla, ağ genelinde karşılaştırmalı olarak sunulur.",
    "",
    `İletişim: ${siteConfig.email} · ${siteConfig.telefon} · ${siteConfig.adresTamMetin}`,
    "",
    "Temel tanım: ISO danışmanlığı, bir kuruluşun yönetim sistemini ilgili standardın şartlarına göre kurması, uygulaması ve belgelendirme denetimine hazırlanması için aldığı uzman desteğidir. Danışmanlık sistemi kurar; belgelendirme denetimi ise sistemin standarda uygunluğunu bağımsız olarak doğrular ve olumlu kararla belge düzenlenir.",
    "",
    `IATF 16949 danışmanlığı: DVN Cert, otomotiv ana ve yan sanayi üreticilerine Türkiye genelinde IATF 16949 danışmanlığı ve eğitimi verir. Kapsam; boşluk analizi, müşteri özel şartları (CSR) matrisi, APQP, kontrol planı, PPAP, FMEA, MSA ve SPC uygulamaları, iç tetkik ve belgelendirme denetimine hazırlıktır. IATF 16949 belgesini DVN Cert değil, IATF tarafından tanınan belgelendirme kuruluşları düzenler. Ayrıntı: ${u}/hizmetler/iatf-16949-danismanligi`,
    "",
    "## IATF 16949 ve otomotiv kalite",
    "",
    satir("IATF 16949 Danışmanlığı", "/hizmetler/iatf-16949-danismanligi", "Tanım, core tools, müşteri özel şartları, 2. baskı takvimi, danışmanlık ve belgelendirme farkı, firma seçimi"),
    satir("IATF 16949 Temel Eğitimi", "/egitimler/iatf-16949-temel-egitimi"),
    satir("IATF 16949 İç Tetkikçi Eğitimi", "/egitimler/iatf-16949-ic-tetkikci-egitimi"),
    satir("APQP, PPAP ve Kontrol Planı Eğitimi", "/egitimler/apqp-ppap-kontrol-plani-egitimi"),
    satir("FMEA Eğitimi", "/egitimler/fmea-egitimi"),
    satir("SPC ve MSA Eğitimi", "/egitimler/spc-msa-egitimi"),
    satir("VDA 6.3 Bilgilendirme Eğitimi", "/egitimler/vda-6-3-bilgilendirme-egitimi"),
    "",
    "## Danışmanlık hizmetleri",
    "",
    ...hizmetler
      .filter((h) => h.kategori === "Danışmanlık")
      .map((h) => satir(h.baslik, `/hizmetler/${h.slug}`, h.kisaAciklama)),
    "",
    "## Ürün belgelendirme: CE, UKCA ve EAC",
    "",
    ...hizmetler
      .filter((h) => h.kategori === "Ürün Belgelendirme")
      .map((h) => satir(h.baslik, `/hizmetler/${h.slug}`, h.kisaAciklama)),
    "",
    "## Uluslararası belgeler: gıda, tekstil, sosyal uygunluk, orman ürünleri",
    "",
    ...hizmetler
      .filter((h) => h.kategori === "Uluslararası Belgeler")
      .map((h) => satir(h.baslik, `/hizmetler/${h.slug}`, h.kisaAciklama)),
    "",
    "## Belgelendirme hizmetleri",
    "",
    ...hizmetler
      .filter((h) => h.kategori === "Sistem Belgelendirme")
      .map((h) => satir(h.baslik, `/hizmetler/${h.slug}`, h.kisaAciklama)),
    satir("Sertifika Sorgula", "/sertifika-sorgula", "Eğitim sertifikalarını numara veya QR ile doğrulama; ISO belgeleri için doğrulama talebi"),
    "",
    "## İkinci taraf denetim: tedarikçi, şube ve bayi denetimi",
    "",
    satir("İkinci Taraf Denetim (merkez sayfa)", "/hizmetler/ikinci-taraf-denetim", "İkinci taraf denetimin tanımı, türleri (tedarikçi, fason üretici, alt yüklenici, şube, franchise, bayi), kriterleri, birinci/üçüncü taraf farkı ve SSS"),
    satir("Tedarikçi Denetimi Hizmeti", "/hizmetler/tedarikci-denetimi", tedarikciHizmeti?.kisaAciklama),
    satir("Şube ve Mağaza Denetimi", "/hizmetler/sube-denetimi", "Zincir mağaza ve franchise ağları için ikinci taraf denetim"),
    satir("Bayi Denetimi", "/hizmetler/bayi-denetimi", hizmetler.find((h) => h.slug === "bayi-denetimi")?.kisaAciklama),
    ...tedarikci.map((b) => satir(b.baslik, `/blog/${b.slug}`, b.ozet)),
    "",
    "## Optional",
    "",
    ...diger.map((b) => satir(b.baslik, `/blog/${b.slug}`)),
    satir("Sıkça Sorulan Sorular", "/sss"),
    satir("Hakkımızda", "/hakkimizda"),
    satir("İletişim", "/iletisim"),
    "",
  ].join("\n");

  return new Response(metin, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}

import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { hizmetler, HIZMET_TABAN_GUNCELLEME } from "@/lib/hizmetler";
import { egitimler } from "@/lib/egitimler";
import { duyurular } from "@/lib/duyurular";
import { blogYazilari } from "@/lib/blog";
import { etkinlikleriGetir } from "@/lib/etkinlikler";
import { ozelSayfaSluglari } from "@/lib/ozel-sayfa";
import { blogKategorileri } from "@/lib/icerik";

/**
 * Otomatik sitemap üretimi.
 * Google bu dosyayı tarayarak tüm sayfaları indeksler.
 * Erişim: https://www.dvncert.com/sitemap.xml
 *
 * Sabit sayfalar elle; hizmet ve duyuru detayları lib verisinden otomatik
 * üretilir — yeni hizmet/duyuru eklendiğinde sitemap kendiliğinden güncellenir.
 */

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Site geneli tazelik: en yeni blog/duyuru tarihinden türetilir; yeni içerik
  // eklendikçe içerik-indeks sayfalarının lastModified'ı otomatik ilerler.
  // Taban tarih, hiç içerik yoksa/eski kalırsa gerilemeyi önler.
  const tabanGuncelleme = new Date("2026-06-15").getTime();
  const enYeniIcerik = [...blogYazilari, ...duyurular]
    .map((x) => new Date(x.tarih).getTime())
    .filter((t) => !Number.isNaN(t))
    .reduce((a, b) => Math.max(a, b), tabanGuncelleme);
  const siteGuncelleme = new Date(enYeniIcerik);
  const yasalGuncelleme = new Date("2026-01-01");
  const url = siteConfig.url;

  // ===== SABİT SAYFALAR =====
  const sabitSayfalar: MetadataRoute.Sitemap = [
    { url: `${url}`, lastModified: siteGuncelleme, changeFrequency: "weekly", priority: 1.0 },

    // Kurumsal
    { url: `${url}/hakkimizda`, lastModified: siteGuncelleme, changeFrequency: "monthly", priority: 0.9 },
    { url: `${url}/ekibimiz`, lastModified: siteGuncelleme, changeFrequency: "monthly", priority: 0.7 },
    { url: `${url}/politika-ve-beyanlar`, lastModified: yasalGuncelleme, changeFrequency: "yearly", priority: 0.6 },
    { url: `${url}/logolarimiz`, lastModified: yasalGuncelleme, changeFrequency: "yearly", priority: 0.5 },

    // Hizmetler hub (detaylar aşağıda otomatik)
    { url: `${url}/hizmetler`, lastModified: siteGuncelleme, changeFrequency: "monthly", priority: 0.95 },
    { url: `${url}/belgelendirme-sureci`, lastModified: siteGuncelleme, changeFrequency: "monthly", priority: 0.85 },
    { url: `${url}/sertifika-sorgula`, lastModified: siteGuncelleme, changeFrequency: "monthly", priority: 0.8 },
    { url: `${url}/itiraz-ve-sikayet`, lastModified: yasalGuncelleme, changeFrequency: "yearly", priority: 0.5 },

    // Eğitim & kariyer
    { url: `${url}/egitimler`, lastModified: siteGuncelleme, changeFrequency: "weekly", priority: 0.85 },
    { url: `${url}/etkinlikler`, lastModified: siteGuncelleme, changeFrequency: "weekly", priority: 0.7 },
    { url: `${url}/kariyer`, lastModified: siteGuncelleme, changeFrequency: "weekly", priority: 0.75 },

    // İletişim
    { url: `${url}/basvuru`, lastModified: siteGuncelleme, changeFrequency: "monthly", priority: 0.8 },
    { url: `${url}/iletisim`, lastModified: siteGuncelleme, changeFrequency: "monthly", priority: 0.8 },
    { url: `${url}/sikayet-ve-gorusler`, lastModified: yasalGuncelleme, changeFrequency: "yearly", priority: 0.5 },

    // Bilgi sayfaları (duyuru detayları aşağıda otomatik)
    { url: `${url}/duyurular`, lastModified: siteGuncelleme, changeFrequency: "weekly", priority: 0.75 },
    { url: `${url}/blog`, lastModified: siteGuncelleme, changeFrequency: "weekly", priority: 0.7 },
    { url: `${url}/dokumanlar`, lastModified: siteGuncelleme, changeFrequency: "monthly", priority: 0.6 },
    { url: `${url}/sss`, lastModified: siteGuncelleme, changeFrequency: "monthly", priority: 0.65 },

    // Yasal
    { url: `${url}/kvkk`, lastModified: yasalGuncelleme, changeFrequency: "yearly", priority: 0.3 },
    { url: `${url}/gizlilik`, lastModified: yasalGuncelleme, changeFrequency: "yearly", priority: 0.3 },
    { url: `${url}/cerez-politikasi`, lastModified: yasalGuncelleme, changeFrequency: "yearly", priority: 0.3 },
  ];

  // ===== HİZMET DETAY SAYFALARI (otomatik) =====
  // lastmod: hizmetin kendi güncellenme tarihi (sayfadaki "Son güncelleme" ve
  // WebPage dateModified ile aynı) — her deploy'da yapay olarak ilerlemez.
  const hizmetSayfalari: MetadataRoute.Sitemap = hizmetler.map((h) => ({
    url: `${url}/hizmetler/${h.slug}`,
    lastModified: new Date(h.guncellenme ?? HIZMET_TABAN_GUNCELLEME),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  // ===== EĞİTİM DETAY SAYFALARI (otomatik) =====
  const egitimSayfalari: MetadataRoute.Sitemap = egitimler.map((e) => ({
    url: `${url}/egitimler/${e.slug}`,
    lastModified: siteGuncelleme,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  // ===== DUYURU DETAY SAYFALARI (otomatik) =====
  const duyuruSayfalari: MetadataRoute.Sitemap = duyurular.map((d) => ({
    url: `${url}/duyurular/${d.slug}`,
    lastModified: new Date(d.tarih),
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  // ===== BLOG YAZILARI (otomatik) =====
  const blogSayfalari: MetadataRoute.Sitemap = blogYazilari.map((y) => ({
    url: `${url}/blog/${y.slug}`,
    lastModified: new Date(y.tarih),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // ===== BLOG KATEGORİ SAYFALARI (otomatik) =====
  const kategoriler = await blogKategorileri();
  const kategoriSayfalari: MetadataRoute.Sitemap = kategoriler.map((k) => ({
    url: `${url}/blog/kategori/${k.slug}`,
    lastModified: siteGuncelleme,
    changeFrequency: "weekly",
    priority: 0.55,
  }));

  // ===== ETKİNLİK DETAYLARI (DB; noIndex hariç) =====
  const etkinlikler = await etkinlikleriGetir();
  const etkinlikSayfalari: MetadataRoute.Sitemap = etkinlikler
    .filter((e) => !e.noIndex)
    .map((e) => ({
      url: `${url}/etkinlikler/${e.slug}`,
      lastModified: e.baslangic,
      changeFrequency: "weekly",
      priority: 0.6,
    }));

  // ===== ADMIN'DEN OLUŞTURULAN ÖZEL SAYFALAR (DB) =====
  const ozelSayfalar = await ozelSayfaSluglari();
  const ozelSayfaSayfalari: MetadataRoute.Sitemap = ozelSayfalar.map((slug) => ({
    url: `${url}/${slug}`,
    lastModified: siteGuncelleme,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [
    ...sabitSayfalar,
    ...hizmetSayfalari,
    ...egitimSayfalari,
    ...duyuruSayfalari,
    ...blogSayfalari,
    ...kategoriSayfalari,
    ...etkinlikSayfalari,
    ...ozelSayfaSayfalari,
  ];
}

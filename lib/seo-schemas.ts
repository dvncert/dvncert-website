/**
 * DVN Cert - JSON-LD Schema Markup
 * Google ve diğer arama motorlarının siteyi doğru anlaması için yapılandırılmış veri.
 * Schema.org standardına uygun.
 */

import { siteConfig } from "./site-config";
import { hizmetlerKategoriye } from "./hizmetler";

/**
 * 1. Organization Schema (Tüm sayfalarda)
 * Google'a "biz bu kuruluşuz" der.
 */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteConfig.url}/#organization`,
    // Marka adı başlık, og:site_name ve WebSite adıyla aynı tutulur ("DVN Cert");
    // uzun ad ve ticari unvan ayrı alanlarda verilir.
    name: siteConfig.ad,
    alternateName: siteConfig.adUzun,
    legalName: siteConfig.ticariUnvan,
    url: siteConfig.url,
    logo: {
      "@type": "ImageObject",
      url: `${siteConfig.url}/logo.png`,
      width: 512,
      height: 512,
    },
    image: `${siteConfig.url}/logo.png`,
    description: siteConfig.aciklamaUzun,
    email: siteConfig.email,
    telephone: siteConfig.telefon,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${siteConfig.adres.sokak} ${siteConfig.adres.bina}`,
      addressLocality: siteConfig.adres.ilce,
      addressRegion: siteConfig.adres.il,
      postalCode: siteConfig.adres.posta,
      addressCountry: "TR",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: siteConfig.telefon,
      contactType: "customer service",
      email: siteConfig.email,
      areaServed: "TR",
      availableLanguage: ["Turkish", "English"],
    },
    sameAs: [
      siteConfig.googleIsletme.haritaUrl,
      `https://www.google.com/search?kgmid=${siteConfig.googleIsletme.kgId}`,
      siteConfig.sosyal.linkedin,
      siteConfig.sosyal.twitter,
      siteConfig.sosyal.facebook,
      siteConfig.sosyal.instagram,
    ].filter(Boolean),
    knowsAbout: [
      "ISO 9001 danışmanlığı",
      "IATF 16949 danışmanlığı",
      "Otomotiv kalite yönetim sistemi",
      "Otomotiv core tools (APQP, PPAP, FMEA, MSA, SPC)",
      "Müşteri özel şartları (CSR)",
      "Yönetim sistemi danışmanlığı",
      "ISO 9001 Quality Management System Consulting",
      "ISO 9001 Quality Management System Certification",
      "ISO 14001 Environmental Management System Certification",
      "ISO 45001 Occupational Health and Safety Certification",
      "ISO 50001 Energy Management System Certification",
      "Second Party Audits",
      "Supplier Audit",
      "Tedarikçi denetimi",
      "İkinci taraf denetim (2. taraf denetim)",
      "Fason üretici ve alt yüklenici denetimi",
      "Tedarikçi değerlendirme",
      "Tedarikçi denetim yönetimi yazılımı (DBYS)",
      "VDA 6.3 proses denetimi",
      "Şube ve mağaza denetimi",
      "Bayi denetimi",
      "Franchise denetimi",
      "Dealer Audit",
      "Internal Auditor Training",
    ],
    // Danışmanlık ve denetim hizmetleri katalog olarak: yapay zekâ yanıt motorları ve Google
    // kuruluşu bu hizmetlerin sağlayıcısı olarak doğrudan eşleştirebilsin.
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Danışmanlık ve Denetim Hizmetleri",
      itemListElement: [...hizmetlerKategoriye("Danışmanlık"), ...hizmetlerKategoriye("Ürün Belgelendirme"), ...hizmetlerKategoriye("Uluslararası Belgeler"), ...hizmetlerKategoriye("Denetim")].map((h) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          "@id": `${siteConfig.url}/hizmetler/${h.slug}#service`,
          name: h.baslik,
          url: `${siteConfig.url}/hizmetler/${h.slug}`,
        },
      })),
    },
  };
}

/**
 * 2. LocalBusiness Schema (İletişim ve ana sayfada)
 * Google'a fiziksel konumumuzu, çalışma saatlerimizi söyler.
 */
export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteConfig.url}/#localbusiness`,
    name: siteConfig.adUzun,
    image: `${siteConfig.url}/logo.png`,
    url: siteConfig.url,
    telephone: siteConfig.telefon,
    email: siteConfig.email,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: `${siteConfig.adres.sokak} ${siteConfig.adres.bina}`,
      addressLocality: siteConfig.adres.ilce,
      addressRegion: siteConfig.adres.il,
      postalCode: siteConfig.adres.posta,
      addressCountry: "TR",
    },
    hasMap: siteConfig.googleIsletme.haritaUrl,
    sameAs: [siteConfig.googleIsletme.haritaUrl],
    parentOrganization: { "@id": `${siteConfig.url}/#organization` },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.konum.enlem,
      longitude: siteConfig.konum.boylam,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: siteConfig.calismaSaatleri.haftaIciAcilis,
        closes: siteConfig.calismaSaatleri.haftaIciKapanis,
      },
    ],
  };
}

/**
 * 3. WebSite Schema (Ana sayfada)
 * Site arama kutusu için Google'a bilgi verir.
 */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#website`,
    url: siteConfig.url,
    name: siteConfig.ad,
    alternateName: siteConfig.adUzun,
    description: siteConfig.aciklamaKisa,
    inLanguage: siteConfig.dil,
    publisher: {
      "@id": `${siteConfig.url}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.url}/arama?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * 4. Service Schema (Hizmet sayfalarında)
 * Her hizmet için ayrı kullanılacak.
 */
export function serviceSchema(params: {
  ad: string;
  aciklama: string;
  url: string;
  hizmetTipi?: string;
  /** Hizmetin eş anlamlı adları (ör. "İkinci taraf denetim") — Google'ın varlığı eşleştirmesi için. */
  alternatifAdlar?: string[];
  /** Hedef kitle (ör. "Franchise ağları") — audience olarak verilir. */
  hedefKitle?: string[];
  /** Merkez hizmet sayfalarında alt hizmetler — hasOfferCatalog olarak verilir. */
  altHizmetler?: { ad: string; url: string; aciklama?: string }[];
  /** Hizmetin fotoğrafı (site içi yol). */
  gorsel?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    ...(params.altHizmetler?.length
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: `${params.ad} türleri`,
            itemListElement: params.altHizmetler.map((a) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: a.ad,
                url: `${siteConfig.url}${a.url}`,
                ...(a.aciklama ? { description: a.aciklama } : {}),
              },
            })),
          },
        }
      : {}),
    "@id": `${siteConfig.url}${params.url}#service`,
    ...(params.gorsel ? { image: `${siteConfig.url}${params.gorsel}` } : {}),
    name: params.ad,
    ...(params.alternatifAdlar?.length ? { alternateName: params.alternatifAdlar } : {}),
    description: params.aciklama,
    url: `${siteConfig.url}${params.url}`,
    ...(params.hedefKitle?.length
      ? {
          audience: params.hedefKitle.map((k) => ({ "@type": "BusinessAudience", audienceType: k })),
        }
      : {}),
    provider: {
      "@id": `${siteConfig.url}/#organization`,
    },
    areaServed: {
      "@type": "Country",
      name: "Türkiye",
    },
    serviceType: params.hizmetTipi || "Certification Service",
  };
}

/**
 * 4b. WebPage Schema (hizmet sayfalarında) — sayfanın tazelik sinyali
 * (dateModified) ve hangi hizmeti anlattığı (about → Service).
 */
export function webPageSchema(params: {
  baslik: string;
  aciklama: string;
  url: string;
  guncellenme: string;
  /** Sayfanın anlattığı varlığın @id'si (ör. Service). */
  konuId?: string;
  /** Sayfada "Kaynaklar" bölümünde gösterilen resmî kaynaklar. */
  kaynaklar?: { ad: string; kurum: string; url: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteConfig.url}${params.url}#webpage`,
    name: params.baslik,
    description: params.aciklama,
    url: `${siteConfig.url}${params.url}`,
    inLanguage: siteConfig.dil,
    dateModified: params.guncellenme,
    isPartOf: { "@id": `${siteConfig.url}/#website` },
    publisher: { "@id": `${siteConfig.url}/#organization` },
    ...(params.konuId ? { about: { "@id": params.konuId } } : {}),
    ...(params.kaynaklar?.length
      ? {
          citation: params.kaynaklar.map((k) => ({
            "@type": "CreativeWork",
            name: k.ad,
            url: k.url,
            publisher: { "@type": "Organization", name: k.kurum },
          })),
        }
      : {}),
  };
}

/**
 * 5. BreadcrumbList Schema (İç sayfalarda)
 * Google'a sayfa hiyerarşisini gösterir.
 */
export function breadcrumbSchema(items: { ad: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.ad,
      item: `${siteConfig.url}${item.url}`,
    })),
  };
}

/**
 * 6. FAQPage Schema (SSS sayfasında veya hizmet sayfalarında)
 */
export function faqSchema(sorular: { soru: string; cevap: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: sorular.map((s) => ({
      "@type": "Question",
      name: s.soru,
      acceptedAnswer: {
        "@type": "Answer",
        text: s.cevap,
      },
    })),
  };
}

/**
 * 7. Course Schema (Eğitim sayfalarında)
 */
export function courseSchema(params: {
  ad: string;
  aciklama: string;
  url: string;
  sure?: string;
  /** Sunum biçimleri: "online" ve/veya "onsite" — Course rich result için hasCourseInstance üretir. */
  yontemler?: ("online" | "onsite")[];
  /** Kursu temsil eden görsel URL'i (verilmezse kurum logosu kullanılır). */
  gorselUrl?: string;
}) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: params.ad,
    description: params.aciklama,
    url: `${siteConfig.url}${params.url}`,
    image: params.gorselUrl || `${siteConfig.url}/logo.png`,
    provider: {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.adUzun,
      url: siteConfig.url,
    },
    timeRequired: params.sure,
  };
  if (params.yontemler && params.yontemler.length > 0) {
    schema.hasCourseInstance = params.yontemler.map((m) => ({
      "@type": "CourseInstance",
      courseMode: m,
      courseWorkload: params.sure,
    }));
  }
  return schema;
}

/**
 * 8. NewsArticle Schema (Duyuru ve haberler için)
 */
export function newsArticleSchema(params: {
  baslik: string;
  aciklama: string;
  yayınTarihi: string;
  guncellenmeTarihi?: string;
  url: string;
  yazar?: string;
  gorselUrl?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: params.baslik,
    description: params.aciklama,
    datePublished: params.yayınTarihi,
    dateModified: params.guncellenmeTarihi || params.yayınTarihi,
    url: `${siteConfig.url}${params.url}`,
    image: params.gorselUrl || `${siteConfig.url}/logo.png`,
    author: {
      "@type": "Organization",
      name: params.yazar || siteConfig.adUzun,
    },
    publisher: {
      "@id": `${siteConfig.url}/#organization`,
    },
  };
}

/**
 * 9. BlogPosting Schema (Blog / Bilgi Merkezi yazıları için)
 */
export function blogPostingSchema(params: {
  baslik: string;
  aciklama: string;
  yayinTarihi: string;
  guncellenmeTarihi?: string;
  url: string;
  yazar?: string;
  gorselUrl?: string;
  /** Yazının dayandığı birincil kaynaklar (lib/blog-kaynaklar.ts) */
  kaynaklar?: { ad: string; kurum: string; url: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: params.baslik,
    inLanguage: "tr-TR",
    description: params.aciklama,
    datePublished: params.yayinTarihi,
    dateModified: params.guncellenmeTarihi || params.yayinTarihi,
    url: `${siteConfig.url}${params.url}`,
    image: params.gorselUrl || `${siteConfig.url}/logo.png`,
    // Admin panelde yazar girilmemişse varsayılan yazar: Baş Denetçi (yalnızca şemada).
    author: {
      "@type": "Person",
      name: params.yazar || siteConfig.blogYazari.ad,
      ...(params.yazar ? {} : { jobTitle: siteConfig.blogYazari.unvan }),
      worksFor: { "@id": `${siteConfig.url}/#organization` },
    },
    publisher: {
      "@id": `${siteConfig.url}/#organization`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteConfig.url}${params.url}`,
    },
    ...(params.kaynaklar?.length
      ? {
          citation: params.kaynaklar.map((k) => ({
            "@type": "CreativeWork",
            name: k.ad,
            url: k.url,
            publisher: { "@type": "Organization", name: k.kurum },
          })),
        }
      : {}),
  };
}

/**
 * 10. AboutPage Schema (/hakkimizda için)
 */
export function aboutPageSchema(params: { baslik: string; aciklama: string; url: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${siteConfig.url}${params.url}#aboutpage`,
    name: params.baslik,
    description: params.aciklama,
    url: `${siteConfig.url}${params.url}`,
    inLanguage: siteConfig.dil,
    isPartOf: { "@id": `${siteConfig.url}/#website` },
    about: { "@id": `${siteConfig.url}/#organization` },
  };
}

/**
 * 11. ContactPage Schema (/iletisim için)
 */
export function contactPageSchema(params: { url: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${siteConfig.url}${params.url}#contactpage`,
    name: `İletişim · ${siteConfig.adUzun}`,
    url: `${siteConfig.url}${params.url}`,
    inLanguage: siteConfig.dil,
    isPartOf: { "@id": `${siteConfig.url}/#website` },
    mainEntity: { "@id": `${siteConfig.url}/#organization` },
  };
}

/**
 * 12. ItemList Schema (ekip listesi, doküman listesi vb. için)
 */
export function itemListSchema(params: {
  url: string;
  ad: string;
  ogeler: { ad: string; aciklama?: string; url?: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: params.ad,
    url: `${siteConfig.url}${params.url}`,
    numberOfItems: params.ogeler.length,
    itemListElement: params.ogeler.map((o, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: o.ad,
      description: o.aciklama,
      url: o.url ? `${siteConfig.url}${o.url}` : undefined,
    })),
  };
}

/**
 * 13. CollectionPage Schema (liste tarzı sayfalar — /duyurular, /blog, /dokumanlar)
 */
export function collectionPageSchema(params: { baslik: string; aciklama: string; url: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${siteConfig.url}${params.url}#collectionpage`,
    name: params.baslik,
    description: params.aciklama,
    url: `${siteConfig.url}${params.url}`,
    inLanguage: siteConfig.dil,
    isPartOf: { "@id": `${siteConfig.url}/#website` },
  };
}

/**
 * Schema'yı HTML'e yerleştirmek için yardımcı.
 * Bu fonksiyonu sayfa içinde kullanırız.
 */
export function schemaScript(schema: object) {
  // JSON.stringify < > & karakterlerini kaçmaz; şema verisi admin girdisinden
  // (blog başlığı, ekip, özel sayfa) beslendiği için </script> ile depolanmış
  // XSS'i önlemek üzere Unicode kaçışı uygulanır.
  return {
    __html: JSON.stringify(schema)
      .replace(/</g, "\\u003c")
      .replace(/>/g, "\\u003e")
      .replace(/&/g, "\\u0026"),
  };
}
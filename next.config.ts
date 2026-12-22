import type { NextConfig } from "next";

/**
 * Yönetim alanı ve müşteriye özel sayfalar: dışarıdan betik yüklenemez, dışarıya veri gönderilemez.
 * Google etiketi de burada çalışmaz; müşteri adları ve sayfa adresleri istatistiklere gitmez.
 * (Next.js sayfa içi betik kullandığı için 'unsafe-inline' gerekir; 'unsafe-eval' yalnızca geliştirmede.)
 */
const OZEL_ALAN_CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.dvncert.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  // Paraşüt bağlantısı, form gönderiminden sonra Paraşüt'ün giriş sayfasına yönlenir.
  "form-action 'self' https://id.parasut.com",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,

  // İçerik önbelleğinin sürümü (lib/onbellek.ts): sync-content derlemede yazı ekleyebildiği için her yayın kendi önbelleğini kurar.
  env: { ICERIK_SURUMU: process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "yerel" },

  // Teklif PDF'i: pdfkit kendi veri dosyalarını okur; yazı tipi ve logo çalışma anında diskten alınır.
  serverExternalPackages: ["pdfkit"],
  outputFileTracingIncludes: { "/*": ["./lib/crm/yazi/*.ttf", "./public/logo.png"] },

  // Görsel optimizasyonu: modern formatlar (AVIF/WebP) öncelikli sun.
  images: {
    formats: ["image/avif", "image/webp"],
    // next/image yerel yollar için query string'i varsayılan olarak reddeder.
    // DB'den gelen görsellerde ?v=<guncellenmeMs> cache-buster kullanıyoruz —
    // bu yollara query string'e izin ver. Diğer public yollarda query yok.
    localPatterns: [
      { pathname: "/api/gorsel/**" },
      { pathname: "/**", search: "" },
    ],
  },

  // Logo yüklemeleri için server action gövde limiti (varsayılan 1MB).
  experimental: {
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },

  // Kaldırılan yasal sayfalar için kalıcı (301) yönlendirmeler.
  async redirects() {
    return [
      // Sitenin Vercel'deki ikinci adresi (arama motorunda kopya içerik, panele ikinci kapı). Zamanlanmış görevler hariç.
      { source: "/:yol((?!api/gorev).*)", has: [{ type: "host", value: "dvncert-website.vercel.app" }], destination: "https://www.dvncert.com/:yol", permanent: true },
      { source: "/marka-ve-logo-kullanimi", destination: "/hakkimizda", permanent: true },
      // Danışmanlık ve eğitim yapısına geçişte yayından kaldırılan sayfalar (2026-12-22). Sayfa dosyaları
      // duruyor; yeniden yayına almak için ilgili satırı silmek ve menü, alt bilgi ve site haritasına eklemek yeterli.
      { source: "/belgelendirme-sureci", destination: "/hizmetler/sistem-belgelendirme", permanent: true },
      { source: "/politika-ve-beyanlar", destination: "/hakkimizda", permanent: true },
      { source: "/logolarimiz", destination: "/hakkimizda", permanent: true },
      { source: "/itiraz-ve-sikayet", destination: "/sikayet-ve-gorusler", permanent: true },
      { source: "/dokumanlar", destination: "/hakkimizda", permanent: true },
      { source: "/ekibimiz", destination: "/hakkimizda", permanent: true },
      { source: "/belgelendirme-kurallari", destination: "/hakkimizda", permanent: true },
      // Yeniden adlandırılan/kaldırılan eski duyuru URL'leri (GSC 404) — SEO değeri
      // kaybolmasın diye güncel eşdeğer sayfalara 301 yönlendiriliyor.
      { source: "/duyurular/dvncert-akreditasyon", destination: "/duyurular", permanent: true },
      { source: "/duyurular/turkak-akreditasyonumuzu-aldik", destination: "/duyurular", permanent: true },
      { source: "/duyurular/iso-50001-akreditasyon-kapsami-genisledi", destination: "/duyurular", permanent: true },
      { source: "/akreditasyonlarimiz", destination: "/hakkimizda", permanent: true },
      { source: "/duyurular/yaniltici-akreditasyon-beyanlari-hakkinda", destination: "/duyurular", permanent: true },
      { source: "/blog/turkak-akreditasyonu-nedir", destination: "/blog", permanent: true },
      { source: "/blog/akreditasyon-markasi-kullanimi", destination: "/blog", permanent: true },
      // Eski WordPress sitesinden kalan üst düzey hizmet URL'si → yeni /hizmetler yolu.
      { source: "/2-taraf-denetimleri", destination: "/hizmetler/tedarikci-denetimi", permanent: true },
      // Tedarikçi denetimi URL'si "2. taraf" yerine aranan anahtar kelimeye taşındı.
      { source: "/hizmetler/2-taraf-denetimleri", destination: "/hizmetler/tedarikci-denetimi", permanent: true },
      { source: "/blog/2-taraf-denetimi-nedir", destination: "/blog/tedarikci-denetimi-nedir", permanent: true },
    ];
  },

  // Temel güvenlik başlıkları (CSP eklenmedi: inline stil/script ve GA'yı
  // bozma riski yüksek; HSTS includeSubDomains'siz tutuldu).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Kısıtlı CSP: yalnızca XSS yükseltme vektörlerini kapatır
          // (base/object/iframe). script/style/img/font kaynaklarına
          // DOKUNMAZ; bu yüzden inline stiller ve GA bozulmaz. Tam
          // (script-src nonce) CSP ileride ayrı iş olarak eklenebilir.
          {
            key: "Content-Security-Policy",
            value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
          },
        ],
      },
      {
        source: "/:alan(admin|crm|teklif-onay|gozetim-onay|mutabakat)/:yol*",
        headers: [
          { key: "Content-Security-Policy", value: OZEL_ALAN_CSP },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;

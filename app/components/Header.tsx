"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import HizmetIkon from "./HizmetIkon";

type EkstraOge = { id: number; baslik: string; href: string; yeniSekme: boolean };

// "Neden DVN Cert" açılır menü öğeleri - tek kaynak (masaüstü + mobil)
const kurumsalMenu = [
  {
    baslik: "Hakkımızda",
    href: "/hakkimizda",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M3 21h18M5 21V5a2 2 0 012-2h10a2 2 0 012 2v16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9 7h.01M9 11h.01M9 15h.01M13 7h.01M13 11h.01M13 15h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    baslik: "S.S.S.",
    href: "/sss",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.7" />
        <path d="M9.1 9a3 3 0 015.82 1c0 2-3 3-3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

// "Hizmetler" açılır menü: Danışmanlık, Belgelendirme, İkinci Taraf Denetim ve Eğitimler (masaüstü + mobil)
const hizmetlerMenu: {
  baslik: string;
  href: string;
  ikon: string;
  alt: { baslik: string; href: string }[];
}[] = [
  {
    baslik: "Danışmanlık",
    href: "/hizmetler/danismanlik",
    ikon: "analiz",
    alt: [
      { baslik: "ISO 9001 Danışmanlığı", href: "/hizmetler/iso-9001-danismanligi" },
      { baslik: "ISO 9001:2026 Geçişi", href: "/hizmetler/iso-9001-2026-gecis-danismanligi" },
      { baslik: "ISO 14001 Danışmanlığı", href: "/hizmetler/iso-14001-danismanligi" },
      { baslik: "ISO 45001 Danışmanlığı", href: "/hizmetler/iso-45001-danismanligi" },
      { baslik: "ISO 50001 Danışmanlığı", href: "/hizmetler/iso-50001-danismanligi" },
      { baslik: "IATF 16949 Danışmanlığı", href: "/hizmetler/iatf-16949-danismanligi" },
      { baslik: "ISO 27001 Danışmanlığı", href: "/hizmetler/iso-27001-danismanligi" },
      { baslik: "ISO 42001 Yapay Zekâ Danışmanlığı", href: "/hizmetler/iso-42001-danismanligi" },
      { baslik: "ISO 22000 Danışmanlığı", href: "/hizmetler/iso-22000-danismanligi" },
      { baslik: "ISO 13485 Danışmanlığı", href: "/hizmetler/iso-13485-danismanligi" },
      { baslik: "Entegre Yönetim Sistemi Danışmanlığı", href: "/hizmetler/entegre-yonetim-sistemi-danismanligi" },
      { baslik: "ISO 27701 Danışmanlığı", href: "/hizmetler/iso-27701-danismanligi" },
      { baslik: "ISO 22301 Danışmanlığı", href: "/hizmetler/iso-22301-danismanligi" },
      { baslik: "ISO 37001 Danışmanlığı", href: "/hizmetler/iso-37001-danismanligi" },
      { baslik: "ISO 37301 Danışmanlığı", href: "/hizmetler/iso-37301-danismanligi" },
      { baslik: "Karbon Ayak İzi Danışmanlığı", href: "/hizmetler/karbon-ayak-izi-danismanligi" },
      { baslik: "SKDM (CBAM) Danışmanlığı", href: "/hizmetler/skdm-cbam-danismanligi" },
      { baslik: "TSRS Raporlama Danışmanlığı", href: "/hizmetler/tsrs-surdurulebilirlik-raporlama-danismanligi" },
      { baslik: "AS9100 Danışmanlığı", href: "/hizmetler/as9100-danismanligi" },
    ],
  },
  {
    baslik: "Ürün Belgelendirme",
    href: "/hizmetler/ce-belgesi-danismanligi",
    ikon: "uyum",
    // lib/hizmetler-ce.ts ile aynı sıra (istemci paketine tüm metin girmesin diye burada elle yazılır).
    alt: [
      { baslik: "CE Belgesi Danışmanlığı", href: "/hizmetler/ce-belgesi-danismanligi" },
      { baslik: "Makine", href: "/hizmetler/makine-ce-belgesi" },
      { baslik: "Alçak Gerilim (LVD)", href: "/hizmetler/alcak-gerilim-lvd-ce-belgesi" },
      { baslik: "Elektromanyetik Uyumluluk (EMC)", href: "/hizmetler/emc-ce-belgesi" },
      { baslik: "Telsiz Ekipmanları (RED)", href: "/hizmetler/radyo-ekipmanlari-red-ce-belgesi" },
      { baslik: "Kişisel Koruyucu Donanım (KKD)", href: "/hizmetler/kkd-ce-belgesi" },
      { baslik: "Basınçlı Ekipman (PED)", href: "/hizmetler/basincli-ekipman-ce-belgesi" },
      { baslik: "Gaz Yakan Cihazlar (GAR)", href: "/hizmetler/gaz-yakan-cihaz-ce-belgesi" },
      { baslik: "Tıbbi Cihaz (MDR)", href: "/hizmetler/tibbi-cihaz-ce-belgesi" },
      { baslik: "Oyuncak", href: "/hizmetler/oyuncak-ce-belgesi" },
      { baslik: "Asansör", href: "/hizmetler/asansor-ce-belgesi" },
      { baslik: "ATEX", href: "/hizmetler/atex-ce-belgesi" },
      { baslik: "Yapı Malzemeleri (CPR)", href: "/hizmetler/yapi-malzemeleri-ce-belgesi" },
      { baslik: "UKCA (Birleşik Krallık)", href: "/hizmetler/ukca-isareti-danismanligi" },
      { baslik: "EAC (Rusya, Kazakistan)", href: "/hizmetler/eac-belgesi-danismanligi" },
    ],
  },
  {
    // lib/hizmetler-uluslararasi.ts ile aynı sıra
    baslik: "Uluslararası Belgeler",
    href: "/hizmetler/uluslararasi-belgeler",
    ikon: "kalite",
    alt: [
      { baslik: "BRCGS", href: "/hizmetler/brcgs-danismanligi" },
      { baslik: "IFS Food", href: "/hizmetler/ifs-food-danismanligi" },
      { baslik: "GLOBALG.A.P.", href: "/hizmetler/globalgap-danismanligi" },
      { baslik: "Helal Belgesi", href: "/hizmetler/helal-belgesi-danismanligi" },
      { baslik: "SMETA (Sedex)", href: "/hizmetler/smeta-sedex-danismanligi" },
      { baslik: "BSCI (amfori)", href: "/hizmetler/bsci-danismanligi" },
      { baslik: "FSC", href: "/hizmetler/fsc-belgesi-danismanligi" },
      { baslik: "Tekstil Belgeleri", href: "/hizmetler/tekstil-belgeleri" },
      { baslik: "GOTS", href: "/hizmetler/gots-danismanligi" },
      { baslik: "OCS", href: "/hizmetler/ocs-danismanligi" },
      { baslik: "GRS ve RCS", href: "/hizmetler/grs-rcs-danismanligi" },
      { baslik: "OEKO-TEX", href: "/hizmetler/oeko-tex-danismanligi" },
    ],
  },
  {
    baslik: "Sistem Belgelendirme",
    href: "/hizmetler/sistem-belgelendirme",
    ikon: "sistem",
    alt: [
      { baslik: "ISO 9001 Kalite", href: "/hizmetler/iso-9001" },
      { baslik: "ISO 14001 Çevre", href: "/hizmetler/iso-14001" },
      { baslik: "ISO 45001 İSG", href: "/hizmetler/iso-45001" },
      { baslik: "ISO 50001 Enerji", href: "/hizmetler/iso-50001" },
      { baslik: "ISO 27001 Bilgi Güv.", href: "/hizmetler/iso-27001" },
      { baslik: "ISO 27701 Kişisel Veri", href: "/hizmetler/iso-27701" },
      { baslik: "ISO 27017 Bulut", href: "/hizmetler/iso-27017" },
      { baslik: "ISO 27018 Bulut Veri", href: "/hizmetler/iso-27018" },
      { baslik: "ISO 20000-1 BT", href: "/hizmetler/iso-20000-1" },
      { baslik: "ISO 42001 Yapay Zekâ", href: "/hizmetler/iso-42001" },
      { baslik: "ISO 22301 Süreklilik", href: "/hizmetler/iso-22301" },
      { baslik: "ISO 22000 Gıda", href: "/hizmetler/iso-22000" },
      { baslik: "ISO 13485 Tıbbi Cihaz", href: "/hizmetler/iso-13485" },
      { baslik: "ISO 37001 Rüşvet", href: "/hizmetler/iso-37001" },
      { baslik: "ISO 37301 Uyum", href: "/hizmetler/iso-37301" },
      { baslik: "ISO 10002 Şikâyet", href: "/hizmetler/iso-10002" },
      { baslik: "Karbon Ayak İzi", href: "/hizmetler/iso-14064-1-kurumsal-karbon-ayak-izi" },
      { baslik: "Ürün Karbon Ayak İzi", href: "/hizmetler/iso-14067-urun-karbon-ayak-izi" },
      { baslik: "Su Ayak İzi", href: "/hizmetler/iso-14046-su-ayak-izi" },
    ],
  },
  {
    baslik: "İkinci Taraf Denetim",
    href: "/hizmetler/ikinci-taraf-denetim",
    ikon: "denetim",
    alt: [
      { baslik: "Tedarikçi Denetimi", href: "/hizmetler/tedarikci-denetimi" },
      { baslik: "Şube ve Mağaza Denetimi", href: "/hizmetler/sube-denetimi" },
      { baslik: "Bayi Denetimi", href: "/hizmetler/bayi-denetimi" },
    ],
  },
  { baslik: "Eğitimler", href: "/egitimler", ikon: "egitim", alt: [] },
];

// "İletişim" açılır menü öğeleri
const iletisimMenu: { baslik: string; href: string; dis?: boolean; icon: React.ReactNode }[] = [
  {
    baslik: "Bize Ulaşın",
    href: "/iletisim",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M3 7l9 6 9-6M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    baslik: "Sertifika Sorgula",
    href: "/sertifika-sorgula",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 2l8 4v6c0 5.5-3.5 10-8 12-4.5-2-8-6.5-8-12V6l8-4z M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    baslik: "Şikayet ve Görüşler",
    href: "/sikayet-ve-gorusler",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    baslik: "Başvuru Talebi",
    href: "/basvuru", dis: false,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="9" y="3" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="1.7" />
        <path d="M9 14l2 2 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function Header({ ekstraOgeler = [] }: { ekstraOgeler?: EkstraOge[] }) {
  const [mobilMenuAcik, setMobilMenuAcik] = useState(false);
  const [kurumsalAcikMobil, setKurumsalAcikMobil] = useState(false);
  const [hizmetlerAcikMobil, setHizmetlerAcikMobil] = useState(false);
  const [iletisimAcikMobil, setIletisimAcikMobil] = useState(false);
  const [kaydirildi, setKaydirildi] = useState(false);

  useEffect(() => {
    const izle = () => setKaydirildi(window.scrollY > 8);
    izle();
    window.addEventListener("scroll", izle, { passive: true });
    return () => window.removeEventListener("scroll", izle);
  }, []);

  return (
    <header className={`dvn-header${kaydirildi ? " kaydirildi" : ""}`}>
      {/* Üst bilgi şeridi - tam genişlik zemin, içerik 1280 ortalı */}
      <div style={{ background: "var(--dvn-gradient-lacivert)", padding: "8px 32px", fontSize: 12, color: "#9aa5b1" }}>
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            <a href="mailto:info@dvncert.com" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M3 7l9 6 9-6M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z" stroke="var(--dvn-turuncu)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              info@dvncert.com
            </a>
            <a href="tel:+905300448037" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.37 1.9.72 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0122 16.92z" stroke="var(--dvn-turuncu)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              +90 530 044 80 37
            </a>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            {/* Arama */}
            <Link
              href="/arama"
              aria-label="Sitede ara"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 28,
                height: 28,
                borderRadius: 6,
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.4)",
                color: "#ffffff",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="#ffffff" strokeWidth="2.2" />
                <path d="M21 21l-3.5-3.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </Link>

            {/* Müşteri Girişi — DBYS portal login */}
            <Link
              href="https://dbys.dvncert.com/login"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.4)",
                color: "#ffffff",
                padding: "5px 14px",
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 12.5,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                textDecoration: "none",
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="12" cy="7" r="4" stroke="#ffffff" strokeWidth="2.2" />
              </svg>
              Müşteri Girişi
            </Link>

            {/* Denetçi Girişi */}
            <Link
              href="https://dbys.dvncert.com"
              target="_blank"
              style={{
                background: "var(--dvn-turuncu-koyu)",
                color: "#ffffff",
                padding: "5px 14px",
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 12.5,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                textDecoration: "none",
                boxShadow: "0 2px 8px rgba(245,130,32,0.4)",
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Denetçi Girişi
            </Link>

          </div>
        </div>
      </div>

      {/* Ana navigasyon - tam genişlik zemin, içerik 1280 ortalı (slider ile hizalı) */}
      <div className="dvn-header-nav-row" style={{ padding: "12px 32px" }}>
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Logo */}
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
            <Image
              src="/logo.webp"
              alt="DVN Cert Belgelendirme - Bağımsız uygunluk değerlendirme kuruluşu"
              width={96}
              height={64}
              priority
              style={{ height: 64, width: "auto", display: "block" }}
            />
          </Link>

          {/* Desktop Menü */}
          <nav
            className="dvn-desktop-menu"
            style={{
              display: "flex",
              gap: 26,
              fontSize: 14,
              color: "var(--dvn-gri-700)",
              alignItems: "center",
              fontWeight: 500,
            }}
          >
            <Link href="/">Ana Sayfa</Link>

            {/* Neden DVN Cert - açılır menü */}
            <div className="dvn-dd" style={{ position: "relative" }}>
              <Link
                href="/hakkimizda"
                className="dvn-dd-tetik"
                style={{ display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" }}
              >
                Neden DVN Cert
                <svg className="dvn-dd-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none">
                  <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>

              <div className="dvn-dd-menu" style={{ position: "absolute", top: "100%", left: 0, paddingTop: 14, zIndex: 200 }}>
                <div
                  style={{
                    background: "white",
                    borderRadius: 14,
                    padding: 8,
                    minWidth: 256,
                    boxShadow: "0 16px 40px rgba(2,35,152,0.16)",
                    border: "0.5px solid var(--dvn-gri-300)",
                  }}
                >
                  {kurumsalMenu.map((item) => (
                    <Link key={item.href} href={item.href} className="dvn-dd-oge">
                      <span className="dvn-dd-ikon">{item.icon}</span>
                      <span>{item.baslik}</span>
                      <svg className="dvn-dd-ok" width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Hizmetler - açılır menü (Sistem Belgelendirme altında ISO standartları) */}
            <div className="dvn-dd" style={{ position: "relative" }}>
              <Link
                href="/hizmetler"
                className="dvn-dd-tetik"
                style={{ display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" }}
              >
                Hizmetler
                <svg className="dvn-dd-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none">
                  <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>

              {/* Solda Danışmanlık ve konuları (kendi içinde iki sütun), yanında CE mevzuatı ile UKCA/EAC, altında ikinci taraf denetim, sonra uluslararası belgeler, sağda sistem belgelendirme ve eğitimler; uzun liste ekrandan taşmasın diye. */}
              <div className="dvn-dd-menu" style={{ position: "absolute", top: "100%", right: -350, paddingTop: 14, zIndex: 200 }}>
                <div
                  className="dvn-dd-iki-sutun"
                  style={{
                    background: "white",
                    borderRadius: 14,
                    padding: 8,
                    width: "min(1240px, calc(100vw - 80px))",
                    display: "grid",
                    gridTemplateColumns: "1.5fr 1.45fr 0.8fr 1.45fr",
                    gap: 4,
                    boxShadow: "0 16px 40px rgba(2,35,152,0.16)",
                    border: "0.5px solid var(--dvn-gri-300)",
                  }}
                >
                  {[[0], [1, 4], [2], [3, 5]].map((sira) => sira.map((i) => hizmetlerMenu[i])).map((sutun, si) => (
                    <div key={si} className={si !== 2 ? "dvn-dd-sutun-genis" : undefined}>
                      {sutun.map((item) => (
                        <div key={item.href}>
                          <Link href={item.href} className="dvn-dd-oge">
                            <span className="dvn-dd-ikon">
                              <HizmetIkon ad={item.ikon} size={18} />
                            </span>
                            <span>{item.baslik}</span>
                            <svg className="dvn-dd-ok" width="14" height="14" viewBox="0 0 24 24" fill="none">
                              <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </Link>

                          {item.alt.length > 0 && (
                            <div className="dvn-dd-altgrup">
                              {item.alt.map((a) => (
                                <Link key={a.href} href={a.href} className="dvn-dd-alt">
                                  {a.baslik}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Link href="/kariyer">Kariyer</Link>
            <Link href="/duyurular">Duyurular</Link>
            {/* Blog üst menüde yok; footer'da bağlantısı var. */}

            {ekstraOgeler.map((o) => (
              <Link
                key={o.id}
                href={o.href}
                {...(o.yeniSekme ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {o.baslik}
              </Link>
            ))}

            {/* İletişim - açılır menü */}
            <div className="dvn-dd" style={{ position: "relative" }}>
              <Link
                href="/iletisim"
                className="dvn-dd-tetik"
                style={{ display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" }}
              >
                İletişim
                <svg className="dvn-dd-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none">
                  <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>

              <div className="dvn-dd-menu" style={{ position: "absolute", top: "100%", right: 0, paddingTop: 14, zIndex: 200 }}>
                <div
                  style={{
                    background: "white",
                    borderRadius: 14,
                    padding: 8,
                    minWidth: 250,
                    boxShadow: "0 16px 40px rgba(2,35,152,0.16)",
                    border: "0.5px solid var(--dvn-gri-300)",
                  }}
                >
                  {iletisimMenu.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      {...(item.dis ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="dvn-dd-oge"
                    >
                      <span className="dvn-dd-ikon">{item.icon}</span>
                      <span>{item.baslik}</span>
                      <svg className="dvn-dd-ok" width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/basvuru"
              className="dvn-btn-primary dvn-cta"
              style={{ padding: "9px 18px" }}
            >
              Başvuru Yap
            </Link>
          </nav>

          {/* Mobil Hamburger */}
          <button
            className="dvn-mobil-toggle"
            onClick={() => setMobilMenuAcik(!mobilMenuAcik)}
            aria-label="Menüyü aç/kapat"
            style={{
              display: "none",
              background: "var(--dvn-lacivert)",
              color: "white",
              padding: 10,
              borderRadius: "var(--dvn-radius-md)",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              {mobilMenuAcik ? (
                <path d="M6 6l12 12M6 18L18 6" stroke="white" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" stroke="white" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobil Menü */}
      {mobilMenuAcik && (
        <nav
          style={{
            background: "white",
            padding: "16px 32px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            fontSize: 15,
            color: "var(--dvn-gri-700)",
            fontWeight: 500,
            borderBottom: "0.5px solid var(--dvn-gri-300)",
          }}
        >
          <Link href="/" onClick={() => setMobilMenuAcik(false)}>Ana Sayfa</Link>

          {/* Neden DVN Cert - mobil genişleyen alt menü */}
          <div>
            <button
              onClick={() => setKurumsalAcikMobil(!kurumsalAcikMobil)}
              aria-expanded={kurumsalAcikMobil}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                color: "var(--dvn-gri-700)",
                fontSize: 15,
                fontWeight: 500,
                padding: 0,
              }}
            >
              Neden DVN Cert
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                style={{ transform: kurumsalAcikMobil ? "rotate(180deg)" : "none", transition: "transform 0.2s ease" }}
              >
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {kurumsalAcikMobil && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  marginTop: 14,
                  paddingLeft: 14,
                  borderLeft: "2px solid var(--dvn-gri-300)",
                }}
              >
                {kurumsalMenu.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobilMenuAcik(false)}
                    style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 14, color: "var(--dvn-gri-500)" }}
                  >
                    <span style={{ color: "var(--dvn-altin)", display: "inline-flex" }}>{item.icon}</span>
                    {item.baslik}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Hizmetler - mobil genişleyen alt menü */}
          <div>
            <button
              onClick={() => setHizmetlerAcikMobil(!hizmetlerAcikMobil)}
              aria-expanded={hizmetlerAcikMobil}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                color: "var(--dvn-gri-700)",
                fontSize: 15,
                fontWeight: 500,
                padding: 0,
              }}
            >
              Hizmetler
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                style={{ transform: hizmetlerAcikMobil ? "rotate(180deg)" : "none", transition: "transform 0.2s ease" }}
              >
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {hizmetlerAcikMobil && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  marginTop: 14,
                  paddingLeft: 14,
                  borderLeft: "2px solid var(--dvn-gri-300)",
                }}
              >
                {hizmetlerMenu.map((item) => (
                  <div key={item.href} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <Link
                      href={item.href}
                      onClick={() => setMobilMenuAcik(false)}
                      style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 14, color: "var(--dvn-gri-500)" }}
                    >
                      <span style={{ color: "var(--dvn-altin)", display: "inline-flex" }}>
                        <HizmetIkon ad={item.ikon} size={18} />
                      </span>
                      {item.baslik}
                    </Link>
                    {item.alt.map((a) => (
                      <Link
                        key={a.href}
                        href={a.href}
                        onClick={() => setMobilMenuAcik(false)}
                        style={{ fontSize: 13, color: "var(--dvn-gri-500)", paddingLeft: 28 }}
                      >
                        {a.baslik}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link href="/kariyer" onClick={() => setMobilMenuAcik(false)}>Kariyer</Link>
          <Link href="/duyurular" onClick={() => setMobilMenuAcik(false)}>Duyurular</Link>

          {ekstraOgeler.map((o) => (
            <Link
              key={o.id}
              href={o.href}
              {...(o.yeniSekme ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              onClick={() => setMobilMenuAcik(false)}
            >
              {o.baslik}
            </Link>
          ))}

          {/* İletişim - mobil genişleyen alt menü */}
          <div>
            <button
              onClick={() => setIletisimAcikMobil(!iletisimAcikMobil)}
              aria-expanded={iletisimAcikMobil}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                color: "var(--dvn-gri-700)",
                fontSize: 15,
                fontWeight: 500,
                padding: 0,
              }}
            >
              İletişim
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                style={{ transform: iletisimAcikMobil ? "rotate(180deg)" : "none", transition: "transform 0.2s ease" }}
              >
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {iletisimAcikMobil && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  marginTop: 14,
                  paddingLeft: 14,
                  borderLeft: "2px solid var(--dvn-gri-300)",
                }}
              >
                {iletisimMenu.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    {...(item.dis ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    onClick={() => setMobilMenuAcik(false)}
                    style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 14, color: "var(--dvn-gri-500)" }}
                  >
                    <span style={{ color: "var(--dvn-altin)", display: "inline-flex" }}>{item.icon}</span>
                    {item.baslik}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/basvuru"
            onClick={() => setMobilMenuAcik(false)}
            style={{
              background: "var(--dvn-turuncu)",
              color: "white",
              padding: "10px 18px",
              borderRadius: "var(--dvn-radius-md)",
              textAlign: "center",
            }}
          >
            Başvuru Yap
          </Link>
        </nav>
      )}

      <style>{`
        .dvn-header {
          position: sticky;
          top: 0;
          z-index: 100;
          transition: box-shadow 0.3s ease;
        }
        .dvn-header.kaydirildi {
          box-shadow: 0 8px 30px rgba(2, 35, 152, 0.1);
        }
        .dvn-header-nav-row {
          background: rgba(255, 255, 255, 0.82);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-bottom: 1px solid var(--dvn-gri-300);
          transition: background 0.3s ease;
        }
        .dvn-header.kaydirildi .dvn-header-nav-row {
          background: rgba(255, 255, 255, 0.94);
        }

        /* Üst düzey nav linklerine animasyonlu alt çizgi */
        .dvn-desktop-menu > a:not(.dvn-cta),
        .dvn-desktop-menu > .dvn-dd > .dvn-dd-tetik {
          position: relative;
        }
        .dvn-desktop-menu > a:not(.dvn-cta)::after,
        .dvn-desktop-menu > .dvn-dd > .dvn-dd-tetik::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -6px;
          height: 2px;
          border-radius: 2px;
          background: var(--dvn-gradient-turuncu);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.25s ease;
        }
        .dvn-desktop-menu > a:not(.dvn-cta):hover::after,
        .dvn-desktop-menu > .dvn-dd:hover > .dvn-dd-tetik::after {
          transform: scaleX(1);
        }

        @media (max-width: 1100px) {
          .dvn-desktop-menu {
            display: none !important;
          }
          .dvn-mobil-toggle {
            display: block !important;
          }
        }

        /* Açılır menü (dropdown) - sade liste, yumuşak slide-down */
        .dvn-dd-menu {
          opacity: 0;
          visibility: hidden;
          transform: translateY(8px);
          transition: opacity 0.22s ease, transform 0.22s ease, visibility 0.22s;
          pointer-events: none;
        }
        .dvn-dd:hover .dvn-dd-menu,
        .dvn-dd:focus-within .dvn-dd-menu {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
          pointer-events: auto;
        }
        .dvn-dd:hover .dvn-dd-tetik {
          color: var(--dvn-turuncu);
        }
        .dvn-dd-chevron {
          transition: transform 0.22s ease;
        }
        .dvn-dd:hover .dvn-dd-chevron {
          transform: rotate(180deg);
        }

        .dvn-dd-oge {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          border-radius: 9px;
          font-size: 13.5px;
          font-weight: 500;
          color: var(--dvn-gri-700);
          transition: background 0.18s ease, color 0.18s ease;
        }
        .dvn-dd-oge:hover {
          background: var(--dvn-gri-100);
          color: var(--dvn-lacivert);
        }
        .dvn-dd-ikon {
          flex-shrink: 0;
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: var(--dvn-altin-soluk);
          color: var(--dvn-altin);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.18s ease, color 0.18s ease;
        }
        .dvn-dd-oge:hover .dvn-dd-ikon {
          background: var(--dvn-gradient-altin);
          color: white;
        }
        .dvn-dd-ok {
          margin-left: auto;
          color: var(--dvn-gri-300);
          opacity: 0;
          transform: translateX(-4px);
          transition: opacity 0.18s ease, transform 0.18s ease, color 0.18s ease;
        }
        .dvn-dd-oge:hover .dvn-dd-ok {
          opacity: 1;
          transform: translateX(0);
          color: var(--dvn-turuncu);
        }

        /* Açılır menü içindeki alt liste (ör. ISO standartları) */
        .dvn-dd-altgrup {
          display: flex;
          flex-direction: column;
          margin: 2px 0 6px 28px;
          padding-left: 12px;
          border-left: 1.5px solid var(--dvn-gri-300);
        }
        .dvn-dd-sutun-genis .dvn-dd-altgrup {
          display: grid;
          grid-template-columns: 1fr 1fr;
          column-gap: 4px;
        }
        .dvn-dd-iki-sutun .dvn-dd-alt {
          padding-top: 5px !important;
          padding-bottom: 5px !important;
        }
        .dvn-dd-alt {
          padding: 7px 10px;
          border-radius: 7px;
          font-size: 12.5px;
          font-weight: 500;
          color: var(--dvn-gri-500);
          transition: background 0.18s ease, color 0.18s ease;
        }
        .dvn-dd-alt:hover {
          background: var(--dvn-gri-100);
          color: var(--dvn-turuncu);
        }
      `}</style>
    </header>
  );
}

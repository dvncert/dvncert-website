import Link from "next/link";
import Image from "next/image";
import BultenFormu from "./BultenFormu";

export default function Footer() {
  const yil = new Date().getFullYear();

  return (
    <footer>
      <div className="dvn-footer-cta" style={{ background: "var(--dvn-gradient-lacivert)", padding: "38px 32px", position: "relative", overflow: "hidden" }}>
        <div className="dvn-grid-desen" aria-hidden style={{ opacity: 0.5 }} />
        <span className="dvn-glow-orb dvn-glow-orb--altin" aria-hidden style={{ top: -120, right: "12%", width: 300, height: 300, opacity: 0.35 }} />
        <span className="dvn-glow-orb dvn-glow-orb--turuncu" aria-hidden style={{ bottom: -140, left: -40, width: 260, height: 260, opacity: 0.25 }} />
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20, position: "relative", zIndex: 1 }}>
          <div>
            <h2 style={{ color: "white", fontSize: 23, fontWeight: 600, margin: "0 0 6px" }}>
              Danışmanlık, belgelendirme ve denetim için <span className="dvn-altin-vurgu">ücretsiz teklif</span> alın
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: 13.5, margin: 0 }}>Online başvuru sistemimiz ile dakikalar içinde başvurunuzu oluşturun.</p>
          </div>
          <Link href="/basvuru" className="dvn-btn-primary" style={{ padding: "13px 26px", fontSize: 14 }}>
            Hemen başvur →
          </Link>
        </div>
      </div>

      <div className="dvn-footer-alt" style={{ background: "var(--dvn-lacivert-koyu)", padding: "40px 32px 24px", color: "#94a3b8", position: "relative" }}>
        <div className="dvn-footer-grid" style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 32 }}>
          <div>
            <div
              style={{
                background: "white",
                display: "inline-block",
                padding: "10px 14px",
                borderRadius: 8,
                marginBottom: 14,
                boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
              }}
            >
              <Image
                src="/logo.webp"
                alt="DVN Cert Belgelendirme"
                width={105}
                height={70}
                style={{ height: 70, width: "auto", display: "block" }}
              />
            </div>
            <p style={{ fontSize: 12, lineHeight: 1.6, margin: "0 0 14px" }}>Danışmanlık, belgelendirme, denetim ve eğitim hizmetleri.</p>
            <a href="mailto:info@dvncert.com" style={{ fontSize: 11, color: "#94a3b8", display: "block", minHeight: 24, lineHeight: "24px", marginBottom: 4 }}>✉ info@dvncert.com</a>
            <a href="tel:+905300448037" style={{ fontSize: 11, color: "#94a3b8", display: "block", minHeight: 24, lineHeight: "24px", marginBottom: 4 }}>☎ +90 530 044 80 37</a>
            <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>📍 Güzelyalı Mah. Eyüp Sultan Cad. No:32/A Pendik / İstanbul</p>
            <p style={{ fontSize: 11.5, color: "var(--dvn-altin-acik)", fontWeight: 500, margin: "18px 0 0" }}>Bültenimize abone olun</p>
            <p style={{ fontSize: 11, color: "#94a3b8", margin: "2px 0 0" }}>Duyuru ve içeriklerden haberdar olun.</p>
            <BultenFormu />
          </div>

          <div>
            <p style={{ fontSize: 12, color: "var(--dvn-altin-acik)", fontWeight: 500, margin: "0 0 12px" }}>KURUMSAL</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Link href="/hakkimizda" style={{ fontSize: 12, color: "#94a3b8" }}>Hakkımızda</Link>
              <Link href="/kariyer" style={{ fontSize: 12, color: "#94a3b8" }}>Kariyer</Link>
              <Link href="/blog" style={{ fontSize: 12, color: "#94a3b8" }}>Blog</Link>
            </div>
          </div>

          <div>
            <p style={{ fontSize: 12, color: "var(--dvn-altin-acik)", fontWeight: 500, margin: "0 0 12px" }}>HİZMETLER</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Link href="/hizmetler/danismanlik" style={{ fontSize: 12, color: "#94a3b8" }}>Danışmanlık</Link>
              <Link href="/hizmetler/iso-9001-danismanligi" style={{ fontSize: 12, color: "#94a3b8" }}>ISO 9001 Danışmanlığı</Link>
              <Link href="/hizmetler/iso-42001-danismanligi" style={{ fontSize: 12, color: "#94a3b8" }}>Yapay Zekâ Yönetim Sistemi</Link>
              <Link href="/hizmetler/ce-belgesi-danismanligi" style={{ fontSize: 12, color: "#94a3b8" }}>CE Belgesi Danışmanlığı</Link>
              <Link href="/hizmetler/uluslararasi-belgeler" style={{ fontSize: 12, color: "#94a3b8" }}>Uluslararası Belgeler</Link>
              <Link href="/hizmetler/tekstil-belgeleri" style={{ fontSize: 12, color: "#94a3b8" }}>Tekstil Belgeleri</Link>
              <Link href="/hizmetler/iso-9001" style={{ fontSize: 12, color: "#94a3b8" }}>ISO 9001</Link>
              <Link href="/hizmetler/iso-14001" style={{ fontSize: 12, color: "#94a3b8" }}>ISO 14001</Link>
              <Link href="/hizmetler/iso-45001" style={{ fontSize: 12, color: "#94a3b8" }}>ISO 45001</Link>
              <Link href="/hizmetler/iso-50001" style={{ fontSize: 12, color: "#94a3b8" }}>ISO 50001</Link>
              <Link href="/hizmetler/iso-27001" style={{ fontSize: 12, color: "#94a3b8" }}>ISO 27001</Link>
              <Link href="/hizmetler/iso-14064-1-kurumsal-karbon-ayak-izi" style={{ fontSize: 12, color: "#94a3b8" }}>Karbon Ayak İzi</Link>
              <Link href="/hizmetler/iso-14046-su-ayak-izi" style={{ fontSize: 12, color: "#94a3b8" }}>Su Ayak İzi</Link>
              <Link href="/hizmetler/ikinci-taraf-denetim" style={{ fontSize: 12, color: "#94a3b8" }}>İkinci Taraf Denetim</Link>
              <Link href="/hizmetler/tedarikci-denetimi" style={{ fontSize: 12, color: "#94a3b8" }}>Tedarikçi Denetimi</Link>
              <Link href="/hizmetler/sube-denetimi" style={{ fontSize: 12, color: "#94a3b8" }}>Şube Denetimi</Link>
              <Link href="/hizmetler/bayi-denetimi" style={{ fontSize: 12, color: "#94a3b8" }}>Bayi Denetimi</Link>
              <Link href="/egitimler" style={{ fontSize: 12, color: "#94a3b8" }}>Eğitimler</Link>
            </div>
          </div>

          <div>
            <p style={{ fontSize: 12, color: "var(--dvn-altin-acik)", fontWeight: 500, margin: "0 0 12px" }}>İLETİŞİM</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Link href="/iletisim" style={{ fontSize: 12, color: "#94a3b8" }}>Bize Ulaşın</Link>
              <Link href="/basvuru" style={{ fontSize: 12, color: "#94a3b8" }}>Başvuru Yap</Link>
              <Link href="/sertifika-sorgula" style={{ fontSize: 12, color: "#94a3b8" }}>Sertifika Sorgula</Link>
              <Link href="/sikayet-ve-gorusler" style={{ fontSize: 12, color: "#94a3b8" }}>Şikayet ve Görüşler</Link>
              <Link href="/sss" style={{ fontSize: 12, color: "#94a3b8" }}>Sıkça Sorulan Sorular</Link>
            </div>
          </div>
        </div>

        <div style={{ borderTop: "0.5px solid rgba(255,255,255,0.08)", marginTop: 32, paddingTop: 20, maxWidth: 1280, margin: "32px auto 0", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <p style={{ fontSize: 11, color: "#64748b", margin: 0 }}>© {yil} DVN Cert. Tüm hakları saklıdır.</p>
          <div style={{ display: "flex", gap: 16 }}>
            <Link href="/kvkk" style={{ fontSize: 11, color: "#64748b" }}>KVKK</Link>
            <Link href="/cerez-politikasi" style={{ fontSize: 11, color: "#64748b" }}>Çerez Politikası</Link>
            <Link href="/gizlilik" style={{ fontSize: 11, color: "#64748b" }}>Gizlilik</Link>
          </div>
        </div>
      </div>

      <style>{`
        .dvn-footer-alt::before {
          content: "";
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--dvn-altin), var(--dvn-turuncu), transparent);
          background-size: 200% 100%;
          animation: dvn-gradyan-kay 7s linear infinite;
        }
        .dvn-footer-grid > * { min-width: 0; }
        @media (max-width: 900px) {
          .dvn-footer-grid { grid-template-columns: 1fr 1fr !important; gap: 28px 24px !important; }
          .dvn-footer-grid > :first-child { grid-column: 1 / -1; }
        }
        @media (max-width: 520px) {
          .dvn-footer-grid { grid-template-columns: 1fr !important; }
          .dvn-footer-alt { padding: 32px 20px 20px !important; }
        }
        .dvn-footer-alt a {
          transition: color 0.2s ease, transform 0.2s ease;
          width: fit-content;
        }
        .dvn-footer-alt a:hover {
          color: var(--dvn-turuncu-acik) !important;
          transform: translateX(3px);
        }
      `}</style>
    </footer>
  );
}

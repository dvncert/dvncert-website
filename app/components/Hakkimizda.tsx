import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

const kapsamStandartlari = ["ISO 9001", "ISO 14001", "ISO 45001", "ISO 50001", "ISO 27001", "ISO 22000"];

const guclerimiz = [
  "Denetim deneyimine dayanan danışmanlık",
  "Kuruluşa uyarlanmış, sade ve uygulanabilir sistemler",
  "Uzman ve deneyimli denetçi kadrosu",
  "Şeffaf, izlenebilir ve hızlı süreç",
];

export default function Hakkimizda() {
  return (
    <section style={{ background: "white", padding: "60px 32px" }}>
      <div
        className="dvn-hakkimizda-grid"
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1.1fr 0.9fr",
          gap: 48,
          alignItems: "center",
        }}
      >
        {/* Sol kolon: metin + güçler + CTA */}
        <div>
          <p
            style={{
              fontSize: 11,
              color: "var(--dvn-turuncu)",
              fontWeight: 500,
              letterSpacing: "1.5px",
              margin: "0 0 8px",
            }}
          >
            KURUMSAL
          </p>
          <h2
            style={{
              color: "var(--dvn-lacivert)",
              fontSize: 26,
              fontWeight: 500,
              margin: "0 0 16px",
              lineHeight: 1.3,
            }}
          >
            Danışmanlıkta ve denetimde açık kriterler ve{" "}
            <span className="dvn-gradyan-metin--koyu">izlenebilir kayıtlar</span>
          </h2>
          <p
            style={{
              fontSize: 14,
              color: "var(--dvn-gri-500)",
              lineHeight: 1.7,
              margin: "0 0 24px",
            }}
          >
            {siteConfig.aciklamaUzun}
          </p>

          <div className="dvn-rakamlar">
            {siteConfig.rakamlar.map((r) => (
              <div key={r.etiket}>
                <strong>{r.deger}</strong>
                <span>{r.etiket}</span>
              </div>
            ))}
          </div>
          <ul style={{ listStyle: "none", margin: "0 0 28px", padding: 0, display: "grid", gap: 12 }}>
            {guclerimiz.map((g, i) => (
              <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <span
                  style={{
                    flexShrink: 0,
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: "var(--dvn-altin-soluk)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 1,
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 12l5 5L20 7"
                      stroke="var(--dvn-altin)"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span style={{ fontSize: 14, color: "var(--dvn-gri-700)", lineHeight: 1.5 }}>{g}</span>
              </li>
            ))}
          </ul>

          <Link href="/hakkimizda" className="dvn-btn-primary">
            Daha fazla bilgi
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>

        {/* Sağ kolon: fotoğraf + standart rozetleri */}
        <div className="dvn-hakkimizda-foto">
          <Image
            src="/gorseller/ana-sayfa/kurumsal-saha.webp"
            alt="Üretim hatlarının bulunduğu fabrika sahası"
            fill
            sizes="(max-width: 900px) 100vw, 560px"
          />
          <div className="dvn-hakkimizda-foto-metin">
            <h3>Hizmet verdiğimiz başlıca standartlar</h3>
            <ul>
              {kapsamStandartlari.map((standart) => (
                <li key={standart}>{standart}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <style>{`
        .dvn-rakamlar {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          margin: 0 0 24px;
        }
        .dvn-rakamlar div {
          border: 1px solid var(--dvn-gri-300);
          border-radius: 10px;
          padding: 12px 10px;
          text-align: center;
        }
        .dvn-rakamlar strong {
          display: block;
          color: var(--dvn-lacivert);
          font-size: 22px;
          font-weight: 700;
          line-height: 1.2;
        }
        .dvn-rakamlar span {
          display: block;
          color: var(--dvn-gri-500);
          font-size: 12px;
          margin-top: 2px;
        }
        @media (max-width: 560px) {
          .dvn-rakamlar { grid-template-columns: repeat(2, 1fr); }
        }
        .dvn-hakkimizda-foto {
          position: relative;
          overflow: hidden;
          align-self: stretch;
          min-height: 460px;
          border-radius: 18px;
          background: var(--dvn-lacivert);
          box-shadow: 0 18px 50px rgba(2, 35, 152, 0.2);
        }
        .dvn-hakkimizda-foto img { object-fit: cover; }
        .dvn-hakkimizda-foto::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(1, 15, 67, 0) 25%, rgba(1, 15, 67, 0.78) 62%, rgba(1, 15, 67, 0.94) 100%);
        }
        .dvn-hakkimizda-foto-metin { position: absolute; z-index: 1; left: 28px; right: 28px; bottom: 26px; }
        .dvn-hakkimizda-foto-metin h3 { color: #fff; font-size: 18px; font-weight: 600; margin: 0 0 14px; }
        .dvn-hakkimizda-foto-metin ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
        .dvn-hakkimizda-foto-metin li {
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          padding: 6px 13px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.16);
          border: 1px solid rgba(255, 255, 255, 0.34);
        }
        @media (max-width: 900px) {
          .dvn-hakkimizda-grid {
            grid-template-columns: 1fr !important;
            gap: 32px !important;
          }
          .dvn-hakkimizda-foto { min-height: 340px; }
        }
      `}</style>
    </section>
  );
}

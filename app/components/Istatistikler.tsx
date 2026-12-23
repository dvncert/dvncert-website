import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const guvenMaddeleri: { baslik: string; metin: string; ikon: ReactNode; link?: { etiket: string; href: string } }[] = [
  {
    baslik: "Kapsam ve belge beyanları açık yazılır",
    metin: "Süreç, kapsam ve belge beyanları kullanıcıyı yanıltmayacak şekilde ayrıştırılır.",
    ikon: (
      <>
        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z" />
        <path d="M14 3v6h6M8 13h8M8 17h5" />
      </>
    ),
  },
  {
    baslik: "Denetim kanıtları kayıt altındadır",
    metin: "Başvuru, planlama, denetim bulguları ve karar adımları izlenebilir kayıtlarla yürütülür.",
    ikon: (
      <>
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <path d="m9 14 2 2 4-4" />
      </>
    ),
  },
  {
    baslik: "Sertifika durumu doğrulanabilir",
    metin: "Düzenlenen belgelerin güncel durumu çevrim içi sorgulama ekranından kontrol edilebilir.",
    ikon: (
      <>
        <path d="M12 2l8 4v6c0 5.5-3.5 10-8 12-4.5-2-8-6.5-8-12V6l8-4z" />
        <path d="M9 12l2 2 4-4" />
      </>
    ),
    link: { etiket: "Sertifika sorgula", href: "/sertifika-sorgula" },
  },
  {
    baslik: "Başvuru süreci dijitaldir",
    metin: "Başvuru talebi, belge sorgulama ve iletişim adımları tek bir akışta takip edilebilir.",
    ikon: (
      <>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4M9 10l2 2 4-4" />
      </>
    ),
    link: { etiket: "Başvuru yap", href: "/basvuru" },
  },
];

export default function Istatistikler() {
  return (
    <section className="dvn-guven">
      <div className="dvn-guven-ic">
        <div className="dvn-guven-foto">
          <Image
            src="/gorseller/ana-sayfa/calisma-ilkeleri.webp"
            alt="Tesiste tablet üzerinden denetim kaydı tutan görevli"
            fill
            sizes="(max-width: 980px) 100vw, 520px"
          />
          <div className="dvn-guven-foto-metin">
            <p>ÇALIŞMA İLKELERİMİZ</p>
            <h2>Her adımı açık, kayıtlı ve doğrulanabilir</h2>
          </div>
        </div>

        <div className="dvn-guven-grid">
          {guvenMaddeleri.map((madde, i) => (
            <div key={madde.baslik} className="dvn-guven-madde">
              <div className="dvn-guven-ust">
                <span className="dvn-guven-ikon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {madde.ikon}
                  </svg>
                </span>
                <span className="dvn-guven-no" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3>{madde.baslik}</h3>
              <p>{madde.metin}</p>
              {madde.link && <Link href={madde.link.href}>{madde.link.etiket} →</Link>}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .dvn-guven { background: var(--dvn-gri-50); padding: 56px 32px; }
        .dvn-guven-ic {
          max-width: 1280px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 0.8fr 1.2fr;
          gap: 22px;
        }
        .dvn-guven-foto {
          position: relative;
          overflow: hidden;
          border-radius: 18px;
          min-height: 440px;
          background: var(--dvn-lacivert);
          box-shadow: var(--dvn-shadow-md);
        }
        .dvn-guven-foto img { object-fit: cover; object-position: 52% center; }
        .dvn-guven-foto::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(1, 15, 67, 0) 34%, rgba(1, 15, 67, 0.9) 100%);
        }
        .dvn-guven-foto-metin { position: absolute; z-index: 1; left: 30px; right: 30px; bottom: 28px; }
        .dvn-guven-foto-metin p {
          color: var(--dvn-altin-acik);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.4px;
          margin: 0 0 8px;
        }
        .dvn-guven-foto-metin h2 { color: #fff; font-size: 27px; font-weight: 600; line-height: 1.25; margin: 0; }
        .dvn-guven-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
        .dvn-guven-madde {
          display: flex;
          flex-direction: column;
          background: #fff;
          border: 1px solid var(--dvn-gri-300);
          border-radius: 18px;
          padding: 24px;
          box-shadow: var(--dvn-shadow-sm);
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
        }
        .dvn-guven-madde:hover {
          transform: translateY(-4px);
          border-color: rgba(212, 169, 63, 0.5);
          box-shadow: 0 16px 36px rgba(2, 35, 152, 0.12);
        }
        .dvn-guven-ust { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
        .dvn-guven-ikon {
          width: 50px;
          height: 50px;
          border-radius: 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          background: var(--dvn-gradient-lacivert);
        }
        .dvn-guven-madde:hover .dvn-guven-ikon { background: var(--dvn-gradient-turuncu); }
        .dvn-guven-ikon svg { width: 25px; height: 25px; }
        .dvn-guven-no { color: var(--dvn-gri-300); font-size: 30px; font-weight: 800; line-height: 1; }
        .dvn-guven-madde h3 { color: var(--dvn-lacivert); font-size: 17px; font-weight: 600; line-height: 1.35; margin: 0 0 8px; }
        .dvn-guven-madde p { color: var(--dvn-gri-500); font-size: 14px; line-height: 1.6; margin: 0; }
        .dvn-guven-madde a { margin-top: auto; padding-top: 14px; color: var(--dvn-turuncu); font-size: 13.5px; font-weight: 700; text-decoration: none; }
        @media (max-width: 980px) {
          .dvn-guven-ic { grid-template-columns: 1fr; }
          .dvn-guven-foto { min-height: 300px; }
        }
        @media (max-width: 600px) {
          .dvn-guven { padding: 40px 20px; }
          .dvn-guven-grid { grid-template-columns: 1fr; gap: 14px; }
          .dvn-guven-foto { min-height: 240px; }
          .dvn-guven-foto-metin { left: 22px; right: 22px; bottom: 20px; }
          .dvn-guven-foto-metin h2 { font-size: 23px; }
        }
      `}</style>
    </section>
  );
}

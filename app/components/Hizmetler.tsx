import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const ikonlar: Record<string, ReactNode> = {
  danismanlik: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 18h6M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2Z" />
    </svg>
  ),
  belge: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="8" r="6" />
      <path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5" />
    </svg>
  ),
  denetim: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="m9 14 2 2 4-4" />
    </svg>
  ),
  egitim: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M22 10 12 5 2 10l10 5 10-5Z" />
      <path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
      <path d="M22 10v5" />
    </svg>
  ),
};

const hizmetler = [
  {
    ikon: "danismanlik",
    baslik: "Danışmanlık",
    aciklama:
      "Kalite, bilgi güvenliği, enerji ve yapay zekâ yönetim sistemlerinin kurulması, sahada uygulanması ve belgelendirme denetimine hazırlanması.",
    maddeler: ["Ön değerlendirme", "Sistem kurulumu", "Denetime hazırlık"],
    gorsel: "/gorseller/ana-sayfa/danismanlik-toplantisi.webp",
    alt: "Ofiste toplantı masasında yürütülen danışmanlık görüşmesi",
    link: "/hizmetler/danismanlik",
  },
  {
    ikon: "belge",
    baslik: "Belgelendirme",
    aciklama:
      "ISO 9001, 14001, 45001 ve 27001 başta olmak üzere yönetim sistemleri için başvuru, denetim planlama ve belge durumu süreçleri.",
    maddeler: ["Kapsam teyidi", "Aşama 1 / Aşama 2", "Belge durumu takibi"],
    gorsel: "/gorseller/ana-sayfa/belgelendirme-denetimi.webp",
    alt: "Üretim tesisinde elinde dosyayla ekipmanı inceleyen kişi",
    link: "/hizmetler/sistem-belgelendirme",
  },
  {
    ikon: "denetim",
    baslik: "Tedarikçi, Şube ve Bayi Denetimleri",
    aciklama:
      "Tedarikçi, şube ve bayi ağınızda kurumunuza özel kontrol kriterleriyle bağımsız ikinci taraf denetim.",
    maddeler: ["Tedarikçi riski", "Şube ve bayi uyumu", "Puanlı raporlama"],
    gorsel: "/gorseller/ana-sayfa/denetim.webp",
    alt: "Mağazada tablet ile şube denetimi yapan denetçi",
    link: "/hizmetler/ikinci-taraf-denetim",
  },
  {
    ikon: "egitim",
    baslik: "Eğitim Hizmetleri",
    aciklama:
      "Yönetim sistemi, iç denetçi ve uygulama eğitimleriyle ekiplerin standart gerekliliklerini sahada yorumlaması.",
    maddeler: ["İç denetçi", "Uygulama eğitimi", "Kuruma özel içerik"],
    gorsel: "/gorseller/ana-sayfa/egitim.webp",
    alt: "Toplantı odasında ekran önünde eğitim veren eğitmen",
    link: "/egitimler",
  },
];

export default function Hizmetler() {
  return (
    <section style={{ background: "white", padding: "64px 32px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div className="dvn-hizmet-baslik">
          <span className="dvn-bolum-etiket">HİZMETLERİMİZ</span>
          <h2>Danışmanlık, belgelendirme, denetim ve eğitim</h2>
          <p>Yönetim sisteminizin kurulmasından tedarik zincirinizin denetimine kadar her hizmette hedef; kapsamı netleştirmek, kanıtı kayıt altına almak ve sonucu anlaşılır raporlamaktır.</p>
        </div>

        <div className="dvn-hizmet-grid-yeni">
          {hizmetler.map((h) => (
            <Link key={h.link} href={h.link} className="dvn-hizmet-kart-yeni">
              <div className="dvn-hizmet-foto">
                <Image src={h.gorsel} alt={h.alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1180px) 50vw, 310px" />
              </div>
              <div className="dvn-hizmet-govde">
                <div className="dvn-hizmet-ikon">{ikonlar[h.ikon]}</div>
                <h3>{h.baslik}</h3>
                <p>{h.aciklama}</p>
                <ul>
                  {h.maddeler.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
                <span className="dvn-hizmet-detay">Detayları gör →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <style>{`
        .dvn-hizmet-baslik {
          max-width: 720px;
          margin-bottom: 34px;
        }
        .dvn-hizmet-baslik h2 {
          color: var(--dvn-lacivert);
          font-size: 28px;
          font-weight: 600;
          line-height: 1.25;
          margin: 0 0 10px;
        }
        .dvn-hizmet-baslik p {
          color: var(--dvn-gri-500);
          font-size: 14.5px;
          line-height: 1.7;
          margin: 0;
        }
        .dvn-hizmet-grid-yeni { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
        .dvn-hizmet-kart-yeni {
          display: flex;
          flex-direction: column;
          overflow: hidden;
          color: inherit;
          background: white;
          border: 1px solid var(--dvn-gri-300);
          border-radius: 18px;
          box-shadow: var(--dvn-shadow-md);
          text-decoration: none;
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
        }
        .dvn-hizmet-kart-yeni:hover {
          color: inherit;
          transform: translateY(-6px);
          border-color: rgba(212, 169, 63, 0.5);
          box-shadow: 0 20px 44px rgba(2, 35, 152, 0.14);
        }
        .dvn-hizmet-foto { position: relative; overflow: hidden; aspect-ratio: 16 / 11; background: var(--dvn-gri-200); }
        .dvn-hizmet-foto img { object-fit: cover; transition: transform 0.6s ease; }
        .dvn-hizmet-kart-yeni:hover .dvn-hizmet-foto img { transform: scale(1.05); }
        .dvn-hizmet-govde { position: relative; flex: 1; display: flex; flex-direction: column; padding: 42px 24px 24px; }
        .dvn-hizmet-ikon {
          position: absolute;
          top: -28px;
          left: 22px;
          width: 56px;
          height: 56px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 3px solid #fff;
          border-radius: 16px;
          background: var(--dvn-gradient-lacivert);
          color: #fff;
        }
        .dvn-hizmet-ikon svg { width: 27px; height: 27px; }
        .dvn-hizmet-kart-yeni:hover .dvn-hizmet-ikon { background: var(--dvn-gradient-turuncu); }
        .dvn-hizmet-kart-yeni h3 { color: var(--dvn-lacivert); font-size: 20px; font-weight: 600; line-height: 1.25; margin: 0 0 10px; }
        .dvn-hizmet-kart-yeni p { color: var(--dvn-gri-500); font-size: 14px; line-height: 1.6; margin: 0 0 16px; }
        .dvn-hizmet-kart-yeni ul { list-style: none; padding: 0; margin: auto 0 18px; display: flex; flex-wrap: wrap; gap: 6px; }
        .dvn-hizmet-kart-yeni li {
          color: var(--dvn-lacivert);
          background: var(--dvn-gri-50);
          border: 1px solid var(--dvn-gri-200);
          border-radius: 999px;
          font-size: 12.5px;
          padding: 4px 11px;
        }
        .dvn-hizmet-detay { color: var(--dvn-turuncu); font-size: 13.5px; font-weight: 700; }
        @media (max-width: 1180px) { .dvn-hizmet-grid-yeni { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 700px) { .dvn-hizmet-grid-yeni { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}

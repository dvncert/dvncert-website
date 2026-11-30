import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site-config";
import type { Kirinti } from "./SayfaBaslik";

type Adim = { baslik: string; aciklama: string };
type Baglanti = { baslik: string; href: string };

/**
 * Hizmet detay sayfalarının ilk ekranı (SayfaBaslik + KapakGorsel yerine).
 *
 * Sol: başlık, açıklama, iki çağrı (teklif / süreç) ve kurumsal rakamlar.
 * Sağ: hizmetin adımlarını sırayla vurgulayan animasyonlu "denetim akışı"
 * kartı; adım yoksa kapsamdaki standartların bağlantı listesi.
 *
 * Animasyon yalnızca CSS'tir (istemci JS'i yok); tüm metin HTML'de durur, bu
 * yüzden arama motorları ve yapay zekâ tarayıcıları için okunabilir kalır.
 * prefers-reduced-motion açıkken animasyon kapanır, ilk adım vurgulu kalır.
 */
export default function HizmetHero({
  etiket,
  baslik,
  aciklama,
  kirintilar,
  gorsel,
  adimlar = [],
  baglantilar = [],
  platformOzellikleri = [],
  kartBaslik = "Süreç akışı",
  surecHref = "#surec",
  surecEtiket = "Süreci inceleyin",
  cta,
  kart,
}: {
  etiket?: string;
  baslik: string;
  aciklama: string;
  kirintilar: Kirinti[];
  gorsel?: string;
  adimlar?: Adim[];
  baglantilar?: Baglanti[];
  /** DBYS özellik başlıkları — kartın altında rozet olarak gösterilir. */
  platformOzellikleri?: string[];
  /** Animasyonlu kartın başlığı, ör. "Denetim akışı" */
  kartBaslik?: string;
  /** "Süreci inceleyin" butonunun hedefi (sayfadaki süreç bölümünün id'si) */
  surecHref?: string;
  surecEtiket?: string;
  /** Birincil çağrı (varsayılan: "Teklif İsteyin" → /iletisim) */
  cta?: ReactNode;
  /** Sağdaki kartın yerine gösterilecek özel içerik */
  kart?: ReactNode;
}) {
  const tumKirintilar: Kirinti[] = [{ etiket: "Ana Sayfa", href: "/" }, ...kirintilar];
  const adimSuresi = 2.4; // saniye
  const dongu = adimlar.length * adimSuresi;
  const rakamlar = siteConfig.rakamlar.slice(0, 3);
  // Adım sayısına göre vurgu dilimi: her adım döngünün 1/N'inde yanar.
  const dilim = 100 / Math.max(adimlar.length, 1);
  const yuzde = (x: number) => `${Math.min(x, 99.9).toFixed(2)}%`;
  const [acil, tut, son] = [yuzde(dilim * 0.16), yuzde(dilim * 0.8), yuzde(dilim * 1.04)];

  return (
    <section className="dvn-hh">
      {gorsel && (
        <Image src={gorsel} alt="" fill priority sizes="100vw" className="dvn-hh-foto" aria-hidden />
      )}
      <div className="dvn-hh-ortu" aria-hidden />
      <div className="dvn-grid-desen" aria-hidden style={{ opacity: 0.45 }} />
      <span className="dvn-glow-orb dvn-glow-orb--turuncu" aria-hidden style={{ bottom: -180, left: "8%", width: 320, height: 320, opacity: 0.25 }} />

      <div className="dvn-hh-ic">
        {/* SOL */}
        <div className="dvn-hh-sol">
          <nav aria-label="Sayfa konumu" className="dvn-hh-kirinti">
            {tumKirintilar.map((k, i) => {
              const sonuncu = i === tumKirintilar.length - 1;
              return (
                <span key={i}>
                  {k.href && !sonuncu ? <Link href={k.href}>{k.etiket}</Link> : <span aria-current={sonuncu ? "page" : undefined}>{k.etiket}</span>}
                  {!sonuncu && <span aria-hidden className="dvn-hh-ayrac">/</span>}
                </span>
              );
            })}
          </nav>

          {etiket && <p className="dvn-hh-etiket">{etiket}</p>}
          <h1 className="dvn-hh-baslik">{baslik}</h1>
          <p className="dvn-hh-aciklama">{aciklama}</p>

          <div className="dvn-hh-cta">
            {cta ?? (
            <Link href="/iletisim" className="dvn-btn-primary dvn-hh-btn">
              Teklif İsteyin
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            )}
            {(adimlar.length > 0 || kart) && (
              <a href={surecHref} className="dvn-hh-btn-ikincil">
                {surecEtiket}
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            )}
          </div>

          <dl className="dvn-hh-rakamlar">
            {rakamlar.map((r) => (
              <div key={r.etiket}>
                <dt>{r.etiket}</dt>
                <dd>{r.deger}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* SAĞ — animasyonlu kart */}
        {kart ? (
          <div className="dvn-hh-kart">{kart}</div>
        ) : (adimlar.length > 0 || baglantilar.length > 0) && (
          <div className="dvn-hh-kart">
            {adimlar.length > 0 ? (
              <>
                <div className="dvn-hh-kart-ust">
                  <span>{kartBaslik}</span>
                  <span className="dvn-hh-canli" aria-hidden>
                    <i /> adım adım
                  </span>
                </div>
                <div className="dvn-hh-adim-kap" style={{ ["--dongu" as string]: `${dongu}s` }}>
                <span className="dvn-hh-hat" aria-hidden>
                  <span />
                </span>
                <ol className="dvn-hh-adimlar">
                  {adimlar.map((a, i) => (
                    <li key={a.baslik} style={{ animationDelay: `${i * adimSuresi}s` }}>
                      <span className="dvn-hh-no" style={{ animationDelay: `${i * adimSuresi}s` }}>
                        {i + 1}
                      </span>
                      <span>
                        <strong>{a.baslik}</strong>
                        <small>{a.aciklama}</small>
                      </span>
                    </li>
                  ))}
                </ol>
                </div>
                {platformOzellikleri.length > 0 && (
                  <div className="dvn-hh-dbys">
                    <span className="dvn-hh-dbys-etiket">DBYS ile online</span>
                    <ul>
                      {platformOzellikleri.slice(0, 3).map((o) => (
                        <li key={o}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                            <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          {o}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="dvn-hh-kart-ust">
                  <span>Kapsamdaki standartlar</span>
                </div>
                <ul className="dvn-hh-baglantilar">
                  {baglantilar.map((b, i) => (
                    <li key={b.href} style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
                      <Link href={b.href}>
                        {b.baslik}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                          <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>

      <style>{`
        .dvn-hh {
          position: relative;
          overflow: hidden;
          background: var(--dvn-gradient-lacivert);
          padding: 44px 32px 56px;
          color: #fff;
        }
        .dvn-hh-foto { object-fit: cover; opacity: 0.22; }
        .dvn-hh-ortu {
          position: absolute; inset: 0;
          background: linear-gradient(100deg, rgba(1,26,112,0.97) 0%, rgba(2,35,152,0.9) 48%, rgba(2,35,152,0.72) 100%);
        }
        .dvn-hh-ic {
          position: relative; z-index: 1;
          max-width: 1280px; margin: 0 auto;
          display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
          gap: 56px; align-items: center;
        }
        .dvn-hh-kirinti { display: flex; flex-wrap: wrap; gap: 8px; font-size: 12.5px; color: #aab4c3; margin-bottom: 18px; }
        .dvn-hh-kirinti a { color: #aab4c3; }
        .dvn-hh-kirinti a:hover { color: var(--dvn-turuncu-acik); }
        .dvn-hh-kirinti [aria-current] { color: var(--dvn-altin-acik); }
        .dvn-hh-ayrac { margin-left: 8px; color: #5b6b85; }
        .dvn-hh-etiket { font-size: 11.5px; color: var(--dvn-turuncu-acik); font-weight: 600; letter-spacing: 1.6px; text-transform: uppercase; margin: 0 0 10px; }
        .dvn-hh-baslik { font-size: 40px; font-weight: 600; line-height: 1.15; margin: 0 0 16px; color: #fff; letter-spacing: -0.5px; }
        .dvn-hh-aciklama { font-size: 16.5px; line-height: 1.7; color: #d5dcea; margin: 0 0 28px; max-width: 600px; }
        .dvn-hh-cta { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 34px; }
        .dvn-hh-btn { padding: 13px 24px !important; font-size: 14.5px !important; }
        .dvn-hh-btn-ikincil {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 13px 22px; font-size: 14.5px; font-weight: 500; color: #fff;
          border: 1px solid rgba(255,255,255,0.35); border-radius: var(--dvn-radius-md);
          background: rgba(255,255,255,0.06);
        }
        .dvn-hh-btn-ikincil:hover { color: #fff; background: rgba(255,255,255,0.14); }
        .dvn-hh-btn-ikincil svg { animation: dvn-hh-zipla 1.8s ease-in-out infinite; }
        .dvn-hh-rakamlar { display: flex; gap: 0; margin: 0; padding-top: 22px; border-top: 1px solid rgba(255,255,255,0.14); max-width: 560px; }
        .dvn-hh-rakamlar > div { flex: 1; display: flex; flex-direction: column-reverse; padding-right: 16px; }
        .dvn-hh-rakamlar > div + div { padding-left: 18px; border-left: 1px solid rgba(255,255,255,0.14); }
        .dvn-hh-rakamlar dd { margin: 0; font-size: 27px; font-weight: 700; color: var(--dvn-altin-acik); line-height: 1.1; }
        .dvn-hh-rakamlar dt { font-size: 12.5px; color: #b9c3d4; margin-top: 4px; }

        .dvn-hh-kart {
          background: rgba(255,255,255,0.97); color: var(--dvn-gri-700);
          border-radius: 18px; padding: 22px 22px 18px;
          box-shadow: 0 30px 70px rgba(1,15,70,0.45);
          animation: dvn-hh-gir 0.7s cubic-bezier(.2,.7,.2,1) both;
        }
        .dvn-hh-kart-ust { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; font-size: 13px; font-weight: 700; color: var(--dvn-lacivert); letter-spacing: 0.3px; }
        .dvn-hh-canli { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 500; color: var(--dvn-gri-500); }
        .dvn-hh-canli i { width: 7px; height: 7px; border-radius: 50%; background: #16a34a; animation: dvn-hh-nabiz 1.6s ease-out infinite; }

        .dvn-hh-adim-kap { position: relative; }
        .dvn-hh-adimlar { list-style: none; margin: 0; padding: 0; position: relative; }
        .dvn-hh-hat { position: absolute; left: 17px; top: 18px; bottom: 18px; width: 2px; background: var(--dvn-gri-200); border-radius: 2px; overflow: hidden; }
        .dvn-hh-hat span { position: absolute; inset: 0; background: var(--dvn-gradient-turuncu); transform-origin: top; animation: dvn-hh-dolum var(--dongu) linear infinite; }
        .dvn-hh-adimlar li {
          position: relative; display: flex; gap: 14px; align-items: flex-start;
          padding: 10px 12px 10px 0; border-radius: 12px;
          animation: dvn-hh-vurgu var(--dongu) ease-in-out infinite both;
        }
        .dvn-hh-no {
          flex: 0 0 auto; width: 36px; height: 36px; border-radius: 50%;
          display: inline-flex; align-items: center; justify-content: center;
          font-size: 14px; font-weight: 700; position: relative; z-index: 1;
          background: #fff; color: var(--dvn-lacivert); border: 2px solid var(--dvn-gri-300);
          animation: dvn-hh-no var(--dongu) ease-in-out infinite both;
        }
        .dvn-hh-adimlar strong { display: block; font-size: 14.5px; color: var(--dvn-lacivert); margin: 1px 0 2px; }
        .dvn-hh-adimlar small { display: block; font-size: 12.5px; line-height: 1.5; color: var(--dvn-gri-500); }

        .dvn-hh-dbys { margin-top: 12px; padding-top: 14px; border-top: 1px dashed var(--dvn-gri-300); }
        .dvn-hh-dbys-etiket { display: inline-block; font-size: 10.5px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: var(--dvn-turuncu-koyu); margin-bottom: 8px; }
        .dvn-hh-dbys ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
        .dvn-hh-dbys li { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--dvn-lacivert); background: var(--dvn-gri-50); border: 1px solid var(--dvn-gri-200); border-radius: 999px; padding: 4px 10px; }
        .dvn-hh-dbys li svg { color: #16a34a; }

        .dvn-hh-baglantilar { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
        .dvn-hh-baglantilar li { animation: dvn-hh-gir 0.5s ease both; }
        .dvn-hh-baglantilar a { display: flex; justify-content: space-between; align-items: center; padding: 13px 14px; border-radius: 10px; background: var(--dvn-gri-50); border: 1px solid var(--dvn-gri-200); color: var(--dvn-lacivert); font-size: 14px; font-weight: 600; }
        .dvn-hh-baglantilar a:hover { border-color: var(--dvn-turuncu); color: var(--dvn-lacivert); transform: translateX(3px); }

        @keyframes dvn-hh-gir { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes dvn-hh-zipla { 0%,100% { transform: translateY(0); } 50% { transform: translateY(3px); } }
        @keyframes dvn-hh-nabiz { 0% { box-shadow: 0 0 0 0 rgba(22,163,74,0.5); } 100% { box-shadow: 0 0 0 8px rgba(22,163,74,0); } }
        @keyframes dvn-hh-dolum { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        /* Her adım döngünün kendi diliminde (1/N) vurgulanır; gecikme li başına verilir. */
        @keyframes dvn-hh-vurgu {
          0% { background: transparent; }
          ${acil}, ${tut} { background: var(--dvn-turuncu-soluk); }
          ${son}, 100% { background: transparent; }
        }
        @keyframes dvn-hh-no {
          0% { background: #fff; color: var(--dvn-lacivert); border-color: var(--dvn-gri-300); transform: scale(1); }
          ${acil}, ${tut} { background: var(--dvn-turuncu-koyu); color: #fff; border-color: var(--dvn-turuncu-koyu); transform: scale(1.08); }
          ${son}, 100% { background: #fff; color: var(--dvn-lacivert); border-color: var(--dvn-gri-300); transform: scale(1); }
        }

        @media (max-width: 980px) {
          .dvn-hh-ic { grid-template-columns: 1fr; gap: 32px; }
          .dvn-hh-baslik { font-size: 32px; }
        }
        @media (max-width: 560px) {
          .dvn-hh { padding: 32px 18px 40px; }
          .dvn-hh-baslik { font-size: 27px; }
          .dvn-hh-aciklama { font-size: 15px; }
          .dvn-hh-rakamlar dd { font-size: 22px; }
          .dvn-hh-btn-ikincil { width: 100%; justify-content: center; }
        }
        @media (prefers-reduced-motion: reduce) {
          .dvn-hh *, .dvn-hh *::before { animation: none !important; }
          .dvn-hh-hat span { transform: none; }
          .dvn-hh-adimlar li:first-of-type { background: var(--dvn-turuncu-soluk); }
        }
      `}</style>
    </section>
  );
}

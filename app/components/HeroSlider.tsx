"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type Slayt = {
  eyebrow: string;
  baslikBas: string;
  baslikVurgu: string;
  baslikSon: string;
  aciklama: string;
  gorsel: string;
  /** Fotoğrafta kişinin/konunun kadrajda kalması için object-position */
  konum: string;
  cta: { etiket: string; href: string; disHref?: boolean };
};

const slaytlar: Slayt[] = [
  {
    eyebrow: "ISO danışmanlığı, belgelendirme, denetim ve eğitim",
    baslikBas: "Yönetim sisteminizi ",
    baslikVurgu: "sahada çalışan",
    baslikSon: " bir düzene kavuşturun",
    aciklama:
      "ISO 9001 başta olmak üzere yönetim sistemlerinin kurulması, uygulanması ve belgelendirme denetimine hazırlanması için danışmanlık ve eğitim desteği veriyoruz.",
    gorsel: "/gorseller/hizmetler/sistem-belgelendirme.webp",
    konum: "center 30%",
    cta: { etiket: "Danışmanlık hizmetini incele", href: "/hizmetler/danismanlik" },
  },
  {
    eyebrow: "Tedarikçi ve şube denetimleri",
    baslikBas: "Tedarikçi ve şube ağınızı ",
    baslikVurgu: "bağımsız bir gözle",
    baslikSon: " değerlendirin",
    aciklama:
      "Tedarikçi, şube ve operasyon denetimlerinde kurumunuza özel kontrol kriterleriyle saha değerlendirmesi yapar; riskleri kanıta dayalı raporlarız.",
    gorsel: "/gorseller/hizmetler/tedarikci-denetimi.webp",
    konum: "center 35%",
    cta: { etiket: "Denetim hizmetini incele", href: "/hizmetler/tedarikci-denetimi" },
  },
  {
    eyebrow: "Eğitim hizmetleri",
    baslikBas: "Ekiplerinizi standartları ",
    baslikVurgu: "sahada uygulayacak",
    baslikSon: " yetkinliğe taşıyın",
    aciklama:
      "Yönetim sistemi, iç denetçi ve uygulama eğitimleriyle ekiplerinizin standart gerekliliklerini sahada doğru yorumlamasını sağlarız.",
    gorsel: "/gorseller/blog/ic-denetci-ic-tetkikci-egitimi-nedir.webp",
    konum: "0% 30%",
    cta: { etiket: "Eğitimleri görüntüle", href: "/egitimler" },
  },
];

const GECIS_MS = 7000;

export default function HeroSlider() {
  const [aktif, setAktif] = useState(0);
  const zamanlayici = useRef<ReturnType<typeof setInterval> | null>(null);

  const durdur = useCallback(() => {
    if (zamanlayici.current) clearInterval(zamanlayici.current);
  }, []);

  const baslat = useCallback(() => {
    durdur();
    zamanlayici.current = setInterval(() => {
      setAktif((o) => (o + 1) % slaytlar.length);
    }, GECIS_MS);
  }, [durdur]);

  useEffect(() => {
    baslat();
    return durdur;
  }, [baslat, durdur]);

  const git = useCallback(
    (i: number) => {
      setAktif((i + slaytlar.length) % slaytlar.length);
      baslat();
    },
    [baslat]
  );

  const s = slaytlar[aktif];

  return (
    <>
      <section
        className="dvn-hero-yeni"
        onMouseEnter={durdur}
        onMouseLeave={baslat}
        aria-roledescription="carousel"
        aria-label="DVN Cert hizmet tanıtımı"
      >
        {slaytlar.map((sl, i) => (
          <Image
            key={sl.gorsel}
            src={sl.gorsel}
            alt=""
            fill
            sizes="100vw"
            className={`dvn-hero-gorsel${i === aktif ? " aktif" : ""}`}
            style={{ objectPosition: sl.konum }}
            // Yalnızca ilk slayt LCP görselidir; diğerleri düşük öncelikle yüklenir.
            {...(i === 0 ? { fetchPriority: "high" as const, loading: "eager" as const } : { fetchPriority: "low" as const })}
          />
        ))}
        <div className="dvn-hero-kaplama" />
        <div className="dvn-grid-desen" aria-hidden />
        <span className="dvn-glow-orb dvn-glow-orb--altin dvn-hero-orb-1" aria-hidden />
        <span className="dvn-glow-orb dvn-glow-orb--turuncu dvn-hero-orb-2" aria-hidden />
        <span className="dvn-glow-orb dvn-glow-orb--lacivert dvn-hero-orb-3" aria-hidden />

        <div className="dvn-hero-icerik">
          <div
            className="dvn-hero-metin"
            key={aktif}
            aria-live="polite"
            aria-roledescription="slide"
            aria-label={`${aktif + 1} / ${slaytlar.length}`}
          >
            <p className="dvn-hero-eyebrow">{s.eyebrow}</p>
            <h1>
              {s.baslikBas}
              <span className="dvn-vurgu">{s.baslikVurgu}</span>
              {s.baslikSon}
            </h1>
            <p className="dvn-hero-aciklama">{s.aciklama}</p>

            <div className="dvn-hero-aksiyonlar">
              {s.cta.disHref ? (
                <Link
                  href={s.cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dvn-btn-primary"
                >
                  {s.cta.etiket}
                </Link>
              ) : (
                <Link href={s.cta.href} className="dvn-btn-primary">
                  {s.cta.etiket}
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="dvn-hero-nav" role="group" aria-label="Slayt gezinme">
          <button
            type="button"
            className="dvn-hero-ok"
            onClick={() => git(aktif - 1)}
            aria-label="Önceki slayt"
          >
            ‹
          </button>
          <div className="dvn-hero-noktalar">
            {slaytlar.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`dvn-hero-nokta${i === aktif ? " aktif" : ""}`}
                onClick={() => git(i)}
                aria-label={`${i + 1}. slayda git`}
                aria-current={i === aktif}
              />
            ))}
          </div>
          <button
            type="button"
            className="dvn-hero-ok"
            onClick={() => git(aktif + 1)}
            aria-label="Sonraki slayt"
          >
            ›
          </button>
        </div>
      </section>

      <div className="dvn-hero-serit">
        <span>Tarafsızlık</span>
        <span>İzlenebilir kayıt</span>
        <span>Yetkin denetçi havuzu</span>
        <span>Online başvuru</span>
      </div>
    </>
  );
}

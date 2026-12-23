import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HizmetHero from "../../components/HizmetHero";
import HizmetIkon from "../../components/HizmetIkon";
import IcerikMetin from "../../components/IcerikMetin";
import IlgiliYazilar from "../../components/IlgiliYazilar";
import { dogrulamaSluglari } from "@/lib/hizmetler-belgelendirme";
import { hizmetler, hizmetGetir, HIZMET_TABAN_GUNCELLEME } from "@/lib/hizmetler";
import { hizmetIcerikGetirDB, sayfaKapakGetir } from "@/lib/sayfa-icerigi";
import { sayfaMetadataUret } from "@/lib/seo-yardimci";
import { siteConfig } from "@/lib/site-config";
import { serviceSchema, webPageSchema, breadcrumbSchema, faqSchema, schemaScript } from "@/lib/seo-schemas";

type Params = { params: Promise<{ slug: string }> };

// Bu ISO standartlarının kendi statik sayfaları var (app/hizmetler/<slug>/page.tsx).
const statikIsoSayfalari = ["iso-9001", "iso-14001", "iso-45001", "iso-50001"];

export function generateStaticParams() {
  return hizmetler
    .filter((h) => !statikIsoSayfalari.includes(h.slug))
    .map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const hizmet = hizmetGetir(slug);
  if (!hizmet) return { title: "Hizmet bulunamadı" };

  return sayfaMetadataUret({
    yol: `/hizmetler/${hizmet.slug}`,
    title: hizmet.seoTitle ?? hizmet.baslik,
    description: hizmet.seoAciklama ?? hizmet.kisaAciklama,
  });
}

export default async function HizmetDetaySayfasi({ params }: Params) {
  const { slug } = await params;
  const [hizmet, kapakSrc] = await Promise.all([hizmetIcerikGetirDB(slug), sayfaKapakGetir(`/hizmetler/${slug}`)]);
  if (!hizmet) notFound();

  const altStandartlar = (hizmet.altStandartlar ?? [])
    .map((s) => hizmetGetir(s))
    .filter((h): h is NonNullable<typeof h> => Boolean(h));

  const guncellenme = hizmet.guncellenme ?? HIZMET_TABAN_GUNCELLEME;

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={schemaScript(
          serviceSchema({
            ad: hizmet.baslik,
            aciklama: hizmet.kisaAciklama,
            url: `/hizmetler/${hizmet.slug}`,
            hizmetTipi: hizmet.kategori,
            alternatifAdlar: hizmet.alternatifAdlar,
            hedefKitle: hizmet.hedefKitle,
            altHizmetler: hizmet.altKartlar?.kartlar.map((k) => ({ ad: k.baslik, url: k.href, aciklama: k.aciklama })),
          })
        )}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={schemaScript(
          webPageSchema({
            baslik: hizmet.seoTitle ?? hizmet.baslik,
            aciklama: hizmet.seoAciklama ?? hizmet.kisaAciklama,
            url: `/hizmetler/${hizmet.slug}`,
            guncellenme: guncellenme,
            konuId: `${siteConfig.url}/hizmetler/${hizmet.slug}#service`,
          })
        )}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={schemaScript(
          breadcrumbSchema([
            { ad: "Ana Sayfa", url: "/" },
            { ad: "Hizmetler", url: "/hizmetler" },
            { ad: hizmet.baslik, url: `/hizmetler/${hizmet.slug}` },
          ])
        )}
      />
      {hizmet.sss && hizmet.sss.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={schemaScript(faqSchema(hizmet.sss))}
        />
      )}

      <HizmetHero
        etiket={hizmet.kod ?? hizmet.kategori}
        baslik={hizmet.baslik}
        aciklama={hizmet.kisaAciklama}
        kirintilar={[{ etiket: "Hizmetler", href: "/hizmetler" }, { etiket: hizmet.baslik }]}
        gorsel={kapakSrc ?? hizmet.gorsel}
        adimlar={hizmet.surec}
        baglantilar={altStandartlar.map((s) => ({ baslik: s.baslik, href: `/hizmetler/${s.slug}` }))}
        platformOzellikleri={hizmet.platform?.ozellikler.map((o) => o.baslik)}
        kartBaslik={dogrulamaSluglari.includes(slug) ? "Doğrulama akışı" : hizmet.kategori === "Sistem Belgelendirme" ? "Belgelendirme akışı" : hizmet.kategori === "Danışmanlık" ? "Danışmanlık akışı" : hizmet.kategori === "Ürün Belgelendirme" ? "Uygunluk süreci akışı" : hizmet.kategori === "Uluslararası Belgeler" ? "Hazırlık süreci akışı" : "Denetim akışı"}
      />

      {/* Giriş */}
      <section style={{ background: "white", padding: "60px 32px" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          {/* Güncelleme tarihi yalnızca şemada (WebPage dateModified); sayfada gösterilmez. */}
          <IcerikMetin metin={hizmet.giris} paragrafStil={{ margin: "0 0 18px" }} />
        </div>
      </section>

      {/* Alt hizmet / konu kartları (merkez sayfalar) */}
      {hizmet.altKartlar && (
        <section style={{ background: "white", padding: "0 32px 60px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ marginBottom: 30 }}>
              <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
                {hizmet.altKartlar.etiket}
              </p>
              <h2 style={{ color: "var(--dvn-lacivert)", fontSize: 25, fontWeight: 500, margin: 0, lineHeight: 1.3 }}>
                {hizmet.altKartlar.baslik}
              </h2>
              {hizmet.altKartlar.aciklama && (
                <p style={{ fontSize: 15, color: "var(--dvn-gri-700)", lineHeight: 1.7, margin: "10px 0 0", maxWidth: 820 }}>
                  {hizmet.altKartlar.aciklama}
                </p>
              )}
            </div>
            <div className="dvn-altkart-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
              {hizmet.altKartlar.kartlar.map((k) => (
                <Link
                  key={k.href}
                  href={k.href}
                  className="dvn-std-kart"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    background: "var(--dvn-gri-50)",
                    borderRadius: 14,
                    padding: "24px 22px",
                    border: "0.5px solid var(--dvn-gri-300)",
                    borderLeft: "3px solid var(--dvn-turuncu)",
                    textDecoration: "none",
                    color: "inherit",
                    transition: "all 0.3s ease",
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 11,
                      background: "var(--dvn-altin-soluk)",
                      color: "var(--dvn-altin)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <HizmetIkon ad={k.ikon ?? "denetim"} size={22} />
                  </div>
                  <h3 style={{ color: "var(--dvn-lacivert)", fontSize: 16, fontWeight: 600, margin: 0, lineHeight: 1.3 }}>{k.baslik}</h3>
                  <p style={{ fontSize: 13, color: "var(--dvn-gri-500)", lineHeight: 1.6, margin: 0 }}>{k.aciklama}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Karşılaştırma tablosu */}
      {hizmet.karsilastirma && (
        <section style={{ background: "white", padding: "0 32px 60px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <h2 style={{ color: "var(--dvn-lacivert)", fontSize: 25, fontWeight: 500, margin: "0 0 10px", lineHeight: 1.3 }}>
              {hizmet.karsilastirma.baslik}
            </h2>
            {hizmet.karsilastirma.aciklama && (
              <p style={{ fontSize: 15, color: "var(--dvn-gri-700)", lineHeight: 1.7, margin: "0 0 22px", maxWidth: 860 }}>
                {hizmet.karsilastirma.aciklama}
              </p>
            )}
            <div className="dvn-karsilastirma-kap">
              <table className="dvn-karsilastirma">
                <thead>
                  <tr>
                    {hizmet.karsilastirma.sutunlar.map((sutun) => (
                      <th key={sutun} scope="col">{sutun}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {hizmet.karsilastirma.satirlar.map((satir) => (
                    <tr key={satir.join("|")}>
                      <th scope="row">{satir[0]}</th>
                      {satir.slice(1).map((hucre, i) => (
                        <td key={i}>{hucre}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Faydalar */}
      <section style={{ background: "var(--dvn-gri-50)", padding: "60px 32px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ marginBottom: 32 }}>
            <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
              KAZANIMLAR
            </p>
            <h2 style={{ color: "var(--dvn-lacivert)", fontSize: 25, fontWeight: 500, margin: 0, lineHeight: 1.3 }}>
              {hizmet.baslik} ile elde edecekleriniz
            </h2>
          </div>

          <div
            className="dvn-fayda-grid"
            style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}
          >
            {hizmet.faydalar.map((f, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  background: "white",
                  borderRadius: 12,
                  padding: "18px 20px",
                  border: "0.5px solid var(--dvn-gri-300)",
                }}
              >
                <span
                  style={{
                    flexShrink: 0,
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    background: "var(--dvn-altin-soluk)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 1,
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                    <path d="M5 12l5 5L20 7" stroke="var(--dvn-altin)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span style={{ fontSize: 14, color: "var(--dvn-gri-700)", lineHeight: 1.55 }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Online yönetim sistemi (DBYS) */}
      {hizmet.platform && (
        <section style={{ background: "var(--dvn-lacivert)", padding: "64px 32px", color: "white" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ maxWidth: 760, marginBottom: 36 }}>
              <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
                {hizmet.platform.etiket}
              </p>
              <h2 style={{ color: "white", fontSize: 25, fontWeight: 500, margin: "0 0 14px", lineHeight: 1.3 }}>
                {hizmet.platform.baslik}
              </h2>
              <p style={{ fontSize: 15, color: "rgba(255,255,255,0.8)", lineHeight: 1.75, margin: 0 }}>{hizmet.platform.aciklama}</p>
            </div>

            <div className="dvn-platform-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
              {hizmet.platform.ozellikler.map((o, i) => (
                <div
                  key={i}
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "0.5px solid rgba(255,255,255,0.18)",
                    borderRadius: 14,
                    padding: "22px 22px",
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 30,
                      height: 30,
                      borderRadius: 8,
                      background: "var(--dvn-gradient-turuncu)",
                      marginBottom: 14,
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M5 12l5 5L20 7" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <h3 style={{ color: "white", fontSize: 15.5, fontWeight: 600, margin: "0 0 6px", lineHeight: 1.3 }}>{o.baslik}</h3>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.72)", lineHeight: 1.65, margin: 0 }}>{o.aciklama}</p>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30 }}>
              <Link href="/iletisim" className="dvn-btn-primary" style={{ padding: "12px 22px", fontSize: 14 }}>
                Teklif İsteyin
              </Link>
              <Link
                href="https://dbys.dvncert.com/login"
                target="_blank"
                style={{
                  padding: "12px 22px",
                  fontSize: 14,
                  color: "white",
                  border: "1px solid rgba(255,255,255,0.4)",
                  borderRadius: 8,
                  textDecoration: "none",
                }}
              >
                DBYS Müşteri Girişi
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Alt standartlar (sistem belgelendirme) */}
      {altStandartlar.length > 0 && (
        <section style={{ background: "white", padding: "60px 32px" }}>
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 36 }}>
              <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
                KAPSAMDAKİ STANDARTLAR
              </p>
              <h2 style={{ color: "var(--dvn-lacivert)", fontSize: 25, fontWeight: 500, margin: 0, lineHeight: 1.3 }}>
                Kapsamdaki yönetim sistemi standartları
              </h2>
            </div>

            <div className="dvn-std-kart-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 20 }}>
              {altStandartlar.map((std) => (
                <Link
                  key={std.slug}
                  href={`/hizmetler/${std.slug}`}
                  className="dvn-std-kart"
                  style={{
                    display: "flex",
                    gap: 16,
                    background: "var(--dvn-gri-50)",
                    borderRadius: 14,
                    padding: "24px 24px",
                    border: "0.5px solid var(--dvn-gri-300)",
                    textDecoration: "none",
                    color: "inherit",
                    transition: "all 0.3s ease",
                  }}
                >
                  <div
                    style={{
                      flexShrink: 0,
                      width: 50,
                      height: 50,
                      borderRadius: 12,
                      background: "var(--dvn-altin-soluk)",
                      color: "var(--dvn-altin)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <HizmetIkon ad={std.ikon} size={26} />
                  </div>
                  <div>
                    <h3 style={{ color: "var(--dvn-lacivert)", fontSize: 16, fontWeight: 600, margin: "0 0 4px", lineHeight: 1.3 }}>
                      {std.baslik}
                    </h3>
                    <p style={{ fontSize: 13, color: "var(--dvn-gri-500)", lineHeight: 1.6, margin: 0 }}>{std.kisaAciklama}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Süreç */}
      {hizmet.surec && hizmet.surec.length > 0 && (
        <section id="surec" style={{ background: altStandartlar.length > 0 ? "var(--dvn-gri-50)" : "white", padding: "60px 32px", scrollMarginTop: 90 }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
                SÜREÇ
              </p>
              <h2 style={{ color: "var(--dvn-lacivert)", fontSize: 25, fontWeight: 500, margin: 0, lineHeight: 1.3 }}>
                Nasıl ilerliyoruz?
              </h2>
            </div>

            <div className="dvn-surec-grid" style={{ display: "grid", gridTemplateColumns: `repeat(${hizmet.surec.length}, 1fr)`, gap: 18 }}>
              {hizmet.surec.map((adim, i) => (
                <div
                  key={i}
                  style={{
                    background: "white",
                    borderRadius: 14,
                    padding: "26px 22px",
                    border: "0.5px solid var(--dvn-gri-300)",
                    position: "relative",
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 38,
                      height: 38,
                      borderRadius: "50%",
                      background: "var(--dvn-gradient-turuncu)",
                      color: "white",
                      fontSize: 16,
                      fontWeight: 600,
                      marginBottom: 16,
                      boxShadow: "0 6px 16px rgba(245,130,32,0.3)",
                    }}
                  >
                    {i + 1}
                  </span>
                  <h3 style={{ color: "var(--dvn-lacivert)", fontSize: 15.5, fontWeight: 600, margin: "0 0 8px", lineHeight: 1.3 }}>
                    {adim.baslik}
                  </h3>
                  <p style={{ fontSize: 13, color: "var(--dvn-gri-500)", lineHeight: 1.65, margin: 0 }}>{adim.aciklama}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sıkça Sorulan Sorular (FAQPage schema ile) */}
      {hizmet.sss && hizmet.sss.length > 0 && (
        <section style={{ background: "var(--dvn-gri-50)", padding: "60px 32px" }}>
          <div style={{ maxWidth: 820, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 36 }}>
              <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
                SIKÇA SORULAN SORULAR
              </p>
              <h2 style={{ color: "var(--dvn-lacivert)", fontSize: 25, fontWeight: 500, margin: 0, lineHeight: 1.3 }}>
                {hizmet.baslik} hakkında merak edilenler
              </h2>
            </div>

            <div style={{ display: "grid", gap: 14 }}>
              {hizmet.sss.map((s, i) => (
                <details key={i} className="dvn-sss" style={{ background: "white", borderRadius: 12, border: "0.5px solid var(--dvn-gri-300)", overflow: "hidden" }}>
                  <summary
                    className="dvn-sss-baslik"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 16,
                      padding: "20px 22px",
                      cursor: "pointer",
                      fontSize: 15.5,
                      fontWeight: 500,
                      color: "var(--dvn-lacivert)",
                      listStyle: "none",
                    }}
                  >
                    {s.soru}
                    <svg className="dvn-sss-ok" width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                      <path d="M6 9l6 6 6-6" stroke="var(--dvn-turuncu)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </summary>
                  <div style={{ padding: "0 22px 22px" }}>
                    <p style={{ fontSize: 14, color: "var(--dvn-gri-500)", lineHeight: 1.8, margin: 0 }}>{s.cevap}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* İlgili blog yazıları (hizmet → blog geri linkleme) */}
      <IlgiliYazilar
        hizmetSlug={
          hizmet.altKartlar
            ? [hizmet.slug, ...hizmet.altKartlar.kartlar.filter((k) => k.href.startsWith("/hizmetler/")).map((k) => k.href.slice("/hizmetler/".length))]
            : hizmet.slug
        }
        arkaplan="white"
        limit={hizmet.altKartlar ? 6 : 3}
      />

      {/* CTA */}
      <section style={{ background: "white", padding: "0 32px 70px" }}>
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            background: "var(--dvn-gradient-lacivert)",
            borderRadius: 18,
            padding: "40px 36px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          <div>
            <h2 style={{ color: "white", fontSize: 21, fontWeight: 500, margin: "0 0 6px" }}>
              {hizmet.baslik} için teklif alın
            </h2>
            <p style={{ color: "#9aa5b1", fontSize: 13.5, margin: 0 }}>
              Online başvuru sistemimizle dakikalar içinde başvurunuzu oluşturabilirsiniz.
            </p>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link
              href={["Danışmanlık", "Ürün Belgelendirme", "Uluslararası Belgeler"].includes(hizmet.kategori) ? "/basvuru?tur=danismanlik" : ["ikinci-taraf-denetim", "tedarikci-denetimi", "sube-denetimi", "bayi-denetimi"].includes(slug) ? "/basvuru?tur=denetim" : "/basvuru"}
              style={{
                background: "var(--dvn-gradient-turuncu)",
                color: "white",
                padding: "13px 24px",
                borderRadius: "var(--dvn-radius-md)",
                fontWeight: 500,
                fontSize: 14,
                boxShadow: "0 8px 20px rgba(245,130,32,0.3)",
                whiteSpace: "nowrap",
              }}
            >
              Başvuru Yap →
            </Link>
            <Link
              href="/iletisim"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "0.5px solid rgba(255,255,255,0.2)",
                color: "white",
                padding: "13px 24px",
                borderRadius: "var(--dvn-radius-md)",
                fontWeight: 500,
                fontSize: 14,
                whiteSpace: "nowrap",
              }}
            >
              Bize Ulaşın
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        .dvn-karsilastirma-kap { overflow-x: auto; border: 0.5px solid var(--dvn-gri-300); border-radius: 12px; }
        .dvn-karsilastirma { width: 100%; min-width: 640px; border-collapse: collapse; font-size: 13.5px; line-height: 1.55; }
        .dvn-karsilastirma th, .dvn-karsilastirma td { padding: 13px 16px; text-align: left; vertical-align: top; border-bottom: 0.5px solid var(--dvn-gri-300); }
        .dvn-karsilastirma thead th { background: var(--dvn-lacivert); color: white; font-weight: 500; }
        .dvn-karsilastirma tbody th { color: var(--dvn-lacivert); font-weight: 600; background: var(--dvn-gri-50); width: 20%; }
        .dvn-karsilastirma td { color: var(--dvn-gri-700); }
        .dvn-karsilastirma tbody tr:last-child th, .dvn-karsilastirma tbody tr:last-child td { border-bottom: none; }
        .dvn-std-kart:hover { transform: translateY(-4px); box-shadow: 0 12px 28px rgba(2,35,152,0.1) !important; }
        .dvn-sss-baslik::-webkit-details-marker { display: none; }
        .dvn-sss[open] .dvn-sss-ok { transform: rotate(180deg); }
        .dvn-sss-ok { transition: transform 0.22s ease; }
        .dvn-sss[open] { border-color: var(--dvn-altin) !important; }
        .dvn-sss-baslik:hover { color: var(--dvn-turuncu) !important; }
        @media (max-width: 820px) {
          .dvn-fayda-grid { grid-template-columns: 1fr !important; }
          .dvn-std-kart-grid { grid-template-columns: 1fr !important; }
          .dvn-altkart-grid { grid-template-columns: 1fr 1fr !important; }
          .dvn-surec-grid { grid-template-columns: 1fr 1fr !important; }
          .dvn-platform-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 560px) {
          .dvn-platform-grid { grid-template-columns: 1fr !important; }
          .dvn-altkart-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 520px) {
          .dvn-surec-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </main>
  );
}

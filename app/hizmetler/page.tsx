import type { Metadata } from "next";
import Link from "next/link";
import SayfaBaslik from "../components/SayfaBaslik";
import KapakGorsel from "../components/KapakGorsel";
import HizmetFotoKart from "../components/HizmetFotoKart";
import { hizmetGetir, hizmetler, hizmetlerKategoriye } from "@/lib/hizmetler";
import { siteConfig } from "@/lib/site-config";
import { breadcrumbSchema, schemaScript } from "@/lib/seo-schemas";

export const metadata: Metadata = {
  title: "Hizmetlerimiz: Danışmanlık, Belgelendirme, Denetim ve Eğitim",
  description:
    "ISO 9001 danışmanlığı başta olmak üzere yönetim sistemi danışmanlığı, ISO belgelendirme hizmetleri, tedarikçi, şube ve bayi denetimleri ile eğitimler.",
  alternates: { canonical: `${siteConfig.url}/hizmetler` },
};

// Üst seviye hizmet kartları (Eğitimler ayrı bir sayfadır, manuel eklenir)
const anaHizmetler = [
  { ...hizmetGetir("danismanlik")!, href: "/hizmetler/danismanlik" },
  { ...hizmetGetir("sistem-belgelendirme")!, href: "/hizmetler/sistem-belgelendirme" },
  { ...hizmetGetir("tedarikci-denetimi")!, href: "/hizmetler/tedarikci-denetimi" },
  {
    slug: "egitimler",
    baslik: "Eğitimler",
    kisaAciklama:
      "ISO yönetim sistemleri eğitim programlarımızla kurumların yönetim sistemi bilgi seviyesini artırıyoruz.",
    ikon: "egitim",
    href: "/egitimler",
  },
];

const isoStandartlari = hizmetler.filter((h) => h.kod && h.kategori === "Sistem Belgelendirme");
const danismanlikHizmetleri = hizmetlerKategoriye("Danışmanlık").filter((h) => h.slug !== "danismanlik");
const urunHizmetleri = hizmetlerKategoriye("Ürün Belgelendirme").filter((h) => h.slug !== "ce-belgesi-danismanligi");
const uluslararasiBelgeler = hizmetlerKategoriye("Uluslararası Belgeler").filter((h) => h.slug !== "uluslararasi-belgeler");
const denetimHizmetleri = hizmetlerKategoriye("Denetim");

export default function HizmetlerSayfasi() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={schemaScript(
          breadcrumbSchema([
            { ad: "Ana Sayfa", url: "/" },
            { ad: "Hizmetler", url: "/hizmetler" },
          ])
        )}
      />

      <SayfaBaslik
        etiket="HİZMETLERİMİZ"
        baslik="Danışmanlık, Belgelendirme, Denetim ve Eğitim"
        aciklama="Yönetim sistemlerinizin kurulmasından belgelendirmeye, tedarikçi, şube ve bayi denetimlerinden eğitimlere kadar kuruluşunuza değer katan çözümler."
        kirintilar={[{ etiket: "Hizmetler" }]}
      />

      <KapakGorsel src="/gorseller/sayfalar/hizmetler.webp" alt="DVN Cert danışmanlık, belgelendirme ve denetim hizmetleri" ikon="sistem" etiket="Hizmetlerimiz" oncelik />

      {/* Ana hizmetler */}
      <section className="dvn-reveal" style={{ background: "white", padding: "60px 32px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div className="dvn-fk-grid dvn-fk-grid--4">
            {anaHizmetler.map((h) => (
              <HizmetFotoKart key={h.slug} href={h.href} baslik={h.baslik} aciklama={h.kisaAciklama} ikon={h.ikon} seviye="h2" />
            ))}
          </div>
        </div>
      </section>

      {/* Danışmanlık hizmetleri */}
      <section className="dvn-reveal" style={{ background: "var(--dvn-gri-50)", padding: "60px 32px 20px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
              DANIŞMANLIK
            </p>
            <h2 className="dvn-gradyan-metin--koyu" style={{ fontSize: 28, fontWeight: 600, margin: 0, lineHeight: 1.3, display: "inline-block" }}>
              Yönetim sistemi danışmanlığı
            </h2>
            <p style={{ fontSize: 14, color: "var(--dvn-gri-500)", lineHeight: 1.7, maxWidth: 720, margin: "12px auto 0" }}>
              Yönetim sisteminizi standardın şartlarına göre kurmanız, sahada uygulamanız ve belgelendirme denetimine
              hazırlanmanız için uzman danışmanlık ve eğitim desteği veriyoruz.
            </p>
            <Link
              href="/hizmetler/danismanlik"
              style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 14, fontSize: 13.5, color: "var(--dvn-turuncu)", fontWeight: 500 }}
            >
              ISO danışmanlığı nedir, nasıl ilerler?
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>

          <div className="dvn-fk-grid">
            {danismanlikHizmetleri.map((d) => (
              <HizmetFotoKart key={d.slug} href={`/hizmetler/${d.slug}`} baslik={d.baslik} aciklama={d.kisaAciklama} ikon={d.ikon} />
            ))}
          </div>
        </div>
      </section>

      {/* Ürün belgelendirme (CE) sayfaları */}
      <section className="dvn-reveal" style={{ background: "var(--dvn-gri-50)", padding: "40px 32px 20px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
              ÜRÜN BELGELENDİRME
            </p>
            <h2 className="dvn-gradyan-metin--koyu" style={{ fontSize: 28, fontWeight: 600, margin: 0, lineHeight: 1.3, display: "inline-block" }}>
              CE, UKCA ve EAC danışmanlığı
            </h2>
            <p style={{ fontSize: 14, color: "var(--dvn-gri-500)", lineHeight: 1.7, maxWidth: 720, margin: "12px auto 0" }}>
              Ürününüzün girdiği direktif veya yönetmeliği belirliyor, risk değerlendirmesini ve teknik dosyayı
              hazırlıyor, gerektiğinde onaylanmış kuruluş sürecinde destek veriyoruz.
            </p>
            <Link
              href="/hizmetler/ce-belgesi-danismanligi"
              style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 14, fontSize: 13.5, color: "var(--dvn-turuncu)", fontWeight: 500 }}
            >
              CE belgesi nedir, hangi ürünler için gerekir?
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>

          <div className="dvn-fk-grid">
            {urunHizmetleri.map((d) => (
              <HizmetFotoKart key={d.slug} href={`/hizmetler/${d.slug}`} baslik={d.baslik} aciklama={d.kisaAciklama} ikon={d.ikon} />
            ))}
          </div>
        </div>
      </section>

      {/* Uluslararası belgeler */}
      <section className="dvn-reveal" style={{ background: "var(--dvn-gri-50)", padding: "40px 32px 20px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
              ULUSLARARASI BELGELER
            </p>
            <h2 className="dvn-gradyan-metin--koyu" style={{ fontSize: 28, fontWeight: 600, margin: 0, lineHeight: 1.3, display: "inline-block" }}>
              Gıda, tekstil ve sosyal uygunluk belgeleri
            </h2>
            <p style={{ fontSize: 14, color: "var(--dvn-gri-500)", lineHeight: 1.7, maxWidth: 720, margin: "12px auto 0" }}>
              Yurt dışındaki alıcıların istediği belgeyi belirliyor, işletmenizi BRCGS, IFS, GOTS, OEKO-TEX, SMETA
              ve benzeri programların denetimlerine hazırlıyoruz.
            </p>
            <Link
              href="/hizmetler/uluslararasi-belgeler"
              style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 14, fontSize: 13.5, color: "var(--dvn-turuncu)", fontWeight: 500 }}
            >
              Hangi sektörde hangi belge istenir?
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>

          <div className="dvn-fk-grid">
            {uluslararasiBelgeler.map((d) => (
              <HizmetFotoKart key={d.slug} href={`/hizmetler/${d.slug}`} baslik={d.baslik} aciklama={d.kisaAciklama} ikon={d.ikon} />
            ))}
          </div>
        </div>
      </section>

      {/* İkinci taraf denetim hizmetleri */}
      <section className="dvn-reveal" style={{ background: "var(--dvn-gri-50)", padding: "40px 32px 20px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
              İKİNCİ TARAF DENETİM
            </p>
            <h2 className="dvn-gradyan-metin--koyu" style={{ fontSize: 28, fontWeight: 600, margin: 0, lineHeight: 1.3, display: "inline-block" }}>
              Tedarikçi, şube ve bayi denetimleri
            </h2>
            <p style={{ fontSize: 14, color: "var(--dvn-gri-500)", lineHeight: 1.7, maxWidth: 720, margin: "12px auto 0" }}>
              Tedarik zincirinizi, kendi şubelerinizi ve bayi ağınızı sizin kriterlerinize göre, bağımsız denetçilerle ve
              puanlanmış raporlarla denetliyoruz.
            </p>
            <Link
              href="/hizmetler/ikinci-taraf-denetim"
              style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 14, fontSize: 13.5, color: "var(--dvn-turuncu)", fontWeight: 500 }}
            >
              İkinci taraf denetim nedir, türleri nelerdir?
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>

          <div className="dvn-fk-grid">
            {denetimHizmetleri.map((d) => (
              <HizmetFotoKart key={d.slug} href={`/hizmetler/${d.slug}`} baslik={d.baslik} aciklama={d.kisaAciklama} ikon={d.ikon} />
            ))}
          </div>
        </div>
      </section>

      {/* ISO standartları */}
      <section className="dvn-reveal" style={{ background: "var(--dvn-gri-50)", padding: "60px 32px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <p style={{ fontSize: 11, color: "var(--dvn-turuncu)", fontWeight: 500, letterSpacing: "1.5px", margin: "0 0 8px" }}>
              SİSTEM BELGELENDİRME
            </p>
            <h2 className="dvn-gradyan-metin--koyu" style={{ fontSize: 28, fontWeight: 600, margin: 0, lineHeight: 1.3, display: "inline-block" }}>
              ISO belgelendirme ve doğrulama
            </h2>
          </div>

          <div className="dvn-fk-grid">
            {isoStandartlari.map((std) => (
              <HizmetFotoKart key={std.slug} href={`/hizmetler/${std.slug}`} baslik={std.baslik} aciklama={std.kisaAciklama} etiket={std.kod} ikon={std.ikon} />
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}

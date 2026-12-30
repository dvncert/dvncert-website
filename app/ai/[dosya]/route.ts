import { hizmetler, hizmetGetir } from "@/lib/hizmetler";
import { siteConfig } from "@/lib/site-config";

/**
 * /ai/summary.json, /ai/faq.json ve /ai/service.json — yapay zekâ tarayıcıları için makine
 * tarafından okunabilir özet. İçerik sayfalarda görünen metinlerden üretilir; burada sayfada
 * olmayan bir iddia yer almaz.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const DOSYALAR = ["summary.json", "faq.json", "service.json"];
const SSS_SAYFALARI = ["iatf-16949-danismanligi", "danismanlik", "iso-9001-danismanligi"];

export function generateStaticParams() {
  return DOSYALAR.map((dosya) => ({ dosya }));
}

const adres = (slug: string) => `${siteConfig.url}/hizmetler/${slug}`;

function icerik(dosya: string) {
  if (dosya === "summary.json")
    return {
      name: siteConfig.ad,
      legalName: siteConfig.ticariUnvan,
      url: siteConfig.url,
      description: `${siteConfig.aciklamaUzun} ${siteConfig.rakamlarCumle}`,
      language: siteConfig.dil,
      areaServed: "Türkiye",
      contact: { email: siteConfig.email, telephone: siteConfig.telefon, address: siteConfig.adresTamMetin },
      topics: hizmetler.filter((h) => h.kategori === "Danışmanlık").map((h) => h.baslik),
    };
  if (dosya === "faq.json")
    return {
      faqs: SSS_SAYFALARI.flatMap((slug) =>
        (hizmetGetir(slug)?.sss ?? []).map((s) => ({ question: s.soru, answer: s.cevap, url: adres(slug) })),
      ),
    };
  return {
    name: siteConfig.ad,
    url: siteConfig.url,
    description: siteConfig.aciklamaUzun,
    areaServed: "Türkiye",
    capabilities: hizmetler.map((h) => h.baslik),
    services: hizmetler.map((h) => ({ name: h.baslik, category: h.kategori, description: h.kisaAciklama, url: adres(h.slug) })),
  };
}

export async function GET(_istek: Request, { params }: { params: Promise<{ dosya: string }> }) {
  const { dosya } = await params;
  if (!DOSYALAR.includes(dosya)) return new Response("Bulunamadı", { status: 404 });
  return Response.json(icerik(dosya), { headers: { "Cache-Control": "public, max-age=3600" } });
}

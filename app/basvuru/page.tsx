import { egitimGruplari } from "@/lib/egitimler";
import SayfaBaslik from "../components/SayfaBaslik";
import { siteConfig } from "@/lib/site-config";
import BasvuruFormu from "./BasvuruFormu";

export const metadata = {
  title: "Hizmet Başvurusu",
  description: "Kuruluşunuzun faaliyetlerini ve belgelendirmek istediğiniz adresleri iletin, size özel teklif hazırlayalım.",
  alternates: { canonical: siteConfig.url + "/basvuru" },
};

export default async function Basvuru({ searchParams }: { searchParams: Promise<{ tur?: string }> }) {
  const { tur } = await searchParams;
  const ilkTur = tur && ["sistem", "urun", "danismanlik", "denetim", "egitim"].includes(tur) ? tur : "";
  return <>
    <SayfaBaslik etiket="DVN CERT" baslik="Hizmet başvurusu" kirintilar={[{ etiket: "Başvuru" }]}
      aciklama="Teklifinizi hazırlayabilmemiz için kuruluşunuzu tanıyalım. Bu aşamada belge yüklemeniz gerekmiyor." />
    <BasvuruFormu key={ilkTur} ilkTur={ilkTur} egitimler={egitimGruplari().map(g => ({ baslik: g.baslik, konular: g.egitimler.map(e => [e.baslik, e.sure, e.slug] as const) }))} />
  </>;
}

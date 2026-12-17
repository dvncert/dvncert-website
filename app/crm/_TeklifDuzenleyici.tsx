import { and, asc, eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler } from "@/lib/db/schema";
import { egitimGruplari } from "@/lib/egitimler";
import { KDV_ORANI } from "@/lib/crm/hesap";
import { uygunGozetimler } from "@/lib/crm/gozetim";
import type { TeklifGirdisi } from "@/lib/crm/teklif";
import { alisListesi } from "@/lib/crm/teklif-veri";
import TeklifFormu from "./_TeklifFormu";

/** Formun seçim listelerini hazırlar. */
export default async function TeklifDuzenleyici({ ilk }: { ilk: TeklifGirdisi }) {
  const [musteriler, alislar, gozetimler] = await Promise.all([
    db
      .select({ id: crmCariler.id, unvan: crmCariler.unvan, adres: crmCariler.adres, belgeAdresleri: crmCariler.belgeAdresleri })
      .from(crmCariler)
      .where(and(eq(crmCariler.tip, "musteri"), or(eq(crmCariler.aktif, true), eq(crmCariler.id, ilk.musteriId))))
      .orderBy(asc(crmCariler.unvan)),
    alisListesi(),
    ilk.tur === "gozetim" ? uygunGozetimler(ilk.musteriId, ilk.id) : [],
  ]);
  const liste = musteriler.map((m) => ({ id: m.id, unvan: m.unvan, adresler: m.belgeAdresleri || m.adres || "" }));
  const secili = liste.find((m) => m.id === ilk.musteriId);
  return (
    <TeklifFormu
      ilk={{ ...ilk, musteriId: secili?.id ?? 0, detay: { ...ilk.detay, adresler: ilk.id ? ilk.detay.adresler : (ilk.detay.adresler || secili?.adresler || "") } }}
      musteriler={liste}
      alislar={alislar}
      gozetimler={gozetimler}
      egitimler={ilk.tur === "egitim" ? egitimGruplari().flatMap((g) => g.egitimler.map((e) => ({ slug: e.slug, baslik: e.baslik, sure: e.sure, grup: g.baslik }))) : []}
      kdvOrani={KDV_ORANI}
    />
  );
}

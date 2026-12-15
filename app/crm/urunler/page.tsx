import { asc, eq } from "drizzle-orm";
import { Tags } from "lucide-react";
import { db } from "@/lib/db";
import { crmCariler, crmTedarikciUrunleri as u } from "@/lib/db/schema";
import { oturumGerekli } from "@/lib/crm/yetki";
import { UrunTablosu } from "../_Listeler";
import { Ikon } from "../_parcalar";

export default async function Urunler() {
  await oturumGerekli();
  const satirlar = await db
    .select({ id: u.id, tedarikciId: u.tedarikciId, tedarikci: crmCariler.unvan, ad: u.ad, akreditasyon: u.akreditasyon, fiyat: u.fiyat })
    .from(u)
    .innerJoin(crmCariler, eq(u.tedarikciId, crmCariler.id))
    .orderBy(asc(u.ad), asc(u.akreditasyon), asc(u.fiyat));
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={Tags} renk="teal" /><div><h1>Ürün ve fiyatlar</h1><p>Tüm tedarikçilerin alış fiyatları tek listede</p></div></div></div>
      <UrunTablosu satirlar={satirlar} />
    </>
  );
}

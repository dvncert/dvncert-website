import { ne } from "drizzle-orm";
import { crmTeklifler } from "@/lib/db/schema";
import Link from "next/link";
import { FileSignature, Plus } from "lucide-react";
import { TEKLIF_DURUMLARI } from "@/lib/crm/teklif";
import { teklifSatirlari } from "@/lib/crm/teklif-veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { TeklifTablosu } from "../_Listeler";
import { Ikon } from "../_parcalar";

export default async function Teklifler({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  await oturumGerekli();
  const { durum } = await searchParams;
  const ilkDurum = durum && Object.hasOwn(TEKLIF_DURUMLARI, durum) ? durum : undefined;
  return (
    <>
      <div className="crm-baslik">
        <div><Ikon ikon={FileSignature} renk="turuncu" /><div><h1>Teklifler</h1><p>Sistem ve ürün belgelendirme, eğitim ve danışmanlık teklifleri</p></div></div>
        <Link href="/crm/teklifler/yeni" className="crm-btn crm-btn-ana"><Plus size={16} /> Yeni teklif</Link>
      </div>
      <TeklifTablosu key={ilkDurum} satirlar={await teklifSatirlari(ne(crmTeklifler.tur, "gozetim"))} ilkDurum={ilkDurum} />
    </>
  );
}

import { eq } from "drizzle-orm";
import { crmTeklifler } from "@/lib/db/schema";
import Link from "next/link";
import { FileSignature, Plus } from "lucide-react";
import { TEKLIF_DURUMLARI } from "@/lib/crm/teklif";
import { teklifSatirlari } from "@/lib/crm/teklif-veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { TeklifTablosu } from "../_Listeler";
import { Ikon } from "../_parcalar";

export default async function GozetimYazilari({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  await oturumGerekli();
  const { durum } = await searchParams;
  const ilkDurum = durum && Object.hasOwn(TEKLIF_DURUMLARI, durum) ? durum : undefined;
  return (
    <>
      <div className="crm-baslik">
        <div><Ikon ikon={FileSignature} renk="turuncu" /><div><h1>Gözetim Yazıları</h1><p>Yıllık gözetim ve belge yenileme bildirimleri</p></div></div>
        <Link href="/crm/teklifler/yeni?tur=gozetim" className="crm-btn crm-btn-ana"><Plus size={16} /> Yeni gözetim yazısı</Link>
      </div>
      <TeklifTablosu bildirim key={ilkDurum} satirlar={await teklifSatirlari(eq(crmTeklifler.tur, "gozetim"))} ilkDurum={ilkDurum} />
    </>
  );
}

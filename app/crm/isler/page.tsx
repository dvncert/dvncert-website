import Link from "next/link";
import { Award, Plus } from "lucide-react";
import { IS_DURUMLARI } from "@/lib/crm/hesap";
import { isSatirlari } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { IsTablosu } from "../_Listeler";
import { Ikon } from "../_parcalar";

export default async function Isler({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  await oturumGerekli();
  const { durum } = await searchParams;
  const ilkDurum = durum && durum in IS_DURUMLARI ? durum : undefined;
  return (
    <>
      <div className="crm-baslik">
        <div><Ikon ikon={Award} /><div><h1>İşler ve belgeler</h1><p>Tedarikçi seçiminden gözetime kadar her standardın takibi</p></div></div>
        <Link href="/crm/isler/yeni" className="crm-btn crm-btn-ana"><Plus size={16} /> Yeni iş</Link>
      </div>
      <IsTablosu key={ilkDurum} satirlar={await isSatirlari()} ilkDurum={ilkDurum} />
    </>
  );
}

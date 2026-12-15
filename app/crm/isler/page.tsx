import Link from "next/link";
import { eq } from "drizzle-orm";
import { crmIsler } from "@/lib/db/schema";
import { IS_DURUMLARI } from "@/lib/crm/hesap";
import { isListesi } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { IsTablosu } from "../_tablolar";

export default async function Isler({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  await oturumGerekli();
  const { durum } = await searchParams;
  const secili = durum && durum in IS_DURUMLARI ? durum : "";
  const satirlar = await isListesi(secili ? eq(crmIsler.durum, secili) : undefined);
  return (
    <>
      <div className="crm-baslik">
        <h1>İşler ve belgeler</h1>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[["", "Tümü"], ...Object.entries(IS_DURUMLARI)].map(([k, ad]) => (
            <Link key={k} href={k ? `/crm/isler?durum=${k}` : "/crm/isler"} className="crm-btn" aria-current={k === secili ? "true" : undefined} style={k === secili ? { borderColor: "var(--dvn-lacivert)", fontWeight: 600 } : undefined}>
              {ad}
            </Link>
          ))}
          <Link href="/crm/isler/yeni" className="crm-btn crm-btn-ana">Yeni iş</Link>
        </div>
      </div>
      <section className="crm-kart">
        <IsTablosu satirlar={satirlar} bos="Bu listede iş yok." />
      </section>
    </>
  );
}

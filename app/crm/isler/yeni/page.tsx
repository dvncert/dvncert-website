import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler, crmTedarikciUrunleri } from "@/lib/db/schema";
import { KDV_ORANI } from "@/lib/crm/hesap";
import { oturumGerekli } from "@/lib/crm/yetki";
import IsFormu from "../../_IsFormu";

export default async function YeniIs({ searchParams }: { searchParams: Promise<{ musteri?: string }> }) {
  await oturumGerekli();
  const musteriId = Number((await searchParams).musteri) || undefined;
  const [cariler, urunler] = await Promise.all([
    db.select({ id: crmCariler.id, unvan: crmCariler.unvan, tip: crmCariler.tip }).from(crmCariler).where(eq(crmCariler.aktif, true)).orderBy(asc(crmCariler.unvan)),
    db.select().from(crmTedarikciUrunleri).orderBy(asc(crmTedarikciUrunleri.ad)),
  ]);
  const musteriler = cariler.filter((c) => c.tip === "musteri");
  const tedarikciler = cariler.filter((c) => c.tip === "tedarikci");
  return (
    <>
      <div className="crm-baslik">
        <div>
          <h1>Yeni iş</h1>
          <p>Her standart için ayrı iş açın; belge tarihi, fiyat ve gözetim takvimi ayrı izlenir.</p>
        </div>
      </div>
      {musteriler.length === 0 ? (
        <p className="crm-kart">Önce bir <Link href="/crm/musteriler" style={{ color: "var(--dvn-lacivert-acik)" }}>müşteri ekleyin</Link>.</p>
      ) : (
        <IsFormu musteriler={musteriler} tedarikciler={tedarikciler} urunler={urunler} musteriId={musteriId} kdvOrani={KDV_ORANI} />
      )}
    </>
  );
}

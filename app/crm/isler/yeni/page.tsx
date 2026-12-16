import Link from "next/link";
import { Building2, ChevronLeft, FilePlus2 } from "lucide-react";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler, crmTedarikciUrunleri } from "@/lib/db/schema";
import { danismanMi, KDV_ORANI } from "@/lib/crm/hesap";
import { oturumGerekli } from "@/lib/crm/yetki";
import IsFormu from "../../_IsFormu";
import { Bos, Ikon } from "../../_parcalar";
import { FormKoru } from "../../_Pencere";

export default async function YeniIs({ searchParams }: { searchParams: Promise<{ musteri?: string }> }) {
  await oturumGerekli();
  const musteriId = Number((await searchParams).musteri) || undefined;
  const [cariler, urunler] = await Promise.all([
    db.select({ id: crmCariler.id, unvan: crmCariler.unvan, tip: crmCariler.tip, danismanlik: crmCariler.danismanlik }).from(crmCariler).where(eq(crmCariler.aktif, true)).orderBy(asc(crmCariler.unvan)),
    db.select().from(crmTedarikciUrunleri).orderBy(asc(crmTedarikciUrunleri.ad)),
  ]);
  const musteriler = cariler.filter((c) => c.tip === "musteri");
  const tedarikciler = cariler.filter((c) => c.tip === "tedarikci");
  const danismanlar = cariler.filter(danismanMi);
  return (
    <>
      <Link href="/crm/isler" className="crm-geri"><ChevronLeft size={15} /> İşler ve belgeler</Link>
      <div className="crm-baslik">
        <div>
          <Ikon ikon={FilePlus2} renk="turuncu" />
          <div>
          <h1>Yeni iş</h1>
          <p>Her standart için ayrı iş açın; belge tarihi, fiyat ve gözetim takvimi ayrı izlenir.</p>
          </div>
        </div>
      </div>
      {musteriler.length === 0 ? (
        <div className="crm-kart"><Bos ikon={Building2}>Önce bir <Link href="/crm/musteriler" className="crm-bag">müşteri ekleyin</Link>.</Bos></div>
      ) : (
        <section className="crm-kart crm-kart-ic"><FormKoru anahtar="yeni-is"><IsFormu musteriler={musteriler} tedarikciler={tedarikciler} danismanlar={danismanlar} urunler={urunler} musteriId={musteriId} kdvOrani={KDV_ORANI} /></FormKoru></section>
      )}
    </>
  );
}

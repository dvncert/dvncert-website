import Link from "next/link";
import { and, eq, inArray, lte, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler, crmGozetimler, crmIsler } from "@/lib/db/schema";
import { bugun, paraYaz } from "@/lib/crm/hesap";
import { bakiyeler, gozetimListesi, isListesi } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { GozetimTablosu, IsTablosu } from "./_tablolar";

export default async function CrmPanel() {
  await oturumGerekli();
  const sinir = new Date(Date.parse(`${bugun()}T00:00:00Z`) + 90 * 86_400_000).toISOString().slice(0, 10);
  const [bakiye, cariler, yaklasan, yanitlanan, acik] = await Promise.all([
    bakiyeler(),
    db.select({ id: crmCariler.id, tip: crmCariler.tip }).from(crmCariler),
    gozetimListesi(and(inArray(crmGozetimler.durum, ["bekliyor", "bildirildi"]), lte(crmGozetimler.planlananTarih, sinir))),
    gozetimListesi(and(inArray(crmGozetimler.durum, ["onaylandi", "reddedildi"]), ne(crmGozetimler.durum, "tamamlandi"))),
    isListesi(eq(crmIsler.durum, "acik")),
  ]);
  const topla = (tip: string, yon: 1 | -1) =>
    cariler.filter((c) => c.tip === tip).reduce((t, c) => t + Math.max(0, yon * (bakiye.get(c.id) ?? 0)), 0);

  return (
    <>
      <div className="crm-baslik">
        <h1>Panel</h1>
        <Link href="/crm/isler/yeni" className="crm-btn crm-btn-ana">Yeni iş</Link>
      </div>
      <div className="crm-rakamlar">
        <Link href="/crm/musteriler" className="crm-rakam"><span>Müşterilerden alacak</span><strong>{paraYaz(topla("musteri", 1))}</strong></Link>
        <Link href="/crm/tedarikciler" className="crm-rakam"><span>Tedarikçilere borç</span><strong>{paraYaz(topla("tedarikci", -1))}</strong></Link>
        <Link href="/crm/isler" className="crm-rakam"><span>Belgesi beklenen iş</span><strong>{acik.length}</strong></Link>
        <Link href="/crm/gozetimler" className="crm-rakam"><span>90 gün içinde gözetim</span><strong>{yaklasan.length}</strong></Link>
      </div>
      {yanitlanan.length > 0 && (
        <section className="crm-kart">
          <h2 className="crm-alt">Müşterinin yanıtladığı gözetimler</h2>
          <GozetimTablosu satirlar={yanitlanan} />
        </section>
      )}
      <section className="crm-kart">
        <h2 className="crm-alt">Yaklaşan gözetim ve yenilemeler</h2>
        <GozetimTablosu satirlar={yaklasan} bos="Önümüzdeki 90 gün içinde gözetim veya yenileme yok." />
      </section>
      <section className="crm-kart">
        <h2 className="crm-alt">Belgesi beklenen işler</h2>
        <IsTablosu satirlar={acik} bos="Belgesi beklenen iş yok." />
      </section>
    </>
  );
}

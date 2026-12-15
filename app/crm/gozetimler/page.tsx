import { eq, ne } from "drizzle-orm";
import { crmGozetimler } from "@/lib/db/schema";
import { gozetimListesi } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { GozetimTablosu } from "../_tablolar";

export default async function Gozetimler() {
  await oturumGerekli();
  const [acik, biten] = await Promise.all([
    gozetimListesi(ne(crmGozetimler.durum, "tamamlandi")),
    gozetimListesi(eq(crmGozetimler.durum, "tamamlandi")),
  ]);
  return (
    <>
      <div className="crm-baslik"><h1>Gözetimler ve yenilemeler</h1></div>
      <section className="crm-kart">
        <h2 className="crm-alt">Planlanan</h2>
        <GozetimTablosu satirlar={acik} bos="Planlı gözetim yok. Takvim, belge tarihi girildiğinde oluşur." />
      </section>
      {biten.length > 0 && (
        <section className="crm-kart">
          <h2 className="crm-alt">Tamamlanan</h2>
          <GozetimTablosu satirlar={biten.toReversed()} />
        </section>
      )}
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Building2, ChevronLeft, CircleAlert, Hash, MapPin, ReceiptText } from "lucide-react";
import { db } from "@/lib/db";
import { crmCariler } from "@/lib/db/schema";
import { adresiAyir } from "@/lib/crm/fatura";
import { eksikFaturaBilgisi, faturalanacaklar, parasutHazir, parasutSecenekleri } from "@/lib/crm/fatura-kes";
import { bugun, dbKurus, paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { ParasutHatasi } from "@/lib/crm/parasut";
import { cariFaturalari } from "@/lib/crm/parasut-esitle";
import { oturumGerekli } from "@/lib/crm/yetki";
import { Bilgiler, Bos, Ikon } from "../../_parcalar";
import FaturaFormu from "./_FaturaFormu";

export default async function YeniFatura({ searchParams }: { searchParams: Promise<{ cari?: string; kaynak?: string }> }) {
  await oturumGerekli();
  const { cari: cariId, kaynak } = await searchParams;
  const id = Number(cariId);
  const cari = Number.isInteger(id) ? (await db.select().from(crmCariler).where(eq(crmCariler.id, id)))[0] : null;
  if (!cari) notFound();
  const [kalemler, hazir, onceki] = await Promise.all([faturalanacaklar(id), parasutHazir(), cari.parasutId ? cariFaturalari(cari.parasutId) : []]);
  const secenek = hazir && kalemler.length
    ? await parasutSecenekleri().catch((e) => {
        if (e instanceof ParasutHatasi) return e.message;
        throw e;
      })
    : "Fatura kesmek için önce Paraşüt hesabını bağlayın.";
  const eksik = eksikFaturaBilgisi(cari);
  const { il, ilce } = adresiAyir(cari.adres);
  // Bir işten gelindiyse aynı gün çıkan belgeler birlikte seçilir; bildirilmiş olanlar seçilmez.
  const istenen = kalemler.find((k) => k.kaynak === kaynak);
  const secili = kalemler.filter((k) => k.kaynak === kaynak || (!k.bildirildi && (!istenen || (k.firma === istenen.firma && k.tarih === istenen.tarih)))).map((k) => k.kaynak);
  return (
    <>
      <Link href="/crm/faturalar" className="crm-geri"><ChevronLeft size={15} /> Faturalar</Link>
      <div className="crm-baslik"><div><Ikon ikon={ReceiptText} renk="mor" /><div><h1>Fatura kes</h1><p>Fatura Paraşüt&apos;te düzenlenir, PDF&apos;i karta yüklenir</p></div></div></div>
      <section className="crm-kart crm-kart-ic">
        <h2 className="crm-alt-baslik"><Building2 size={17} /> <Link href={`/crm/cariler/${id}`} className="crm-bag">{cari.unvan}</Link></h2>
        <Bilgiler
          satirlar={[
            ["Vergi dairesi / no", [cari.vergiDairesi, cari.vergiNo].filter(Boolean).join(" / "), Hash],
            ["Fatura adresi", cari.adres, MapPin],
            ["Son faturalar", onceki.slice(0, 3).map((f) => `${tarihYaz(f.tarih)} · ${f.no ?? "Numarasız"} · ${paraYaz(dbKurus(f.toplam))}`).join(", ") || "Paraşüt'te kayıtlı fatura yok", ReceiptText],
          ]}
        />
        {eksik.length > 0 && <div role="alert" className="crm-mesaj crm-mesaj-hata" style={{ marginTop: 14 }}><CircleAlert size={18} /><span>Fatura kesmeden önce karta şunları ekleyin: {eksik.join(", ")}.</span></div>}
        {typeof secenek === "string" && kalemler.length > 0 && <div role="alert" className="crm-mesaj crm-mesaj-hata" style={{ marginTop: 14 }}><CircleAlert size={18} /><span>{secenek}</span></div>}
      </section>
      {kalemler.length === 0 ? (
        <section className="crm-kart"><Bos ikon={ReceiptText}>Bu kartın faturası kesilecek hizmeti yok. Belge bilgileri ve satış tutarı girilen işler burada görünür.</Bos></section>
      ) : (
        <FaturaFormu
          cariId={id}
          unvan={cari.unvan}
          kalemler={kalemler}
          secili={secili}
          bugun={bugun()}
          il={il}
          ilce={ilce}
          kapali={typeof secenek === "string" || eksik.length > 0}
          {...(typeof secenek === "string" ? { urunler: [], urunId: "", senaryo: "basic" as const } : secenek)}
        />
      )}
    </>
  );
}

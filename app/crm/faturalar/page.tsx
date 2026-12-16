import Link from "next/link";
import { ChevronRight, CircleAlert, FileText, LoaderCircle, ReceiptText } from "lucide-react";
import { faturaBekleyenler, kesimListesi, parasutHazir, sonFaturalar } from "@/lib/crm/fatura-kes";
import { dbKurus, paraTam, paraYaz } from "@/lib/crm/hesap";
import { oturumGerekli } from "@/lib/crm/yetki";
import { FaturaSatirlari } from "../_Listeler";
import { Bos, Ikon } from "../_parcalar";

export default async function Faturalar() {
  await oturumGerekli();
  const [bekleyen, suren, son, hazir] = await Promise.all([faturaBekleyenler(), kesimListesi(), sonFaturalar(100), parasutHazir()]);
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={ReceiptText} renk="mor" /><div><h1>Faturalar</h1><p>Faturası kesilecek hizmetler ve kesilen faturalar</p></div></div></div>
      {!hazir && <p className="crm-talep-uyari"><CircleAlert size={16} /> <span>Fatura kesmek için önce <Link href="/crm/parasut" className="crm-bag">Paraşüt hesabını bağlayın</Link>.</span></p>}
      {suren.length > 0 && (
        <section className="crm-kart">
          <div className="crm-kart-ust"><h2>Tamamlanmamış fatura işlemleri<small>{suren.length}</small></h2></div>
          <div className="crm-liste">
            {suren.map((x) => <Link key={x.id} href={`/crm/faturalar/${x.id}`}><Ikon ikon={x.hata ? CircleAlert : LoaderCircle} renk={x.hata ? "kirmizi" : "sari"} /><div><b>{x.unvan}</b><small>{x.hata ?? x.aciklama}</small></div><b style={{ flex: "none" }}>{paraYaz(dbKurus(x.matrah))} + KDV</b><ChevronRight size={17} /></Link>)}
          </div>
        </section>
      )}
      <section className="crm-kart">
        <div className="crm-kart-ust"><h2>Faturası kesilecekler<small>{bekleyen.length}</small></h2></div>
        {bekleyen.length === 0 ? (
          <Bos ikon={ReceiptText}>Faturası kesilecek hizmet yok.</Bos>
        ) : (
          <div className="crm-liste">
            {bekleyen.map((x) => <Link key={x.id} href={`/crm/faturalar/yeni?cari=${x.id}`}><Ikon ikon={ReceiptText} renk="mor" /><div><b>{x.unvan}</b><small>{x.konular.join(", ")}</small></div><b style={{ flex: "none" }}>{paraTam(x.tutar)} + KDV</b><ChevronRight size={17} /></Link>)}
          </div>
        )}
      </section>
      <section className="crm-kart">
        <div className="crm-kart-ust"><h2>Kesilen faturalar<small>{son.length === 100 ? "Son 100" : son.length}</small></h2></div>
        {son.length === 0 ? <Bos ikon={FileText}>Henüz fatura yok.</Bos> : <div className="crm-tablo-kap"><FaturaSatirlari satirlar={son.map(({ f, cariId, unvan }) => ({ ...f, kart: { id: cariId, unvan } }))} /></div>}
      </section>
    </>
  );
}

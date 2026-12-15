import Link from "next/link";
import { and, eq, gt, isNull } from "drizzle-orm";
import { ArrowDownLeft, ArrowUpRight, ChevronRight, HandCoins, ReceiptText, Wallet, WalletCards } from "lucide-react";
import { crmIsler } from "@/lib/db/schema";
import { dbKurus, HAREKETLER, type HareketTuru, paraTam, paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { aylikOzet, cariSatirlari, isSatirlari, sonHareketler } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { AylikGrafik } from "../_Grafikler";
import HareketIkonu from "../_HareketIkonu";
import { CariCubuklari } from "../_Listeler";
import { Bos, Ikon, Kpi } from "../_parcalar";

export default async function CariVeMuhasebe() {
  await oturumGerekli();
  const [musteriler, tedarikciler, aylar, hareketler, faturasiz] = await Promise.all([
    cariSatirlari("musteri"),
    cariSatirlari("tedarikci"),
    aylikOzet(),
    sonHareketler(15),
    isSatirlari(and(eq(crmIsler.durum, "belgelendi"), isNull(crmIsler.faturaBildirimi), gt(crmIsler.satisFiyati, "0"))),
  ]);
  const hepsi = [...musteriler, ...tedarikciler];
  const sirala = (yon: 1 | -1) => hepsi.map((c) => ({ id: c.id, unvan: c.unvan, tutar: c.bakiye * yon })).filter((c) => c.tutar > 0).sort((a, b) => b.tutar - a.tutar);
  const alacaklar = sirala(1);
  const borclar = sirala(-1);
  const topla = (l: { tutar: number }[]) => l.reduce((t, x) => t + x.tutar, 0);
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={WalletCards} renk="yesil" /><div><h1>Cari ve muhasebe</h1><p>Alacaklar, borçlar, nakit akışı ve bekleyen faturalar</p></div></div></div>
      <div className="crm-kpi">
        <Kpi ad="Toplam alacağımız" deger={paraTam(topla(alacaklar))} alt={`${alacaklar.length} cari`} ikon={HandCoins} renk="yesil" />
        <Kpi ad="Toplam borcumuz" deger={paraTam(topla(borclar))} alt={`${borclar.length} cari`} ikon={Wallet} renk="turuncu" />
        <Kpi ad="Bu ay tahsilat" deger={paraTam(aylar[11].tahsilat)} ikon={ArrowDownLeft} renk="teal" />
        <Kpi ad="Bu ay ödeme" deger={paraTam(aylar[11].odeme)} ikon={ArrowUpRight} renk="kirmizi" />
      </div>
      <div className="crm-sutun crm-esit">
        <AylikGrafik baslik="Aylık tahsilat ve ödeme" seriler={["Tahsilat", "Ödeme"]} fark="Net" veri={aylar.map((a) => ({ ay: a.ay, a: a.tahsilat, b: a.odeme }))} />
        <section className="crm-kart">
          <div className="crm-kart-ust"><h2>Muhasebeye bildirilecek<small>{faturasiz.length}</small></h2></div>
          {faturasiz.length === 0 ? (
            <Bos ikon={ReceiptText}>Bekleyen fatura bildirimi yok.</Bos>
          ) : (
            <div className="crm-liste">
              {faturasiz.slice(0, 5).map((i) => <Link key={i.id} href={`/crm/isler/${i.id}?sekme=belge`}><Ikon ikon={ReceiptText} renk="mor" /><div><b>{i.musteri}</b><small>{i.standart} · {paraTam(i.satis)} + KDV</small></div><ChevronRight size={17} /></Link>)}
            </div>
          )}
        </section>
      </div>
      <div className="crm-izgara" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: "0 16px", marginBottom: 0 }}>
        <CariCubuklari baslik="En yüksek alacaklar" satirlar={alacaklar.slice(0, 6)} renk="var(--g1)" bos="Açık alacak yok." />
        <CariCubuklari baslik="En yüksek borçlar" satirlar={borclar.slice(0, 6)} renk="var(--g2)" bos="Açık borç yok." />
      </div>
      <section className="crm-kart">
        <div className="crm-kart-ust"><h2>Son hareketler</h2></div>
        {hareketler.length === 0 ? (
          <Bos ikon={WalletCards}>Henüz cari hareketi yok.</Bos>
        ) : (
          <div className="crm-liste">
            {hareketler.map(({ h, cari }) => {
              const ad = HAREKETLER[h.tur as HareketTuru]?.ad ?? h.tur;
              return (
                <Link key={h.id} href={`/crm/cariler/${h.cariId}?sekme=cari`}>
                  <HareketIkonu tur={h.tur} />
                  <div><b>{cari}</b><small>{h.aciklama && h.aciklama !== ad ? `${ad} · ${h.aciklama}` : ad}</small></div>
                  <div style={{ flex: "none", textAlign: "right" }}><b>{paraYaz(dbKurus(h.toplam))}</b><small>{tarihYaz(h.tarih)}</small></div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

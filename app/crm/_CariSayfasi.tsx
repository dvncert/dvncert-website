import { Award, Building2, FileWarning, HandCoins, Handshake, Plus, Tags, Wallet } from "lucide-react";
import { paraTam } from "@/lib/crm/hesap";
import { cariSatirlari } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import CariFormu from "./_CariFormu";
import { CariTablosu } from "./_Listeler";
import { Ikon, Kpi } from "./_parcalar";
import Pencere from "./_Pencere";

/** Müşteri ve tedarikçi liste sayfalarının ortak gövdesi. */
export default async function CariSayfasi({ tip }: { tip: "musteri" | "tedarikci" }) {
  await oturumGerekli();
  const musteri = tip === "musteri";
  const satirlar = await cariSatirlari(tip);
  const yeni = musteri ? "Yeni müşteri" : "Yeni tedarikçi";
  const alacak = satirlar.reduce((t, s) => t + Math.max(0, s.bakiye), 0);
  const borc = satirlar.reduce((t, s) => t + Math.max(0, -s.bakiye), 0);
  return (
    <>
      <div className="crm-baslik">
        <div>
          <Ikon ikon={musteri ? Building2 : Handshake} renk={musteri ? "mavi" : "mor"} />
          <div>
            <h1>{musteri ? "Müşteriler" : "Tedarikçiler"}</h1>
            <p>{musteri ? "Kartlar, belgeler, evraklar ve bakiyeler" : "Belgelendirme kuruluşları, alış fiyatları ve bakiyeler"}</p>
          </div>
        </div>
        <Pencere baslik={yeni} sinif="crm-btn crm-btn-ana" dugme={<><Plus size={16} /> {yeni}</>}><CariFormu tip={tip} /></Pencere>
      </div>
      <div className="crm-kpi">
        <Kpi ad={musteri ? "Aktif müşteri" : "Aktif tedarikçi"} deger={satirlar.filter((s) => s.aktif).length} ikon={musteri ? Building2 : Handshake} renk={musteri ? "mavi" : "mor"} />
        {musteri ? (
          <>
            <Kpi ad="Müşterilerden alacak" deger={paraTam(alacak)} ikon={HandCoins} renk="yesil" />
            <Kpi ad="İşi olan müşteri" deger={satirlar.filter((s) => s.isSayisi).length} ikon={Award} renk="teal" />
            <Kpi ad="Evrakı eksik" deger={satirlar.filter((s) => s.aktif && s.eksikEvrak).length} ikon={FileWarning} renk="sari" />
          </>
        ) : (
          <>
            <Kpi ad="Tedarikçilere borç" deger={paraTam(borc)} ikon={Wallet} renk="turuncu" />
            <Kpi ad="Tanımlı ürün" deger={satirlar.reduce((t, s) => t + s.urunSayisi, 0)} ikon={Tags} renk="teal" />
            <Kpi ad="Yürütülen iş" deger={satirlar.reduce((t, s) => t + s.isSayisi, 0)} ikon={Award} renk="yesil" />
          </>
        )}
      </div>
      <CariTablosu tip={tip} satirlar={satirlar} />
    </>
  );
}

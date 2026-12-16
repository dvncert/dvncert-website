import { Award, Building2, FileWarning, HandCoins, Handshake, Plus, Tags, UserRoundCheck, UsersRound, Wallet } from "lucide-react";
import { danismanMi, KART_TURLERI, type KartTuru, paraTam } from "@/lib/crm/hesap";
import { cariSatirlari } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import CariFormu from "./_CariFormu";
import { CariTablosu } from "./_Listeler";
import { Ikon, Kpi } from "./_parcalar";
import Pencere from "./_Pencere";

const GORUNUM = {
  musteri: { ikon: Building2, renk: "mavi", alt: "Kartlar, belgeler, evraklar ve bakiyeler" },
  tedarikci: { ikon: Handshake, renk: "mor", alt: "Belgelendirme kuruluşları, alış fiyatları, komisyonlar ve bakiyeler" },
  danisman: { ikon: UserRoundCheck, renk: "teal", alt: "Müşteri getiren danışmanlar, müşterileri ve bakiyeleri" },
};

/** Müşteri, tedarikçi ve danışman liste sayfalarının ortak gövdesi. */
export default async function CariSayfasi({ tip }: { tip: KartTuru }) {
  await oturumGerekli();
  const musteri = tip === "musteri";
  const { ad, cogul } = KART_TURLERI[tip];
  const { ikon, renk, alt } = GORUNUM[tip];
  const hepsi = await cariSatirlari();
  const satirlar = hepsi.filter((s) => s.tip === tip || (tip === "danisman" && danismanMi(s)));
  const kucuk = ad.toLocaleLowerCase("tr-TR");
  const yeni = `Yeni ${kucuk}`;
  const alacak = satirlar.reduce((t, s) => t + Math.max(0, s.bakiye), 0);
  const borc = satirlar.reduce((t, s) => t + Math.max(0, -s.bakiye), 0);
  return (
    <>
      <div className="crm-baslik">
        <div>
          <Ikon ikon={ikon} renk={renk} />
          <div>
            <h1>{cogul}</h1>
            <p>{alt}</p>
          </div>
        </div>
        <Pencere baslik={yeni} sinif="crm-btn crm-btn-ana" dugme={<><Plus size={16} /> {yeni}</>}><CariFormu tip={tip} danismanlar={hepsi.filter(danismanMi)} /></Pencere>
      </div>
      <div className="crm-kpi">
        <Kpi ad={`Aktif ${kucuk}`} deger={satirlar.filter((s) => s.aktif).length} ikon={ikon} renk={renk} />
        {musteri ? (
          <>
            <Kpi ad="Müşterilerden alacak" deger={paraTam(alacak)} ikon={HandCoins} renk="yesil" />
            <Kpi ad="İşi olan müşteri" deger={satirlar.filter((s) => s.isSayisi).length} ikon={Award} renk="teal" />
            <Kpi ad="Evrakı eksik" deger={satirlar.filter((s) => s.aktif && s.eksikEvrak).length} ikon={FileWarning} renk="sari" />
          </>
        ) : tip === "danisman" ? (
          <>
            <Kpi ad="Danışmanlardan alacak" deger={paraTam(alacak)} ikon={HandCoins} renk="yesil" />
            <Kpi ad="Getirdikleri müşteri" deger={satirlar.reduce((t, s) => t + s.musteriSayisi, 0)} ikon={UsersRound} renk="mavi" />
            <Kpi ad="Yürütülen iş" deger={satirlar.reduce((t, s) => t + s.isSayisi, 0)} ikon={Award} renk="turuncu" />
          </>
        ) : (
          <>
            <Kpi ad="Tedarikçilerden alacak" deger={paraTam(alacak)} ikon={HandCoins} renk="yesil" />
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

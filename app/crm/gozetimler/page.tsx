import { BellRing, CalendarClock, CircleCheck, Hourglass, ThumbsUp } from "lucide-react";
import { bugun, gozetimAdi, gunFarki, isKodu } from "@/lib/crm/hesap";
import { gozetimListesi } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { GozetimTablosu } from "../_Listeler";
import { Ikon, Kpi } from "../_parcalar";

export default async function Gozetimler() {
  await oturumGerekli();
  const liste = await gozetimListesi();
  const say = (d: string) => liste.filter((x) => x.g.durum === d).length;
  const yakin = liste.filter((x) => x.g.durum === "bekliyor" && gunFarki(bugun(), x.g.planlananTarih) <= 90).length;
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={CalendarClock} renk="turuncu" /><div><h1>Gözetim takibi</h1><p>Yıllık gözetimler ve belge yenilemeleri</p></div></div></div>
      <div className="crm-kpi">
        <Kpi ad="Bildirilecek (90 gün)" deger={yakin} ikon={BellRing} renk="turuncu" />
        <Kpi ad="Yanıt bekleyen" deger={say("bildirildi")} ikon={Hourglass} renk="sari" />
        <Kpi ad="Müşteri onayladı" deger={say("onaylandi")} ikon={ThumbsUp} renk="yesil" />
        <Kpi ad="Tamamlanan" deger={say("tamamlandi")} ikon={CircleCheck} renk="teal" />
      </div>
      <GozetimTablosu
        satirlar={liste.map(({ g, is, musteri }) => ({ id: g.id, isId: is.id, isKod: isKodu(is.id), musteriId: musteri.id, musteri: musteri.unvan, standart: is.standart, akreditasyon: is.akreditasyon, islem: gozetimAdi(g), tarih: g.planlananTarih, durum: g.durum }))}
      />
    </>
  );
}

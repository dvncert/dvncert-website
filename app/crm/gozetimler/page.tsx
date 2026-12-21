import Link from "next/link";
import { BellRing, CalendarClock, CircleCheck, Hourglass, Send, ThumbsUp } from "lucide-react";
import { bugun, GOZETIM_BILDIRIM, GOZETIM_GORUNME, gozetimAdi, gunFarki, isKodu, KAPALI_GOZETIM, teslimMetni } from "@/lib/crm/hesap";
import { dogrudanTedarikci, gozetimTeklifleri } from "@/lib/crm/gozetim";
import { sonGonderimler, teslimleriYenile } from "@/lib/crm/teslim";
import { birakilanGozetimler, gozetimListesi } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { GozetimTablosu } from "../_Listeler";
import { Ikon, Kpi } from "../_parcalar";

export default async function Gozetimler() {
  await oturumGerekli();
  const [liste, yazilar, birakilan] = await Promise.all([gozetimListesi(), gozetimTeklifleri(), birakilanGozetimler(), teslimleriYenile()]);
  const gonderimler = await sonGonderimler([...new Set([...yazilar.values()].map((y) => y.id))]);
  const gun = bugun();
  const say = (durum: string) => new Set(liste.filter(({ g }) => g.durum === durum).map(({ musteri }) => musteri.id)).size;
  // Tarih sıralı listede her belgenin yalnızca ilk açık işlemi yazıya alınabilir.
  const gorulen = new Set<number>();
  const satirlar = [...liste, ...birakilan].map(({ g, is, musteri }) => {
    const sirada = !KAPALI_GOZETIM.includes(g.durum) && !gorulen.has(is.id);
    if (sirada) gorulen.add(is.id);
    const y = yazilar.get(g.id), gonderim = y && gonderimler.get(y.id);
    const yazi = y && { id: y.id, no: y.no, teslim: gonderim && teslimMetni(gonderim) };
    // Sonraki yılların gözetimleri de "bekliyor" durumundadır; yalnızca sıradaki işlem bildirim bekler.
    const bildirilecek = sirada && g.durum === "bekliyor" && !dogrudanTedarikci(is);
    return {
      id: g.id, isId: is.id, isKod: isKodu(is.id), musteriId: musteri.id, musteri: musteri.unvan,
      standart: is.standart, akreditasyon: is.akreditasyon, islem: gozetimAdi(g), tarih: g.planlananTarih,
      durum: g.durum, yazi, bildirilecek, yakin: gunFarki(gun, g.planlananTarih) <= GOZETIM_GORUNME, hazirla: bildirilecek && !yazi,
    };
  });
  const bildirilecek = (gunSayisi: number) => new Set(satirlar.filter((s) => s.bildirilecek && gunFarki(gun, s.tarih) <= gunSayisi).map((s) => s.musteriId)).size;
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={CalendarClock} renk="turuncu" /><div><h1>Gözetim takibi</h1><p>Firma bazında yıllık gözetimler ve belge yenilemeleri</p></div></div><Link href="/crm/teklifler/yeni?tur=gozetim" className="crm-btn crm-btn-ana"><Send size={15} /> Gözetim yazısı hazırla</Link></div>
      <div className="crm-kpi">
        <Kpi ad="Bildirim gönderilecek" deger={bildirilecek(GOZETIM_GORUNME)} alt={`${GOZETIM_GORUNME} gün içinde; ${bildirilecek(GOZETIM_BILDIRIM)} firmada ${GOZETIM_BILDIRIM} gün veya daha az kaldı`} ikon={BellRing} renk="turuncu" />
        <Kpi ad="Yanıt bekleyen" deger={say("bildirildi")} ikon={Hourglass} renk="sari" />
        <Kpi ad="Müşteri onayladı" deger={say("onaylandi")} ikon={ThumbsUp} renk="yesil" />
        <Kpi ad="Tamamlanan" deger={say("tamamlandi")} ikon={CircleCheck} renk="teal" />
      </div>
      <GozetimTablosu satirlar={satirlar} />
    </>
  );
}

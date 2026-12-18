import Link from "next/link";
import { CalendarCheck, CircleCheck, Hourglass, TimerOff, TrendingUp, Wallet } from "lucide-react";
import type { GelirKodu, GelirToplami, GozetimGeliri } from "@/lib/crm/gozetim-gelir";
import { paraTam, paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { AylikGrafik } from "./_Grafikler";
import { Bos, Durum, Kalan, Kpi } from "./_parcalar";

const yol = (kod: GelirKodu) => `/crm/gozetim-yazilari?durum=${kod}#yazilar`;

function Hucreler({ x }: { x: GelirToplami }) {
  return (
    <>
      <td className="sayi">{x.yazi}<small>{x.firma} firma</small></td>
      <td className="sayi">{paraYaz(x.matrah)}</td>
      <td className="sayi">{paraYaz(x.kdv)}</td>
      <td className="sayi">{paraYaz(x.toplam)}</td>
      <td className="sayi">{paraYaz(x.alis)}{x.maliyetsiz > 0 && <small>{x.maliyetsiz} belgenin maliyeti yok</small>}</td>
      <td className="sayi">{paraYaz(x.matrah - x.alis)}</td>
    </>
  );
}

/** Gözetim yazılarından beklenen ve gerçekleşen gelir. */
export default function GozetimGeliriPaneli({ veri }: { veri: GozetimGeliri }) {
  const { yil, aylar, beklenen, kesin, odemeler, grafikDisi } = veri;
  const s = Object.fromEntries(veri.satirlar.map((x) => [x.kod, x])) as unknown as Record<GelirKodu, GelirToplami>;
  const satir = (kod: GelirKodu, ek?: string) => s[kod].yazi > 0 && (
    <tr key={kod}><td><Link href={yol(kod)}><Durum kod={kod} /></Link>{ek && <small>{ek}</small>}</td><Hucreler x={s[kod]} /></tr>
  );
  return (
    <>
      <div className="crm-kpi">
        <Kpi ad="Beklenen gelir" deger={paraTam(beklenen.matrah)} alt={`KDV hariç, ${beklenen.yazi} yazı`} ikon={Wallet} renk="teal" />
        <Kpi ad="Müşterinin onayladığı" deger={paraTam(kesin.matrah)} alt={`${kesin.yazi} yazı, gözetimi yapılacak`} ikon={CircleCheck} renk="yesil" />
        <Kpi ad="Yanıt bekleyen" deger={paraTam(s.gonderildi.matrah)} alt={`${s.gonderildi.yazi} yazı`} ikon={Hourglass} renk="sari" href={yol("gonderildi")} />
        <Kpi ad="Beklenen brüt kâr" deger={paraTam(beklenen.matrah - beklenen.alis)} alt={beklenen.maliyetsiz ? `${beklenen.maliyetsiz} belgenin maliyeti bilinmiyor` : `Maliyet ${paraTam(beklenen.alis)}`} ikon={TrendingUp} renk="mavi" />
        <Kpi ad="Süresi dolan, yanıtsız" deger={paraTam(s.suredoldu.matrah)} alt={`${s.suredoldu.yazi} yazı, beklenene dahil değil`} ikon={TimerOff} renk="kirmizi" href={yol("suredoldu")} />
        <Kpi ad={`${yil} yılında gerçekleşen`} deger={paraTam(s.islendi.matrah)} alt={`${s.islendi.yazi} yazı, gözetimi tamamlandı`} ikon={CalendarCheck} renk="mor" href={yol("islendi")} />
      </div>

      <div className="crm-sutun crm-esit">
        <div>
          <AylikGrafik baslik="Gözetim ayına göre gelir (KDV hariç)" seriler={["Gerçekleşen", "Beklenen"]} fark="Toplam" topla veri={aylar} />
          {grafikDisi > 0 && <p className="crm-not">Gözetim tarihi bu 12 ayın dışında kalan {paraTam(grafikDisi)} beklenen gelir grafikte yer almaz.</p>}
        </div>
        <section className="crm-kart">
          <div className="crm-kart-ust"><h2>Ödeme vadeleri<small>KDV dahil</small></h2></div>
          {odemeler.length === 0 ? <Bos ikon={CalendarCheck}>Beklenen ödeme yok.</Bos> : (
            <div className="crm-liste">
              {odemeler.slice(0, 6).map((o) => (
                <Link key={o.id} href={`/crm/teklifler/${o.id}`}><div><b>{o.musteri}</b><small>{o.no} · {paraYaz(o.toplam)} · Vade {tarihYaz(o.vade)}</small></div><Kalan tarih={o.vade} /></Link>
              ))}
            </div>
          )}
          <p className="crm-not" style={{ padding: "0 18px 14px", margin: 0 }}>{odemeler.length > 6 && `${odemeler.length - 6} yazı daha var. `}Yazı tarihinden 15 gün sonrası. Tahsilat yazıya bağlanmadığı için ödenip ödenmediği burada görünmez.</p>
        </section>
      </div>

      <section className="crm-kart">
        <div className="crm-kart-ust"><h2>Finansal özet</h2></div>
        <div className="crm-tablo-kap">
          <table className="crm-tablo">
            <thead><tr><th>Durum</th><th className="sayi">Yazı</th><th className="sayi">KDV hariç</th><th className="sayi">KDV</th><th className="sayi">KDV dahil</th><th className="sayi">Maliyet</th><th className="sayi">Brüt kâr</th></tr></thead>
            <tbody>
              {satir("onaylandi")}{satir("inceleme")}{satir("evrak")}{satir("gonderildi")}
              <tr style={{ background: "var(--zemin)", fontWeight: 700 }}><td>Beklenen toplam</td><Hucreler x={beklenen} /></tr>
              {satir("suredoldu", "Beklenene dahil değil")}{satir("taslak", "Henüz gönderilmedi")}{satir("islendi", `${yil} yılı`)}{satir("reddedildi", `${yil} yılı`)}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

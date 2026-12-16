import { AlarmClock, CircleCheckBig } from "lucide-react";
import { crmAyarlari, waSablonu, yaziSablonu } from "@/lib/crm/ayarlar";
import { bankaSatirlari } from "@/lib/crm/banka";
import { HATIRLATMA_ARASI, odemesiGecikenler } from "@/lib/crm/gonderim";
import { paraTam } from "@/lib/crm/hesap";
import { muhatap } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import OdemeFormu from "../_OdemeFormu";
import { Bos, Ikon } from "../_parcalar";

export default async function Odemeler() {
  await oturumGerekli();
  const [liste, sablon, ayar, wa] = await Promise.all([odemesiGecikenler(), yaziSablonu("odeme"), crmAyarlari(), waSablonu("odeme")]);
  const sinir = new Date();
  sinir.setDate(sinir.getDate() - HATIRLATMA_ARASI);
  const firmalar = await Promise.all(liste.map(async ({ cari, faturalar, toplam, son }) => {
    const m = await muhatap(cari);
    return {
      id: cari.id, unvan: cari.unvan, yetkili: m.yetkili, email: m.email, whatsapp: m.whatsapp, danisman: m.danisman?.unvan ?? null, faturalar, toplam,
      son: son?.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) ?? null,
      secili: cari.tip === "musteri" && Boolean(m.email) && (!son || son < sinir),
    };
  }));
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={AlarmClock} renk="turuncu" /><div><h1>Ödeme hatırlatma</h1><p>Vadesi geçmiş fatura: {liste.length} firma, {paraTam(liste.reduce((t, x) => t + x.toplam, 0))}</p></div></div></div>
      {firmalar.length === 0 ? (
        <section className="crm-kart"><Bos ikon={CircleCheckBig}>Vadesi geçmiş fatura yok.</Bos></section>
      ) : (
        <OdemeFormu waSablon={wa.metin} firmalar={firmalar} sablon={{ konu: sablon.konu, metin: sablon.metin }} denemeAdresi={ayar.denemeEposta} banka={bankaSatirlari(ayar)} />
      )}
    </>
  );
}

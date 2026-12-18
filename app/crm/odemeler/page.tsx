import { AlarmClock, CircleAlert, CircleCheckBig, Gavel } from "lucide-react";
import { crmAyarlari, waSablonu, yaziSablonu } from "@/lib/crm/ayarlar";
import { bankaSatirlari } from "@/lib/crm/banka";
import { gecerliSertifikalar, HATIRLATMA_ARASI, IHTAR_SURESI, odemesiGecikenler } from "@/lib/crm/gonderim";
import { bugun, gunEkle, paraTam, teslimMetni } from "@/lib/crm/hesap";
import { teslimleriYenile } from "@/lib/crm/teslim";
import { muhatap } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import OdemeFormu from "../_OdemeFormu";
import { Bos, Ikon, Sekmeler } from "../_parcalar";

const gunYaz = (d: Date) => d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });

export default async function Odemeler({ searchParams }: { searchParams: Promise<{ sekme?: string }> }) {
  await oturumGerekli();
  const ihtar = (await searchParams).sekme === "ihtar";
  if (ihtar) await teslimleriYenile();
  const [liste, sablon, ayar, wa] = await Promise.all([odemesiGecikenler(), yaziSablonu(ihtar ? "ihtar" : "odeme"), crmAyarlari(), waSablonu("odeme")]);
  const belgeler = ihtar ? await gecerliSertifikalar(liste.map((x) => x.cari.id)) : null;
  const sinir = new Date();
  sinir.setDate(sinir.getDate() - HATIRLATMA_ARASI);
  const firmalar = await Promise.all(liste.map(async ({ cari, faturalar, toplam, son, ihtar: sonIhtar }) => {
    const m = await muhatap(cari);
    const teslim = sonIhtar && teslimMetni(sonIhtar);
    return {
      id: cari.id, unvan: cari.unvan, yetkili: m.yetkili, email: m.email, whatsapp: m.whatsapp, danisman: m.danisman?.unvan ?? null, faturalar, toplam,
      son: son && gunYaz(son),
      ihtar: sonIhtar && teslim && { tarih: gunYaz(sonIhtar.olusturulma), durum: teslim.ad, hata: teslim.hata },
      sertifikalar: belgeler?.get(cari.id) ?? [],
      // İhtar gidecek firmalar tek tek seçilir; yakında ihtar giden firmaya hatırlatma önerilmez.
      secili: !ihtar && cari.tip === "musteri" && Boolean(m.email) && (!son || son < sinir) && (!sonIhtar || sonIhtar.olusturulma < sinir),
    };
  }));
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={ihtar ? Gavel : AlarmClock} renk={ihtar ? "kirmizi" : "turuncu"} /><div><h1>{ihtar ? "İhtar bildirimi" : "Ödeme hatırlatma"}</h1><p>Vadesi geçmiş fatura: {liste.length} firma, {paraTam(liste.reduce((t, x) => t + x.toplam, 0))}</p></div></div></div>
      <Sekmeler yol="/crm/odemeler" secili={ihtar ? "ihtar" : "hatirlatma"} sekmeler={[{ kod: "hatirlatma", ad: "Ödeme hatırlatma", ikon: AlarmClock }, { kod: "ihtar", ad: "İhtar bildirimi", ikon: Gavel }]} />
      {firmalar.length === 0 ? (
        <section className="crm-kart"><Bos ikon={CircleCheckBig}>Vadesi geçmiş fatura yok.</Bos></section>
      ) : (
        <>
          {ihtar && <p className="crm-talep-uyari" style={{ marginTop: 16 }}><CircleAlert size={16} /> <span>İhtar göndereceğiniz firmaları kendiniz seçin. E-posta yalnızca bildirimdir, sertifikayı askıya almaz. Süre dolduğunda ödeme yapılmadıysa askı işlemini sertifikanın kayıtlı olduğu sistemde ayrıca yapın.</span></p>}
          <OdemeFormu key={ihtar ? "ihtar" : "odeme"} sonTarih={ihtar ? gunEkle(bugun(), IHTAR_SURESI) : undefined} waSablon={wa.metin} firmalar={firmalar} sablon={{ konu: sablon.konu, metin: sablon.metin }} denemeAdresi={ayar.denemeEposta} banka={bankaSatirlari(ayar)} />
        </>
      )}
    </>
  );
}

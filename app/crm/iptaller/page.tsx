import { CircleAlert, CircleCheckBig, FileX2 } from "lucide-react";
import { crmAyarlari, yaziSablonu } from "@/lib/crm/ayarlar";
import { teslimMetni } from "@/lib/crm/hesap";
import { IPTAL_GUNU, iptalAdaylari } from "@/lib/crm/iptal";
import { teslimleriYenile } from "@/lib/crm/teslim";
import { muhatap } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import IptalFormu from "../_IptalFormu";
import { Bos, Ikon } from "../_parcalar";

const gunYaz = (d: Date) => d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });

export default async function Iptaller() {
  await oturumGerekli();
  await teslimleriYenile();
  const [liste, sablon, ayar] = await Promise.all([iptalAdaylari(), yaziSablonu("iptal"), crmAyarlari()]);
  const firmalar = await Promise.all(liste.map(async ({ cari, belgeler, yazi, son, uyarilar }) => {
    const m = await muhatap(cari), teslim = son && teslimMetni(son);
    return { id: cari.id, unvan: cari.unvan, yetkili: m.yetkili, email: m.email, danisman: m.danisman?.unvan ?? null, belgeler, uyarilar, yazi: yazi && gunYaz(yazi), son: son && teslim && { tarih: gunYaz(son.olusturulma), durum: teslim.ad, hata: teslim.hata } };
  }));
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={FileX2} renk="kirmizi" /><div><h1>İptal bildirimleri</h1><p>Geçerlilik süresi en az {IPTAL_GUNU} gün önce dolmuş, gözetimi veya yenilemesi yapılmamış sertifikalar</p></div></div></div>
      {firmalar.length === 0 ? (
        <section className="crm-kart"><Bos ikon={CircleCheckBig}>İptal bildirimi gönderilecek firma yok.</Bos></section>
      ) : (
        <>
          <p className="crm-talep-uyari" style={{ marginTop: 16 }}><CircleAlert size={16} /> <span>Göndereceğiniz firmaları kendiniz seçin. E-posta yalnızca bildirimdir; iptal işlemini sertifikanın kayıtlı olduğu sistemde ayrıca yapın. Firma devam etmeyecekse Gözetim Takibi&apos;nden &quot;Devam etmiyor&quot; ile listeden çıkarabilirsiniz.</span></p>
          <IptalFormu firmalar={firmalar} sablon={{ konu: sablon.konu, metin: sablon.metin }} denemeAdresi={ayar.denemeEposta} />
        </>
      )}
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { BellRing, ChevronLeft } from "lucide-react";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { bankaSatirlari } from "@/lib/crm/banka";
import { gozetimBasligi, gozetimOzeti, gozetimYazisi } from "@/lib/crm/bildirim";
import { gozetimGetir } from "@/lib/crm/gonderim";
import { gozetimAdi, tarihYaz } from "@/lib/crm/hesap";
import { muhatap } from "@/lib/crm/veri";
import { GOZETIM_DUGMESI, GOZETIM_NOTU } from "@/lib/crm/yazilar";
import { oturumGerekli } from "@/lib/crm/yetki";
import EpostaFormu from "../../../_EpostaFormu";
import { Ikon } from "../../../_parcalar";
import { FormKoru } from "../../../_Pencere";
import { gozetimGonder } from "../../../gonderim-actions";

export default async function GozetimGonder({ params }: { params: Promise<{ id: string }> }) {
  await oturumGerekli();
  const k = await gozetimGetir(Number((await params).id));
  if (!k) notFound();
  const { g, is, musteri } = k;
  const [kime, ayar] = await Promise.all([muhatap(musteri), crmAyarlari()]);
  const yazi = await gozetimYazisi(g, is, musteri, kime);
  return (
    <>
      <Link href={`/crm/isler/${is.id}?sekme=gozetim`} className="crm-geri"><ChevronLeft size={15} /> {is.standart}</Link>
      <div className="crm-baslik">
        <div><Ikon ikon={BellRing} /><div><h1>{gozetimBasligi(g)}</h1><p>{musteri.unvan} · {is.standart} · {gozetimAdi(g)}, {tarihYaz(g.planlananTarih)}</p></div></div>
      </div>
      <section className="crm-kart crm-kart-ic" style={{ maxWidth: 820 }}>
        <FormKoru anahtar={`gozetim:${g.id}`}>
          <EpostaFormu
            action={gozetimGonder}
            gizli={{ gozetimId: g.id }}
            alici={kime.email}
            danisman={kime.danisman?.unvan ?? null}
            yazi={yazi}
            baslik={gozetimBasligi(g)}
            ozet={gozetimOzeti(g, is, musteri)}
            dugme={GOZETIM_DUGMESI}
            dipnot={GOZETIM_NOTU}
            denemeAdresi={ayar.denemeEposta}
            banka={bankaSatirlari(ayar)}
          />
        </FormKoru>
      </section>
    </>
  );
}

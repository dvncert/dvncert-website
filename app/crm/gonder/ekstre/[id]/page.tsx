import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, CircleAlert, Scale } from "lucide-react";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { bakiyeYazisi, EKSTRE_DUGMESI, EKSTRE_NOTU, ekstreOzeti } from "@/lib/crm/ekstre";
import { cariEkstresi, cariGetir, onerilenYazi } from "@/lib/crm/gonderim";
import { bakiyeAciklama, bugun, paraYaz, tarihGecerli, tarihYaz } from "@/lib/crm/hesap";
import { YAZILAR } from "@/lib/crm/yazilar";
import { oturumGerekli } from "@/lib/crm/yetki";
import EpostaFormu from "../../../_EpostaFormu";
import { Ikon } from "../../../_parcalar";
import { FormKoru } from "../../../_Pencere";
import { ekstreyiGonder } from "../../../gonderim-actions";

export default async function EkstreGonder({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ bas?: string; bit?: string }> }) {
  await oturumGerekli();
  const cari = await cariGetir(Number((await params).id));
  if (!cari) notFound();
  const a = await searchParams, gun = bugun();
  const bit = a.bit && tarihGecerli(a.bit) ? a.bit : gun;
  const bas = a.bas && tarihGecerli(a.bas) && a.bas <= bit ? a.bas : `${bit.slice(0, 4)}-01-01`;
  const [e, { denemeEposta }] = await Promise.all([cariEkstresi(cari.id, bas, bit), crmAyarlari()]);
  const oneri = await onerilenYazi("ekstre", cari, { tarih: tarihYaz(bit), bakiye: bakiyeYazisi(e.bakiye) });
  const faturasiz = e.satirlar.filter((s) => s.aciklama.includes("(faturasız)")).length;
  // Cari değişirse eski bakiyeyi taşıyan metin geri yüklenmesin.
  const anahtar = `ekstre:${cari.id}:${bas}:${bit}:${e.bakiye}:${e.satirlar.length}`;
  return (
    <>
      <Link href={`/crm/cariler/${cari.id}?sekme=cari`} className="crm-geri"><ChevronLeft size={15} /> {cari.unvan}</Link>
      <div className="crm-baslik"><div><Ikon ikon={Scale} renk="yesil" /><div><h1>Cari ekstre ve mutabakat</h1><p>{cari.unvan} · {paraYaz(Math.abs(e.bakiye))} {bakiyeAciklama(e.bakiye)}</p></div></div></div>
      <form method="get" className="crm-kart crm-kart-ic" style={{ maxWidth: 820 }}>
        <div className="crm-izgara">
          <label>Başlangıç<input type="date" name="bas" required defaultValue={bas} key={bas} className="crm-girdi" /></label>
          <label>Bitiş<input type="date" name="bit" required max={gun} defaultValue={bit} key={bit} className="crm-girdi" /></label>
        </div>
        <button className="crm-btn">Dönemi uygula</button>
      </form>
      {faturasiz > 0 && <p className="crm-talep-uyari" style={{ maxWidth: 820 }}><CircleAlert size={16} /> <span>Ekstrede {faturasiz} faturasız kayıt var ve karşı tarafa &quot;(faturasız)&quot; açıklamasıyla gider. Göndermeden önce PDF&apos;i kontrol edin.</span></p>}
      <section className="crm-kart crm-kart-ic" style={{ maxWidth: 820 }}>
        <FormKoru key={anahtar} anahtar={anahtar}>
          <EpostaFormu
            action={ekstreyiGonder}
            gizli={{ cariId: cari.id, bas, bit, bakiye: e.bakiye, satir: e.satirlar.length }}
            {...oneri}
            baslik={YAZILAR.ekstre.baslik}
            ozet={ekstreOzeti(e, cari.unvan)}
            dugme={EKSTRE_DUGMESI}
            dipnot={EKSTRE_NOTU}
            denemeAdresi={denemeEposta}
            pdf={{ ad: "Kaşeli ve imzalı cari ekstre (PDF)", href: `/api/crm/ekstre/${cari.id}/pdf?bas=${bas}&bit=${bit}` }}
          />
        </FormKoru>
      </section>
    </>
  );
}

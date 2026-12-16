import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Award, ChevronLeft, MailCheck } from "lucide-react";
import { crmIsler } from "@/lib/db/schema";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { cariGetir, onerilenYazi, sertifikalar } from "@/lib/crm/gonderim";
import { YAZILAR } from "@/lib/crm/yazilar";
import { oturumGerekli } from "@/lib/crm/yetki";
import EpostaFormu from "../../../_EpostaFormu";
import { Bos, Ikon } from "../../../_parcalar";
import { FormKoru } from "../../../_Pencere";
import { sertifikaGonder, sertifikaGonderildiSay } from "../../../gonderim-actions";

export default async function SertifikaGonder({ params }: { params: Promise<{ id: string }> }) {
  await oturumGerekli();
  const cari = await cariGetir(Number((await params).id));
  if (cari?.tip !== "musteri") notFound();
  const [liste, oneri, { denemeEposta }] = await Promise.all([sertifikalar(eq(crmIsler.musteriId, cari.id)), onerilenYazi("sertifika", cari, {}), crmAyarlari()]);
  const bekleyen = liste.filter((x) => !x.epostaTarihi);
  return (
    <>
      <Link href={`/crm/cariler/${cari.id}?sekme=isler`} className="crm-geri"><ChevronLeft size={15} /> {cari.unvan}</Link>
      <div className="crm-baslik">
        <div><Ikon ikon={MailCheck} /><div><h1>Sertifikaları gönder</h1><p>{cari.unvan}</p></div></div>
        {bekleyen.length > 0 && <form action={sertifikaGonderildiSay}><input type="hidden" name="cariId" value={cari.id} /><button className="crm-btn">Zaten gönderildi, listeden çıkar</button></form>}
      </div>
      <section className="crm-kart crm-kart-ic" style={{ maxWidth: 820 }}>
        {liste.length === 0 ? (
          <Bos ikon={Award}>Bu müşterinin yüklenmiş sertifikası yok.</Bos>
        ) : (
          <FormKoru anahtar={`sertifika:${cari.id}`}>
            <EpostaFormu
              action={sertifikaGonder}
              gizli={{ cariId: cari.id }}
              {...oneri}
              baslik={YAZILAR.sertifika.baslik}
              denemeAdresi={denemeEposta}
              ekler={liste.map((x) => ({ id: x.evrakId, ad: x.dosyaAdi, href: `/api/crm/evrak/${x.evrakId}`, secili: bekleyen.length ? !x.epostaTarihi : true, ozet: x.ozet, not: x.epostaAlici ? `${x.epostaAlici} adresine gönderildi` : undefined }))}
            />
          </FormKoru>
        )}
      </section>
    </>
  );
}

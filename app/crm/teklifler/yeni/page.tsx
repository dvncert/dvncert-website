import Link from "next/link";
import { ChevronLeft, ChevronRight, FilePlus2 } from "lucide-react";
import { bugun } from "@/lib/crm/hesap";
import { EGITIM_YONTEMLERI, TEKLIF_TURLERI, type TeklifTuru, turMu, VARSAYILAN_PLAN, VARSAYILAN_SARTLAR } from "@/lib/crm/teklif";
import { sonOdeme } from "@/lib/crm/teklif-veri";
import { gunEkle } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { Ikon, TeklifIkon } from "../../_parcalar";
import TeklifDuzenleyici from "../../_TeklifDuzenleyici";

export default async function YeniTeklif({ searchParams }: { searchParams: Promise<{ tur?: string; musteri?: string }> }) {
  await oturumGerekli();
  const { tur, musteri } = await searchParams;
  const musteriId = Number(musteri) || 0;
  const ek = musteriId ? `&musteri=${musteriId}` : "";
  if (!turMu(tur)) {
    return (
      <>
        <Link href="/crm/teklifler" className="crm-geri"><ChevronLeft size={15} /> Teklifler</Link>
        <div className="crm-baslik"><div><Ikon ikon={FilePlus2} renk="turuncu" /><div><h1>Yeni teklif</h1><p>Teklif türünü seçin</p></div></div></div>
        <section className="crm-kart crm-liste">
          {(Object.keys(TEKLIF_TURLERI) as TeklifTuru[]).map((k) => (
            <Link key={k} href={`/crm/teklifler/yeni?tur=${k}${ek}`}><TeklifIkon tur={k} /><div><b>{TEKLIF_TURLERI[k].ad}</b><small>{TEKLIF_TURLERI[k].alt}</small></div><ChevronRight size={17} /></Link>
          ))}
        </section>
      </>
    );
  }
  const gun = bugun();
  return (
    <>
      <Link href={`/crm/teklifler/yeni?${ek.slice(1)}`} className="crm-geri"><ChevronLeft size={15} /> Teklif türü</Link>
      <div className="crm-baslik"><div><TeklifIkon tur={tur} /><div><h1>Yeni {TEKLIF_TURLERI[tur].ad.toLocaleLowerCase("tr-TR")} teklifi</h1><p>{TEKLIF_TURLERI[tur].alt}</p></div></div></div>
      <TeklifDuzenleyici
        ilk={{
          tur, musteriId, yeni: { unvan: "", yetkili: "", email: "", telefon: "" }, tarih: gun, gecerlilik: gunEkle(gun, 30), tutar: "",
          odeme: await sonOdeme(tur), sartlar: VARSAYILAN_SARTLAR[tur].join("\n"),
          detay: {
            adresler: "", calisan: "", kapsam: "", kapsamEn: "", yontem: EGITIM_YONTEMLERI[0], yer: "", egitimTarihi: "", baslangic: "", gozetim: "",
            plan: tur === "danismanlik" ? VARSAYILAN_PLAN.map((a) => ({ ...a, bas: String(a.bas), sure: String(a.sure) })) : [],
          },
          kalemler: [{ ad: tur === "danismanlik" ? "Yönetim Sistemi Danışmanlığı" : "", akreditasyon: "", urun: "", marka: "", tip: "", slug: "", miktar: "1", birim: "kisi", maliyet: "" }],
        }}
      />
    </>
  );
}

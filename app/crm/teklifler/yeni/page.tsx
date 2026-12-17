import Link from "next/link";
import { CalendarCheck, ChevronLeft, ChevronRight, FilePlus2 } from "lucide-react";
import { bugun, GOZETIM_GORUNME } from "@/lib/crm/hesap";
import { uygunGozetimler } from "@/lib/crm/gozetim";
import { gozetimGorevleri } from "@/lib/crm/gozetim-gorev";
import { EGITIM_YONTEMLERI, TEKLIF_TURLERI, type TeklifTuru, turMu, VARSAYILAN_PLAN, VARSAYILAN_SARTLAR } from "@/lib/crm/teklif";
import { sonOdeme } from "@/lib/crm/teklif-veri";
import { gunEkle } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { Bos, Ikon, TeklifIkon } from "../../_parcalar";
import TeklifDuzenleyici from "../../_TeklifDuzenleyici";

export default async function YeniTeklif({ searchParams }: { searchParams: Promise<{ tur?: string; musteri?: string; gozetim?: string }> }) {
  await oturumGerekli();
  const { tur, musteri, gozetim } = await searchParams;
  const musteriId = Number(musteri) || 0;
  const ek = musteriId ? `&musteri=${musteriId}` : "";
  if (!turMu(tur)) {
    return (
      <>
        <Link href="/crm/teklifler" className="crm-geri"><ChevronLeft size={15} /> Teklifler</Link>
        <div className="crm-baslik"><div><Ikon ikon={FilePlus2} renk="turuncu" /><div><h1>Yeni teklif</h1><p>Teklif türünü seçin</p></div></div></div>
        <section className="crm-kart crm-liste">
          {(Object.keys(TEKLIF_TURLERI) as TeklifTuru[]).filter(k => k !== "gozetim").map((k) => (
            <Link key={k} href={`/crm/teklifler/yeni?tur=${k}${ek}`}><TeklifIkon tur={k} /><div><b>{TEKLIF_TURLERI[k].ad}</b><small>{TEKLIF_TURLERI[k].alt}</small></div><ChevronRight size={17} /></Link>
          ))}
        </section>
      </>
    );
  }
  const gun = bugun();
  if (tur === "gozetim" && !musteriId) {
    const bekleyen = (await gozetimGorevleri()).filter((x) => !x.teklif && !x.bildirildi);
    return (
      <>
        <Link href="/crm/gozetim-yazilari" className="crm-geri"><ChevronLeft size={15} /> Gözetim Yazıları</Link>
        <div className="crm-baslik"><div><TeklifIkon tur={tur} /><div><h1>Yeni gözetim bildirimi</h1><p>Gözetimine {GOZETIM_GORUNME} günden az kalan müşteriler</p></div></div></div>
        <section className="crm-kart crm-liste">
          {bekleyen.length === 0 && <Bos ikon={CalendarCheck}>Bildirim bekleyen müşteri yok.</Bos>}
          {bekleyen.map((x) => (
            <Link key={x.musteriId} href={`/crm/teklifler/yeni?tur=gozetim&musteri=${x.musteriId}`}><TeklifIkon tur={tur} /><div><b>{x.unvan}</b><small>{x.standartlar.join(", ")} · {x.sure}</small></div><ChevronRight size={17} /></Link>
          ))}
        </section>
      </>
    );
  }
  // Aynı müşterinin yaklaşan bütün belgeleri tek bildirimde gelir.
  const uygun = tur === "gozetim" ? await uygunGozetimler(musteriId) : [];
  const gozetimKalemi = uygun.filter((x) => x.id === Number(gozetim) || x.tarih <= gunEkle(gun, GOZETIM_GORUNME));
  if (tur === "gozetim" && !uygun.length) {
    return (
      <>
        <Link href={`/crm/cariler/${musteriId}?sekme=isler`} className="crm-geri"><ChevronLeft size={15} /> Müşteri kartı</Link>
        <section className="crm-kart"><Bos ikon={CalendarCheck}>Bu müşterinin bildirim gönderilecek gözetimi yok. Hazırlanmış bildirimi Gözetim Yazıları sayfasında bulabilirsiniz.</Bos></section>
      </>
    );
  }
  const bosKalem = { ad: "", akreditasyon: "", urun: "", marka: "", tip: "", slug: "", miktar: "1", birim: "kisi", maliyet: "" };
  return (
    <>
      <Link href={tur === "gozetim" ? "/crm/gozetim-yazilari" : `/crm/teklifler/yeni?${ek.slice(1)}`} className="crm-geri"><ChevronLeft size={15} /> {tur === "gozetim" ? "Gözetim Yazıları" : "Teklif türü"}</Link>
      <div className="crm-baslik"><div><TeklifIkon tur={tur} /><div><h1>Yeni {TEKLIF_TURLERI[tur].ad.toLocaleLowerCase("tr-TR")} {tur === "gozetim" ? "bildirimi" : "teklifi"}</h1><p>{TEKLIF_TURLERI[tur].alt}</p></div></div></div>
      <TeklifDuzenleyici
        ilk={{
          tur, musteriId, yeni: { unvan: "", yetkili: "", email: "", telefon: "" }, tarih: gun, gecerlilik: gunEkle(gun, 30), tutar: "",
          odeme: await sonOdeme(tur), sartlar: VARSAYILAN_SARTLAR[tur].join("\n"),
          detay: {
            adresler: "", calisan: "", kapsam: "", kapsamEn: "", yontem: EGITIM_YONTEMLERI[0], yer: "", egitimTarihi: "", baslangic: "", gozetim: "",
            plan: tur === "danismanlik" ? VARSAYILAN_PLAN.map((a) => ({ ...a, bas: String(a.bas), sure: String(a.sure) })) : [],
          },
          kalemler: tur === "gozetim"
            ? gozetimKalemi.map((x) => ({ ...bosKalem, ad: x.standart, gozetimId: x.id }))
            : [{ ...bosKalem, ad: tur === "danismanlik" ? "Yönetim Sistemi Danışmanlığı" : "" }],
        }}
      />
    </>
  );
}

import { secilenStandartlar } from "@/lib/basvuru-standartlari";
import { basvurular } from "@/lib/crm/basvuru";
import TeknikBelgeler from "../../_TeknikBelgeler";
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

export default async function YeniTeklif({ searchParams }: { searchParams: Promise<{ tur?: string; musteri?: string; gozetim?: string; basvuru?: string }> }) {
  await oturumGerekli();
  const { tur, musteri, gozetim, basvuru } = await searchParams;
  const musteriId = Number(musteri) || 0;
  const no = Number(basvuru);
  const b = tur !== "gozetim" && Number.isInteger(no) && no > 0 && no < 2 ** 31 ? (await basvurular(no))[0] : undefined;
  const ek = b ? "&basvuru=" + b.id : musteriId ? `&musteri=${musteriId}` : "";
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
  const standartlar = tur === "sistem" && b?.tur === "sistem" ? secilenStandartlar(b.konu ?? "") : [];
  const bosKalem = { ad: "", akreditasyon: "", urun: "", marka: "", tip: "", slug: "", miktar: "1", birim: "kisi", maliyet: "" };
  return (
    <>
      <Link href={tur === "gozetim" ? "/crm/gozetim-yazilari" : `/crm/teklifler/yeni?${ek.slice(1)}`} className="crm-geri"><ChevronLeft size={15} /> {tur === "gozetim" ? "Gözetim Yazıları" : "Teklif türü"}</Link>
      <div className="crm-baslik"><div><TeklifIkon tur={tur} /><div><h1>Yeni {TEKLIF_TURLERI[tur].ad.toLocaleLowerCase("tr-TR")} {tur === "gozetim" ? "bildirimi" : "teklifi"}</h1><p>{TEKLIF_TURLERI[tur].alt}</p></div></div></div>
      {b && <div className="crm-kart crm-kart-ic" style={{ whiteSpace: "pre-line" }}><b>Başvuru #{b.id} · {b.konu}</b><p>{b.unvan} · {b.yer} · {b.ayrinti} {b.akreditasyon} {b.calisan && b.calisan + (b.tur === "egitim" ? " katılımcı" : " çalışan")}</p><p>Merkez — {b.merkez}</p>{b.adresler && <p>Belgelendirilecek adresler — {b.adresler}</p>}{b.sektor && <p>{b.sektor} · {b.faaliyet}</p>}<p>{b.kapsam}</p>{b.faaliyet && <p>Kapsam önerisini aşağıdaki Türkçe kapsam alanında kontrol edip düzenleyebilirsiniz.</p>}<p>{b.mesaj}</p><TeknikBelgeler belgeler={b.belgeler} /></div>}
      <TeklifDuzenleyici
        ilk={{
          tur, musteriId, yeni: { unvan: b?.unvan ?? "", yetkili: b?.ad ?? "", email: b?.email ?? "", telefon: b?.telefon ?? "", adres: b?.merkez ?? "", belgeAdresleri: b?.adresler ?? "" }, tarih: gun, gecerlilik: gunEkle(gun, 30), tutar: "",
          odeme: await sonOdeme(tur), sartlar: VARSAYILAN_SARTLAR[tur].join("\n"),
          detay: {
            adresler: b?.adresler ?? "", calisan: b?.calisan ?? "", kapsam: b?.oneri ?? "", kapsamEn: "", yontem: tur === "egitim" && b && EGITIM_YONTEMLERI.includes(b.ayrinti) ? b.ayrinti : EGITIM_YONTEMLERI[0], yer: "", egitimTarihi: "", baslangic: "", gozetim: "",
            plan: tur === "danismanlik" ? VARSAYILAN_PLAN.map((a) => ({ ...a, bas: String(a.bas), sure: String(a.sure) })) : [],
          },
          kalemler: tur === "gozetim"
            ? gozetimKalemi.map((x) => ({ ...bosKalem, ad: x.standart, gozetimId: x.id }))
            : tur === "egitim" && b?.kurslar.length ? b.kurslar.map(e => ({ ...bosKalem, ad: e.baslik, slug: e.slug, miktar: b.calisan }))
            : standartlar.length ? standartlar.map(ad => ({ ...bosKalem, ad, akreditasyon: b?.akreditasyon === "TÜRKAK" ? "TÜRKAK" : "" }))
            : [{ ...bosKalem, urun: tur === "urun" ? b?.konu ?? "" : "", miktar: tur === "egitim" ? b?.calisan || "1" : "1", ad: tur === "denetim" ? b?.konu || "2. Taraf Denetimi" : tur === "danismanlik" ? (b?.konu && b.konu.length <= 180 ? b.konu + " danışmanlığı" : "Danışmanlık hizmeti") : "" }],
        }}
      />
    </>
  );
}

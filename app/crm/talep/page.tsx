import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq, isNotNull, ne } from "drizzle-orm";
import { Award, Building2, ChevronLeft, FileText, Handshake, Mail, Send, TriangleAlert } from "lucide-react";
import { db } from "@/lib/db";
import { crmCariler, crmIsler } from "@/lib/db/schema";
import { AKREDITESIZ } from "@/lib/crm/teklif";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { basimYazisi } from "@/lib/crm/bildirim";
import { boyutYaz, isKodu, ZORUNLU_EVRAKLAR } from "@/lib/crm/hesap";
import { evrakListesi } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { basimTalebiGonder } from "../actions";
import Gonder from "../_Gonder";
import { DenemeDugmesi } from "../_EpostaFormu";
import TalepYazisi from "../_TalepYazisi";
import { Bos, Ikon, StdIkon } from "../_parcalar";
import { FormKoru } from "../_Pencere";

/** Tedarikçiye belge basım talebi: gidecek bilgiler ve ekler burada son kez kontrol edilir. */
export default async function TalepSayfasi({ searchParams }: { searchParams: Promise<{ musteri?: string; tedarikci?: string; is?: string }> }) {
  await oturumGerekli();
  const q = await searchParams;
  const musteriId = Number(q.musteri);
  const musteri = Number.isInteger(musteriId) ? (await db.select().from(crmCariler).where(and(eq(crmCariler.id, musteriId), eq(crmCariler.tip, "musteri"))))[0] : null;
  if (!musteri) notFound();
  const [satirlar, evraklar] = await Promise.all([
    db
      .select({ is: crmIsler, tedarikci: { id: crmCariler.id, unvan: crmCariler.unvan, email: crmCariler.email, yetkili: crmCariler.yetkili } })
      .from(crmIsler)
      .innerJoin(crmCariler, eq(crmIsler.tedarikciId, crmCariler.id))
      .where(and(eq(crmIsler.musteriId, musteriId), ne(crmIsler.durum, "iptal"), isNotNull(crmIsler.tedarikciId)))
      .orderBy(asc(crmIsler.id)),
    evrakListesi(musteriId),
  ]);
  const geri = <Link href={`/crm/cariler/${musteriId}`} className="crm-geri"><ChevronLeft size={15} /> {musteri.unvan}</Link>;
  const tedarikciler = [...new Map(satirlar.map((s) => [s.tedarikci.id, s.tedarikci])).values()];
  const secili =
    satirlar.find((s) => s.is.id === Number(q.is))?.tedarikci ??
    tedarikciler.find((t) => t.id === Number(q.tedarikci)) ??
    satirlar.find((s) => s.is.durum === "acik")?.tedarikci ??
    tedarikciler[0];
  if (!secili) return <>{geri}<section className="crm-kart"><Bos ikon={Handshake}>Talep göndermek için önce bu müşteriye tedarikçisi seçilmiş bir iş açın.</Bos></section></>;

  const isler = satirlar.filter((s) => s.tedarikci.id === secili.id).map((s) => s.is);
  const acikVar = isler.some((i) => i.durum === "acik");
  const isSecili = (i: (typeof isler)[number]) => (q.is ? i.id === Number(q.is) || i.durum === "acik" : !acikVar || i.durum === "acik");
  // Her yasal evrakın en yeni dosyası seçili gelir; liste yeniden eskiye sıralıdır.
  const enYeni = new Set(ZORUNLU_EVRAKLAR.map(([t]) => evraklar.find((e) => e.tur === t)?.id));
  const dosyalar = evraklar.filter((e) => e.tur !== "belge").sort((a, b) => Number(enYeni.has(b.id)) - Number(enYeni.has(a.id)));
  const eksik = ZORUNLU_EVRAKLAR.filter(([t]) => !evraklar.some((e) => e.tur === t)).map(([, ad]) => ad);

  const [yazi, { denemeEposta }] = await Promise.all([basimYazisi(musteri, secili), crmAyarlari()]);

  return (
    <>
      {geri}
      <div className="crm-baslik">
        <div>
          <Ikon ikon={Send} renk="teal" />
          <div><h1>Belge basım talebi</h1><p>Sertifikaya yazılacak bilgiler ve resmi evraklar tedarikçiye e-posta ile gider</p></div>
        </div>
      </div>
      {tedarikciler.length > 1 && (
        <div className="crm-dugmeler" style={{ marginBottom: 14 }}>
          {tedarikciler.map((t) => <Link key={t.id} href={`/crm/talep?musteri=${musteriId}&tedarikci=${t.id}`} className={`crm-btn ${t.id === secili.id ? "crm-btn-ana" : ""}`}><Handshake size={15} /> {t.unvan}</Link>)}
        </div>
      )}
      <FormKoru anahtar="talep">
        <form action={basimTalebiGonder} key={secili.id}>
          <input type="hidden" name="musteriId" value={musteriId} />
          <input type="hidden" name="tedarikciId" value={secili.id} />

          <section className="crm-kart crm-talep">
            <header><Ikon ikon={Mail} renk="mor" /><h2>Alıcı<small>{[secili.unvan, secili.yetkili].filter(Boolean).join(" · ")}</small></h2></header>
            {secili.email ? <p className="crm-talep-alici">{secili.email}</p> : <p className="crm-borclu">Tedarikçi kartında e-posta yok. <Link href={`/crm/cariler/${secili.id}`} className="crm-bag">Kartı aç</Link></p>}
          </section>

          <section className="crm-kart crm-talep">
            <header><Ikon ikon={Building2} renk="mavi" /><h2>Kuruluş<small>Sertifikada yazacağı şekliyle</small></h2></header>
            <div className="crm-izgara" style={{ margin: 0 }}>
              <label className="crm-tam">Ticari ünvan<input readOnly value={musteri.unvan} className="crm-girdi" /></label>
              <label className="crm-tam">Sertifikada yazacak adresler (her satıra bir adres)<textarea name="belgeAdresleri" required rows={3} defaultValue={musteri.belgeAdresleri ?? musteri.adres ?? ""} className="crm-girdi" /></label>
            </div>
          </section>

          <section className="crm-kart crm-talep">
            <header><Ikon ikon={Award} renk="teal" /><h2>Basılacak standartlar<small>Kapsamda yaptığınız değişiklik işe de kaydedilir</small></h2></header>
            {isler.map((i) => (
              <div key={i.id} className="crm-talep-std">
                <label>
                  <input type="checkbox" name={`is-${i.id}`} defaultChecked={isSecili(i)} className="crm-anahtar" />
                  <StdIkon ad={i.standart} />
                  <span className="crm-talep-ad"><b>{i.standart}</b><small>{isKodu(i.id)}{i.durum === "belgelendi" ? " · belgesi çıkmış" : ""}</small></span>
                  <span className={`crm-etiket ${i.akreditasyon ? "crm-etiket-iyi" : ""}`}>{i.akreditasyon || AKREDITESIZ}</span>
                </label>
                <div className="crm-izgara" style={{ margin: 0 }}>
                  <label>Kapsam (Türkçe)<textarea name={`kapsam-${i.id}`} rows={3} defaultValue={i.kapsam ?? ""} className="crm-girdi" /></label>
                  <label>Kapsam (İngilizce)<textarea name={`kapsamEn-${i.id}`} lang="en" rows={3} defaultValue={i.kapsamEn ?? ""} className="crm-girdi" /></label>
                </div>
              </div>
            ))}
          </section>

          <section className="crm-kart crm-talep">
            <header><Ikon ikon={FileText} renk="yesil" /><h2>Ekler<small>Seçili dosyalar e-postaya eklenir, toplam en fazla 25 MB</small></h2></header>
            {eksik.length > 0 && <p className="crm-talep-uyari"><TriangleAlert size={16} /> Eksik evrak: {eksik.join(", ")}</p>}
            {dosyalar.map((e) => (
              <label key={e.id} className="crm-talep-dosya">
                <input type="checkbox" name={`evrak-${e.id}`} defaultChecked={enYeni.has(e.id)} className="crm-anahtar" />
                <span><b>{e.ad}</b><small>{e.dosyaAdi} · {boyutYaz(e.boyut)}</small></span>
                <a href={`/api/crm/evrak/${e.id}`} target="_blank" rel="noreferrer" className="crm-bag">Aç</a>
              </label>
            ))}
          </section>

          <section className="crm-kart crm-talep">
            <header><Ikon ikon={Mail} renk="turuncu" /><h2>E-posta<small>Konu ve metni yalnızca bu gönderim için değiştirebilirsiniz</small></h2></header>
            <TalepYazisi yazi={yazi} unvan={musteri.unvan} isler={isler.map((i) => ({ id: i.id, standart: i.standart, akreditasyon: i.akreditasyon }))} evraklar={dosyalar.map((e) => ({ id: e.id, ad: e.ad }))} />
            <div className="crm-dugmeler">
              <Gonder bekle="Gönderiliyor"><Send size={15} /> Tedarikçiye gönder</Gonder>
              <DenemeDugmesi adres={denemeEposta} />
            </div>
          </section>
        </form>
      </FormKoru>
    </>
  );
}

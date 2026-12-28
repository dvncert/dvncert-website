"use client";

import { useState } from "react";
import { Award, Building2, FileText, Handshake, Mail, Send, TriangleAlert } from "lucide-react";
import { epostaHtml, paragraflaraBol } from "@/lib/eposta-sablon";
import { boyutYaz, dbKurus, paraGirdi, paraYaz, ZORUNLU_EVRAKLAR } from "@/lib/crm/hesap";
import { AKREDITASYONLAR } from "@/lib/crm/teklif";
import { basimMetni, basimOzeti, YAZILAR, type Yazi, yaziDoldur } from "@/lib/crm/yazilar";
import { DenemeDugmesi, EpostaOnizleme } from "./_EpostaFormu";
import EvrakYukle from "./_EvrakYukle";
import Gonder from "./_Gonder";
import { isEmriGonder } from "./is-emri-actions";
import { Ikon, StdIkon } from "./_parcalar";

export type IsEmriSatiri = { id: number; standart: string; akreditasyon: string; tedarikciId: number | null; alis: string; kapsam: string; kapsamEn: string; islem: string; bilgi: string; gonderildi: string | null };
type Tedarikci = { id: number; unvan: string; email: string | null; yetkili: string | null };
type Urun = { tedarikciId: number; ad: string; akreditasyon: string; fiyat: string };
type Evrak = { id: number; tur: string; ad: string; dosyaAdi: string; boyut: number };

const sade = (ad: string) => ad.replace("/IEC", "").replace(/\s+/g, " ").trim().toUpperCase();
const akrAdi = (a: string) => a || "Akreditesiz";

/** Onaylanan gözetimin iş emri: tedarikçi ve akreditasyon seçilir, gidecek e-posta aynı ekranda görülür. */
export default function IsEmriFormu({ gizli, musteri, satirlar, tedarikciler, urunler, evraklar, sablon, alisFaturali, denemeAdresi }: {
  gizli: { ad: string; deger: number };
  musteri: { id: number; unvan: string; adresler: string };
  satirlar: IsEmriSatiri[];
  tedarikciler: Tedarikci[];
  urunler: Urun[];
  evraklar: Evrak[];
  sablon: Yazi;
  alisFaturali: boolean;
  denemeAdresi: string;
}) {
  const ilk = tedarikciler.find((t) => t.id === satirlar[0]?.tedarikciId);
  const yazi = (t?: Tedarikci) => yaziDoldur(sablon, { firma: musteri.unvan, yetkili: t?.yetkili || "Yetkili" });
  const [tedarikciId, setTedarikciId] = useState(ilk ? String(ilk.id) : "");
  const [alici, setAlici] = useState(ilk?.email ?? "");
  const [cc, setCc] = useState("");
  const [konu, setKonu] = useState(yazi(ilk).konu);
  const [metin, setMetin] = useState(yazi(ilk).metin);
  const [not, setNot] = useState("");
  const [adresler, setAdresler] = useState(musteri.adresler);
  const [isler, setIsler] = useState(() => satirlar.map((s) => ({ ...s, alis: paraGirdi(s.alis), secili: !s.gonderildi || satirlar.every((x) => x.gonderildi) })));
  // Her resmî evrakın en yeni dosyası seçili gelir; sonradan yüklenen de seçili eklenir.
  const enYeni = new Set(ZORUNLU_EVRAKLAR.map(([t]) => evraklar.find((e) => e.tur === t)?.id));
  const [ekSecimi, setEkSecimi] = useState<Record<number, boolean>>({});
  const ekli = (id: number) => ekSecimi[id] ?? enYeni.has(id);
  const eksik = ZORUNLU_EVRAKLAR.filter(([t]) => !evraklar.some((e) => e.tur === t));

  const urunBul = (tid: string, standart: string, akr: string) => urunler.find((u) => String(u.tedarikciId) === tid && sade(u.ad) === sade(standart) && u.akreditasyon === akr);
  const secenekler = (s: { standart: string; akreditasyon: string }) =>
    [...new Set([s.akreditasyon, ...urunler.filter((u) => String(u.tedarikciId) === tedarikciId && sade(u.ad) === sade(s.standart)).map((u) => u.akreditasyon), ...AKREDITASYONLAR, "NAC", ""])];
  const degistir = (id: number, y: Partial<(typeof isler)[number]>) => setIsler((l) => l.map((s) => (s.id === id ? { ...s, ...y } : s)));
  /** Alış, tedarikçinin fiyat listesinden gelir; listede yoksa yalnızca kayıttaki seçimde eski fiyat korunur. */
  const fiyat = (tid: string, s: { id: number; standart: string }, akr: string) => {
    const u = urunBul(tid, s.standart, akr), kayit = satirlar.find((x) => x.id === s.id)!;
    return u ? paraGirdi(u.fiyat) : String(kayit.tedarikciId ?? "") === tid && kayit.akreditasyon === akr ? paraGirdi(kayit.alis) : "";
  };

  function tedarikciSec(tid: string) {
    const t = tedarikciler.find((x) => String(x.id) === tid);
    setTedarikciId(tid);
    setAlici(t?.email ?? "");
    setKonu(yazi(t).konu);
    setMetin(yazi(t).metin);
    setIsler((l) => l.map((s) => {
      const liste = urunler.filter((u) => String(u.tedarikciId) === tid && sade(u.ad) === sade(s.standart));
      const akreditasyon = !liste.length || liste.some((u) => u.akreditasyon === s.akreditasyon) ? s.akreditasyon : liste[0].akreditasyon;
      return { ...s, akreditasyon, alis: fiyat(tid, s, akreditasyon) };
    }));
  }

  const ekler = evraklar.filter((e) => ekli(e.id));
  const html = epostaHtml({
    baslik: YAZILAR.isEmri.baslik,
    paragraflar: paragraflaraBol(basimMetni(metin, ekler.length > 0, not.trim())),
    satirlar: basimOzeti({ unvan: musteri.unvan, adresler: adresler.split(/\r?\n/).map((a) => a.trim()).filter(Boolean), isler: isler.filter((s) => s.secili), evraklar: ekler.map((e) => e.ad) }),
  });
  const secilen = tedarikciler.find((t) => String(t.id) === tedarikciId);

  return (
    <form action={isEmriGonder} onReset={(e) => e.preventDefault()}>
      <input type="hidden" name={gizli.ad} value={gizli.deger} />

      <section className="crm-kart crm-talep">
        <header><Ikon ikon={Handshake} renk="mor" /><h2>Tedarikçi<small>Gözetimi yapacak ve belgeyi düzenleyecek kuruluş</small></h2></header>
        <div className="crm-izgara" style={{ margin: 0 }}>
          <label>Tedarikçi
            <select name="tedarikciId" required value={tedarikciId} onChange={(e) => tedarikciSec(e.target.value)} className="crm-girdi">
              <option value="">Seçin</option>
              {tedarikciler.map((t) => <option key={t.id} value={t.id}>{t.unvan}</option>)}
            </select>
          </label>
          <label>Tedarikçi faturası
            <select name="alisFaturali" defaultValue={alisFaturali ? "1" : "0"} className="crm-girdi">
              <option value="1">Faturalı (+KDV)</option>
              <option value="0">Faturasız</option>
            </select>
          </label>
        </div>
      </section>

      <section className="crm-kart crm-talep">
        <header><Ikon ikon={Award} renk="teal" /><h2>Standartlar<small>Akreditasyonu her standart için seçin; kapsam değişikliği işe de kaydedilir</small></h2></header>
        {isler.map((s) => (
          <div key={s.id} className="crm-talep-std">
            <label>
              <input type="checkbox" name={`is-${s.id}`} checked={s.secili} onChange={(e) => degistir(s.id, { secili: e.target.checked })} className="crm-anahtar" />
              <StdIkon ad={s.standart} />
              <span className="crm-talep-ad"><b>{s.standart}</b><small>{s.islem}{s.gonderildi && ` · iş emri gönderildi: ${s.gonderildi}`}</small></span>
            </label>
            <div className="crm-izgara" style={{ margin: 0 }}>
              <label>Akreditasyon
                <select name={`akreditasyon-${s.id}`} value={s.akreditasyon} onChange={(e) => degistir(s.id, { akreditasyon: e.target.value, alis: fiyat(tedarikciId, s, e.target.value) })} className="crm-girdi">
                  {secenekler(s).map((a) => {
                    const u = urunBul(tedarikciId, s.standart, a);
                    return <option key={a} value={a}>{akrAdi(a)}{u ? ` · ${paraYaz(dbKurus(u.fiyat))}` : ""}</option>;
                  })}
                </select>
              </label>
              <label>Alış fiyatı (KDV hariç, e-postada yazmaz)
                <input name={`alis-${s.id}`} inputMode="decimal" required={s.secili} value={s.alis} onChange={(e) => degistir(s.id, { alis: e.target.value })} placeholder="Listede yok, yazın" className="crm-girdi" />
              </label>
              <label>Kapsam (Türkçe)<textarea name={`kapsam-${s.id}`} rows={3} required={s.secili} value={s.kapsam} onChange={(e) => degistir(s.id, { kapsam: e.target.value })} className="crm-girdi" /></label>
              <label>Kapsam (İngilizce)<textarea name={`kapsamEn-${s.id}`} lang="en" rows={3} value={s.kapsamEn} onChange={(e) => degistir(s.id, { kapsamEn: e.target.value })} className="crm-girdi" /></label>
            </div>
          </div>
        ))}
      </section>

      <section className="crm-kart crm-talep">
        <header><Ikon ikon={Building2} renk="mavi" /><h2>Kuruluş<small>Sertifikada yazacağı şekliyle</small></h2></header>
        <div className="crm-izgara" style={{ margin: 0 }}>
          <label className="crm-tam">Ticari ünvan<input readOnly value={musteri.unvan} className="crm-girdi" /></label>
          <label className="crm-tam">Sertifikada yazacak adresler (her satıra bir adres)<textarea name="belgeAdresleri" required rows={3} value={adresler} onChange={(e) => setAdresler(e.target.value)} className="crm-girdi" /></label>
        </div>
      </section>

      <section className="crm-kart crm-talep">
        <header><Ikon ikon={FileText} renk="yesil" /><h2>Resmî evraklar<small>Seçili dosyalar e-postaya eklenir, toplam en fazla 25 MB</small></h2></header>
        {eksik.length > 0 && <p className="crm-talep-uyari"><TriangleAlert size={16} /> Müşteri kartında eksik: {eksik.map(([, ad]) => ad).join(", ")}</p>}
        {eksik.map(([tur, ad]) => <div key={tur} className="crm-talep-dosya" style={{ cursor: "default" }}><span><b>{ad}</b><small>Yüklenmedi</small></span><EvrakYukle tur={tur} cariId={musteri.id} /></div>)}
        {evraklar.map((e) => (
          <label key={e.id} className="crm-talep-dosya">
            <input type="checkbox" name={`evrak-${e.id}`} checked={ekli(e.id)} onChange={(o) => setEkSecimi((x) => ({ ...x, [e.id]: o.target.checked }))} className="crm-anahtar" />
            <span><b>{e.ad}</b><small>{e.dosyaAdi} · {boyutYaz(e.boyut)}</small></span>
            <a href={`/api/crm/evrak/${e.id}`} target="_blank" rel="noreferrer" className="crm-bag">Aç</a>
          </label>
        ))}
      </section>

      <section className="crm-kart crm-talep">
        <header><Ikon ikon={Mail} renk="turuncu" /><h2>E-posta<small>Konu ve metni yalnızca bu gönderim için değiştirebilirsiniz</small></h2></header>
        {secilen && !secilen.email && <p className="crm-talep-uyari"><TriangleAlert size={16} /> Tedarikçi kartında e-posta yok. Yazdığınız adres, iş emri gönderilince karta kaydedilir.</p>}
        <div className="crm-izgara" style={{ marginTop: 0 }}>
          <label>Alıcı<input type="email" name="alici" required maxLength={255} value={alici} onChange={(e) => setAlici(e.target.value)} className="crm-girdi" /></label>
          <label>CC (isteğe bağlı, virgülle ayırın)<input name="cc" maxLength={1000} value={cc} onChange={(e) => setCc(e.target.value)} className="crm-girdi" /></label>
          <label className="crm-tam">Konu<input name="konu" required maxLength={200} value={konu} onChange={(e) => setKonu(e.target.value)} className="crm-girdi" /></label>
          <label className="crm-tam">Metin<textarea name="metin" required rows={5} maxLength={4000} value={metin} onChange={(e) => setMetin(e.target.value)} className="crm-girdi" /></label>
          <label className="crm-tam">Tedarikçiye not (isteğe bağlı)<textarea name="not" rows={2} maxLength={2000} value={not} onChange={(e) => setNot(e.target.value)} className="crm-girdi" /></label>
        </div>
        <EpostaOnizleme html={html} />
        <div className="crm-dugmeler">
          <Gonder bekle="Gönderiliyor"><Send size={15} /> İş emrini tedarikçiye gönder</Gonder>
          <DenemeDugmesi adres={denemeAdresi} />
        </div>
      </section>
    </form>
  );
}

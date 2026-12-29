"use client";

import { useState } from "react";
import { Award, Building2, FileText, Mail, Send, TriangleAlert } from "lucide-react";
import { epostaHtml, paragraflaraBol } from "@/lib/eposta-sablon";
import { boyutYaz, dbKurus, paraGirdi, paraYaz, ZORUNLU_EVRAKLAR } from "@/lib/crm/hesap";
import { AKREDITESIZ, AKREDITASYONLAR } from "@/lib/crm/teklif";
import { basimMetni, basimOzeti, YAZILAR, type Yazi, yaziDoldur } from "@/lib/crm/yazilar";
import { DenemeDugmesi, EpostaOnizleme } from "./_EpostaFormu";
import EvrakYukle from "./_EvrakYukle";
import Gonder from "./_Gonder";
import { isEmriGonder } from "./is-emri-actions";
import { Ikon, StdIkon } from "./_parcalar";

export type IsEmriSatiri = { id: number; standart: string; akreditasyon: string; tedarikciId: number | null; alis: string; alisFaturali: boolean; onaylanan: string; kapsam: string; kapsamEn: string; islem: string; bilgi: string; gonderildi: string | null };
type Tedarikci = { id: number; unvan: string; email: string | null; yetkili: string | null };
type Urun = { tedarikciId: number; ad: string; akreditasyon: string; fiyat: string };
type Eposta = { alici: string; cc: string; konu: string; metin: string; not: string; alisFaturali: string };
type Evrak = { id: number; tur: string; ad: string; dosyaAdi: string; boyut: number };

const sade = (ad: string) => ad.replace("/IEC", "").replace(/\s+/g, " ").trim().toUpperCase();
const akrAdi = (a: string) => a || AKREDITESIZ;

/** Onaylanan gözetimin iş emri: her standardın akreditasyonu ve tedarikçisi seçilir, her tedarikçiye gidecek ayrı e-posta aynı ekranda görülür. */
export default function IsEmriFormu({ gizli, musteri, satirlar, tedarikciler, urunler, evraklar, sablon, denemeAdresi }: {
  gizli: { ad: string; deger: number };
  musteri: { id: number; unvan: string; adresler: string };
  satirlar: IsEmriSatiri[];
  tedarikciler: Tedarikci[];
  urunler: Urun[];
  evraklar: Evrak[];
  sablon: Yazi;
  denemeAdresi: string;
}) {
  const urunBul = (tid: string, standart: string, akr: string) => urunler.find((u) => String(u.tedarikciId) === tid && sade(u.ad) === sade(standart) && u.akreditasyon === akr);
  /** Alış, tedarikçinin fiyat listesinden gelir; listede yoksa yalnızca kayıttaki seçimde eski fiyat korunur. */
  const fiyat = (tid: string, s: { id: number; standart: string }, akr: string) => {
    const u = urunBul(tid, s.standart, akr), kayit = satirlar.find((x) => x.id === s.id)!;
    return u ? paraGirdi(u.fiyat) : tid && String(kayit.tedarikciId ?? "") === tid && kayit.akreditasyon === akr ? paraGirdi(kayit.alis) : "";
  };
  const akreditasyonlar = (s: { standart: string; akreditasyon: string }) =>
    [...new Set([s.akreditasyon, ...urunler.filter((u) => sade(u.ad) === sade(s.standart)).map((u) => u.akreditasyon), ...AKREDITASYONLAR, "NAC", ""])];
  const listeleyenler = (standart: string, akr: string) => tedarikciler.filter((t) => urunBul(String(t.id), standart, akr));
  const [adresler, setAdresler] = useState(musteri.adresler);
  const [isler, setIsler] = useState(() => satirlar.map((s) => {
    const kayitli = tedarikciler.some((t) => t.id === s.tedarikciId), liste = listeleyenler(s.standart, s.akreditasyon);
    const tid = kayitli ? String(s.tedarikciId) : liste.length === 1 ? String(liste[0].id) : "";
    return { ...s, tid, alis: kayitli ? paraGirdi(s.alis) : fiyat(tid, s, s.akreditasyon), secili: !s.gonderildi || satirlar.every((x) => x.gonderildi) };
  }));
  // Yalnızca değiştirilen alanlar tutulur; diğerleri tedarikçi kartından ve Ayarlar'daki yazıdan gelir.
  const [yazilan, setYazilan] = useState<Record<string, Partial<Eposta>>>({});
  // Her resmî evrakın en yeni dosyası seçili gelir; sonradan yüklenen de seçili eklenir.
  const enYeni = new Set(ZORUNLU_EVRAKLAR.map(([t]) => evraklar.find((e) => e.tur === t)?.id));
  const [ekSecimi, setEkSecimi] = useState<Record<number, boolean>>({});
  const ekli = (id: number) => ekSecimi[id] ?? enYeni.has(id);
  const eksik = ZORUNLU_EVRAKLAR.filter(([t]) => !evraklar.some((e) => e.tur === t));

  const degistir = (id: number, y: Partial<(typeof isler)[number]>) => setIsler((l) => l.map((s) => (s.id === id ? { ...s, ...y } : s)));
  function akreditasyonSec(s: (typeof isler)[number], akreditasyon: string) {
    // Seçili tedarikçi bu akreditasyonu vermiyorsa ve veren tek tedarikçi varsa ona geçilir.
    const kayit = satirlar.find((x) => x.id === s.id)!, liste = listeleyenler(s.standart, akreditasyon);
    const tid = urunBul(s.tid, s.standart, akreditasyon) ? s.tid
      : kayit.akreditasyon === akreditasyon && tedarikciler.some((t) => t.id === kayit.tedarikciId) ? String(kayit.tedarikciId)
      : liste.length === 1 ? String(liste[0].id) : s.tid;
    degistir(s.id, { akreditasyon, tid, alis: fiyat(tid, s, akreditasyon) });
  }

  const ekler = evraklar.filter((e) => ekli(e.id));
  const secililer = isler.filter((s) => s.secili);
  const gruplar = [...new Set(secililer.map((s) => s.tid))].filter(Boolean).map((tid) => {
    const t = tedarikciler.find((x) => String(x.id) === tid)!, grup = secililer.filter((s) => s.tid === tid);
    const eposta: Eposta = { alici: t.email ?? "", cc: "", not: "", alisFaturali: grup[0].alisFaturali ? "1" : "0", ...yaziDoldur(sablon, { firma: musteri.unvan, yetkili: t.yetkili || "Yetkili" }), ...yazilan[tid] };
    const html = epostaHtml({
      baslik: YAZILAR.isEmri.baslik,
      paragraflar: paragraflaraBol(basimMetni(eposta.metin, ekler.length > 0, eposta.not.trim())),
      satirlar: basimOzeti({ unvan: musteri.unvan, adresler: adresler.split(/\r?\n/).map((a) => a.trim()).filter(Boolean), isler: grup, evraklar: ekler.map((e) => e.ad) }),
    });
    return { tid, t, grup, eposta, html, yaz: (y: Partial<Eposta>) => setYazilan((l) => ({ ...l, [tid]: { ...l[tid], ...y } })) };
  });

  return (
    <form action={isEmriGonder} onReset={(e) => e.preventDefault()}>
      <input type="hidden" name={gizli.ad} value={gizli.deger} />

      <section className="crm-kart crm-talep">
        <header><Ikon ikon={Award} renk="teal" /><h2>Standartlar<small>Her standart kendi tedarikçisine gider; kapsam değişikliği işe de kaydedilir</small></h2></header>
        {isler.map((s) => (
          <div key={s.id} className="crm-talep-std">
            <label>
              <input type="checkbox" name={`is-${s.id}`} checked={s.secili} onChange={(e) => degistir(s.id, { secili: e.target.checked })} className="crm-anahtar" />
              <StdIkon ad={s.standart} />
              <span className="crm-talep-ad"><b>{s.standart}</b><small>{s.islem}{s.gonderildi && ` · iş emri gönderildi: ${s.gonderildi}`}</small></span>
            </label>
            <div className="crm-izgara" style={{ margin: 0 }}>
              <label>Akreditasyon
                <select name={`akreditasyon-${s.id}`} value={s.akreditasyon} onChange={(e) => akreditasyonSec(s, e.target.value)} className="crm-girdi">
                  {akreditasyonlar(s).map((a) => <option key={a} value={a}>{akrAdi(a)}{a === s.onaylanan ? " · müşterinin onayladığı" : ""}</option>)}
                </select>
              </label>
              <label>Tedarikçi
                <select name={`tedarikci-${s.id}`} required={s.secili} value={s.tid} onChange={(e) => degistir(s.id, { tid: e.target.value, alis: fiyat(e.target.value, s, s.akreditasyon) })} className="crm-girdi">
                  <option value="">Seçin</option>
                  {[...tedarikciler].sort((a, b) => Number(Boolean(urunBul(String(b.id), s.standart, s.akreditasyon))) - Number(Boolean(urunBul(String(a.id), s.standart, s.akreditasyon)))).map((t) => {
                    const u = urunBul(String(t.id), s.standart, s.akreditasyon);
                    return <option key={t.id} value={t.id}>{t.unvan}{u ? ` · ${paraYaz(dbKurus(u.fiyat))}` : ""}</option>;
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
        <header><Ikon ikon={FileText} renk="yesil" /><h2>Resmî evraklar<small>Seçili dosyalar her tedarikçinin e-postasına eklenir, toplam en fazla 25 MB</small></h2></header>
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

      {gruplar.map(({ tid, t, grup, eposta, html, yaz }) => (
        <section key={tid} className="crm-kart crm-talep">
          <header><Ikon ikon={Mail} renk="turuncu" /><h2>{t.unvan}<small>Bu e-postada yalnızca şunlar yer alır: {grup.map((s) => `${s.standart} (${akrAdi(s.akreditasyon)})`).join(", ")}</small></h2></header>
          {!t.email && <p className="crm-talep-uyari"><TriangleAlert size={16} /> Tedarikçi kartında e-posta yok. Yazdığınız adres, iş emri gönderilince karta kaydedilir.</p>}
          <div className="crm-izgara" style={{ marginTop: 0 }}>
            <label>Alıcı<input type="email" name={`alici-${tid}`} required maxLength={255} value={eposta.alici} onChange={(e) => yaz({ alici: e.target.value })} className="crm-girdi" /></label>
            <label>CC (isteğe bağlı, virgülle ayırın)<input name={`cc-${tid}`} maxLength={1000} value={eposta.cc} onChange={(e) => yaz({ cc: e.target.value })} className="crm-girdi" /></label>
            <label>Tedarikçi faturası
              <select name={`alisFaturali-${tid}`} value={eposta.alisFaturali} onChange={(e) => yaz({ alisFaturali: e.target.value })} className="crm-girdi">
                <option value="1">Faturalı (+KDV)</option>
                <option value="0">Faturasız</option>
              </select>
            </label>
            <label className="crm-tam">Konu<input name={`konu-${tid}`} required maxLength={200} value={eposta.konu} onChange={(e) => yaz({ konu: e.target.value })} className="crm-girdi" /></label>
            <label className="crm-tam">Metin<textarea name={`metin-${tid}`} required rows={5} maxLength={4000} value={eposta.metin} onChange={(e) => yaz({ metin: e.target.value })} className="crm-girdi" /></label>
            <label className="crm-tam">Tedarikçiye not (isteğe bağlı)<textarea name={`not-${tid}`} rows={2} maxLength={2000} value={eposta.not} onChange={(e) => yaz({ not: e.target.value })} className="crm-girdi" /></label>
          </div>
          <EpostaOnizleme html={html} />
        </section>
      ))}

      <section className="crm-kart crm-talep">
        {gruplar.length > 1 && <p className="crm-not" style={{ marginTop: 0 }}>{gruplar.length} tedarikçiye ayrı e-posta gider. Hiçbiri diğerinin adını, adresini ya da standartlarını görmez.</p>}
        <div className="crm-dugmeler">
          <Gonder bekle="Gönderiliyor"><Send size={15} /> {gruplar.length > 1 ? `${gruplar.length} tedarikçiye ayrı ayrı gönder` : "İş emrini tedarikçiye gönder"}</Gonder>
          <DenemeDugmesi adres={denemeAdresi} />
        </div>
      </section>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Eye, FileText, FlaskConical, Mail } from "lucide-react";
import { epostaHtml, paragraflaraBol } from "@/lib/eposta-sablon";
import type { Yazi } from "@/lib/crm/yazilar";
import Gonder from "./_Gonder";

export function DenemeDugmesi({ adres }: { adres: string }) {
  const { pending } = useFormStatus();
  // Test maili Ayarlar'daki test adresine gider; alıcı alanı boşken de gönderilebilir.
  return <button type="submit" name="deneme" value="1" formNoValidate disabled={pending} className="crm-btn"><FlaskConical size={15} /> Test maili gönder: {adres}</button>;
}

export function EpostaOnizleme({ html, acik }: { html: string; acik?: boolean }) {
  return <details className="crm-onizleme" open={acik}><summary>E-postanın görünümü</summary><iframe title="E-posta önizlemesi" sandbox="" srcDoc={html} /></details>;
}

type Ek = { id: number; ad: string; href: string; secili: boolean; ozet: [string, string]; not?: string };
export type EpostaFormuGirdisi = {
  action: (fd: FormData) => Promise<void>;
  gizli: Record<string, string | number>;
  alici: string | null;
  danisman: string | null;
  /** Kartta adres yoksa yazılan adres gönderimden sonra karta kaydedilir. */
  adresKaydedilir?: boolean;
  yazi: Yazi;
  baslik: string;
  ozet?: [string, string][];
  dugme?: string;
  dipnot?: string;
  denemeAdresi: string;
  banka?: [string, string][];
  /** Tek ve değişmeyen ek. */
  pdf?: { ad: string; href: string };
  /** Seçilebilen ekler; seçilenlerin bilgileri e-postanın tablosunda yer alır. */
  ekler?: Ek[];
};

/** Müşteriye giden e-posta: alıcı, CC, konu ve metin gönderimden önce değiştirilebilir; önizleme gerçek e-posta şablonudur. */
export default function EpostaFormu({ action, gizli, alici, danisman, adresKaydedilir, yazi, baslik, ozet = [], dugme, dipnot, denemeAdresi, banka, pdf, ekler = [] }: EpostaFormuGirdisi) {
  // Deneme gönderiminden sonra sayfada kalınır; yazılanlar ve seçimler kaybolmasın diye alanlar denetimlidir, formun sıfırlanması engellenir.
  const [metin, setMetin] = useState(yazi.metin);
  const [konu, setKonu] = useState(yazi.konu);
  const [kime, setKime] = useState(alici ?? "");
  const [cc, setCc] = useState("");
  const [secili, setSecili] = useState(() => new Set(ekler.filter((e) => e.secili).map((e) => e.id)));
  const html = epostaHtml({
    baslik,
    paragraflar: paragraflaraBol(metin),
    satirlar: [...ozet, ...ekler.filter((e) => secili.has(e.id)).map((e) => e.ozet)],
    buton: dugme ? { ad: dugme, url: "#" } : undefined,
    altParagraflar: dipnot ? [dipnot] : [],
    banka,
  });
  return (
    <form action={action} onReset={(e) => e.preventDefault()}>
      {Object.entries(gizli).map(([ad, deger]) => <input key={ad} type="hidden" name={ad} value={deger} />)}
      {danisman && <p className="crm-not">Bu müşterinin yazışmaları danışmana gider: {danisman}.</p>}
      {!alici && <p className="crm-not">{danisman ? "Danışmanın" : "Firmanın"} kartında e-posta adresi yok. {adresKaydedilir ? "Aşağıya yazdığınız adres, e-posta gönderilince karta kaydedilir." : "Adresi aşağıya yazabilirsiniz."}</p>}
      {ekler.length > 0 && (
        <fieldset className="crm-ekler">
          <legend>Eklenecek dosyalar</legend>
          {ekler.map((e) => (
            <div key={e.id}>
              <label>
                <input type="checkbox" name={`evrak-${e.id}`} checked={secili.has(e.id)} onChange={(o) => { const y = new Set(secili); if (o.target.checked) y.add(e.id); else y.delete(e.id); setSecili(y); }} />
                <span><b>{e.ozet[0]}</b><small>{e.ad}{e.not && ` · ${e.not}`}</small></span>
              </label>
              <a className="crm-btn crm-btn-kucuk" href={e.href} target="_blank" rel="noreferrer"><Eye size={14} /> Görüntüle</a>
            </div>
          ))}
        </fieldset>
      )}
      <div className="crm-izgara">
        <label>Alıcı<input type="email" name="alici" required value={kime} onChange={(e) => setKime(e.target.value)} maxLength={255} className="crm-girdi" /></label>
        <label>CC (isteğe bağlı, virgülle ayırın)<input name="cc" value={cc} onChange={(e) => setCc(e.target.value)} maxLength={1000} className="crm-girdi" /></label>
        <label className="crm-tam">Konu<input name="konu" required value={konu} onChange={(e) => setKonu(e.target.value)} maxLength={200} className="crm-girdi" /></label>
        <label className="crm-tam">Metin<textarea name="metin" required rows={9} maxLength={4000} value={metin} onChange={(e) => setMetin(e.target.value)} className="crm-girdi" /></label>
      </div>
      {pdf && <p className="crm-not"><FileText size={14} style={{ verticalAlign: "-2px" }} /> Ek: <a href={pdf.href} target="_blank" className="crm-bag">{pdf.ad}</a></p>}
      <EpostaOnizleme html={html} />
      <div className="crm-dugmeler">
        <Gonder bekle="Gönderiliyor"><Mail size={15} /> Gönder</Gonder>
        <DenemeDugmesi adres={denemeAdresi} />
      </div>
    </form>
  );
}

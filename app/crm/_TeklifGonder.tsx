"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { FileText, FlaskConical, Mail } from "lucide-react";
import { epostaHtml, paragraflaraBol } from "@/lib/eposta-sablon";
import { TEKLIF_EPOSTA_DUGMESI, TEKLIF_EPOSTA_NOTU } from "@/lib/crm/teklif";
import Gonder from "./_Gonder";
import { teklifGonder } from "./teklif-actions";

function DenemeDugmesi({ adres }: { adres: string }) {
  const { pending } = useFormStatus();
  // Deneme kendi adresimize gider; alıcı alanı boşken de gönderilebilir.
  return <button type="submit" name="deneme" value="1" formNoValidate disabled={pending} className="crm-btn"><FlaskConical size={15} /> Deneme gönder: {adres}</button>;
}

/** Teklif e-postası: alıcı, CC, konu ve metin gönderimden önce değiştirilebilir; önizleme gerçek e-posta şablonudur. */
export default function TeklifGonder({ id, alici, danisman, yazi, baslik, ozet, denemeAdresi, pdfAdi }: { id: number; alici: string | null; danisman: string | null; yazi: { konu: string; metin: string }; baslik: string; ozet: [string, string][]; denemeAdresi: string; pdfAdi: string }) {
  const [metin, setMetin] = useState(yazi.metin);
  const html = epostaHtml({ baslik, paragraflar: paragraflaraBol(metin), satirlar: ozet, buton: { ad: TEKLIF_EPOSTA_DUGMESI, url: "#" }, altParagraflar: [TEKLIF_EPOSTA_NOTU] });
  return (
    <form action={teklifGonder}>
      <input type="hidden" name="id" value={id} />
      {danisman && <p className="crm-not">Bu müşterinin yazışmaları danışmana gider: {danisman}.</p>}
      {!alici && <p className="crm-not">{danisman ? "Danışmanın" : "Müşterinin"} kartında e-posta adresi yok. Adresi aşağıya yazabilirsiniz.</p>}
      <div className="crm-izgara">
        <label>Alıcı<input type="email" name="alici" required defaultValue={alici ?? ""} maxLength={255} className="crm-girdi" /></label>
        <label>CC (isteğe bağlı, virgülle ayırın)<input name="cc" maxLength={1000} className="crm-girdi" /></label>
        <label className="crm-tam">Konu<input name="konu" required defaultValue={yazi.konu} maxLength={200} className="crm-girdi" /></label>
        <label className="crm-tam">Metin<textarea name="metin" required rows={9} maxLength={4000} value={metin} onChange={(e) => setMetin(e.target.value)} className="crm-girdi" /></label>
      </div>
      <p className="crm-not"><FileText size={14} style={{ verticalAlign: "-2px" }} /> Ek: <a href={`/api/crm/teklif/${id}/pdf`} target="_blank" className="crm-bag">{pdfAdi}</a></p>
      <details className="crm-onizleme"><summary>E-postanın görünümü</summary><iframe title="E-posta önizlemesi" sandbox="" srcDoc={html} /></details>
      <div className="crm-dugmeler">
        <Gonder bekle="Gönderiliyor"><Mail size={15} /> Gönder</Gonder>
        <DenemeDugmesi adres={denemeAdresi} />
      </div>
    </form>
  );
}

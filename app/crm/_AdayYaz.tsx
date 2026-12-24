"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { ADAY_ALTLIK, gmailBaglantisi } from "@/lib/crm/aday-metin";
import type { Yazi } from "@/lib/crm/yazilar";
import Gonder from "./_Gonder";
import { adayYazildi } from "./aday-actions";

/** Hazır yazıyla Gmail'i açar. E-postayı kullanıcı gönderir; gittiği, kullanıcının onayıyla kaydedilir. */
export default function AdayYaz({ id, email, yazi }: { id: number; email: string; yazi: Yazi }) {
  const [alici, setAlici] = useState(email);
  const [y, setY] = useState(yazi);
  const [iys, setIys] = useState(false);
  const [acildi, setAcildi] = useState(false);
  const [kopya, setKopya] = useState(false);
  const hazir = iys && y.konu.trim() && y.metin.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(alici.trim());
  return (
    <form action={adayYazildi} onReset={(e) => e.preventDefault()}>
      <input type="hidden" name="id" value={id} />
      <div className="crm-izgara">
        <label className="crm-tam">Alıcı<input type="email" name="alici" required maxLength={255} value={alici} onChange={(e) => setAlici(e.target.value)} className="crm-girdi" /></label>
        <label className="crm-tam">Konu<input name="konu" required maxLength={200} value={y.konu} onChange={(e) => setY({ ...y, konu: e.target.value })} className="crm-girdi" /></label>
        <label className="crm-tam">Metin<textarea name="metin" required rows={14} maxLength={4000} value={y.metin} onChange={(e) => setY({ ...y, metin: e.target.value })} className="crm-girdi" /></label>
        <label className="crm-onay crm-tam"><input type="checkbox" name="iys" value="1" checked={iys} onChange={(e) => setIys(e.target.checked)} /> Bu adresi İleti Yönetim Sistemi&apos;nde (İYS) kontrol ettim, ret kaydı yok</label>
      </div>
      <p className="crm-not">Yazının sonuna eklenir:</p>
      <p className="crm-not crm-aday-altlik">{ADAY_ALTLIK}</p>
      <div className="crm-dugmeler">
        {hazir ? (
          <a href={gmailBaglantisi(alici.trim(), y.konu.trim(), y.metin.trim())} target="_blank" rel="noopener noreferrer" className={`crm-btn ${acildi ? "" : "crm-btn-ana"}`} onClick={() => setAcildi(true)}><Mail size={15} /> {acildi ? "Yeniden aç" : "Gmail'de aç"}</a>
        ) : (
          <button type="button" disabled className="crm-btn crm-btn-ana"><Mail size={15} /> Gmail&apos;de aç</button>
        )}
        <button type="button" disabled={!hazir} className="crm-btn" onClick={async () => { await navigator.clipboard.writeText(`${y.metin.trim()}\n\n${ADAY_ALTLIK}`); setKopya(true); setAcildi(true); }}>{kopya ? <><Check size={15} /> Kopyalandı</> : <><Copy size={15} /> Metni kopyala</>}</button>
        {acildi && hazir && <Gonder bekle="Kaydediliyor">Gönderdim, kaydet</Gonder>}
      </div>
      <p className="crm-not" style={{ margin: "10px 0 0" }}>{acildi ? "E-postayı gönderdikten sonra kaydedin; kaydetmezseniz gönderilmemiş sayılır." : "Gmail hazır yazıyla açılır; gönder'e orada siz basarsınız."}</p>
    </form>
  );
}

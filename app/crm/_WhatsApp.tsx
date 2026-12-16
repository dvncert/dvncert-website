"use client";

import { useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { ALANLAR } from "@/lib/crm/yazilar";
import { cepMi, WA_YAZILAR, waBaglantisi, waBilinmeyenAlanlar, type WaKodu, waNumara, waOrnek } from "@/lib/crm/whatsapp";
import Gonder from "./_Gonder";
import { waYaziKaydet } from "./whatsapp-actions";

type Girdi = {
  action: (fd: FormData) => Promise<void>;
  gizli: Record<string, string | number>;
  numara: string | null;
  danisman: string | null;
  metin: string;
  /** Müşteri bağlantısı mesaj gitmeden önce etkinleşmelidir; kayıt WhatsApp açılırken yapılır. */
  hemen?: boolean;
};

/** Hazır mesajla WhatsApp'ı açar. Mesajı kullanıcı gönderir; gittiği, kullanıcının onayıyla kaydedilir. */
export default function WhatsAppFormu({ action, gizli, numara, danisman, metin: ilk, hemen = false }: Girdi) {
  const [tel, setTel] = useState(numara ?? "");
  const [metin, setMetin] = useState(ilk);
  const [acildi, setAcildi] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const no = waNumara(tel);
  const not = tel && !no ? "Numara okunamadı. Örnek: 0532 123 45 67" : no && !cepMi(no) ? "Bu bir sabit hat. WhatsApp'ı yoksa mesaj iletilmez." : `Numara ${danisman ? "danışmanın" : "firmanın"} kartına kaydedilir.`;
  return (
    <form ref={form} action={action} onReset={(e) => e.preventDefault()}>
      {Object.entries(gizli).map(([ad, deger]) => <input key={ad} type="hidden" name={ad} value={deger} />)}
      {danisman && <p className="crm-not">Bu müşterinin yazışmaları danışmana gider: {danisman}.</p>}
      <div className="crm-izgara">
        <label className="crm-tam">WhatsApp numarası<input type="tel" name="telefon" required maxLength={40} placeholder="0532 123 45 67" value={tel} onChange={(e) => setTel(e.target.value)} className="crm-girdi" /></label>
        <label className="crm-tam">Mesaj<textarea name="mesaj" required rows={13} maxLength={2000} value={metin} onChange={(e) => setMetin(e.target.value)} className="crm-girdi" /></label>
      </div>
      <p className="crm-not">{not}</p>
      <div className="crm-dugmeler">
        {no && metin.trim() ? (
          <a href={waBaglantisi(no, metin.trim())} target="_blank" rel="noopener noreferrer" className={`crm-btn ${acildi ? "" : "crm-btn-wa"}`} onClick={(e) => { if (e.detail > 1) e.preventDefault(); else if (hemen) form.current?.requestSubmit(); else setAcildi(true); }}>
            <MessageCircle size={15} /> {acildi ? "Yeniden aç" : "WhatsApp'ta aç"}
          </a>
        ) : (
          <button type="button" disabled className="crm-btn crm-btn-wa"><MessageCircle size={15} /> WhatsApp&apos;ta aç</button>
        )}
        {acildi && <Gonder bekle="Kaydediliyor">Mesajı gönderdim, kaydet</Gonder>}
      </div>
      <p className="crm-not" style={{ margin: "10px 0 0" }}>
        {acildi ? "Mesajı WhatsApp'ta gönderdikten sonra kaydedin; kaydetmezseniz gönderilmemiş sayılır." : `WhatsApp hazır mesajla açılır; gönder'e orada siz basarsınız.${hemen ? " Müşteri bağlantısı aynı anda etkinleşir." : ""}`}
      </p>
    </form>
  );
}

/** Mesaj metninin Ayarlar'daki düzenleme formu. */
export function WhatsAppYazisi({ kod, metin: ilk, degisti }: { kod: WaKodu; metin: string; degisti: boolean }) {
  const [metin, setMetin] = useState(ilk);
  const t = WA_YAZILAR[kod], hatali = waBilinmeyenAlanlar(kod, metin), ornek = waOrnek(metin);
  return (
    <form action={waYaziKaydet} onReset={(e) => e.preventDefault()}>
      <input type="hidden" name="kod" value={kod} />
      <div className="crm-izgara"><label className="crm-tam">Mesaj<textarea name="metin" required rows={13} maxLength={2000} value={metin} onChange={(e) => setMetin(e.target.value)} className="crm-girdi" /></label></div>
      <p className="crm-not">Gönderirken doldurulan alanlar: {t.alanlar.map((a, i) => <span key={a}>{i > 0 && ", "}<code>{`{${a}}`}</code> {ALANLAR[a][0].toLocaleLowerCase("tr-TR")}</span>)}</p>
      {hatali.length > 0 && <p role="alert" className="crm-mesaj crm-mesaj-hata">Bu alanların karşılığı yok: {hatali.map((x) => `{${x}}`).join(", ")}</p>}
      <div className="crm-wa-onizleme">{ornek}</div>
      <div className="crm-dugmeler">
        <Gonder bekle="Kaydediliyor">Kaydet</Gonder>
        <a href={waBaglantisi("", ornek)} target="_blank" rel="noopener noreferrer" className="crm-btn"><MessageCircle size={15} /> WhatsApp&apos;ta dene</a>
        {degisti && <button type="submit" name="varsayilan" value="1" formNoValidate className="crm-btn">Varsayılan metne dön</button>}
      </div>
      <p className="crm-not" style={{ margin: "10px 0 0" }}>Deneme, örnek bilgilerle WhatsApp&apos;ı açar; kime gideceğini orada siz seçersiniz.</p>
    </form>
  );
}

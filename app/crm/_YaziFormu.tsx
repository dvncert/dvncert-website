"use client";

import { useState } from "react";
import { epostaHtml, paragraflaraBol } from "@/lib/eposta-sablon";
import { ALANLAR, bilinmeyenAlanlar, ornekDegerler, YAZILAR, type Yazi, yaziDoldur, type YaziKodu } from "@/lib/crm/yazilar";
import { EpostaOnizleme } from "./_EpostaFormu";
import Gonder from "./_Gonder";
import { yaziKaydet } from "./gonderim-actions";

export function AlanListesi({ kod }: { kod: YaziKodu }) {
  return <p className="crm-not">Gönderirken doldurulan alanlar: {YAZILAR[kod].alanlar.map((a, i) => <span key={a}>{i > 0 && ", "}<code>{`{${a}}`}</code> {ALANLAR[a][0].toLocaleLowerCase("tr-TR")}</span>)}</p>;
}

/** E-posta yazısının Ayarlar'daki düzenleme formu; önizleme örnek bilgilerle doldurulur. */
export default function YaziFormu({ kod, yazi, degisti }: { kod: YaziKodu; yazi: Yazi; degisti: boolean }) {
  const [y, setY] = useState(yazi);
  const hatali = bilinmeyenAlanlar(kod, y);
  const o = yaziDoldur(y, ornekDegerler);
  return (
    <form action={yaziKaydet} onReset={(e) => e.preventDefault()}>
      <input type="hidden" name="kod" value={kod} />
      <div className="crm-izgara">
        <label className="crm-tam">Konu<input name="konu" required maxLength={200} value={y.konu} onChange={(e) => setY({ ...y, konu: e.target.value })} className="crm-girdi" /></label>
        <label className="crm-tam">Metin<textarea name="metin" required rows={11} maxLength={4000} value={y.metin} onChange={(e) => setY({ ...y, metin: e.target.value })} className="crm-girdi" /></label>
      </div>
      <AlanListesi kod={kod} />
      {hatali.length > 0 && <p role="alert" className="crm-mesaj crm-mesaj-hata">Bu alanların karşılığı yok: {hatali.map((x) => `{${x}}`).join(", ")}</p>}
      <p className="crm-not">Konu: <b>{o.konu}</b></p>
      <EpostaOnizleme acik html={epostaHtml({ baslik: YAZILAR[kod].baslik, paragraflar: paragraflaraBol(o.metin) })} />
      <div className="crm-dugmeler">
        <Gonder bekle="Kaydediliyor">Kaydet</Gonder>
        {degisti && <button type="submit" name="varsayilan" value="1" formNoValidate className="crm-btn">Varsayılan metne dön</button>}
      </div>
    </form>
  );
}

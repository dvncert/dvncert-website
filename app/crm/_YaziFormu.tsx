"use client";

import { useState } from "react";
import { epostaHtml, paragraflaraBol } from "@/lib/eposta-sablon";
import { ALANLAR, bilinmeyenAlanlar, ornekDegerler, YAZILAR, type Yazi, yaziDoldur, type YaziKodu, yaziTanimi } from "@/lib/crm/yazilar";
import { DenemeDugmesi, EpostaOnizleme } from "./_EpostaFormu";
import Gonder from "./_Gonder";
import { yaziKaydet } from "./gonderim-actions";

export function AlanListesi({ kod }: { kod: YaziKodu }) {
  return <p className="crm-not">Gönderirken doldurulan alanlar: {YAZILAR[kod].alanlar.map((a, i) => <span key={a}>{i > 0 && ", "}<code>{`{${a}}`}</code> {ALANLAR[a][0].toLocaleLowerCase("tr-TR")}</span>)}</p>;
}

/** E-posta yazısının Ayarlar'daki düzenleme formu; önizleme örnek bilgilerle doldurulur. */
export default function YaziFormu({ kod, yazi, degisti, kime, denemeAdresi, banka }: { kod: YaziKodu; yazi: Yazi; degisti: boolean; kime: string; denemeAdresi: string; banka: [string, string][] }) {
  const [y, setY] = useState(yazi);
  const t = yaziTanimi(kod);
  const hatali = bilinmeyenAlanlar(kod, y);
  const o = yaziDoldur(y, ornekDegerler);
  return (
    <form action={yaziKaydet} onReset={(e) => e.preventDefault()}>
      <input type="hidden" name="kod" value={kod} />
      <dl className="crm-mail-bilgi">
        <div><dt>Kime gider</dt><dd>{kime}</dd></div>
        <div><dt>Ne zaman gider</dt><dd>{t.zaman}</dd></div>
        {t.ek && <div><dt>Ek</dt><dd>{t.ek}</dd></div>}
      </dl>
      <div className="crm-izgara">
        <label className="crm-tam">Konu<input name="konu" required maxLength={200} value={y.konu} onChange={(e) => setY({ ...y, konu: e.target.value })} className="crm-girdi" /></label>
        <label className="crm-tam">Metin<textarea name="metin" required rows={11} maxLength={4000} value={y.metin} onChange={(e) => setY({ ...y, metin: e.target.value })} className="crm-girdi" /></label>
      </div>
      <AlanListesi kod={kod} />
      {hatali.length > 0 && <p role="alert" className="crm-mesaj crm-mesaj-hata">Bu alanların karşılığı yok: {hatali.map((x) => `{${x}}`).join(", ")}</p>}
      <p className="crm-not">Konu: <b>{o.konu}</b></p>
      <EpostaOnizleme acik html={epostaHtml({ baslik: t.baslik, paragraflar: paragraflaraBol(o.metin), satirlar: t.satirlar, buton: t.dugme ? { ad: t.dugme, url: "#" } : undefined, altParagraflar: t.dipnot ? [t.dipnot] : [], banka: t.banka ? banka : [] })} />
      <p className="crm-not">Önizleme ve test maili örnek bilgilerle doldurulur{t.ek && ", test mailine dosya eklenmez"}. Tablodaki bilgiler gönderirken kayıtlardan gelir.{t.banka && (banka.length ? " Ödeme bilgileriniz Ayarlar'daki Ödeme bilgileri kartından gelir." : " IBAN'ınızın görünmesi için Ayarlar'daki Ödeme bilgileri kartını doldurun.")}</p>
      <div className="crm-dugmeler">
        <Gonder bekle="Kaydediliyor">Kaydet</Gonder>
        <DenemeDugmesi adres={denemeAdresi} />
        {degisti && <button type="submit" name="varsayilan" value="1" formNoValidate className="crm-btn">Varsayılan metne dön</button>}
      </div>
    </form>
  );
}

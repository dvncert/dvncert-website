"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { epostaHtml, paragraflaraBol } from "@/lib/eposta-sablon";
import { bugun, gunFarki, paraYaz } from "@/lib/crm/hesap";
import { type AcikFatura, bilinmeyenAlanlar, odemeDegerleri, odemeOzeti, YAZILAR, type Yazi, yaziDoldur } from "@/lib/crm/yazilar";
import { DenemeDugmesi, EpostaOnizleme } from "./_EpostaFormu";
import Gonder from "./_Gonder";
import { AlanListesi } from "./_YaziFormu";
import { odemeHatirlatmalariGonder } from "./gonderim-actions";

type Firma = { id: number; unvan: string; yetkili: string; email: string | null; danisman: string | null; faturalar: AcikFatura[]; toplam: number; son: string | null; secili: boolean };

/** Haftalık ödeme hatırlatması: firmalar seçilir, ortak metin düzenlenir, her firmanın e-postası ayrı ayrı önizlenir. */
export default function OdemeFormu({ firmalar, sablon, denemeAdresi, banka }: { firmalar: Firma[]; sablon: Yazi; denemeAdresi: string; banka: [string, string][] }) {
  const [y, setY] = useState(sablon);
  const [secili, setSecili] = useState(() => new Set(firmalar.filter((f) => f.secili).map((f) => f.id)));
  const [adres, setAdres] = useState<Record<number, string>>(() => Object.fromEntries(firmalar.map((f) => [f.id, f.email ?? ""])));
  const [onizlenen, setOnizlenen] = useState((firmalar.find((f) => f.secili) ?? firmalar[0]).id);
  const f = firmalar.find((x) => x.id === onizlenen) ?? firmalar[0];
  const o = yaziDoldur(y, odemeDegerleri(f.faturalar, f.unvan, f.yetkili), Boolean(f.danisman));
  const hatali = bilinmeyenAlanlar("odeme", y);
  const sec = (id: number, ekle: boolean) => { const s = new Set(secili); if (ekle) s.add(id); else s.delete(id); setSecili(s); };
  return (
    <form action={odemeHatirlatmalariGonder} onReset={(e) => e.preventDefault()}>
      <section className="crm-kart">
        <div className="crm-kart-ust"><h2>Firmalar<small>{secili.size} seçili</small></h2></div>
        <div className="crm-tablo-kap">
          <table className="crm-tablo crm-odemeler">
            <thead><tr><th>Firma</th><th className="sayi">Geciken tutar</th><th>Gecikme</th><th>Son hatırlatma</th><th>Alıcı</th></tr></thead>
            <tbody>
              {firmalar.map((x) => (
                <tr key={x.id}>
                  <td><div className="crm-sec"><input type="checkbox" name={`cari-${x.id}`} aria-label={`Seç: ${x.unvan}`} checked={secili.has(x.id)} onChange={(e) => sec(x.id, e.target.checked)} /><div><Link href={`/crm/cariler/${x.id}?sekme=faturalar`} className="crm-bag">{x.unvan}</Link>{x.danisman && <small>Danışmana gider: {x.danisman}</small>}</div></div></td>
                  <td className="sayi">{paraYaz(x.toplam)}<small>{x.faturalar.length} fatura{x.faturalar.some((v) => v.paraBirimi !== "TRL") && ", dövizli"}</small></td>
                  <td>{gunFarki(x.faturalar[0].vade, bugun())} gün</td>
                  <td>{x.son ?? <span className="crm-soluk">Yok</span>}</td>
                  <td><input type="email" name={`alici-${x.id}`} aria-label={`Alıcı: ${x.unvan}`} placeholder="Adres yok" required={secili.has(x.id)} maxLength={255} value={adres[x.id] ?? ""} onChange={(e) => setAdres({ ...adres, [x.id]: e.target.value })} className="crm-girdi" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="crm-kart crm-kart-ic">
        <div className="crm-izgara">
          <label className="crm-tam">Konu<input name="konu" required maxLength={200} value={y.konu} onChange={(e) => setY({ ...y, konu: e.target.value })} className="crm-girdi" /></label>
          <label className="crm-tam">Metin<textarea name="metin" required rows={11} maxLength={4000} value={y.metin} onChange={(e) => setY({ ...y, metin: e.target.value })} className="crm-girdi" /></label>
        </div>
        <AlanListesi kod="odeme" />
        {hatali.length > 0 && <p role="alert" className="crm-mesaj crm-mesaj-hata">Bu alanların karşılığı yok: {hatali.map((x) => `{${x}}`).join(", ")}</p>}
        <p className="crm-not">Buradaki değişiklik yalnızca bu gönderim içindir. Kalıcı metni <Link href="/crm/ayarlar" className="crm-bag">Ayarlar</Link> sayfasından değiştirirsiniz.</p>
        <div className="crm-izgara">
          <label className="crm-tam">Önizlenen firma<select name="onizlenen" value={f.id} onChange={(e) => setOnizlenen(Number(e.target.value))} className="crm-girdi">{firmalar.map((x) => <option key={x.id} value={x.id}>{x.unvan}</option>)}</select></label>
        </div>
        <p className="crm-not">Konu: <b>{o.konu}</b></p>
        <EpostaOnizleme acik html={epostaHtml({ baslik: YAZILAR.odeme.baslik, paragraflar: paragraflaraBol(o.metin), satirlar: odemeOzeti(f.faturalar), banka })} />
        <div className="crm-dugmeler">
          <Gonder bekle="Gönderiliyor"><Mail size={15} /> {secili.size} firmaya gönder</Gonder>
          <DenemeDugmesi adres={denemeAdresi} />
        </div>
      </section>
    </form>
  );
}

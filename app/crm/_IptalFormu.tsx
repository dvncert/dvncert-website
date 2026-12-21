"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { epostaHtml, paragraflaraBol } from "@/lib/eposta-sablon";
import { bugun, tarihYaz } from "@/lib/crm/hesap";
import { bilinmeyenAlanlar, type IptalBelgesi, iptalDegerleri, iptalOzeti, YAZILAR, type Yazi, yaziDoldur } from "@/lib/crm/yazilar";
import { DenemeDugmesi, EpostaOnizleme } from "./_EpostaFormu";
import Gonder from "./_Gonder";
import { AlanListesi } from "./_YaziFormu";
import { FormKoru } from "./_Pencere";
import { iptalBildirimleriGonder } from "./gonderim-actions";

type Firma = { id: number; unvan: string; yetkili: string; email: string | null; danisman: string | null; belgeler: IptalBelgesi[]; uyarilar: string[]; yazi: string | null; son: { tarih: string; durum: string; hata: boolean } | null };

/** Sertifika iptal bildirimi: firmalar tek tek seçilir, her firmanın e-postası göndermeden önce önizlenir. */
export default function IptalFormu({ firmalar, sablon, denemeAdresi }: { firmalar: Firma[]; sablon: Yazi; denemeAdresi: string }) {
  const [y, setY] = useState(sablon);
  const [secili, setSecili] = useState(() => new Set<number>());
  const [adres, setAdres] = useState<Record<number, string>>(() => Object.fromEntries(firmalar.map((f) => [f.id, f.email ?? ""])));
  const [onizlenen, setOnizlenen] = useState(firmalar[0].id);
  const f = firmalar.find((x) => x.id === onizlenen) ?? firmalar[0];
  const o = yaziDoldur(y, iptalDegerleri(f.belgeler, f.unvan, f.yetkili, bugun()), Boolean(f.danisman));
  const hatali = bilinmeyenAlanlar("iptal", y);
  // Gönderilen firma listeden düşebilir; seçim yalnızca ekrandakileri sayar.
  const adet = firmalar.filter((x) => secili.has(x.id)).length;
  const sec = (id: number, ekle: boolean) => {
    const s = new Set(secili);
    if (ekle) s.add(id);
    else s.delete(id);
    setSecili(s);
    if (ekle) setOnizlenen(id);
  };
  return (
    <FormKoru anahtar="iptal"><form action={iptalBildirimleriGonder} onReset={(e) => e.preventDefault()}>
      <section className="crm-kart">
        <div className="crm-kart-ust"><h2>Firmalar<small>{adet} seçili</small></h2></div>
        <div className="crm-tablo-kap">
          <table className="crm-tablo crm-odemeler">
            <thead><tr><th>Firma</th><th>Sertifikalar</th><th>Kontrol edin</th><th>Gözetim yazısı</th><th>İptal bildirimi</th><th>Alıcı</th></tr></thead>
            <tbody>
              {firmalar.map((x) => (
                <tr key={x.id}>
                  <td><div className="crm-sec"><input type="checkbox" name={`cari-${x.id}`} aria-label={`Seç: ${x.unvan}`} checked={secili.has(x.id)} onChange={(e) => sec(x.id, e.target.checked)} /><div><Link href={`/crm/cariler/${x.id}?sekme=isler`} className="crm-bag">{x.unvan}</Link>{x.danisman && <small>Danışmana gider: {x.danisman}</small>}</div></div></td>
                  <td>{x.belgeler.map((b) => <div key={b.isId}>{b.standart}<small>{b.belgeNo ?? "Belge no yok"} · {tarihYaz(b.bitis)}</small></div>)}</td>
                  <td>{x.uyarilar.length ? x.uyarilar.map((u) => <small key={u} className="crm-borclu">{u}</small>) : <span className="crm-soluk">—</span>}</td>
                  <td>{x.yazi ?? <span className="crm-soluk">Yok</span>}</td>
                  <td>{x.son ? <>{x.son.tarih}<small className={x.son.hata ? "crm-borclu" : undefined}>{x.son.durum}</small></> : <span className="crm-soluk">Gönderilmedi</span>}</td>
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
          <label className="crm-tam">Metin<textarea name="metin" required rows={13} maxLength={4000} value={y.metin} onChange={(e) => setY({ ...y, metin: e.target.value })} className="crm-girdi" /></label>
        </div>
        <AlanListesi kod="iptal" />
        {hatali.length > 0 && <p role="alert" className="crm-mesaj crm-mesaj-hata">Bu alanların karşılığı yok: {hatali.map((x) => `{${x}}`).join(", ")}</p>}
        <p className="crm-not">Buradaki değişiklik yalnızca bu gönderim içindir. Kalıcı metni <Link href="/crm/ayarlar" className="crm-bag">Ayarlar</Link> sayfasından değiştirirsiniz.</p>
        <div className="crm-izgara">
          <label className="crm-tam">Önizlenen firma<select name="onizlenen" value={f.id} onChange={(e) => setOnizlenen(Number(e.target.value))} className="crm-girdi">{firmalar.map((x) => <option key={x.id} value={x.id}>{x.unvan}</option>)}</select></label>
        </div>
        <p className="crm-not">Konu: <b>{o.konu}</b></p>
        <EpostaOnizleme acik html={epostaHtml({ baslik: YAZILAR.iptal.baslik, paragraflar: paragraflaraBol(o.metin), satirlar: iptalOzeti(f.belgeler) })} />
        <div className="crm-dugmeler">
          <Gonder bekle="Gönderiliyor"><Mail size={15} /> {adet} firmaya iptal bildirimi gönder</Gonder>
          <DenemeDugmesi adres={denemeAdresi} />
        </div>
      </section>
    </form></FormKoru>
  );
}

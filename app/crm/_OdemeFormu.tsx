"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import { epostaHtml, paragraflaraBol } from "@/lib/eposta-sablon";
import { bugun, gunEkle, gunFarki, paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { odemeBilgisi, waDoldur } from "@/lib/crm/whatsapp";
import { type AcikFatura, bilinmeyenAlanlar, faturaListesi, ihtarOzeti, odemeDegerleri, odemeOzeti, YAZILAR, type Yazi, yaziDoldur } from "@/lib/crm/yazilar";
import { DenemeDugmesi, EpostaOnizleme } from "./_EpostaFormu";
import Gonder from "./_Gonder";
import { AlanListesi } from "./_YaziFormu";
import Pencere, { FormKoru } from "./_Pencere";
import WhatsAppFormu from "./_WhatsApp";
import { odemeHatirlatmalariGonder } from "./gonderim-actions";
import { odemeWhatsApp } from "./whatsapp-actions";

type Firma = { id: number; unvan: string; yetkili: string; email: string | null; whatsapp: string | null; danisman: string | null; faturalar: AcikFatura[]; toplam: number; son: string | null; ihtar: { tarih: string; durum: string; hata: boolean } | null; sertifikalar: string[]; secili: boolean };

/** Ödeme hatırlatması ya da ihtar (sonTarih verilirse): firmalar seçilir, ortak metin düzenlenir, her firmanın e-postası ayrı ayrı önizlenir. */
export default function OdemeFormu({ firmalar, sablon, waSablon, denemeAdresi, banka, sonTarih: ilkTarih }: { sonTarih?: string; firmalar: Firma[]; sablon: Yazi; waSablon: string; denemeAdresi: string; banka: [string, string][] }) {
  const kod = ilkTarih ? "ihtar" : "odeme", ihtar = kod === "ihtar";
  const [y, setY] = useState(sablon);
  const [sonTarih, setSonTarih] = useState(ilkTarih ?? "");
  const [secili, setSecili] = useState(() => new Set(firmalar.filter((f) => f.secili).map((f) => f.id)));
  const [adres, setAdres] = useState<Record<number, string>>(() => Object.fromEntries(firmalar.map((f) => [f.id, f.email ?? ""])));
  const [onizlenen, setOnizlenen] = useState((firmalar.find((f) => f.secili || f.sertifikalar.length > 0) ?? firmalar[0]).id);
  const [waId, setWaId] = useState<number | null>(null);
  const wa = firmalar.find((x) => x.id === waId);
  const f = firmalar.find((x) => x.id === onizlenen) ?? firmalar[0];
  const o = yaziDoldur(y, { ...odemeDegerleri(f.faturalar, f.unvan, f.yetkili), ...(ihtar && { sonTarih: tarihYaz(sonTarih) }) }, Boolean(f.danisman));
  const hatali = bilinmeyenAlanlar(kod, y);
  const sec = (id: number, ekle: boolean) => { const s = new Set(secili); if (ekle) s.add(id); else s.delete(id); setSecili(s); if (ihtar && ekle) setOnizlenen(id); };
  return (
    <>
    <FormKoru anahtar={kod}><form action={odemeHatirlatmalariGonder} onReset={(e) => e.preventDefault()}>
      <input type="hidden" name="yazi" value={kod} />
      <section className="crm-kart">
        <div className="crm-kart-ust"><h2>Firmalar<small>{secili.size} seçili</small></h2></div>
        <div className="crm-tablo-kap">
          <table className="crm-tablo crm-odemeler">
            <thead><tr><th>Firma</th><th className="sayi">Geciken tutar</th><th>Gecikme</th>{ihtar && <th>Sertifikalar</th>}<th>Son hatırlatma</th>{ihtar && <th>Son ihtar</th>}<th>Alıcı</th>{!ihtar && <th>WhatsApp</th>}</tr></thead>
            <tbody>
              {firmalar.map((x) => (
                <tr key={x.id}>
                  <td><div className="crm-sec"><input type="checkbox" name={`cari-${x.id}`} aria-label={`Seç: ${x.unvan}`} checked={secili.has(x.id)} onChange={(e) => sec(x.id, e.target.checked)} /><div><Link href={`/crm/cariler/${x.id}?sekme=faturalar`} className="crm-bag">{x.unvan}</Link>{x.danisman && <small>Danışmana gider: {x.danisman}</small>}</div></div></td>
                  <td className="sayi">{paraYaz(x.toplam)}<small>{x.faturalar.length} fatura{x.faturalar.some((v) => v.paraBirimi !== "TRL") && ", dövizli"}</small></td>
                  <td>{gunFarki(x.faturalar[0].vade, bugun())} gün</td>
                  {ihtar && <td>{x.sertifikalar.length ? x.sertifikalar.map((b) => <div key={b}>{b}</div>) : <span className="crm-etiket crm-etiket-uyari">Geçerli kayıt yok</span>}</td>}
                  <td>{x.son ?? <span className="crm-soluk">Yok</span>}</td>
                  {ihtar && <td>{x.ihtar ? <>{x.ihtar.tarih}<small className={x.ihtar.hata ? "crm-borclu" : undefined}>{x.ihtar.durum}</small></> : <span className="crm-soluk">Yok</span>}</td>}
                  <td><input type="email" name={`alici-${x.id}`} aria-label={`Alıcı: ${x.unvan}`} placeholder="Adres yok" required={secili.has(x.id)} maxLength={255} value={adres[x.id] ?? ""} onChange={(e) => setAdres({ ...adres, [x.id]: e.target.value })} className="crm-girdi" /></td>
                  {!ihtar && <td><button type="button" className="crm-btn crm-btn-kucuk crm-btn-wa" aria-label={`WhatsApp: ${x.unvan}`} onClick={() => setWaId(x.id)}><MessageCircle size={14} /> Yaz</button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="crm-kart crm-kart-ic">
        <div className="crm-izgara">
          {ihtar && <label>Son ödeme tarihi<input type="date" name="sonTarih" required min={gunEkle(bugun(), 1)} value={sonTarih} onChange={(e) => setSonTarih(e.target.value)} className="crm-girdi" /></label>}
          <label className="crm-tam">Konu<input name="konu" required maxLength={200} value={y.konu} onChange={(e) => setY({ ...y, konu: e.target.value })} className="crm-girdi" /></label>
          <label className="crm-tam">Metin<textarea name="metin" required rows={11} maxLength={4000} value={y.metin} onChange={(e) => setY({ ...y, metin: e.target.value })} className="crm-girdi" /></label>
        </div>
        <AlanListesi kod={kod} />
        {hatali.length > 0 && <p role="alert" className="crm-mesaj crm-mesaj-hata">Bu alanların karşılığı yok: {hatali.map((x) => `{${x}}`).join(", ")}</p>}
        <p className="crm-not">Buradaki değişiklik yalnızca bu gönderim içindir. Kalıcı metni <Link href="/crm/ayarlar" className="crm-bag">Ayarlar</Link> sayfasından değiştirirsiniz.</p>
        <div className="crm-izgara">
          <label className="crm-tam">Önizlenen firma<select name="onizlenen" value={f.id} onChange={(e) => setOnizlenen(Number(e.target.value))} className="crm-girdi">{firmalar.map((x) => <option key={x.id} value={x.id}>{x.unvan}</option>)}</select></label>
        </div>
        <p className="crm-not">Konu: <b>{o.konu}</b></p>
        <EpostaOnizleme acik html={epostaHtml({ baslik: YAZILAR[kod].baslik, paragraflar: paragraflaraBol(o.metin), satirlar: ihtar ? ihtarOzeti(f.faturalar, sonTarih, f.sertifikalar) : odemeOzeti(f.faturalar), banka })} />
        <div className="crm-dugmeler">
          <Gonder bekle="Gönderiliyor"><Mail size={15} /> {secili.size} firmaya {ihtar && "ihtar "}gönder</Gonder>
          <DenemeDugmesi adres={denemeAdresi} />
        </div>
      </section>
    </form></FormKoru>
    {wa && (
      <Pencere key={wa.id} baslik={`WhatsApp'tan hatırlat: ${wa.unvan}`} kimlik={wa.id} onKapat={() => setWaId(null)}>
        <WhatsAppFormu
          action={odemeWhatsApp}
          gizli={{ cariId: wa.id }}
          numara={wa.whatsapp}
          danisman={wa.danisman}
          metin={waDoldur(waSablon, { ...odemeDegerleri(wa.faturalar, wa.unvan, wa.yetkili), faturalar: faturaListesi(wa.faturalar), odemeBilgisi: odemeBilgisi(banka) }, Boolean(wa.danisman))}
        />
      </Pencere>
    )}
    </>
  );
}

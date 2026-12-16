"use client";

import { useRef, useState, useTransition } from "react";
import { CircleAlert, LoaderCircle, ReceiptText, TriangleAlert } from "lucide-react";
import { faturaAciklamasi, type FaturaKalemi, SENARYOLAR, type Senaryo, YENI_URUN } from "@/lib/crm/fatura";
import { kdvHesapla, paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { faturaDisarida, faturaKes } from "../../fatura-actions";

type Props = {
  cariId: number;
  unvan: string;
  kalemler: FaturaKalemi[];
  secili: string[];
  bugun: string;
  ilce: string;
  il: string;
  urunler: { id: string; ad: string }[];
  urunId: string;
  senaryo: Senaryo;
  kapali: boolean;
};

export default function FaturaFormu({ cariId, unvan, kalemler, secili, bugun, ilce, il, urunler, urunId, senaryo, kapali }: Props) {
  const [secim, setSecim] = useState(secili);
  const [metin, setMetin] = useState<string | null>(null);
  const [tarih, setTarih] = useState(bugun);
  const [vade, setVade] = useState(bugun);
  const [hata, setHata] = useState("");
  const [bekliyor, basla] = useTransition();
  const onay = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const secilen = kalemler.filter((k) => secim.includes(k.kaynak));
  const t = kdvHesapla(secilen.reduce((s, k) => s + k.tutar, 0), secilen[0]?.kdvOrani ?? 20);
  const aciklama = metin ?? faturaAciklamasi(secilen);

  const kes = () =>
    basla(async () => {
      const s = await faturaKes(new FormData(form.current!));
      onay.current?.close();
      if (s?.hata) setHata(s.hata);
    });

  return (
    <>
      <form ref={form} onSubmit={(e) => { e.preventDefault(); setHata(""); onay.current?.showModal(); }}>
        <input type="hidden" name="cariId" value={cariId} />
        <input type="hidden" name="matrah" value={t.matrah} />
        <section className="crm-kart">
          <div className="crm-kart-ust"><h2>Faturalanacak hizmetler<small>{secilen.length}</small></h2></div>
          <div className="crm-tablo-kap">
            <table className="crm-tablo">
              <thead><tr><th style={{ width: 40 }} /><th>Hizmet</th><th>Tarih</th><th className="sayi">Tutar (KDV hariç)</th></tr></thead>
              <tbody>
                {kalemler.map((k) => (
                  <tr key={k.kaynak}>
                    <td><input type="checkbox" name="kaynak" value={k.kaynak} aria-label={`${k.konu} ${k.hizmet}`} checked={secim.includes(k.kaynak)} onChange={(e) => setSecim(e.target.checked ? [...secim, k.kaynak] : secim.filter((x) => x !== k.kaynak))} /></td>
                    <td>{k.konu}<small>{[k.hizmet, k.firma].filter(Boolean).join(" · ")}</small>{k.bildirildi && <small className="crm-borclu">Muhasebeye bildirildi ya da faturası kesildi olarak işaretlendi</small>}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{tarihYaz(k.tarih)}</td>
                    <td className="sayi">{k.tutar ? paraYaz(k.tutar) : "Ücretsiz"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="crm-kart crm-kart-ic">
          <h2 className="crm-alt-baslik"><ReceiptText size={17} /> Fatura bilgileri</h2>
          <div className="crm-izgara">
            <label>Fatura tarihi<input type="date" name="tarih" required max={bugun} value={tarih} onChange={(e) => { if (vade === tarih || vade < e.target.value) setVade(e.target.value); setTarih(e.target.value); }} className="crm-girdi" /></label>
            <label>Vade<input type="date" name="vade" required min={tarih} value={vade} onChange={(e) => setVade(e.target.value)} className="crm-girdi" /></label>
            <label>İlçe<input name="ilce" required maxLength={60} defaultValue={ilce} className="crm-girdi" /></label>
            <label>İl<input name="il" required maxLength={60} defaultValue={il} className="crm-girdi" /></label>
            <label>Paraşüt&apos;teki hizmet<select name="urunId" defaultValue={urunId} className="crm-girdi">{urunler.map((u) => <option key={u.id} value={u.id}>{u.ad}</option>)}<option value="">{YENI_URUN} (yeni açılır)</option></select></label>
            <label>e-Fatura senaryosu<select name="senaryo" defaultValue={senaryo} className="crm-girdi">{Object.entries(SENARYOLAR).map(([kod, ad]) => <option key={kod} value={kod}>{ad}</option>)}</select></label>
            <label className="crm-tam">Faturada yazacak açıklama<textarea name="aciklama" required rows={3} maxLength={1000} value={aciklama} onChange={(e) => setMetin(e.target.value)} className="crm-girdi" /></label>
          </div>
          <dl className="crm-ozet">
            <div><dt>KDV hariç</dt><dd>{paraYaz(t.matrah)}</dd></div>
            <div><dt>KDV (%{secilen[0]?.kdvOrani ?? 20})</dt><dd>{paraYaz(t.kdv)}</dd></div>
            <div><dt>Genel toplam</dt><dd>{paraYaz(t.toplam)}</dd></div>
          </dl>
          <p className="crm-not">Faturada tek satır ve toplam tutar yazar, standart bazında fiyat görünmez. Alıcı e-Fatura mükellefiyse e-Fatura, değilse e-Arşiv düzenlenir.</p>
          {hata && <div role="alert" className="crm-mesaj crm-mesaj-hata" style={{ marginBottom: 14 }}><CircleAlert size={18} /><span>{hata}</span></div>}
          <div className="crm-dugmeler">
            <button type="submit" className="crm-btn crm-btn-ana" disabled={kapali || bekliyor || !t.matrah}><ReceiptText size={15} /> Faturayı kes</button>
            <button type="button" className="crm-btn" disabled={bekliyor || !secilen.length} onClick={() => confirm("Seçilen hizmetler fatura bekleyenler listesinden çıkarılacak, fatura kesilmeyecek. Faturaları daha önce kesildiyse devam edin.") && basla(() => faturaDisarida(new FormData(form.current!)))}>Faturası zaten kesildi</button>
          </div>
        </section>
      </form>

      <dialog ref={onay} className="crm-pencere" aria-label="Faturayı kes">
        <div className="crm-pencere-ust"><h2>Faturayı kes</h2></div>
        <div className="crm-pencere-ic">
          <p className="crm-talep-uyari"><TriangleAlert size={16} /> Bu işlem Paraşüt&apos;te resmî fatura düzenler ve CRM&apos;den geri alınamaz.</p>
          <p><b>{unvan}</b><br />{aciklama}</p>
          <p>Fatura tarihi {tarihYaz(tarih)}, vade {tarihYaz(vade)}<br />{paraYaz(t.matrah)} + {paraYaz(t.kdv)} KDV = <b>{paraYaz(t.toplam)}</b></p>
          <div className="crm-dugmeler" style={{ marginTop: 16 }}>
            <button type="button" className="crm-btn crm-btn-ana" disabled={bekliyor} onClick={kes}>{bekliyor ? <><LoaderCircle size={15} className="crm-don" /> Başlatılıyor</> : "Onaylıyorum, faturayı kes"}</button>
            <button type="button" className="crm-btn" disabled={bekliyor} onClick={() => onay.current?.close()}>Geri dön</button>
          </div>
        </div>
      </dialog>
    </>
  );
}

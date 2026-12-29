"use client";

import { useState } from "react";
import { AKREDITESIZ } from "@/lib/crm/teklif";
import { dbKurus, kdvHesapla, kurusOku, paraGirdi, paraYaz } from "@/lib/crm/hesap";
import { isKaydet } from "./actions";

type Secenek = { id: number; unvan: string };
type Urun = { id: number; tedarikciId: number; ad: string; akreditasyon: string; fiyat: string };
type Is = {
  id: number;
  musteriId: number;
  tedarikciId: number | null;
  faturaCariId: number | null;
  standart: string;
  akreditasyon: string;
  satisFiyati: string;
  alisFiyati: string;
  satisFaturali: boolean;
  alisFaturali: boolean;
  notlar: string | null;
};

export default function IsFormu({
  is,
  musteriler = [],
  tedarikciler,
  danismanlar,
  urunler,
  musteriId,
  kdvOrani,
}: {
  is?: Is;
  musteriler?: Secenek[];
  tedarikciler: Secenek[];
  danismanlar: Secenek[];
  urunler: Urun[];
  musteriId?: number;
  kdvOrani: number;
}) {
  const [tedarikciId, setTedarikciId] = useState(String(is?.tedarikciId ?? ""));
  const [kime, setKime] = useState(!is?.faturaCariId ? "" : is.faturaCariId === is.tedarikciId ? "tedarikci" : String(is.faturaCariId));
  const komisyon = kime === "tedarikci" || (kime !== "" && kime === tedarikciId);
  const [standart, setStandart] = useState(is?.standart ?? "");
  const [akreditasyon, setAkreditasyon] = useState(is?.akreditasyon ?? "");
  const [satis, setSatis] = useState(paraGirdi(is?.satisFiyati));
  const [alis, setAlis] = useState(paraGirdi(is?.alisFiyati));
  const [satisFaturali, setSatisFaturali] = useState(is?.satisFaturali ?? true);
  const [faturali, setFaturali] = useState(is?.alisFaturali ?? true);

  const s = kdvHesapla(kurusOku(satis) ?? 0, satisFaturali ? kdvOrani : 0);
  const a = kdvHesapla(komisyon ? 0 : (kurusOku(alis) ?? 0), faturali ? kdvOrani : 0);
  const uygun = urunler.filter((u) => !tedarikciId || String(u.tedarikciId) === tedarikciId);

  function urunSec(id: string) {
    const u = urunler.find((x) => String(x.id) === id);
    if (!u) return;
    setTedarikciId(String(u.tedarikciId));
    setStandart(u.ad);
    setAkreditasyon(u.akreditasyon);
    setAlis(paraGirdi(u.fiyat));
  }

  return (
    <form action={isKaydet}>
      {is && <input type="hidden" name="id" value={is.id} />}
      {is && <input type="hidden" name="musteriId" value={is.musteriId} />}
      <div className="crm-izgara">
        {!is && (
          <label>
            Müşteri
            <select name="musteriId" required defaultValue={musteriId ?? ""} className="crm-girdi">
              <option value="">Seçin</option>
              {musteriler.map((m) => (
                <option key={m.id} value={m.id}>{m.unvan}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Tedarikçi
          <select name="tedarikciId" value={tedarikciId} onChange={(e) => setTedarikciId(e.target.value)} className="crm-girdi">
            <option value="">Henüz seçilmedi</option>
            {tedarikciler.map((t) => (
              <option key={t.id} value={t.id}>{t.unvan}</option>
            ))}
          </select>
        </label>
        <label>
          Tedarikçi ürününden doldur
          <select value="" onChange={(e) => urunSec(e.target.value)} className="crm-girdi" disabled={!uygun.length}>
            <option value="">{uygun.length ? "Ürün seçin" : "Tanımlı ürün yok"}</option>
            {uygun.map((u) => (
              <option key={u.id} value={u.id}>
                {[u.ad, u.akreditasyon || AKREDITESIZ, tedarikciId ? "" : tedarikciler.find((t) => t.id === u.tedarikciId)?.unvan, paraYaz(dbKurus(u.fiyat))].filter(Boolean).join(" · ")}
              </option>
            ))}
          </select>
        </label>
        <label>
          Standart
          <input name="standart" required value={standart} onChange={(e) => setStandart(e.target.value)} placeholder="ISO 9001:2026" className="crm-girdi" />
        </label>
        <label>
          Akreditasyon
          <input name="akreditasyon" value={akreditasyon} onChange={(e) => setAkreditasyon(e.target.value)} placeholder="TÜRKAK, UAF" maxLength={80} className="crm-girdi" />
        </label>
        <label>
          {satisFaturali ? "Fatura kime kesilecek" : "Borç kime yazılacak"}
          <select name="faturaKime" value={kime} onChange={(e) => setKime(e.target.value)} className="crm-girdi">
            <option value="">Müşteriye</option>
            <option value="tedarikci">Tedarikçiye (komisyon)</option>
            {danismanlar.map((x) => <option key={x.id} value={x.id}>Danışmana: {x.unvan}</option>)}
          </select>
        </label>
        <label>
          {komisyon ? "Komisyon tutarı (KDV hariç)" : "Satış fiyatı (KDV hariç)"}
          <input name="satisFiyati" inputMode="decimal" value={satis} onChange={(e) => setSatis(e.target.value)} placeholder="25.000" className="crm-girdi" />
        </label>
        <label>
          Satış faturası
          <select name="satisFaturali" value={satisFaturali ? "1" : "0"} onChange={(e) => setSatisFaturali(e.target.value === "1")} className="crm-girdi">
            <option value="1">Kesilecek (+%{kdvOrani} KDV)</option>
            <option value="0">Kesilmeyecek</option>
          </select>
        </label>
        {!komisyon && <><label>
          Alış fiyatı (KDV hariç)
          <input name="alisFiyati" inputMode="decimal" value={alis} onChange={(e) => setAlis(e.target.value)} placeholder="15.000" className="crm-girdi" />
        </label>
        <label>
          Tedarikçi faturası
          <select name="alisFaturali" value={faturali ? "1" : "0"} onChange={(e) => setFaturali(e.target.value === "1")} className="crm-girdi">
            <option value="1">Faturalı (+%{kdvOrani} KDV)</option>
            <option value="0">Faturasız</option>
          </select>
        </label></>}
        {komisyon && <p className="crm-not crm-tam" style={{ margin: 0 }}>Teklif, denetim ve tahsilatı tedarikçi doğrudan müşteriyle yürütür. Biz tedarikçiye komisyon faturası keseriz; müşteriye borç yazılmaz.</p>}
        {!is && (
          <>
            <label className="crm-tam">
              Kapsam (Türkçe)
              <textarea name="kapsam" rows={2} className="crm-girdi" />
            </label>
            <label className="crm-tam">
              Kapsam (İngilizce)
              <textarea name="kapsamEn" lang="en" rows={2} className="crm-girdi" />
            </label>
          </>
        )}
        <label className="crm-tam">
          Notlar
          <textarea name="notlar" rows={2} defaultValue={is?.notlar ?? ""} className="crm-girdi" />
        </label>
      </div>
      <dl className="crm-ozet">
        <div>
          <dt>{komisyon ? "Tedarikçiden alacak" : kime ? "Danışmana yazılacak" : "Müşteriye yazılacak"}</dt>
          <dd>{paraYaz(s.toplam)}</dd>
          <small>{paraYaz(s.matrah)} + {paraYaz(s.kdv)} KDV</small>
        </div>
        {!komisyon && (
          <div>
            <dt>Tedarikçiye yazılacak</dt>
            <dd>{paraYaz(a.toplam)}</dd>
            <small>{paraYaz(a.matrah)} + {paraYaz(a.kdv)} KDV</small>
          </div>
        )}
        <div>
          <dt>Brüt kâr (KDV hariç)</dt>
          <dd style={{ color: s.matrah < a.matrah ? "var(--kotu)" : undefined }}>{paraYaz(s.matrah - a.matrah)}</dd>
        </div>
      </dl>
      <button type="submit" className="crm-btn crm-btn-ana">{is ? "Kaydet" : "İşi oluştur"}</button>
    </form>
  );
}

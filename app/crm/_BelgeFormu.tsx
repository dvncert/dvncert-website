"use client";

import { useState } from "react";
import { tarihGecerli, yilEkle } from "@/lib/crm/hesap";
import { belgeKaydet } from "./actions";

/** Belge tarihi yazılınca geçerlilik 3 yıl sonrasına önerilir; elle değiştirilebilir. */
export default function BelgeFormu({
  is,
  kurulusOnerisi,
}: {
  is: { id: number; belgeNo: string | null; belgeTarihi: string | null; gecerlilikTarihi: string | null; belgeKurulusu: string | null; kapsam: string | null; kapsamEn: string | null; durum: string };
  kurulusOnerisi: string;
}) {
  const [gecerlilik, setGecerlilik] = useState(is.gecerlilikTarihi ?? "");
  const [elle, setElle] = useState(Boolean(is.gecerlilikTarihi));
  const belgeli = is.durum === "belgelendi";
  return (
    <form action={belgeKaydet}>
      <input type="hidden" name="id" value={is.id} />
      <div className="crm-izgara">
        <label>
          Belge no
          <input name="belgeNo" defaultValue={is.belgeNo ?? ""} maxLength={80} className="crm-girdi" />
        </label>
        <label>
          Belgeyi düzenleyen kuruluş
          <input name="belgeKurulusu" defaultValue={is.belgeKurulusu ?? kurulusOnerisi} className="crm-girdi" />
        </label>
        <label>
          Belge tarihi
          <input
            type="date"
            name="belgeTarihi"
            required
            defaultValue={is.belgeTarihi ?? ""}
            className="crm-girdi"
            onChange={(e) => {
              if (!elle && tarihGecerli(e.target.value)) setGecerlilik(yilEkle(e.target.value, 3));
            }}
          />
        </label>
        <label>
          Geçerlilik bitişi
          <input
            type="date"
            name="gecerlilikTarihi"
            required
            value={gecerlilik}
            className="crm-girdi"
            onChange={(e) => {
              setGecerlilik(e.target.value);
              setElle(true);
            }}
          />
        </label>
        <label className="crm-tam">
          Belge kapsamı (Türkçe)
          <textarea name="kapsam" rows={2} defaultValue={is.kapsam ?? ""} className="crm-girdi" />
        </label>
        <label className="crm-tam">
          Belge kapsamı (İngilizce)
          <textarea name="kapsamEn" lang="en" rows={2} defaultValue={is.kapsamEn ?? ""} className="crm-girdi" />
        </label>
      </div>
      <p className="crm-not">
        {belgeli
          ? "Tarihleri değiştirirseniz henüz müşteriye bildirilmemiş gözetimler yeniden planlanır."
          : "Kaydettiğinizde satış ve alış cariye işlenir, gözetim takvimi oluşur ve muhasebeye fatura bildirimi gider. Önce fiyatları kontrol edin."}
      </p>
      <p className="crm-not">
        Her yıl yeniden basılan belgelerde belge tarihi olarak ilk kayıt tarihini girin; takvim üç yıllık döngüye göre kurulur. Gözetimden sonra yalnızca geçerlilik bitişini güncelleyin.
      </p>
      <button type="submit" className="crm-btn crm-btn-ana">{belgeli ? "Belgeyi güncelle" : "Belgeyi kaydet"}</button>
    </form>
  );
}

"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { DOSYA_TURLERI, EVRAK_MAKS_BAYT, PARCA_BAYT, uzanti } from "@/lib/crm/hesap";

const KABUL = Object.keys(DOSYA_TURLERI).map((u) => `.${u}`).join(",");

/** Parçalı yükleme düğmesi. adSor: dosya adını kullanıcı yazar (ek doküman). */
export default function EvrakYukle({
  tur,
  cariId,
  isId,
  musteriKipi = false,
  teklifId,
  adSor = false,
  etiket = "Yükle",
}: {
  tur: string;
  cariId?: number;
  isId?: number;
  /** Müşteri sayfasında dosya, açık teklif bağlantısına yüklenir. */
  musteriKipi?: boolean;
  teklifId?: number;
  adSor?: boolean;
  etiket?: string;
}) {
  const router = useRouter();
  const dosyaRef = useRef<HTMLInputElement>(null);
  const [ad, setAd] = useState("");
  const [yuzde, setYuzde] = useState<number | null>(null);
  const [hata, setHata] = useState("");

  async function istek(yontem: string, sorgu: string, govde?: BodyInit) {
    const r = await fetch(`/api/crm/evrak?${sorgu}${musteriKipi ? `&musteri=teklif&teklifId=${teklifId}` : ""}`, { method: yontem, body: govde });
    const j = (await r.json().catch(() => ({}))) as { id?: number; hata?: string };
    if (!r.ok) throw new Error(j.hata || "Yükleme başarısız oldu, tekrar deneyin.");
    return j;
  }

  async function yukle(dosya: File) {
    setHata("");
    if (!DOSYA_TURLERI[uzanti(dosya.name)]) return setHata("PDF, JPG, PNG, WEBP, DOCX veya XLSX yükleyin.");
    if (dosya.size > EVRAK_MAKS_BAYT) return setHata("Dosya en fazla 20 MB olabilir.");
    setYuzde(0);
    try {
      const { id } = await istek("POST", "", JSON.stringify({ cariId, isId, tur, ad: ad.trim(), dosyaAdi: dosya.name, boyut: dosya.size }));
      const n = Math.ceil(dosya.size / PARCA_BAYT);
      for (let i = 0; i < n; i++) {
        await istek("PUT", `id=${id}&sira=${i}`, dosya.slice(i * PARCA_BAYT, (i + 1) * PARCA_BAYT));
        setYuzde(Math.round(((i + 1) / n) * 100));
      }
      await istek("PATCH", `id=${id}`);
      setAd("");
      router.refresh();
    } catch (e) {
      setHata(e instanceof Error ? e.message : "Yükleme başarısız oldu.");
    } finally {
      setYuzde(null);
      if (dosyaRef.current) dosyaRef.current.value = "";
    }
  }

  return (
    <div className="crm-yukle">
      {adSor && (
        <input
          value={ad}
          onChange={(e) => setAd(e.target.value)}
          placeholder="Doküman adı (örn. SGK Hizmet Listesi)"
          aria-label="Doküman adı"
          maxLength={200}
          className="crm-girdi"
          style={{ flex: "1 1 180px", width: "auto" }}
        />
      )}
      <input ref={dosyaRef} type="file" accept={KABUL} hidden aria-label={`${etiket}: ${tur}`} onChange={(e) => e.target.files?.[0] && yukle(e.target.files[0])} />
      <button type="button" className="crm-btn crm-btn-kucuk" disabled={yuzde !== null || (adSor && !ad.trim())} onClick={() => dosyaRef.current?.click()}>
        <Upload size={14} strokeWidth={2} />
        {yuzde !== null ? `Yükleniyor %${yuzde}` : etiket}
      </button>
      {yuzde !== null && <progress max={100} value={yuzde} aria-label="Yükleme durumu" />}
      {hata && <span role="alert" style={{ color: "var(--kotu)", fontSize: 12.5, flexBasis: "100%" }}>{hata}</span>}
    </div>
  );
}

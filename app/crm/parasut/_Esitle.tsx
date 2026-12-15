"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

async function adim(ad: "fatura" | "pdf"): Promise<{ fatura?: number; kalan?: number; hata?: string }> {
  const r = await fetch("/api/crm/parasut/esitle", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ adim: ad }) });
  return r.json().catch(() => ({ hata: "Eşitleme yarıda kaldı. Yeniden deneyin." }));
}

/** Önce faturaları, ardından PDF'leri kısa adımlarla alır; sayfa açık kaldıkça ilerler. */
export default function Esitle({ ilk }: { ilk: boolean }) {
  const [durum, setDurum] = useState("");
  const yenile = useRouter().refresh;

  async function baslat() {
    try {
      setDurum("Faturalar alınıyor...");
      let s = await adim("fatura");
      yenile();
      while (!s.hata) {
        setDurum(s.kalan ? `PDF'ler alınıyor, kalan ${s.kalan}...` : "PDF'ler alınıyor...");
        s = await adim("pdf");
        yenile();
        if (!s.kalan) break;
      }
    } finally {
      setDurum("");
      yenile();
    }
  }
  return (
    <button type="button" className="crm-btn crm-btn-ana" disabled={Boolean(durum)} onClick={baslat} aria-live="polite">
      <RefreshCw size={15} className={durum ? "crm-don" : ""} /> {durum || (ilk ? "Faturaları getir" : "Şimdi eşitle")}
    </button>
  );
}

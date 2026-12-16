"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, LoaderCircle, RefreshCw, Undo2 } from "lucide-react";
import type { Ilerleme } from "@/lib/crm/fatura-kes";
import { faturadanVazgec } from "../fatura-actions";

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));
const SINIR_MS = 4 * 60_000;

/**
 * Kesimi adım adım yürütür. Sayfa açıldığında kaldığı yerden kendiliğinden sürer; hata varsa
 * kullanıcının yeniden denemesini bekler.
 */
export default function Kesim({ id, ilkHata, kesildi }: { id: number; ilkHata: string; kesildi: boolean }) {
  const [adim, setAdim] = useState("");
  const [hata, setHata] = useState(ilkHata);
  const [vazgeciliyor, vazgec] = useTransition();
  const yenile = useRouter().refresh;
  const calisiyor = useRef(false);

  const yurut = useCallback(async () => {
    if (calisiyor.current) return;
    calisiyor.current = true;
    const bitis = Date.now() + SINIR_MS;
    setHata("");
    setAdim(kesildi ? "PDF hazırlanıyor..." : "Paraşüt'te fatura hazırlanıyor...");
    let onceki = "";
    while (true) {
      const s: Ilerleme = await fetch("/api/crm/fatura", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) })
        .then((r) => r.json())
        .catch(() => ({ durum: "hata", adim: "", hata: "Bağlantı kesildi. Yeniden deneyin, işlem kaldığı yerden sürer." }));
      if (s.durum === "hata") setHata(s.hata ?? "İşlem tamamlanamadı.");
      else if (s.durum !== "bitti" && Date.now() > bitis) setHata(s.durum === "pdf" ? "Fatura kesildi, PDF'i henüz hazır değil. Biraz sonra yeniden deneyin; sabah eşitlemesinde de alınır." : "Paraşüt işlemi henüz bitirmedi. Biraz sonra yeniden deneyin.");
      else if (s.durum !== "bitti") {
        setAdim(s.adim);
        // İlk adımlar hemen, bekleme adımları aralıklı sorulur.
        if (s.adim === onceki) await bekle(3000);
        onceki = s.adim;
        continue;
      }
      break;
    }
    setAdim("");
    calisiyor.current = false;
    yenile();
  }, [id, kesildi, yenile]);

  useEffect(() => {
    if (ilkHata) return;
    const z = setTimeout(yurut, 0);
    return () => clearTimeout(z);
    // Yalnızca sayfa açılışında başlar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="crm-kart crm-kart-ic" aria-live="polite">
      {adim ? (
        <p className="crm-kesim"><LoaderCircle size={20} className="crm-don" /> <b>{adim}</b><small>Bu sayfadan çıkarsanız işlem, sayfayı yeniden açtığınızda kaldığı yerden sürer.</small></p>
      ) : (
        <>
          {hata && <div role="alert" className="crm-mesaj crm-mesaj-hata" style={{ marginBottom: 14 }}><CircleAlert size={18} /><span>{hata}</span></div>}
          <div className="crm-dugmeler">
            <button type="button" className="crm-btn crm-btn-ana" onClick={yurut} disabled={vazgeciliyor}><RefreshCw size={15} /> {kesildi ? "PDF'i al" : "Yeniden dene"}</button>
            {!kesildi && (
              <button type="button" className="crm-btn crm-btn-tehlike" disabled={vazgeciliyor} onClick={() => confirm("Paraşüt'teki taslak silinecek ve işler yeniden fatura bekleyenlere dönecek. Vazgeçilsin mi?") && vazgec(async () => setHata((await faturadanVazgec(id))?.hata ?? ""))}>
                <Undo2 size={15} /> Vazgeç
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

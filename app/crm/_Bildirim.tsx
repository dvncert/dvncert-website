"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CircleAlert, CircleCheck, X } from "lucide-react";

const IYI: Record<string, string> = {
  kaydedildi: "Kaydedildi.",
  silindi: "Silindi.",
  gonderildi: "E-posta gönderildi.",
  talep: "Belge basım talebi tedarikçiye gönderildi.",
  belge: "Kaydedildi, cariye işlendi ve muhasebeye fatura bildirimi gönderildi.",
  yenileme: "Yenileme için yeni iş açıldı. Yeni belge çıkınca bilgilerini buraya girin.",
};
const HATA: Record<string, string> = {
  unvan: "Ünvan zorunludur.",
  eposta: "Geçerli bir e-posta adresi girin.",
  vergino: "Vergi numarası 10, T.C. kimlik numarası 11 haneli olmalıdır.",
  kullanimda: "Bu kartın işi veya cari hareketi olduğu için silinemez. Pasife alabilirsiniz.",
  urun: "Ürün adı ve geçerli bir fiyat girin (örn. 15.000).",
  hareket: "İşlem türü, geçerli bir tarih ve tutar girin.",
  is: "Müşteri ve standart zorunludur.",
  tutar: "Tutar okunamadı. Örnek: 15.000 veya 15.000,50",
  tarih: "Geçerli bir tarih girin.",
  tedarikci: "Alış fiyatı girildiğinde tedarikçi seçilmelidir.",
  belgetarih: "Belge tarihi ile ondan sonraki bir geçerlilik tarihi girin.",
  epostayok: "Müşteri kartında e-posta adresi yok. Önce adresi ekleyin.",
  talepis: "En az bir standart seçin.",
  talepkapsam: "Seçtiğiniz her standart için kapsam yazın.",
  talepadres: "Sertifikada yazacak adresi girin.",
  talepeposta: "Tedarikçi kartında e-posta adresi yok. Önce adresi ekleyin.",
  talepboyut: "Seçilen ekler 25 MB sınırını aşıyor. Bazı dosyaların seçimini kaldırın.",
  gonderilemedi: "E-posta gönderilemedi. Lütfen tekrar deneyin.",
  muhasebe: "Kaydedildi ve cariye işlendi, ancak muhasebeye e-posta gönderilemedi.",
};

/** İşlem sonucu (?m=kod&t=damga). t her işlemde değişir, aynı mesaj yeniden gösterilebilir. */
export function useSonuc() {
  const p = useSearchParams();
  const m = p.get("m") ?? "";
  return { metin: IYI[m] ?? HATA[m] ?? "", hata: m in HATA, damga: p.get("t") ?? "" };
}

/** Mesajı adresten siler; useSearchParams güncellenir ve bildirim kaybolur. */
function temizle() {
  const u = new URL(window.location.href);
  u.searchParams.delete("m");
  u.searchParams.delete("t");
  window.history.replaceState(null, "", u);
}

export default function Bildirim() {
  const { metin, hata, damga } = useSonuc();
  useEffect(() => {
    if (!metin) return;
    const t = setTimeout(temizle, hata ? 9000 : 5000);
    return () => clearTimeout(t);
  }, [metin, hata, damga]);
  if (!metin) return null;
  return (
    <div role={hata ? "alert" : "status"} className={`crm-mesaj crm-toast ${hata ? "crm-mesaj-hata" : ""}`}>
      {hata ? <CircleAlert size={18} /> : <CircleCheck size={18} />}
      <span>{metin}</span>
      <button type="button" aria-label="Mesajı kapat" onClick={temizle}><X size={15} /></button>
    </div>
  );
}

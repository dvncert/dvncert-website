"use client";

import { useSearchParams } from "next/navigation";

const IYI: Record<string, string> = {
  kaydedildi: "Kaydedildi.",
  silindi: "Silindi.",
  gonderildi: "E-posta gönderildi.",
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
  gonderilemedi: "E-posta gönderilemedi. Lütfen tekrar deneyin.",
  muhasebe: "Kaydedildi ve cariye işlendi, ancak muhasebeye e-posta gönderilemedi.",
};

export default function Bildirim() {
  const m = useSearchParams().get("m") ?? "";
  const metin = IYI[m] ?? HATA[m];
  if (!metin) return null;
  const hata = m in HATA;
  return (
    <div role={hata ? "alert" : "status"} className={`crm-mesaj ${hata ? "crm-mesaj-hata" : ""}`}>
      {metin}
    </div>
  );
}

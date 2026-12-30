"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { CircleAlert, CircleCheck, X } from "lucide-react";

const IYI: Record<string, string> = {
  kaydedildi: "Kaydedildi.",
  silindi: "Silindi.",
  kullanicieklendi: "Kullanıcı eklendi. Giriş sayfasındaki \"Şifremi unuttum\" bağlantısıyla şifresini belirleyebilir.",
  gonderildi: "E-posta gönderildi.",
  deneme: "Test maili gönderildi. Teklifin durumu değişmedi.",
  denemegitti: "Test maili gönderildi. Kayıtlar değişmedi.",
  testgitti: "Test maili gönderildi. Metinde değişiklik yaptıysanız ayrıca Kaydet'e basın.",
  ekstregitti: "Cari ekstre gönderildi. Mutabakat yanıtı geldiğinde burada görünür.",
  odemegitti: "Ödeme hatırlatmaları gönderildi.",
  ihtargitti: "İhtar bildirimleri gönderildi.",
  iptalgitti: "İptal bildirimleri gönderildi.",
  yazivarsayilan: "Varsayılan metne dönüldü.",
  talep: "Başvuru tedarikçiye gönderildi. Girilmiş alış tutarları tedarikçinin carisine yazıldı.",
  isemri: "İş emri gönderildi. Girilmiş alış tutarları tedarikçinin carisine yazıldı. Gözetim yapılınca tamamlayıp faturalandırabilirsiniz.",
  belge: "Kaydedildi ve muhasebeye fatura bildirimi gönderildi.",
  kopya: "Teklif kopyalandı. Bilgileri düzenleyip kaydedin.",
  wateklif: "Müşteri bağlantısı açıldı. Mesajı açılan WhatsApp penceresinden gönderin.",
  wakayit: "WhatsApp gönderimi kaydedildi.",
  baglanti: "Müşteri bağlantısı açıldı. Aşağıdan kopyalayıp paylaşabilirsiniz.",
  teklifis: "Teklif işleme alındı, tutarlar işlere yazıldı.",
  parasutbagli: "Paraşüt hesabı bağlandı. Şimdi faturaları getirebilirsiniz.",
  parasutkesildi: "Paraşüt bağlantısı kaldırıldı. Alınan faturalar duruyor.",
  parasuteklendi: "Müşteri kartları açıldı, faturaları ve tahsilatları cariye işlendi.",
  eslesmekalkti: "Eşleşme kaldırıldı.",
  eslesti: "Eşleştirildi. Faturaları ve tahsilatları cariye işlendi.",
  faturabekliyor: "Kaydedildi. Faturayı Faturalar sayfasından kesebilirsiniz.",
  faturavazgec: "Fatura işleminden vazgeçildi. Hizmetler yeniden fatura bekleyenlere alındı.",
  takipcikti: "Firma takipten çıkarıldı. Gözetim takibinde \"Devam etmeyenler\" filtresinden geri alabilirsiniz.",
  takipgeri: "Firma yeniden takibe alındı.",
  ajanbasladi: "Araştırma başladı. Firmalar birkaç dakika içinde listeye eklenir; sayfayı yenileyerek izleyebilirsiniz.",
  adayyazildi: "Yazı gönderildi olarak kaydedildi.",
  yenileme: "Yenileme için yeni iş açıldı. Yeni belge çıkınca bilgilerini buraya girin.",
};
const HATA: Record<string, string> = {
  unvan: "Ünvan zorunludur.",
  adayiys: "Göndermeden önce adresi İYS'de kontrol edip kutuyu işaretleyin.",
  adayret: "Bu adres daha önce ret bildirdi, yeniden yazılamaz.",
  adayayar: "Günlük firma sayısı 1-500 olmalı; en az bir sektör ve bir il yazın.",
  wanumara: "WhatsApp numarası okunamadı. Örnek: 0532 123 45 67",
  wametin: "WhatsApp mesajının metnini yazın.",
  kullaniciad: "Ad soyad yazın.",
  kullanicivar: "Bu e-posta adresiyle kayıtlı bir kullanıcı zaten var.",
  kullanicikendi: "Kendi kullanıcınızı silemezsiniz.",
  eposta: "Geçerli bir e-posta adresi girin.",
  iban: "IBAN hatalı. TR ile başlayan 26 haneli numarayı kontrol edin.",
  kase: "Kaşe-imza için en fazla 1 MB boyutunda, geçmeli (interlaced) olmayan bir PNG dosyası seçin.",
  vergino: "Vergi numarası 10, T.C. kimlik numarası 11 haneli olmalıdır.",
  kullanimda: "Bu kartın işi, teklifi veya cari hareketi olduğu için silinemez. Pasife alabilirsiniz.",
  urun: "Ürün adı ve geçerli bir fiyat girin (örn. 15.000).",
  hareket: "İşlem türü, geçerli bir tarih ve tutar girin.",
  karttur: "Kart, mevcut türüyle işlerde, tekliflerde veya ürünlerde kullanıldığı için türü değiştirilemez.",
  danisman: "Seçilen danışman bulunamadı, yeniden seçin.",
  komisyon: "Komisyon faturası için tedarikçi seçin.",
  is: "Müşteri ve standart zorunludur.",
  tutar: "Tutar okunamadı. Örnek: 15.000 veya 15.000,50",
  tarih: "Geçerli bir tarih girin.",
  tedarikci: "Alış fiyatı girildiğinde tedarikçi seçilmelidir.",
  takipsec: "En az bir belge seçin.",
  takipyazi: "Hiçbir şey değişmedi. Bu belgelerin onaylanmış ya da seçmediğiniz bir belgeyi de içeren gözetim yazısı var. Önce o yazıyı silin veya düzenleyin.",
  iptalbugun: "Seçilen firmalara bugün iptal bildirimi gönderildi.",
  belgetarih: "Belge tarihi ile ondan sonraki bir geçerlilik tarihi girin.",
  epostalar: "Geçerli bir alıcı adresi girin. CC alanına en fazla 5 adres yazılabilir.",
  epostametin: "E-postanın konusunu ve metnini yazın.",
  isemriyok: "Bu gözetim için iş emri açılamaz. Müşteri onayını ve gözetimin durumunu kontrol edin.",
  isemritedarikci: "Seçili her standart için tedarikçi seçin.",
  isemriadres: "Aynı e-posta adresi iki tedarikçide birden yazıyor. Birbirlerinin işini görmemeleri için adresleri ayırın; e-posta gönderilmedi.",
  isemrikismen: "İş emirlerinin bir kısmı gönderilemedi. Gidenler kaydedildi, gitmeyen standartlar seçili duruyor; yeniden gönderin.",
  evrakyok: "Bu müşteriden beklenen evrak kalmadı, bağlantı gönderilmedi.",
  talepis: "En az bir standart seçin.",
  talepkapsam: "Seçtiğiniz her standart için kapsam yazın.",
  talepadres: "Sertifikada yazacak adresi girin.",
  talepeposta: "Tedarikçi kartında e-posta adresi yok. Önce adresi ekleyin.",
  talepboyut: "Seçilen ekler 25 MB sınırını aşıyor. Bazı dosyaların seçimini kaldırın.",
  teklifsure: "Teklifin geçerlilik tarihi geçmiş. Önce tarihi güncelleyin.",
  evrakkontrol: "Müşteri bilgileri veya evraklar değişti. Güncel kayıtları kontrol edip tekrar deneyin.",
  teklifislendi: "İşleme alınmış teklif silinemez.",
  parasuttahsilat: "Bu müşterinin tahsilatları Paraşüt'ten geliyor. Tahsilatı Paraşüt'e girin.",
  parasutret: "Paraşüt bağlantısı onaylanmadı. Yeniden deneyin.",
  parasuthata: "Paraşüt bağlantısı kurulamadı. Uygulama bilgilerini kontrol edip yeniden deneyin.",
  eslesme: "Bu firma ya da müşteri zaten eşleşmiş. Sayfayı yenileyip tekrar deneyin.",
  sertifikasec: "En az bir sertifika seçin.",
  ekstredegisti: "Siz sayfadayken cari hesap değişti; ekstre gönderilmedi. Güncel hali aşağıdadır, inceleyip yeniden gönderin.",
  yazialan: "Metinde karşılığı olmayan bir {alan} var. Yalnızca formda listelenen alanları kullanın.",
  odemesec: "En az bir firma seçin.",
  odemealici: "Seçtiğiniz her firma için geçerli bir e-posta adresi yazın. Hiçbir e-posta gönderilmedi.",
  odemebugun: "Seçtiğiniz firmalara bu yazı bugün zaten gönderildi.",
  odemekismi: "Bazı e-postalar gönderilemedi. Son gönderim tarihi değişmeyen firmaları yeniden deneyin.",
  ihtartarih: "Son ödeme tarihi bugünden sonraki bir gün olmalıdır. E-posta gönderilmedi.",
  gonderilemedi: "E-posta gönderilemedi. Lütfen tekrar deneyin.",
  faturadegisti: "Seçilen kayıtlar değişmiş. Yeniden seçin.",
  muhasebe: "Kaydedildi, ancak muhasebeye e-posta gönderilemedi.",
};

let kapanan = "";
const dinleyenler = new Set<() => void>();
const abone = (f: () => void) => {
  dinleyenler.add(f);
  return () => void dinleyenler.delete(f);
};

/** İşlem sonucu (?m=kod&t=damga). t her işlemde değişir, aynı mesaj yeniden gösterilebilir. */
export function useSonuc() {
  const p = useSearchParams();
  const damga = p.get("t") ?? "";
  const kapali = useSyncExternalStore(abone, () => kapanan, () => "") === damga && damga !== "";
  const m = kapali ? "" : (p.get("m") ?? "");
  return { metin: IYI[m] ?? HATA[m] ?? "", hata: m in HATA, deneme: m === "deneme" || m === "denemegitti" || m === "testgitti", damga };
}

/**
 * Mesajı kapatır ve adresten siler. Next'in sardığı replaceState o sırada süren sayfa
 * geçişini iptal ettiği için tarayıcının kendi yöntemi kullanılır.
 */
function temizle() {
  const u = new URL(window.location.href);
  kapanan = u.searchParams.get("t") ?? "";
  u.searchParams.delete("m");
  u.searchParams.delete("t");
  History.prototype.replaceState.call(window.history, window.history.state, "", u);
  dinleyenler.forEach((f) => f());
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

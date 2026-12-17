export const DENETIM_TURLERI = [
  "Tedarikçi denetimi", "Fason üretici denetimi", "Alt yüklenici denetimi",
  "Şube / mağaza denetimi", "Bayi / servis denetimi", "Franchise denetimi", "Diğer",
];
export const DENETIM_YONTEMLERI = ["Birlikte belirleyelim", "Yerinde", "Uzaktan", "Yerinde ve uzaktan"];
export const DENETIM_SIKLIKLARI = ["Tek seferlik", "Aylık", "Üç ayda bir", "Altı ayda bir", "Yıllık", "Birlikte belirleyelim"];
export const DENETIM_KRITERLERI = [
  "Ürün ve hizmet kalitesi", "Üretim süreçleri", "Sözleşme ve şartname", "Marka standartları",
  "Hijyen ve gıda güvenliği", "İş sağlığı ve güvenliği", "Çevre uygulamaları", "Diğer",
];

export const DENETIM_BEKLENTILERI = [
  "Yeni tedarikçilerin yeterliliğini değerlendirmek",
  "Sözleşme şartlarına uyumu doğrulamak",
  "Riskleri ve uygunsuzlukları belirlemek",
  "İyileştirme önerileri almak",
  "Denetim noktalarını puanlayıp karşılaştırmak",
  "Önceki denetimdeki eksiklerin giderildiğini doğrulamak",
  "Fotoğraflı denetim raporu almak",
  "Diğer",
];

export function denetimGecerli(konu: string, e: Record<string,string>) {
  const beklentiler = e.beklenti ? e.beklenti.split(", ") : [];
  const kriterler = e.kriter ? e.kriter.split(", ") : [];
  return DENETIM_TURLERI.includes(konu) && DENETIM_YONTEMLERI.includes(e.ayrinti) &&
    DENETIM_SIKLIKLARI.includes(e.siklik) && /^[1-9]\d{0,4}$/.test(e.nokta) &&
    kriterler.every(k => DENETIM_KRITERLERI.includes(k)) && new Set(kriterler).size === kriterler.length &&
    beklentiler.every(k => DENETIM_BEKLENTILERI.includes(k)) && new Set(beklentiler).size === beklentiler.length;
}

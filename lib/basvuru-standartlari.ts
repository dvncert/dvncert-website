export const BASVURU_STANDARTLARI = [
  ["ISO 9001", "Kalite Yönetimi"],
  ["ISO 14001", "Çevre Yönetimi"],
  ["ISO 45001", "İş Sağlığı ve Güvenliği Yönetimi"],
  ["ISO 22000", "Gıda Güvenliği Yönetimi"],
  ["ISO 27001", "Bilgi Güvenliği Yönetimi"],
  ["ISO 50001", "Enerji Yönetimi"],
  ["ISO 27701", "Kişisel Bilgi Yönetimi"],
  ["ISO 27017", "Bulut Hizmetleri Bilgi Güvenliği"],
  ["ISO 27018", "Bulutta Kişisel Verilerin Korunması"],
  ["ISO 20000-1", "BT Hizmet Yönetimi"],
  ["ISO 42001", "Yapay Zekâ Yönetimi"],
  ["ISO 22301", "İş Sürekliliği Yönetimi"],
  ["ISO 13485", "Tıbbi Cihaz Kalite Yönetimi"],
  ["ISO 37001", "Rüşvetle Mücadele Yönetimi"],
  ["ISO 37301", "Uyum Yönetimi"],
  ["ISO 10002", "Müşteri Memnuniyeti ve Şikâyet Yönetimi"],
  ["ISO 14064-1", "Kurumsal Karbon Ayak İzi Doğrulama"],
  ["ISO 14067", "Ürün Karbon Ayak İzi Doğrulama"],
  ["ISO 14046", "Su Ayak İzi Doğrulama"],
] as const;

export function secilenStandartlar(konu: string) {
  const kodlar = konu.split(", ");
  return BASVURU_STANDARTLARI.map(([kod]) => kod).filter(kod => kodlar.includes(kod));
}

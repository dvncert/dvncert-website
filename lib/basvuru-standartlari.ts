export const BASVURU_STANDARTLARI = [
  ["ISO 9001", "Kalite Yönetimi"],
  ["ISO 14001", "Çevre Yönetimi"],
  ["ISO 45001", "İş Sağlığı ve Güvenliği Yönetimi"],
  ["ISO 22000", "Gıda Güvenliği Yönetimi"],
  ["ISO 27001", "Bilgi Güvenliği Yönetimi"],
  ["ISO 50001", "Enerji Yönetimi"],
] as const;

export function secilenStandartlar(konu: string) {
  const kodlar = konu.split(", ");
  return BASVURU_STANDARTLARI.map(([kod]) => kod).filter(kod => kodlar.includes(kod));
}

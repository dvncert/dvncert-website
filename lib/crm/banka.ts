/** Firmamızın ödeme bilgileri (saf; istemcide de kullanılır). Değerler Ayarlar'dan gelir, koda yazılmaz. */
export type Banka = { unvan: string; banka: string; iban: string };

export const ibanSade = (s: string) => s.replace(/\s/g, "").toUpperCase();
/** Türkiye IBAN'ı: 26 hane ve sağlama basamağı (mod 97). */
export function ibanGecerli(iban: string): boolean {
  if (!/^TR\d{24}$/.test(iban)) return false;
  const sayi = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (h) => String(h.charCodeAt(0) - 55));
  return [...sayi].reduce((k, r) => (k * 10 + Number(r)) % 97, 0) === 1;
}
export const ibanYaz = (iban: string) => iban.replace(/(.{4})(?=.)/g, "$1 ");

export const BANKA_BASLIGI = "Ödeme bilgilerimiz";
/** Tekliflerde ve e-postalarda görünen satırlar. IBAN girilmemişse boştur, bölüm hiç görünmez. */
export const bankaSatirlari = (a: Banka): [string, string][] =>
  a.iban ? ([["Ticari ünvan", a.unvan], ["Banka", a.banka], ["IBAN", ibanYaz(a.iban)]] as [string, string][]).filter(([, v]) => v) : [];

import { ZORUNLU_EVRAKLAR } from "./hesap";

export type Kurulus = { unvan: string; merkez: string; adresler: string };
export type Teyit = { once: Kurulus; sonra: Kurulus };
export const alanAdlari = { unvan: "Ticari unvan", merkez: "Merkez / vergi adresi", adresler: "Belgelendirilecek adresler (merkez veya şubeler)" };
export const alanlar = Object.keys(alanAdlari) as (keyof Kurulus)[];
export function mevcutBilgi(m: { unvan: string; adres: string | null; belgeAdresleri: string | null }, d: { adresler?: string }) {
  return { unvan: m.unvan, merkez: m.adres || "", adresler: d.adresler || m.belgeAdresleri || m.adres || "" };
}
export function farklar({ once, sonra }: Teyit) {
  const sade = (x: string) => x.trim().replace(/\s+/g, " ").toLocaleUpperCase("tr-TR");
  return alanlar.filter(k => sade(once[k]) !== sade(sonra[k]));
}
export function gerekenler(gozetim: boolean, teyit?: Teyit): [string,string][] {
  const liste: [string,string][] = gozetim ? [] : ZORUNLU_EVRAKLAR.map(([tur, ad]) => [tur, ad]);
  if (teyit && farklar(teyit).length) liste.push(["degisiklik", "Değişikliği doğrulayan güncel belge"]);
  return liste;
}

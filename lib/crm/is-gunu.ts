import { gunEkle } from "./hesap";

// Türkiye'deki tam gün tatiller. Yarım günler için süreyi erken bitirmemek
// amacıyla arife ve 28 Ekim de yedi tam iş gününe dahil edilmez.
const sabit = new Set(["01-01", "04-23", "05-01", "05-19", "07-15", "08-30", "10-28", "10-29"]);
// Ramazan ve Kurban Bayramı'nın ilk günleri, 2026–28 DHMİ AIP GEN 2.1.
const bayram: Record<string, [string, string]> = {
  2026: ["03-20", "05-27"], 2027: ["03-09", "05-16"], 2028: ["02-27", "05-05"],
  2029: ["02-14", "04-24"], 2030: ["02-04", "04-13"],
};
const hicri = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", { month: "numeric", day: "numeric", timeZone: "UTC" });
export function isGunu(gun: string) {
  const hafta = new Date(gun + "T00:00:00Z").getUTCDay();
  if (!hafta || hafta === 6 || sabit.has(gun.slice(5))) return false;
  const yil = gun.slice(0, 4);
  if (bayram[yil]) return !bayram[yil].some((t, i) => {
    const ilk = yil + "-" + t;
    return gun >= gunEkle(ilk, -1) && gun <= gunEkle(ilk, i + 2);
  });
  // Yıllık takvim eklenene kadar Hicri takvimden hesapla.
  const tarih = (s: string) => hicri.format(new Date(s + "T00:00:00Z"));
  return !["10/1","10/2","10/3","12/9","12/10","12/11","12/12","12/13"].includes(tarih(gun)) && tarih(gunEkle(gun, 1)) !== "10/1";
}

export function hatirlatmaGunu(gonderim: Date) {
  let gun = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(gonderim);
  // Gönderim günü hariç yedi tam iş günü beklendikten sonraki ilk iş sabahı.
  for (let kalan = 8; kalan > 0;) {
    gun = gunEkle(gun, 1);
    if (isGunu(gun)) kalan--;
  }
  return gun;
}

/** Firma adı karşılaştırması (saf fonksiyonlar). */
const GENEL = new Set([
  "VE", "SANAYI", "TICARET", "LIMITED", "ANONIM", "SIRKETI", "HIZMETLERI", "PAZARLAMA", "ITHALAT", "IHRACAT", "INSAAT", "GIDA", "TURIZM", "TAAHHUT", "DIS", "IC",
]);
const KISALTMA: Record<string, string> = {
  SAN: "SANAYI", TIC: "TICARET", LTD: "LIMITED", STI: "SIRKETI", AS: "ANONIM SIRKETI", HIZ: "HIZMETLERI", PAZ: "PAZARLAMA", INS: "INSAAT", ITH: "ITHALAT", IHR: "IHRACAT", TAAH: "TAAHHUT",
};
const HARF: Record<string, string> = { İ: "I", Ş: "S", Ğ: "G", Ü: "U", Ö: "O", Ç: "C" };

function kelimeler(ad: string): string[] {
  return ad
    .toLocaleUpperCase("tr-TR")
    .replace(/(^|\s)A\.\s*Ş\.?(?=\s|$)/g, " AŞ ")
    .replace(/[İŞĞÜÖÇ]/g, (c) => HARF[c])
    .split(/[^A-Z0-9]+/)
    .filter(Boolean)
    .flatMap((k) => (KISALTMA[k] ?? k).split(" "));
}

/** Yazım farklarından (LTD. ŞTİ. / LİMİTED ŞİRKETİ) arınmış tam ünvan. */
export function firmaAnahtari(ad: string): string {
  return kelimeler(ad).filter((k) => k !== "VE").join(" ");
}

/** 0-1 arası benzerlik: yalnızca ayırt edici kelimelere bakar; ilk kelimenin aynı olması şarttır. */
export function benzerlik(a: string, b: string): number {
  const ayirt = (x: string) => kelimeler(x).filter((k) => !GENEL.has(k));
  const [x, y] = [ayirt(a), ayirt(b)];
  if (!x.length || !y.length || x[0] !== y[0]) return 0;
  return x.filter((k) => y.includes(k)).length / Math.min(x.length, y.length);
}

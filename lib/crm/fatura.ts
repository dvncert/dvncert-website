/** Fatura kesimi - kalem tipi ve fatura metni (saf fonksiyonlar; istemcide de kullanılır). */

export type FaturaKalemi = {
  /** "is:12", "gozetim:5" ya da "teklif:3". */
  kaynak: string;
  konu: string;
  hizmet: string;
  /** Hizmeti alan firma, faturanın kesildiği karttan farklıysa. */
  firma: string | null;
  tarih: string;
  /** KDV hariç, kuruş. */
  tutar: number;
  kdvOrani: number;
  /** Muhasebeye bildirilmiş ya da faturası CRM dışında kesilmiş (ISO zaman). */
  bildirildi: string | null;
};

const sirala = (x: string[]) => (x.length > 1 ? `${x.slice(0, -1).join(", ")} ve ${x.at(-1)}` : (x[0] ?? ""));

/** Faturada tek satırda yazacak açıklama. Standartlar sayılır, standart bazında tutar yazmaz. */
export function faturaAciklamasi(kalemler: FaturaKalemi[]): string {
  const gruplar = new Map<string, FaturaKalemi[]>();
  for (const k of kalemler) {
    const anahtar = `${k.hizmet}|${k.firma ?? ""}`;
    gruplar.set(anahtar, [...(gruplar.get(anahtar) ?? []), k]);
  }
  return [...gruplar.values()]
    .map((g) => `${sirala([...new Set(g.map((k) => k.konu))])} ${g[0].hizmet}${g[0].firma ? ` (${g[0].firma})` : ""}`.trim())
    .join("; ");
}

/** "… Mah. No: 3 Kartepe / Kocaeli" → adres, ilçe ve il. Okunamayan kısım boş kalır, formda elle girilir. */
export function adresiAyir(adres: string | null): { adres: string; ilce: string; il: string } {
  const a = (adres ?? "").replace(/\s+/g, " ").trim();
  const m = a.match(/^(.*?)[\s,]+([\p{L}.]+)\s*\/\s*([\p{L}.]+)\.?$/u);
  return m ? { adres: m[1].replace(/[\s,-]+$/, ""), ilce: m[2], il: m[3] } : { adres: a, ilce: "", il: "" };
}

export const SENARYOLAR = { basic: "Temel fatura", commercial: "Ticari fatura" } as const;
export type Senaryo = keyof typeof SENARYOLAR;
/** Paraşüt'te uygun hizmet kaydı yoksa bu adla açılır. */
export const YENI_URUN = "Belgelendirme Hizmeti";

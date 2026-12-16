import { BORC_TURLERI, dbKurus, HAREKETLER, type HareketTuru, paraYaz, tarihYaz } from "./hesap";

/** Cari ekstre (saf hesap). Tutarlar kuruş; artı bakiye karşı tarafın bize borcudur. */
export type EkstreSatiri = { tarih: string; islem: string; aciklama: string; borc: number; alacak: number; bakiye: number };
export type Ekstre = { bas: string; bit: string; devir: number; satirlar: EkstreSatiri[]; borc: number; alacak: number; bakiye: number };

type Hareket = { tur: string; tarih: string; aciklama: string; toplam: string };

/** Karşı tarafa giden ekstredeki işlem adları. */
const ISLEM: Record<HareketTuru, string> = { satis: "Hizmet bedeli", odeme: "Tarafımızdan ödeme", borc: "Borç kaydı", alis: "Alış", tahsilat: "Tahsilat", alacak: "Alacak kaydı" };

/** Hareketler tarihe göre sıralı gelmelidir. Başlangıçtan öncekiler devir bakiyesinde toplanır. */
export function ekstreHesapla(hareketler: Hareket[], bas: string, bit: string): Ekstre {
  const e: Ekstre = { bas, bit, devir: 0, satirlar: [], borc: 0, alacak: 0, bakiye: 0 };
  for (const h of hareketler) {
    if (h.tarih > bit) continue;
    const tur = h.tur as HareketTuru, t = dbKurus(h.toplam);
    const [borc, alacak] = BORC_TURLERI.includes(tur) ? [t, 0] : [0, t];
    e.bakiye += borc - alacak;
    if (h.tarih < bas) { e.devir = e.bakiye; continue; }
    e.borc += borc;
    e.alacak += alacak;
    e.satirlar.push({ tarih: h.tarih, islem: ISLEM[tur] ?? h.tur, aciklama: h.aciklama === HAREKETLER[tur]?.ad ? "" : h.aciklama, borc, alacak, bakiye: e.bakiye });
  }
  return e;
}

/** Karşı tarafa yazılan bakiye: "42.000,00 TL (firmanızın borcu)". */
export const bakiyeYazisi = (k: number) => (k ? `${paraYaz(Math.abs(k))} (${k > 0 ? "firmanızın borcu" : "firmanızın alacağı"})` : "0,00 TL");
/** Tablo hücresi: borç bakiyesi B, alacak bakiyesi A. */
export const bakiyeKisa = (k: number) => (k ? `${paraYaz(Math.abs(k)).replace(" TL", "")} ${k > 0 ? "B" : "A"}` : "0,00");

export const MUTABAKAT_DURUMLARI: Record<string, [string, string]> = { gonderildi: ["bilgi", "Yanıt bekleniyor"], mutabik: ["iyi", "Mutabık"], degil: ["kotu", "Mutabık değil"] };
export const EKSTRE_DUGMESI = "Ekstreyi incele ve yanıtla";
export const EKSTRE_NOTU = "Bağlantı firmanıza özeldir, lütfen üçüncü kişilerle paylaşmayınız.";
export const ekstreOzeti = (e: Ekstre, firma: string): [string, string][] => [["Firma", firma], ["Dönem", `${tarihYaz(e.bas)} – ${tarihYaz(e.bit)}`], ["Bakiye", bakiyeYazisi(e.bakiye)]];

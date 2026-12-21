/**
 * CRM - tutar, tarih ve etiket yardımcıları (saf fonksiyonlar; istemcide de kullanılır).
 * Para hesabı kuruş (tam sayı) üzerinden yapılır; kayan nokta hatası olmaz.
 */

export const KDV_ORANI = 20;

/** "15.000,50", "15000,5", "15000.50", "15.000" → kuruş. Geçersizse null. */
export function kurusOku(girdi: string | null | undefined): number | null {
  let s = (girdi ?? "").replace(/[\s₺]|TL/gi, "");
  if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  if (!/^\d{1,11}(\.\d{1,2})?$/.test(s)) return null;
  const [tam, ondalik = ""] = s.split(".");
  return Number(tam) * 100 + Number(ondalik.padEnd(2, "0"));
}

/** Veritabanı numeric değeri ("-1500.00") → kuruş. */
export function dbKurus(v: string | null | undefined): number {
  return Math.round(Number(v ?? 0) * 100);
}

/** Kuruş → veritabanı numeric metni. */
export function kurusDb(k: number): string {
  return (k / 100).toFixed(2);
}

/** Kuruş → "15.000,00 TL" */
export function paraYaz(k: number): string {
  return `${(k / 100).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`;
}

/** Form alanı için "15000,50" biçimi. */
export function paraGirdi(v: string | null | undefined): string {
  const k = dbKurus(v);
  return k ? (k / 100).toFixed(2).replace(".", ",") : "";
}

export function kdvHesapla(matrah: number, oran: number): { matrah: number; kdv: number; toplam: number } {
  const kdv = Math.round((matrah * oran) / 100);
  return { matrah, kdv, toplam: matrah + kdv };
}

// ---------- Cari ----------
export type HareketTuru = "satis" | "odeme" | "borc" | "alis" | "tahsilat" | "alacak";

export const HAREKETLER: Record<HareketTuru, { ad: string; yon: 1 | -1 }> = {
  satis: { ad: "Satış", yon: 1 },
  odeme: { ad: "Ödeme (biz ödedik)", yon: 1 },
  borc: { ad: "Borç kaydı / açılış", yon: 1 },
  alis: { ad: "Alış", yon: -1 },
  tahsilat: { ad: "Tahsilat (bize ödendi)", yon: -1 },
  alacak: { ad: "Alacak kaydı / açılış", yon: -1 },
};
export const BORC_TURLERI: HareketTuru[] = ["satis", "odeme", "borc"];

/** Artı: cari bize borçlu; eksi: biz cariye borçluyuz. */
export function bakiyeAciklama(k: number): string {
  return k > 0 ? "bize borçlu" : k < 0 ? "biz borçluyuz" : "kapalı";
}

// ---------- Tarih ----------
export const TARIH = /^\d{4}-\d{2}-\d{2}$/;

/** Biçimi ve takvimde varlığı (30 Şubat değil) denetler. */
export function tarihGecerli(t: string): boolean {
  if (!TARIH.test(t)) return false;
  const d = new Date(`${t}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === t;
}

export function bugun(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
}

export function yilEkle(t: string, yil: number): string {
  const [y, m, d] = t.split("-").map(Number);
  const ayinSonGunu = new Date(Date.UTC(y + yil, m, 0)).getUTCDate();
  return `${y + yil}-${String(m).padStart(2, "0")}-${String(Math.min(d, ayinSonGunu)).padStart(2, "0")}`;
}

/** a'dan b'ye gün sayısı. */
export function gunEkle(t: string, gun: number): string {
  return new Date(Date.parse(`${t}T00:00:00Z`) + gun * 86_400_000).toISOString().slice(0, 10);
}

export const gozetimVadesi = (bildirim: string) => gunEkle(bildirim, 15);

export function gozetimOdemeMetni(bildirim: string, gun = bugun()) {
  const vade = gozetimVadesi(bildirim);
  return gun > vade
    ? "Bildirim tarihinden itibaren 15 günlük ödeme süresi " + tarihYaz(vade) + " tarihinde dolmuştur. Ödeme henüz yapılmadıysa lütfen bizimle iletişime geçin."
    : "Ödemenin bildirim tarihinden itibaren 15 takvim günü içinde, en geç " + tarihYaz(vade) + " tarihinde yapılması gerekmektedir.";
}

export function gunFarki(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

export function tarihYaz(t: string | null | undefined): string {
  if (!t) return "—";
  const [y, m, d] = t.split("-");
  return `${d}.${m}.${y}`;
}

/**
 * Belge takvimi: döngü en az üç yıldır. Her yıl bir gözetim, döngü sonunda yenileme.
 * Yıllık basılan belge (geçerliliği üç yıldan kısa) → gözetimler geçerlilik gününe denk gelir,
 * yenileme üçüncü yılda olur. Geçerlilik her gözetimden sonra bir yıl ilerletilse de takvim kaymaz.
 */
export function gozetimTakvimi(belgeTarihi: string, gecerlilik: string): { tur: "gozetim" | "yenileme"; sira: number; tarih: string }[] {
  const yil = Math.max(1, Math.round(gunFarki(belgeTarihi, gecerlilik) / 365.25));
  if (yil < 3) {
    return ([1, 2, 3] as const).map((n) => ({ tur: n === 3 ? "yenileme" : "gozetim", sira: n, tarih: yilEkle(gecerlilik, n - yil) }));
  }
  const liste: { tur: "gozetim" | "yenileme"; sira: number; tarih: string }[] = [];
  let n = 1;
  // Geçerlilik çoğu belgede "yıl dönümünden bir gün önce" biter; 45 günden yakın gözetim yenilemeyle aynıdır.
  for (; n < 10 && gunFarki(yilEkle(belgeTarihi, n), gecerlilik) > 45; n++) liste.push({ tur: "gozetim", sira: n, tarih: yilEkle(belgeTarihi, n) });
  liste.push({ tur: "yenileme", sira: n, tarih: gecerlilik });
  return liste;
}

export const ESIKLER = [90, 60, 30, 0] as const;
/** Gözetim bu kadar gün kala ana sayfada görünür. */
export const GOZETIM_GORUNME = 90;
/** Bu kadar gün kala müşteriye fiyatlı bildirim gönderilmelidir. */
export const GOZETIM_BILDIRIM = 60;

/** Kalan güne göre geçilmiş en küçük eşik (90/60/30/0); 90 günden uzaksa null. */
export function esikBul(kalanGun: number): number | null {
  if (kalanGun <= 0) return 0;
  if (kalanGun <= 30) return 30;
  if (kalanGun <= 60) return 60;
  return kalanGun <= 90 ? 90 : null;
}

// ---------- Etiketler ----------
export const IS_DURUMLARI: Record<string, string> = { acik: "Belge bekleniyor", belgelendi: "Belgelendi", iptal: "İptal" };
export const GOZETIM_DURUMLARI: Record<string, string> = {
  bekliyor: "Planlandı",
  bildirildi: "Müşteriye bildirildi",
  onaylandi: "Müşteri onayladı",
  reddedildi: "Müşteri onaylamadı",
  tamamlandi: "Tamamlandı",
  birakildi: "Devam etmiyor",
};
/** Artık işlem yapılmayacak gözetimler. */
export const KAPALI_GOZETIM = ["tamamlandi", "birakildi"];
export function gozetimAdi(g: { tur: string; sira: number }): string {
  return g.tur === "yenileme" ? "Belge yenileme" : `${g.sira}. gözetim`;
}

export const ZORUNLU_EVRAKLAR = [
  ["vergi_levhasi", "Vergi Levhası"],
  ["faaliyet_belgesi", "Faaliyet Belgesi"],
  ["imza_sirkusu", "İmza Sirküsü"],
  ["ticaret_sicil", "Ticaret Sicil Kaydı"],
] as const;
export const EVRAK_ADLARI: Record<string, string> = { ...Object.fromEntries(ZORUNLU_EVRAKLAR), belge: "Belge (sertifika)", ek: "Ek doküman", degisiklik: "Değişikliği doğrulayan güncel belge" };

/** "ISO 9001:2015" → "ISO 9001" */
export const standartNo = (standart: string) => standart.replace(/\s*:\s*\d{4}.*$/, "").trim();

// ---------- E-posta teslimi ----------
export const TESLIM_DURUMLARI = { gecikti: "Gecikiyor", iletildi: "İletildi", acildi: "Açıldı", tiklandi: "Bağlantı açıldı", ulasmadi: "Ulaşmadı", spam: "Spam olarak bildirildi" } as const;
export type TeslimDurumu = keyof typeof TESLIM_DURUMLARI;
/** Gönderim kaydının ekranda görünen son durumu. */
export function teslimMetni(b: { basarili: boolean; kanal: string; teslim: string | null }): { ad: string; hata: boolean } {
  if (!b.basarili) return { ad: "Gönderilemedi", hata: true };
  if (b.teslim) return { ad: TESLIM_DURUMLARI[b.teslim as TeslimDurumu] ?? b.teslim, hata: b.teslim === "ulasmadi" || b.teslim === "spam" };
  return { ad: b.kanal === "whatsapp" ? "WhatsApp" : "Gönderildi", hata: false };
}
/** Olaylar sırasız gelebilir; durum yalnızca ileri gider. */
export function teslimIlerler(eski: string | null, yeni: TeslimDurumu): boolean {
  const sira = Object.keys(TESLIM_DURUMLARI);
  return eski === null || sira.indexOf(yeni) > sira.indexOf(eski);
}

const EPOSTA = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/;
/** Virgül, noktalı virgül ya da boşlukla ayrılmış adresler; geçersiz varsa null. */
export function epostaListesi(metin: string): string[] | null {
  const l = [...new Set(metin.split(/[\s,;]+/).filter(Boolean))];
  return l.every((x) => x.length <= 255 && EPOSTA.test(x)) ? l : null;
}

// ---------- Dosya ----------
export const EVRAK_MAKS_BAYT = 20 * 1024 * 1024;
export const PARCA_BAYT = 3 * 1024 * 1024;
export const DOSYA_TURLERI: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
export function uzanti(dosyaAdi: string): string {
  return dosyaAdi.split(".").pop()?.toLowerCase() ?? "";
}
export function boyutYaz(b: number): string {
  return b >= 1024 * 1024 ? `${(b / 1024 / 1024).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
}

// ---------- Kodlar ve kısa biçimler ----------
export const KART_TURLERI = {
  musteri: { ad: "Müşteri", cogul: "Müşteriler", yol: "/crm/musteriler", harf: "M" },
  tedarikci: { ad: "Tedarikçi", cogul: "Tedarikçiler", yol: "/crm/tedarikciler", harf: "T" },
  danisman: { ad: "Danışman", cogul: "Danışmanlar", yol: "/crm/danismanlar", harf: "D" },
} as const;
export type KartTuru = keyof typeof KART_TURLERI;
export const kartTuru = (tip: string): KartTuru => (tip in KART_TURLERI ? (tip as KartTuru) : "musteri");
/** Danışman kartı ya da danışmanlık da yapan tedarikçi. */
export const danismanMi = (c: { tip: string; danismanlik: boolean } | null | undefined): boolean => Boolean(c && (c.tip === "danisman" || (c.tip === "tedarikci" && c.danismanlik)));

export function kartKodu(tip: string, id: number): string {
  return `${KART_TURLERI[kartTuru(tip)].harf}-${String(id).padStart(4, "0")}`;
}
export function isKodu(id: number): string {
  return `İŞ-${String(id).padStart(4, "0")}`;
}

/** Gösterge kartları için kuruşsuz yazım: "125.400 TL". */
export function paraTam(k: number): string {
  return `${Math.round(k / 100).toLocaleString("tr-TR")} TL`;
}

export const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

/** "2026-12" biçiminden başlayarak n ay ileri/geri. */
export function ayEkle(ay: string, n: number): string {
  const [y, m] = ay.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}
export function ayYaz(ay: string): string {
  const [y, m] = ay.split("-").map(Number);
  return `${AYLAR[m - 1]} ${y}`;
}

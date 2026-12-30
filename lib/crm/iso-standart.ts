import { tarihYaz } from "./hesap";

/** ISO aşama kodları, izlenen komiteler ve değişiklik kuralları. Saf fonksiyonlar; ağ ve veritabanı işi lib/crm/iso-takip.ts'tedir. */
export type IsoKayit = { proje: number; dosya: string; kod: string; baslik: string; komite: string; asama: string; yayin: string };
export type IsoOlay = { kaynak: string; baslik: string; metin: string; url: string; oncelikli: boolean };
export type IsoRapor = { olaylar: IsoOlay[]; revizyonlar: Revizyon[]; veriTarihi: string; uyarilar: string[] };

/** İzlenen komiteler ve Türkçe konuları. */
export const KOMITELER: Record<string, string> = {
  "ISO/IEC JTC 1/SC 27": "Bilgi güvenliği, siber güvenlik ve kişisel verilerin korunması",
  "ISO/IEC JTC 1/SC 40": "BT hizmet yönetimi ve BT yönetişimi",
  "ISO/IEC JTC 1/SC 42": "Yapay zekâ",
  "ISO/TC 301": "Enerji yönetimi ve enerji tasarrufu",
  "ISO/TC 176": "Kalite yönetimi", "ISO/TC 176/SC 1": "Kalite yönetimi: kavramlar", "ISO/TC 176/SC 2": "Kalite sistemleri", "ISO/TC 176/SC 3": "Kalite yönetimi: destekleyici standartlar",
  "ISO/TC 207": "Çevre yönetimi", "ISO/TC 207/SC 1": "Çevre yönetim sistemleri", "ISO/TC 207/SC 3": "Çevre etiketleri", "ISO/TC 207/SC 4": "Çevre performansı", "ISO/TC 207/SC 5": "Yaşam döngüsü değerlendirmesi", "ISO/TC 207/SC 7": "Sera gazı ve iklim değişikliği",
  "ISO/TC 283": "İş sağlığı ve güvenliği",
  "ISO/TC 292": "Güvenlik ve dayanıklılık, iş sürekliliği",
  "ISO/TC 34/SC 17": "Gıda güvenliği yönetim sistemleri",
  "ISO/TC 210": "Tıbbi cihazlarda kalite yönetimi",
  "ISO/TC 309": "Kurumsal yönetişim, rüşvetle mücadele ve uyum",
  "ISO/CASCO": "Uygunluk değerlendirmesi ve belgelendirme kuruluşları",
  "ISO/TC 262": "Risk yönetimi", "ISO/TC 232": "Eğitim hizmetleri", "ISO/TC 241": "Yol trafik güvenliği", "ISO/TC 251": "Varlık yönetimi", "ISO/TC 260": "İnsan kaynakları yönetimi", "ISO/TC 267": "Tesis yönetimi", "ISO/TC 279": "Yenilik yönetimi",
  "ISO/TC 322": "Sürdürülebilir finans", "ISO/TC 323": "Döngüsel ekonomi", "ISO/TMBG": "ISO teknik yönetim kurulu",
};

/** Hizmet verilen veya hizmeti doğrudan etkileyen standartlar. */
export const ONCELIKLI: Record<string, string> = {
  "9000": "Kalite Yönetimi: Temel Kavramlar", "9001": "Kalite Yönetim Sistemi", "9004": "Kalite Yönetimi: Sürdürülebilir Başarı", "10002": "Müşteri Memnuniyeti ve Şikâyet Yönetimi",
  "14001": "Çevre Yönetim Sistemi", "14046": "Su Ayak İzi", "14064-1": "Kuruluş Düzeyinde Sera Gazı", "14064-2": "Proje Düzeyinde Sera Gazı", "14064-3": "Sera Gazı Doğrulama", "14067": "Ürün Karbon Ayak İzi", "14068": "Karbon Nötrlük",
  "19011": "Yönetim Sistemi Tetkik Kılavuzu", "17021-1": "Belgelendirme Kuruluşları İçin Şartlar",
  "45001": "İş Sağlığı ve Güvenliği", "13485": "Tıbbi Cihaz Kalite Yönetimi", "14971": "Tıbbi Cihaz Risk Yönetimi", "22000": "Gıda Güvenliği Yönetim Sistemi", "22301": "İş Sürekliliği",
  "50001": "Enerji Yönetim Sistemi", "50002-1": "Enerji Etüdü", "50003": "Enerji Yönetimi Tetkik ve Belgelendirme", "50004": "Enerji Yönetimi Uygulama Kılavuzu", "50006": "Enerji Performansı Değerlendirme", "50012": "Enerji Verisi Toplama Planı",
  "27000": "Bilgi Güvenliği: Temel Kavramlar", "27001": "Bilgi Güvenliği Yönetim Sistemi", "27002": "Bilgi Güvenliği Kontrolleri", "27003": "ISO 27001 Uygulama Kılavuzu", "27004": "Bilgi Güvenliği: İzleme ve Ölçme", "27005": "Bilgi Güvenliği Risk Yönetimi", "27006-1": "ISO 27001 Belgelendirme Kuruluşları", "27007": "Bilgi Güvenliği Tetkik Kılavuzu", "27014": "Bilgi Güvenliği Yönetişimi", "27017": "Bulut Hizmetleri Bilgi Güvenliği", "27018": "Bulutta Kişisel Verilerin Korunması", "27701": "Kişisel Bilgi Yönetim Sistemi",
  "20000-1": "BT Hizmet Yönetim Sistemi", "42001": "Yapay Zekâ Yönetim Sistemi", "42003": "ISO 42001 Uygulama Kılavuzu", "42006": "Yapay Zekâ Yönetimi Belgelendirme Kuruluşları",
  "31000": "Risk Yönetimi", "37001": "Rüşvetle Mücadele Yönetim Sistemi", "37301": "Uyum Yönetim Sistemi",
};

/** "ISO/WD 14064-1.2" → "14064-1", "ISO/IEC 27001:2022/Amd 1:2024" → "27001" */
export const isoNo = (kod: string): string => kod.match(/\d{3,5}(?:-\d+)?/)?.[0] ?? "";
export const oncelikliMi = (kod: string): boolean => isoNo(kod) in ONCELIKLI;
export const isoUrl = (proje: number): string => `https://www.iso.org/standard/${proje}.html`;
/** Durdurulmuş çalışma (xx98). */
export const durdu = (asama: string): boolean => asama.endsWith("98");
export const calisiliyor = (asama: string): boolean => asama < "6000" && !durdu(asama);
export const yururlukte = (asama: string): boolean => asama >= "6060" && asama < "9599";

const ANA: Record<string, string> = {
  "00": "Ön çalışma", "10": "Yeni çalışma önerisi", "20": "Hazırlık (çalışma taslağı)", "30": "Komite taslağı (CD)", "40": "Taslak standart (DIS)", "50": "Son taslak (FDIS)", "60": "Yayımlandı", "90": "Gözden geçirme", "95": "Yürürlükten kaldırma",
};
export function asamaAdi(asama: string): string {
  if (durdu(asama)) return "Çalışma durduruldu";
  const ozel: Record<string, string> = { "6000": "Yayıma hazırlanıyor", "9092": "Yürürlükte, revize edilmesine karar verildi", "9093": "Yürürlükte, ISO tarafından teyit edildi", "9599": "Yürürlükten kaldırıldı", "6060": "Yürürlükte" };
  return ozel[asama] ?? (asama.startsWith("90") ? "Yürürlükte, gözden geçiriliyor" : ANA[asama.slice(0, 2)] ?? `Aşama ${asama}`);
}

/** Relaton YAML kaydından gereken alanlar. İzlenmeyen veya eksik kayıtta null. */
export function kayitOku(dosya: string, yaml: string): IsoKayit | null {
  const s = yaml.replace(/\r\n/g, "\n");
  const al = (r: RegExp) => (s.match(r)?.[1] ?? "").replace(/\n\s+/g, " ").replace(/^(['"])([\s\S]*)\1$/, "$2").replace(/''/g, "'").trim();
  const proje = Number(al(/iso\.org\/standard\/(\d+)/));
  const kod = al(/^- content: (.+)\n {2}type: ISO\n {2}primary: true/m);
  const komite = al(/content: ((?:ISO|IEC)[^\n]*)\n {6}type: technical-committee/);
  const asama = s.match(/^status:\n {2}stage:\n {4}content: '?(\d{2})'?\n {2}substage:\n {4}content: '?(\d{2})'?/m);
  if (!proje || !kod || !asama || !(komite in KOMITELER)) return null;
  return { proje, dosya, kod, komite, asama: asama[1] + asama[2], yayin: al(/^- type: published\n {2}at: (.+)$/m).slice(0, 10), baslik: al(/- language: en\n {2}script: Latn\n {2}content: ((?:.|\n {4})+?)\n {2}type: main/) || kod };
}

/** Standart adı: öncelikli olanlarda Türkçe, diğerlerinde ISO'nun özgün başlığı. */
export function isoAdi(k: Pick<IsoKayit, "kod" | "baslik">): string {
  const ad = ONCELIKLI[isoNo(k.kod)];
  return ad ? `${k.kod} ${ad}` : k.kod;
}

/** Eski ve yeni kayıt arasındaki, bildirilecek değişiklik. Alt aşama hareketleri yalnızca öncelikli standartlarda bildirilir. */
export function degisim(eski: Pick<IsoKayit, "asama"> | undefined, y: IsoKayit, gun: string): string | null {
  const onc = oncelikliMi(y.kod), yeniTarih = y.yayin && Date.parse(gun) - Date.parse(y.yayin) < 180 * 864e5;
  const yayim = `Yayımlandı${y.yayin ? ` (${tarihYaz(y.yayin)})` : ""}`;
  if (!eski) {
    if (calisiliyor(y.asama)) return `Yeni çalışma: ${asamaAdi(y.asama)} aşamasında`;
    return y.asama.startsWith("60") && yeniTarih ? yayim : null;
  }
  if (eski.asama === y.asama) return null;
  if (durdu(y.asama)) return "Çalışma durduruldu";
  if (y.asama === "6060") return yayim;
  if (y.asama === "9092") return "ISO, standardın revize edilmesine karar verdi. Mevcut sürüm yürürlükte";
  if (y.asama === "9093") return "ISO standardı teyit etti, şu an revizyon planlanmıyor";
  if (y.asama === "9599") return "Yürürlükten kaldırıldı";
  const a = asamaAdi(eski.asama), b = asamaAdi(y.asama);
  if (a !== b) return `${b} aşamasına geçti. Önceki aşama: ${a}`;
  return onc ? `${b} aşamasında ilerledi (${eski.asama.slice(0, 2)}.${eski.asama.slice(2)} → ${y.asama.slice(0, 2)}.${y.asama.slice(2)})` : null;
}

export type Revizyon = { no: string; ad: string; mevcut: string; taslaklar: { kod: string; asama: string; url: string }[] };
/** Öncelikli standartlardan revizyonu süren veya revizyon kararı alınmış olanlar. En ileri aşamadaki önce. */
export function revizyonlar(hepsi: IsoKayit[]): Revizyon[] {
  const ileri = (r: Revizyon) => r.taslaklar[0]?.asama ?? "";
  return Object.entries(ONCELIKLI).map(([no, ad]) => {
    const k = hepsi.filter((x) => isoNo(x.kod) === no);
    const ana = k.filter((x) => yururlukte(x.asama) && !/\/(Amd|Cor)/.test(x.kod)).sort((a, b) => b.yayin.localeCompare(a.yayin))[0];
    const taslaklar = k.filter((x) => calisiliyor(x.asama)).sort((a, b) => b.asama.localeCompare(a.asama)).map((x) => ({ kod: x.kod, asama: x.asama, url: isoUrl(x.proje) }));
    return { no, ad, mevcut: ana ? `${ana.kod}${ana.asama === "9092" ? " (revize edilecek)" : ""}` : "", taslaklar, karar: ana?.asama === "9092" };
  }).filter((r) => r.taslaklar.length || r.karar).map((r): Revizyon => ({ no: r.no, ad: r.ad, mevcut: r.mevcut, taslaklar: r.taslaklar })).sort((a, b) => ileri(b).localeCompare(ileri(a)));
}

/** Katalogdaki verinin yaşı bu kadar günü geçerse raporda uyarı çıkar. */
export const VERI_ESKI_GUN = 21;
const DIGER_SINIRI = 25;

export function isoRaporSatirlari(r: IsoRapor): [string, string][] {
  const once = r.olaylar.filter((o) => o.oncelikli), diger = r.olaylar.filter((o) => !o.oncelikli);
  const satir = (o: IsoOlay): [string, string] => [o.baslik, o.metin.includes("Türkçe okumak için: ") ? o.metin : `${o.metin}\n${o.url}`];
  return [
    ...(r.olaylar.length ? [] : [["Sonuç", "Son rapordan bu yana yeni bir gelişme yok."] as [string, string]]),
    ...once.map(satir),
    ...diger.slice(0, DIGER_SINIRI).map(satir),
    ...(diger.length > DIGER_SINIRI ? [["Diğer", `${diger.length - DIGER_SINIRI} gelişme daha var, tamamı CRM'de.`] as [string, string]] : []),
    ["Süren revizyonlar", r.revizyonlar.filter((x) => x.taslaklar.length).map((x) => `ISO ${x.no} ${x.ad}: ${asamaAdi(x.taslaklar[0].asama)}`).join("\n")],
    ["Standart verisinin tarihi", r.veriTarihi],
    ["Uyarı", r.uyarilar.join("\n")],
  ];
}

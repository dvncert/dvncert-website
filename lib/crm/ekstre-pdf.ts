import "server-only";
import path from "node:path";
import PDFDocument from "pdfkit";
import { siteConfig } from "@/lib/site-config";
import type { crmCariler, crmMutabakatlar } from "@/lib/db/schema";
import { bakiyeKisa, bakiyeYazisi, type Ekstre } from "./ekstre";
import { paraYaz, tarihYaz } from "./hesap";
import { kaseImza } from "./kase";

const dosya = (...p: string[]) => path.join(/*turbopackIgnore: true*/ process.cwd(), ...p);
const SOL = 46, GENIS = 595.28 - 2 * SOL, ALT = 841.89 - 62;
const TEAL = "#155e6b", KOYU = "#14252d", ORTA = "#33414a", SOLUK = "#64757e", CIZGI = "#dfe7ea";
const KOLONLAR = [["Tarih", 62], ["İşlem", GENIS - 62 - 3 * 88], ["Borç", 88], ["Alacak", 88], ["Bakiye", 88]] as const;

export const ekstrePdfAdi = (e: Ekstre) => `Cari-Ekstre-${e.bit}.pdf`;
type Yanit = Pick<typeof crmMutabakatlar.$inferSelect, "durum" | "yanitlayan" | "yanitGorev" | "yanitNotu" | "yanitTarihi">;

/**
 * Kaşeli ve imzalı cari hesap ekstresi. Yanıtlanmış mutabakatta karşı tarafın yanıtı da yazılır.
 * Kaşe-imza hareketlerden kopuk yeni bir sayfaya düşmesin: önce satır araları daraltılır,
 * yine sığmazsa son hareketler imzayla birlikte sonraki sayfaya geçer.
 */
export async function ekstrePdf(e: Ekstre, cari: typeof crmCariler.$inferSelect, yanit: Yanit | null = null): Promise<Buffer> {
  const kase = await kaseImza();
  for (const sik of [1, 0.75, 0.5]) {
    const c = ciz(e, cari, yanit, kase, sik, false);
    if (!c.kopuk) return c.pdf();
  }
  return ciz(e, cari, yanit, kase, 1, true).pdf();
}

/** sik: satır aralığı çarpanı (1 = normal). tasi: son hareketler imzayla aynı sayfada kalsın. */
function ciz(e: Ekstre, cari: typeof crmCariler.$inferSelect, yanit: Yanit | null, kase: Buffer | null, sik: number, tasi: boolean) {
  const N = dosya("lib/crm/yazi/Inter-Regular.ttf"), K = dosya("lib/crm/yazi/Inter-SemiBold.ttf");
  const doc = new PDFDocument({ size: "A4", margins: { top: 46, bottom: 0, left: SOL, right: SOL }, bufferPages: true, font: N, info: { Title: `Cari hesap ekstresi ${tarihYaz(e.bit)}`, Author: siteConfig.ticariUnvan } });
  let y = 46;

  const boy = (yazi: string, punto: number, m: string, en: number) => doc.font(yazi).fontSize(punto).heightOfString(m, { width: en, lineGap: 1.5 });
  const yaz = (yazi: string, punto: number, renk: string, m: string, x: number, yy: number, en: number, align: "left" | "right" = "left") => {
    doc.font(yazi).fontSize(punto).fillColor(renk).text(m, x, yy, { width: en, lineGap: 1.5, align });
    return boy(yazi, punto, m, en);
  };
  const cizgi = (yy: number, renk = CIZGI, kalin = 0.7) => doc.moveTo(SOL, yy).lineTo(SOL + GENIS, yy).lineWidth(kalin).strokeColor(renk).stroke();
  let sayfadakiHareket = 0;
  const yeniSayfa = () => { doc.addPage(); y = 46; sayfadakiHareket = 0; };

  // ---- Başlık ve taraflar
  doc.image(dosya("public/logo.png"), SOL, y, { height: 48 });
  yaz(K, 16, TEAL, "Cari Hesap Ekstresi", SOL + 130, y + 6, GENIS - 130, "right");
  yaz(N, 9.5, SOLUK, `${tarihYaz(e.bas)} – ${tarihYaz(e.bit)}`, SOL + 130, y + 29, GENIS - 130, "right");
  y += 60; cizgi(y, TEAL, 1.6); y += 14;
  const yari = (GENIS - 20) / 2;
  const taraf = (x: number, ad: string, unvan: string, satirlar: (string | null | undefined)[]) => {
    let yy = y + yaz(N, 8.5, SOLUK, ad, x, y, yari) + 2;
    yy += yaz(K, 9.5, KOYU, unvan, x, yy, yari) + 2;
    for (const s of satirlar) if (s) yy += yaz(N, 8.5, ORTA, s, x, yy, yari) + 2;
    return yy;
  };
  y = Math.max(
    taraf(SOL, "Cari hesap", cari.unvan, [cari.adres, [cari.vergiDairesi && `${cari.vergiDairesi} V.D.`, cari.vergiNo].filter(Boolean).join(" ")]),
    taraf(SOL + yari + 20, "Ekstreyi düzenleyen", siteConfig.ticariUnvan, [siteConfig.adresTamMetin, `${siteConfig.telefonGorunen} · ${siteConfig.email}`]),
  ) + 14;

  // ---- Hareketler
  const satir = (hucreler: string[], alt = "", kalin = false) => {
    const f = kalin ? K : N, en = KOLONLAR[1][1] - 12;
    const ilk = boy(f, 9, hucreler[1] || " ", en);
    const n = ilk + (alt ? boy(N, 8, alt, en) + 1 : 0) + 11 * sik;
    if (y + n > ALT) { yeniSayfa(); basliklar(); }
    let x = SOL;
    KOLONLAR.forEach(([, g], i) => { if (hucreler[i]) yaz(f, 9, KOYU, hucreler[i], x + 6, y + 5.5 * sik, g - 12, i > 1 ? "right" : "left"); x += g; });
    if (alt) yaz(N, 8, SOLUK, alt, SOL + KOLONLAR[0][1] + 6, y + 5.5 * sik + 1 + ilk, en);
    y += n; cizgi(y);
  };
  const basliklar = () => {
    doc.rect(SOL, y, GENIS, 20).fill("#eff5f6");
    let x = SOL;
    KOLONLAR.forEach(([ad, g], i) => { yaz(K, 8.5, SOLUK, ad, x + 6, y + 5.5, g - 12, i > 1 ? "right" : "left"); x += g; });
    y += 20;
  };
  const para = (k: number) => (k ? paraYaz(k).replace(" TL", "") : "");
  basliklar();
  satir([tarihYaz(e.bas), "Devir bakiyesi", "", "", bakiyeKisa(e.devir)]);
  const sonSatirlar = e.satirlar.length - 3;
  for (const [i, s] of e.satirlar.entries()) {
    if (tasi && i === Math.max(0, sonSatirlar)) { yeniSayfa(); basliklar(); }
    satir([tarihYaz(s.tarih), s.islem, para(s.borc), para(s.alacak), bakiyeKisa(s.bakiye)], s.aciklama);
    sayfadakiHareket++;
  }
  satir(["", "Dönem toplamı", para(e.borc) || "0,00", para(e.alacak) || "0,00", bakiyeKisa(e.bakiye)], "", true);
  yaz(N, 8, SOLUK, "Tutarlar TL'dir. B: borç bakiyesi, A: alacak bakiyesi.", SOL, y + 5, GENIS); y += 24;

  // ---- Bakiye ve imza
  const kutu = (GENIS - 14) / 2, ic = kutu - 20;
  const yanitli = yanit?.yanitTarihi ? yanit : null;
  const sag = yanitli
    ? [
        yanitli.durum === "mutabik" ? "MUTABIKIZ" : "MUTABIK DEĞİLİZ",
        `${[yanitli.yanitlayan, yanitli.yanitGorev].filter(Boolean).join(", ")} tarafından ${new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(yanitli.yanitTarihi!)} tarihinde elektronik ortamda bildirildi.`,
        yanitli.yanitNotu ?? "",
      ]
    : ["", "Mutabık olup olmadığınızı e-postadaki bağlantıdan bildirebilirsiniz.", ""];
  const unvanBoy = boy(K, 9, cari.unvan, ic);
  const sagBoy = sag.reduce((t, m, i) => t + (m ? boy(i ? N : K, i ? 8.5 : 10, m, ic) + 4 : 0), 0);
  const kutuBoy = Math.min(ALT - 100, Math.max(kase ? (sik < 1 ? 112 : 136) : 84, 34 + unvanBoy + sagBoy));
  if (y + 46 + kutuBoy > ALT) yeniSayfa();
  const kopuk = e.satirlar.length > 0 && !sayfadakiHareket;
  doc.roundedRect(SOL, y, GENIS, 30, 5).fill("#e3f0f2");
  yaz(K, 10.5, TEAL, `${tarihYaz(e.bit)} bakiyesi`, SOL + 12, y + 8.5, 180);
  yaz(K, 11.5, TEAL, bakiyeYazisi(e.bakiye), SOL + 190, y + 8, GENIS - 202, "right");
  y += 46;
  [siteConfig.ticariUnvan, cari.unvan].forEach((unvan, i) => {
    const x = SOL + i * (kutu + 14);
    doc.roundedRect(x, y, kutu, kutuBoy, 6).lineWidth(0.7).strokeColor(CIZGI).stroke();
    yaz(N, 8.5, SOLUK, i ? "Karşı tarafın yanıtı" : "Ekstreyi düzenleyen", x + 10, y + 9, ic);
    const n = yaz(K, 9, KOYU, unvan, x + 10, y + 22, ic);
    if (!i && kase) doc.image(kase, x + 10, y + 22 + n, { fit: [ic, kutuBoy - 26 - n], align: "center", valign: "center" });
    if (i) sag.reduce((yy, m, j) => (m ? yy + yaz(j ? N : K, j ? 8.5 : 10, j ? ORTA : TEAL, m, x + 10, yy, ic) + 4 : yy), y + 28 + n);
  });

  // ---- Alt bilgi
  const { count } = doc.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    doc.switchToPage(i);
    cizgi(841.89 - 44);
    yaz(N, 8, SOLUK, `${siteConfig.ticariUnvan} · ${siteConfig.telefonGorunen} · ${siteConfig.email}`, SOL, 841.89 - 36, GENIS - 80);
    yaz(N, 8, SOLUK, `${i + 1} / ${count}`, SOL + GENIS - 60, 841.89 - 36, 60, "right");
  }
  const pdf = () => new Promise<Buffer>((ok, hata) => {
    const parcalar: Buffer[] = [];
    doc.on("data", (x: Buffer) => parcalar.push(x)).on("end", () => ok(Buffer.concat(parcalar))).on("error", hata);
    doc.end();
  });
  return { kopuk, pdf };
}

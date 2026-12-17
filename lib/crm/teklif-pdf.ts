import "server-only";
import path from "node:path";
import PDFDocument from "pdfkit";
import { siteConfig } from "@/lib/site-config";
import { crmAyarlari } from "./ayarlar";
import { BANKA_BASLIGI, bankaSatirlari } from "./banka";
import { paraYaz, tarihYaz } from "./hesap";
import { kaseImza } from "./kase";
import { belgeTakvimi, bildirimOzeti, AKREDITESIZ, BIRIMLER, SUREC, teklifBasligi, teklifHesapla, type TeklifTuru } from "./teklif";
import type { Cari, Teklif } from "./teklif-veri";
import { gunEkle } from "./veri";

// Dosyalar pakete next.config.ts > outputFileTracingIncludes ile girer; iz sürme bütün projeyi eklemesin.
const dosya = (...p: string[]) => path.join(/*turbopackIgnore: true*/ process.cwd(), ...p);
const SOL = 46, GENIS = 595.28 - 2 * SOL, ALT = 841.89 - 62;
const TEAL = "#155e6b", KOYU = "#14252d", ORTA = "#33414a", SOLUK = "#64757e", CIZGI = "#dfe7ea";

export const teklifPdfAdi = (t: { no: string; revizyon: number; tur: string }) => `${t.no}${t.revizyon ? `-Rev${t.revizyon}` : ""}-${t.tur === "gozetim" ? "Gozetim-Bildirimi" : "Teklif"}.pdf`;

type Kolon = { baslik: string; en: number; sag?: boolean };
type Hucre = { metin: string; alt?: string };

/**
 * Teklifin PDF hali. İçerik app/crm/_TeklifBelgesi.tsx ile aynıdır; maliyet, tedarikçi ve
 * kalem bazında fiyat burada da yazılmaz.
 * Şartlar ve kaşe-imza ayrı sayfalara düşmesin: önce boşluklar kademeli daraltılır,
 * yine sığmazsa şartlar (yoksa ödeme bilgileri) imzayla birlikte sonraki sayfaya geçer.
 */
export async function teklifPdf(t: Teklif, musteri: Cari): Promise<Buffer> {
  const [kase, ayar] = await Promise.all([kaseImza(), crmAyarlari()]);
  for (const sik of [1, 0.75, 0.5]) {
    const c = ciz(t, musteri, kase, ayar, sik, false);
    if (!c.kopuk) return c.pdf();
  }
  return ciz(t, musteri, kase, ayar, 1, true).pdf();
}

/** sik: boşluk çarpanı (1 = normal). tasi: son bölüm imzayla aynı sayfada kalsın. */
function ciz(t: Teklif, musteri: Cari, kase: Awaited<ReturnType<typeof kaseImza>>, ayar: Awaited<ReturnType<typeof crmAyarlari>>, sik: number, tasi: boolean) {
  const tur = t.tur as TeklifTuru, h = teklifHesapla(t), d = t.detay, banka = bankaSatirlari(ayar);
  const N = dosya("lib/crm/yazi/Inter-Regular.ttf"), K = dosya("lib/crm/yazi/Inter-SemiBold.ttf");
  const doc = new PDFDocument({ size: "A4", margins: { top: 46, bottom: 0, left: SOL, right: SOL }, bufferPages: true, font: N, info: { Title: `${t.no} ${teklifBasligi(tur)}`, Author: siteConfig.ticariUnvan } });
  let y = 46;

  const bicim = (yazi: string, boy: number, renk: string) => doc.font(yazi).fontSize(boy).fillColor(renk);
  const boy = (yazi: string, punto: number, m: string, en: number) => doc.font(yazi).fontSize(punto).heightOfString(m, { width: en, lineGap: 1.5 });
  const yaz = (yazi: string, punto: number, renk: string, m: string, x: number, yy: number, en: number, align: "left" | "right" = "left") => {
    bicim(yazi, punto, renk).text(m, x, yy, { width: en, lineGap: 1.5, align });
    return boy(yazi, punto, m, en);
  };
  const yer = (n: number) => { if (y + n > ALT) { doc.addPage(); y = 46; } };
  const cizgi = (yy: number, renk = CIZGI, kalin = 0.7) => doc.moveTo(SOL, yy).lineTo(SOL + GENIS, yy).lineWidth(kalin).strokeColor(renk).stroke();
  const bolum = (ad: string, altYer = 40) => { yer(30 + altYer); y += 16 * sik; y += yaz(K, 11.5, TEAL, ad, SOL, y, GENIS) + 6 * sik; };
  const paragraf = (m: string, girinti = 0) => { const n = boy(N, 9.5, m, GENIS - girinti); yer(n); yaz(N, 9.5, ORTA, m, SOL + girinti, y, GENIS - girinti); y += n + 4 * sik; };
  const bilgi = (satirlar: [string, string | undefined][]) => {
    for (const [ad, deger] of satirlar) {
      if (!deger) continue;
      const n = boy(N, 9.5, deger, GENIS - 110);
      yer(n + 5);
      yaz(N, 9.5, SOLUK, ad, SOL, y, 104);
      yaz(N, 9.5, KOYU, deger, SOL + 110, y, GENIS - 110);
      y += n + 5 * sik;
    }
  };
  const tablo = (kolonlar: Kolon[], satirlar: Hucre[][]) => {
    const basliklar = () => {
      doc.rect(SOL, y, GENIS, 20).fill("#eff5f6");
      let x = SOL;
      for (const k of kolonlar) { yaz(K, 8.5, SOLUK, k.baslik, x + 8, y + 5.5, k.en - 16, k.sag ? "right" : "left"); x += k.en; }
      y += 20;
    };
    yer(50); basliklar();
    for (const s of satirlar) {
      const n = Math.max(...s.map((c, i) => boy(i ? N : K, 9.5, c.metin || " ", kolonlar[i].en - 16) + (c.alt ? boy(N, 8.5, c.alt, kolonlar[i].en - 16) + 1 : 0))) + 12 * sik;
      if (y + n > ALT) { doc.addPage(); y = 46; basliklar(); }
      let x = SOL;
      s.forEach((c, i) => {
        const en = kolonlar[i].en - 16, hiza = kolonlar[i].sag ? "right" as const : "left" as const;
        const ust = c.metin ? yaz(i ? N : K, 9.5, KOYU, c.metin, x + 8, y + 6 * sik, en, hiza) : 0;
        if (c.alt) yaz(N, 8.5, SOLUK, c.alt, x + 8, y + 6 * sik + 1 + ust, en, hiza);
        x += kolonlar[i].en;
      });
      y += n; cizgi(y);
    }
  };

  const ozet = tur === "gozetim" ? bildirimOzeti(t.kalemler, t.islenme ? t.tarih : undefined) : null;
  // ---- Başlık ve taraflar
  doc.image(dosya("public/logo.png"), SOL, y, { height: 48 });
  yaz(K, 16, TEAL, ozet?.baslik ?? teklifBasligi(tur), SOL + 130, y + 6, GENIS - 130, "right");
  yaz(N, 9.5, SOLUK, `${t.no}${t.revizyon ? ` · Revizyon ${t.revizyon}` : ""}`, SOL + 130, y + 29, GENIS - 130, "right");
  y += 60; cizgi(y, TEAL, 1.6); y += 14;
  if (ozet) {
    const en = GENIS - 160;
    const n = Math.max(72, boy(N, 9.5, ozet.surec, en) + 32);
    doc.rect(SOL, y, 136, n).fill("#123847");
    doc.rect(SOL + 136, y, GENIS - 136, n).fill("#f1f7f8");
    yaz(N, 9, "#ffffff", ozet.ad, SOL + 12, y + 10, 112);
    yaz(K, 16, "#ffffff", tarihYaz(ozet.tarih), SOL + 12, y + 25, 112);
    yaz(N, 10, "#ffffff", ozet.kalan, SOL + 12, y + 49, 112);
    yaz(K, 10, "#155e6b", "Ödeme gecikirse ne olur?", SOL + 148, y + 7, en);
    yaz(N, 9.5, ORTA, ozet.surec, SOL + 148, y + 23, en);
    y += n;
    const alt = boy(N, 9, ozet.eylem, GENIS - 24) + 14;
    doc.rect(SOL, y, GENIS, alt).fill("#edf5f6");
    yaz(N, 9, KOYU, ozet.eylem, SOL + 12, y + 7, GENIS - 24);
    y += alt + 12;
  }
  const sutun = (x: number, en: number, satirlar: [string, number, string, string][]) => satirlar.reduce((yy, [f, p, r, m]) => yy + yaz(f, p, r, m, x, yy, en) + 2, y);
  const adres = musteri.adres || musteri.belgeAdresleri?.split("\n")[0];
  const en1 = 186, en2 = 176, x3 = SOL + en1 + en2 + 24, en3 = GENIS - en1 - en2 - 24;
  const alt1 = sutun(SOL, en1, [[N, 8.5, SOLUK, "Müşteri"], [K, 9.5, KOYU, musteri.unvan], ...[musteri.yetkili, adres, [musteri.telefon, musteri.email].filter(Boolean).join(" · ")].flatMap((x): [string, number, string, string][] => (x ? [[N, 8.5, ORTA, x]] : []))]);
  const alt2 = sutun(SOL + en1 + 12, en2, [[N, 8.5, SOLUK, "Teklifi veren"], [K, 9.5, KOYU, ayar.unvan], [N, 8.5, ORTA, siteConfig.adresTamMetin], [N, 8.5, ORTA, `${siteConfig.telefonGorunen} · ${siteConfig.email}`]]);
  const alt3 = sutun(x3, en3, ([["Teklif tarihi", tarihYaz(t.tarih)], [ozet ? "Teklifin son günü" : "Geçerlilik", tarihYaz(t.gecerlilik)], ["Hazırlayan", t.hazirlayan]] as const).flatMap(([a, b]): [string, number, string, string][] => (b ? [[N, 8.5, SOLUK, a], [K, 9.5, KOYU, b]] : [])));
  y = Math.max(alt1, alt2, alt3);

  // ---- Türe özel bilgiler
  if (tur === "sistem" && (d.kapsam || d.kapsamEn || d.adresler || d.calisan)) {
    bolum("Belgelendirme kapsamı");
    bilgi([["Kapsam", d.kapsam], ["Scope", d.kapsamEn], [d.adresler?.includes("\n") ? "Adresler" : "Adres", d.adresler], ["Çalışan sayısı", d.calisan]]);
  }
  if (tur === "egitim") {
    bolum("Eğitim düzeni");
    bilgi([["Yöntem", d.yontem], ["Yer", d.yer], ["Planlanan tarih", d.egitimTarihi]]);
  }
  if (tur === "danismanlik" && d.plan) {
    const hafta = Math.max(...d.plan.map((a) => a.bas + a.sure - 1));
    bolum("Proje planı", 70);
    paragraf(`Toplam süre ${hafta} haftadır${d.baslangic ? `; planlanan başlangıç ${tarihYaz(d.baslangic)}` : ""}.`);
    tablo([{ baslik: "Aşama", en: GENIS - 150 }, { baslik: "Hafta", en: 60 }, { baslik: "Başlangıç", en: 90, sag: true }], d.plan.map((a, i) => [
      { metin: `${i + 1}. ${a.asama}`, alt: a.faaliyet },
      { metin: a.sure > 1 ? `${a.bas}–${a.bas + a.sure - 1}` : String(a.bas) },
      { metin: d.baslangic ? tarihYaz(gunEkle(d.baslangic, (a.bas - 1) * 7)) : `${a.bas}. hafta` },
    ]));
  }

  // ---- Hizmet ve bedel
  bolum(ozet ? "İşlem takvimi ve toplam bedel" : "Hizmet ve bedel", 60);
  const yari = GENIS / 2;
  const kolonlar: Record<TeklifTuru, Kolon[]> = {
    sistem: [{ baslik: "Standart", en: yari }, { baslik: "Akreditasyon", en: yari }],
    urun: [{ baslik: "Yönetmelik", en: yari }, { baslik: "Ürün", en: yari }],
    egitim: [{ baslik: "Eğitim", en: GENIS - 100 }, { baslik: "Miktar", en: 100, sag: true }],
    danismanlik: [{ baslik: "Hizmet", en: GENIS }],
    gozetim: [{ baslik: "Belge", en: GENIS * 0.46 }, { baslik: "İşlem", en: GENIS * 0.3 }, { baslik: "Planlanan tarih", en: GENIS * 0.24, sag: true }],
  };
  tablo(kolonlar[tur], t.kalemler.map((k) => {
    const ilk = { metin: k.ad, alt: k.sure && `Süre: ${k.sure}` };
    if (tur === "sistem") return [ilk, { metin: k.akreditasyon || AKREDITESIZ }];
    if (tur === "urun") return [ilk, { metin: k.urun ?? "", alt: [k.marka && `Marka: ${k.marka}`, k.tip && `Model / tip: ${k.tip}`].filter(Boolean).join(" · ") }];
    if (tur === "gozetim") return [{ metin: k.ad, alt: k.akreditasyon }, { metin: k.islem ?? "", alt: k.belgeBitis ? "Geçerlilik sonu " + tarihYaz(k.belgeBitis) + " · " + belgeTakvimi({ ...k, planlanan: undefined }, t.islenme ? t.tarih : undefined).kalan : undefined }, { metin: tarihYaz(k.planlanan) }];
    return tur === "egitim" ? [ilk, { metin: `${k.miktar} ${BIRIMLER[k.birim]}` }] : [ilk];
  }));
  yer(80); y += 10;
  const tx = SOL + GENIS - 240;
  for (const [ad, deger] of [["Toplam (KDV hariç)", h.matrah], [`KDV (%${t.kdvOrani})`, h.kdv]] as const) {
    yaz(N, 9.5, SOLUK, ad, tx + 10, y, 120); yaz(N, 9.5, KOYU, paraYaz(deger), tx + 110, y, 120, "right"); y += 17;
  }
  doc.roundedRect(tx, y, 240, 26, 5).fill("#e3f0f2");
  yaz(K, 10.5, TEAL, "Genel toplam", tx + 10, y + 7, 110); yaz(K, 11.5, TEAL, paraYaz(h.toplam), tx + 110, y + 6, 120, "right"); y += 34;
  if (d.gozetim) paragraf(`Yıllık gözetim bedeli ${paraYaz(d.gozetim)} + KDV'dir. Toplama dahil değildir, gözetimin yapıldığı yıl faturalandırılır.`);

  // ---- Süreç, program, şartlar
  const surec = SUREC[tur];
  if (surec) { bolum("Süreç", 20); paragraf(surec.map((x, i) => `${i + 1}. ${x}`).join("   ")); }
  const programlar = tur === "egitim" ? t.kalemler.filter((k) => k.konular?.length) : [];
  if (programlar.length) {
    bolum("Eğitim programı");
    for (const k of programlar) { yer(34); y += yaz(K, 9.5, KOYU, k.ad, SOL, y, GENIS) + 4; for (const x of k.konular!) paragraf(`• ${x}`, 8); y += 4; }
  }
  if (t.odeme) { bolum("Ödeme koşulu", 20); paragraf(t.odeme); }
  const sartlar = (t.sartlar ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
  const kutu = (GENIS - 14) / 2, kutuBoy = kase ? (sik < 1 ? 112 : 136) : 84;
  const sayfa = () => doc.bufferedPageRange().count;
  let sonBolumSayfasi = sayfa();
  const imzaylaKalsin = (satirlar: string[], en: number) => {
    const n = 40 + satirlar.reduce((a, x) => a + boy(N, 9.5, x, en) + 5, 0) + kutuBoy + 20;
    if (tasi && n <= ALT - 46) yer(n);
    sonBolumSayfasi = sayfa();
  };
  if (banka.length && !sartlar.length) imzaylaKalsin(banka.map(([, x]) => x), GENIS - 110);
  if (banka.length) { bolum(BANKA_BASLIGI, 80); bilgi(banka); }
  if (sartlar.length) {
    imzaylaKalsin(sartlar.map((x, i) => `${i + 1}. ${x}`), GENIS);
    bolum("Şartlar", 20);
    sartlar.forEach((x, i) => paragraf(`${i + 1}. ${x}`));
  }

  // ---- İmza
  if (y + kutuBoy + 18 * sik > ALT) { doc.addPage(); y = 46; }
  const kopuk = sayfa() !== sonBolumSayfasi;
  y += 18 * sik;
  const onay = t.durum === "onaylandi" && t.yanitTarihi
    ? `${t.yanitlayan ? `${[t.yanitlayan, t.yanitGorev].filter(Boolean).join(", ")} tarafından ` : ""}${new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(t.yanitTarihi)} tarihinde ${t.yanitlayan ? "elektronik ortamda onaylandı." : "onaylandı."}`
    : "Ad soyad, tarih, kaşe ve imza";
  ([["Teklifi veren", ayar.unvan, ""], ["Müşteri onayı", musteri.unvan, onay]] as const).forEach(([a, b, c], i) => {
    const x = SOL + i * (kutu + 14);
    doc.roundedRect(x, y, kutu, kutuBoy, 6).lineWidth(0.7).strokeColor(CIZGI).stroke();
    yaz(N, 8.5, SOLUK, a, x + 10, y + 9, kutu - 20);
    const n = yaz(K, 9, KOYU, b, x + 10, y + 22, kutu - 20);
    if (c) yaz(N, 8.5, ORTA, c, x + 10, y + 25 + n, kutu - 20);
    if (!i && kase) doc.image(kase, x + 10, y + 22 + n, { fit: [kutu - 20, kutuBoy - 26 - n], align: "center", valign: "center" });
  });

  // ---- Alt bilgi
  const { count } = doc.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    doc.switchToPage(i);
    cizgi(841.89 - 44);
    yaz(N, 8, SOLUK, `${siteConfig.ticariUnvan} · ${siteConfig.telefonGorunen} · ${siteConfig.email}`, SOL, 841.89 - 36, GENIS - 80);
    yaz(N, 8, SOLUK, `${t.no} · ${i + 1} / ${count}`, SOL + GENIS - 140, 841.89 - 36, 140, "right");
  }
  const pdf = () => new Promise<Buffer>((ok, hata) => {
    const parcalar: Buffer[] = [];
    doc.on("data", (x: Buffer) => parcalar.push(x)).on("end", () => ok(Buffer.concat(parcalar))).on("error", hata);
    doc.end();
  });
  return { kopuk, pdf };
}

export const pdfYaniti = (veri: Buffer, ad: string, indir: boolean) =>
  new Response(new Uint8Array(veri), { headers: { "Content-Type": "application/pdf", "Cache-Control": "private, no-store", "Content-Disposition": `${indir ? "attachment" : "inline"}; filename="${ad}"` } });

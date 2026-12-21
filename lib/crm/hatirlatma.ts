import "server-only";
import { gozetimHatirlatmalari } from "./gozetim-hatirlatma";
import { and, eq, gte, inArray, isNull, lt, lte } from "drizzle-orm";
import { db } from "@/lib/db";
import { basvuruDosyalari, crmCariler, crmEvraklar, crmGozetimler, crmTeklifler } from "@/lib/db/schema";
import { odemeOzetBildir, ozetBildir, teklifSuresiBildir } from "./bildirim";
import { bildirimVar, odemesiGecikenler, sonCuma } from "./gonderim";
import { bugun, esikBul, gozetimAdi, gunFarki } from "./hesap";
import { sertifikaHatirlatmalari } from "./sertifika-hatirlatma";
import { teslimleriYenile } from "./teslim";
import { gozetimListesi, gunEkle } from "./veri";

/**
 * Günlük görev. Her gözetim için 90/60/30/0 gün eşiği bir kez bildirilir;
 * eşik yalnızca gönderim başarılıysa işaretlenir. Aynı gün tekrar çalışması zararsızdır.
 */
export async function gunlukHatirlatma() {
  // Yarım kalmış evrak yüklemelerini temizle
  await db.delete(crmEvraklar).where(and(eq(crmEvraklar.tamam, false), lt(crmEvraklar.olusturulma, new Date(Date.now() - 86_400_000))));

  await db.delete(basvuruDosyalari).where(and(isNull(basvuruDosyalari.basvuruId), lt(basvuruDosyalari.tarih, new Date(Date.now() - 86_400_000))));
  // Ulaşmayan e-postanın uyarısı gider, gözetim hatırlatması da o adrese yeniden yazmaz.
  await teslimleriYenile();
  const bugunku = bugun();
  // Geçerliliğin son üç günündeki ekip uyarısı, gözetim müşterisinin hatırlatmasından bağımsızdır.
  const teklifler = await db
    .select({ t: crmTeklifler, musteri: crmCariler })
    .from(crmTeklifler)
    .innerJoin(crmCariler, eq(crmTeklifler.musteriId, crmCariler.id))
    .where(and(eq(crmTeklifler.durum, "gonderildi"), isNull(crmTeklifler.hatirlatma), gte(crmTeklifler.gecerlilik, bugunku), lte(crmTeklifler.gecerlilik, gunEkle(bugunku, 3))));
  const teklifGitti = teklifler.length > 0 && (await teklifSuresiBildir(teklifler));
  if (teklifGitti) await db.update(crmTeklifler).set({ hatirlatma: new Date() }).where(inArray(crmTeklifler.id, teklifler.map((x) => x.t.id)));

  const sinir = new Date(Date.parse(`${bugunku}T00:00:00Z`) + 90 * 86_400_000).toISOString().slice(0, 10);
  const satirlar = await gozetimListesi(
    and(inArray(crmGozetimler.durum, ["bekliyor", "bildirildi"]), lte(crmGozetimler.planlananTarih, sinir)),
  );
  const yeni = (onceki: number | null, esik: number) => onceki === null || esik < onceki;

  const ozet: { id: number; esik: number; musteri: string; standart: string; ad: string; tarih: string; kalan: number; bildirildi: boolean }[] = [];
  for (const { g, is, musteri } of satirlar) {
    const kalan = gunFarki(bugunku, g.planlananTarih);
    const esik = esikBul(kalan);
    if (esik === null) continue;
    if (yeni(g.ekipEsik, esik)) {
      ozet.push({ id: g.id, esik, musteri: musteri.unvan, standart: is.standart, ad: gozetimAdi(g), tarih: g.planlananTarih, kalan, bildirildi: g.durum === "bildirildi" });
    }
  }
  const ozetGitti = ozet.length > 0 && (await ozetBildir(ozet));
  if (ozetGitti) {
    for (const o of ozet) await db.update(crmGozetimler).set({ ekipEsik: o.esik }).where(eq(crmGozetimler.id, o.id));
  }

  // Cuma sabahı ekibe haber verilir; firmalara e-posta yalnızca ekip onaylayıp gönderince çıkar.
  const geciken = sonCuma(bugunku).gecen === 0 && !(await bildirimVar("odemeozet", bugunku)) ? await odemesiGecikenler() : [];
  const odeme = geciken.length > 0 && (await odemeOzetBildir(geciken)) ? geciken.length : 0;
  // Önce bu: aynı gün ikisi birden gelirse müşteriye yalnızca sertifika hatırlatması gider.
  const sertifikaHatirlatma = await sertifikaHatirlatmalari();
  const gozetimHatirlatma = await gozetimHatirlatmalari();
  return { sertifikaHatirlatma, gozetimHatirlatma, odeme, incelenen: satirlar.length, ozette: ozetGitti ? ozet.length : 0, teklif: teklifGitti ? teklifler.length : 0 };
}

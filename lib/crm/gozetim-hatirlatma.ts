import "server-only";
import { and, eq, gt, gte, inArray, isNull, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmBildirimler as bildirim, crmCariHareketleri as hareket, crmEvraklar as evrak, crmTeklifler as teklif, siteAyarlari as takip } from "@/lib/db/schema";
import { teklifBildir, teklifYazisi } from "./bildirim";
import { teklifGozetimleri } from "./gozetim";
import { sadeceBilgi } from "./gozetim-eposta";
import { bugun, epostaListesi, tarihYaz } from "./hesap";
import { hatirlatmaGunu, isGunu } from "./is-gunu";
import { teklifGetir, type Teklif, type Cari } from "./teklif-veri";
import { muhatap } from "./veri";

const anahtar = (t: Teklif) => "crm.gozetim-hatirlatma." + t.id + "." + t.revizyon;

// Aynı revizyonu iki zamanlayıcı veya durdurma işlemi aynı anda alamaz.
export async function takipAyir(t: Teklif, deger: "durdu" | "gonderiliyor") {
  const satirlar = await db.insert(takip).values({ anahtar: anahtar(t), deger })
    .onConflictDoNothing().returning({ kod: takip.anahtar });
  return satirlar.length === 1;
}

export async function takipPlani(t: Teklif, musteri: Cari, gun = bugun()) {
  const ilk = t.gonderimTarihi;
  if (t.tur !== "gozetim" || t.durum !== "gonderildi" || !ilk) return null;
  const [kayit] = await db.select({ durum: takip.deger }).from(takip).where(eq(takip.anahtar, anahtar(t)));
  if (kayit) return { durum: kayit.durum };
  if (t.yanitTarihi || t.islenme || t.gecerlilik < gun || t.guncellenme > ilk || musteri.guncellenme > ilk || sadeceBilgi(t, gun)) return null;
  const tarih = hatirlatmaGunu(ilk);
  if (tarih > t.gecerlilik) return null;
  const gidenler = await db.select().from(bildirim).where(and(eq(bildirim.teklifId, t.id),
    ne(bildirim.tur, "deneme"), gte(bildirim.olusturulma, t.guncellenme)));
  // Bağlantının açılması gönderim değildir. İkinci temas, elle hatırlatma dahil, takibi kapatır.
  const giden = gidenler[0];
  if (gidenler.length !== 1 || giden.tur !== "teklif" || !giden.basarili ||
      ["spam", "ulasmadi", "gecikti"].includes(giden.teslim ?? "") ||
      Math.abs(giden.olusturulma.getTime() - ilk.getTime()) > 60000) return null;
  const kime = await muhatap(musteri);
  const alici = epostaListesi(kime.email ?? "")?.[0];
  if (!alici || (musteri.danismanId && !kime.danisman)) return null;
  if (giden.kanal === "eposta" && giden.alici.split(",")[0].trim().toLowerCase() !== alici.toLowerCase()) return null;
  const liste = await teklifGozetimleri(t.kalemler);
  if (!liste.length || liste.length !== t.kalemler.length || liste.some(({ g, is }) =>
    g.durum !== "bildirildi" || g.yanitTarihi || is.guncellenme > ilk || is.musteriId !== t.musteriId ||
    g.planlananTarih !== t.kalemler.find(k => k.gozetimId === g.id)?.planlanan)) return null;
  const isler = liste.map(x => x.is.id);
  const cariler = kime.danisman ? [musteri.id, kime.danisman.id] : [musteri.id];
  const [islem] = await db.select({ id: hareket.id }).from(hareket).where(and(gt(hareket.olusturulma, ilk),
    or(inArray(hareket.isId, isler), inArray(hareket.cariId, cariler)))).limit(1);
  const [dosya] = await db.select({ id: evrak.id }).from(evrak).where(and(gt(evrak.olusturulma, ilk),
    or(eq(evrak.teklifId, t.id), inArray(evrak.isId, isler)))).limit(1);
  if (islem || dosya) return null;
  return { durum: "bekliyor", tarih, alici, kime };
}

export async function gozetimHatirlatmalari() {
  const gun = bugun();
  if (!isGunu(gun)) return 0;
  const adaylar = await db.select({ id: teklif.id, ilk: teklif.gonderimTarihi }).from(teklif)
    .where(and(eq(teklif.tur, "gozetim"), eq(teklif.durum, "gonderildi"), isNull(teklif.yanitTarihi), gte(teklif.gecerlilik, gun)));
  let adet = 0;
  for (const { id, ilk } of adaylar) {
    if (!ilk || hatirlatmaGunu(ilk) > gun) continue;
    try {
      const k = await teklifGetir(id);
      if (!k) continue;
      const { t, musteri } = k;
      const plan = await takipPlani(t, musteri, gun);
      if (!plan?.alici || !plan.tarih || plan.tarih > gun) continue;
      const yazi = await teklifYazisi(t, musteri, plan.kime, true);
      const not = tarihYaz(t.tarih) + " tarihli " + t.no + " sayılı gözetim bildirimimize henüz yanıt ulaşmadı. Planlamayı tamamlayabilmemiz için aşağıdaki bağlantıdan bildirimi inceleyip onay veya ret kararınızı iletmenizi rica ederiz.";
      yazi.metin = yazi.metin.replace(/^[^\n]+/, satir => satir + "\n\n" + not);
      if (!(await takipAyir(t, "gonderiliyor"))) continue;
      let durum = "hata";
      try {
        const [guncel] = await db.select({ id: teklif.id }).from(teklif).where(and(eq(teklif.id, id),
          eq(teklif.durum, "gonderildi"), eq(teklif.revizyon, t.revizyon), eq(teklif.gonderimTarihi, ilk), isNull(teklif.yanitTarihi)));
        if (!guncel) durum = "durdu";
        else if (await teklifBildir(t, musteri, { ...yazi, alici: plan.alici, cc: [], deneme: false })) {
          durum = "gitti";
          adet++;
        }
      } finally {
        await db.update(takip).set({ deger: durum, guncellenme: new Date() }).where(eq(takip.anahtar, anahtar(t)));
      }
    } catch {
      console.error("Gözetim hatırlatması işlenemedi", id);
    }
  }
  return adet;
}

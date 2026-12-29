"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull, ne, or, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { gerekenler, mevcutBilgi, farklar } from "@/lib/crm/kurulus";
import { crmEvraklar, crmCariHareketleri, crmCariler, crmIsler, crmTeklifler } from "@/lib/db/schema";
import { takipAyir } from "@/lib/crm/gozetim-hatirlatma";
import { sertifikaHatirlatmaDurdur } from "@/lib/crm/sertifika-hatirlatma";
import { sadeceBilgi } from "@/lib/crm/gozetim-eposta";
import { evrakIsteBildir, teklifBildir, teklifFaturaBildir } from "@/lib/crm/bildirim";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { gonderimOku } from "@/lib/crm/gonderim";
import { bugun, dbKurus, KDV_ORANI, kurusDb, paraYaz, tarihGecerli } from "@/lib/crm/hesap";
import { parasutHazir } from "@/lib/crm/fatura-kes";
import { cariyeIslenir, isAcilir, mevcutIsler, otomatikTutar, TEKLIF_TURLERI, teklifHesapla, teklifOku, tutariDagit, type TeklifGirdisi, type TeklifTuru } from "@/lib/crm/teklif";
import { beklenenEvraklar, kalemleriTamamla, karttakiEvraklar, teklifGetir } from "@/lib/crm/teklif-veri";
import { gozetimiBitir, gozetimKalemleri, gozetimlereYansit, teklifGozetimleri, teklifiGonderildiYap } from "@/lib/crm/gozetim";
import { gunEkle, isiCariyeIsle } from "@/lib/crm/veri";
import { yetkiKontrol } from "@/lib/crm/yetki";

function don(yol: string, kod: string): never {
  revalidatePath("/crm", "layout");
  redirect(`${yol}${yol.includes("?") ? "&" : "?"}m=${kod}&t=${Date.now()}`);
}
const yeniToken = () => randomBytes(24).toString("hex");
const yolu = (id: number) => `/crm/teklifler/${id}`;
const getir = (fd: FormData) => teklifGetir(Number(fd.get("id")));

type Yeni = Omit<typeof crmTeklifler.$inferInsert, "no" | "token">;
type Islem = Parameters<Parameters<typeof db.transaction>[0]>[0];
async function teklifEkle(tx: Islem, t: Yeni): Promise<number> {
  const token = yeniToken();
  const [y] = await tx.insert(crmTeklifler).values({ ...t, token, no: token.slice(0, 30) }).returning({ id: crmTeklifler.id });
  const yil = bugun().slice(0, 4);
  let no = "TKF-" + yil + "-" + String(y.id).padStart(4, "0");
  if (t.tur === "gozetim") {
    const seri = "GZT-" + yil.slice(-2) + "-";
    // Aynı yıl içinde eşzamanlı iki yazı aynı sıra numarasını almasın.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${seri}))`);
    const [son] = await tx.select({ n: sql<number>`coalesce(max(split_part(${crmTeklifler.no}, '-', 3)::integer), 0)` })
      .from(crmTeklifler).where(sql`${crmTeklifler.no} ~ ${"^" + seri + "[0-9]+$"}`);
    no = seri + String(Number(son.n) + 1).padStart(3, "0");
  }
  await tx.update(crmTeklifler).set({ no }).where(eq(crmTeklifler.id, y.id));
  return y.id;
}

/** Hata metni döner; başarılıysa teklif sayfasına yönlendirir. */
export async function teklifKaydet(g: TeklifGirdisi): Promise<{ hata: string }> {
  await yetkiKontrol();
  const o = teklifOku(g);
  if (typeof o === "string") return { hata: o };
  const { yeni, tutar, ...alanlar } = o;
  const kalemler = g.tur === "gozetim" ? await gozetimKalemleri(o.kalemler, Number(g.musteriId), g.id ? Number(g.id) : undefined) : await kalemleriTamamla(g.tur, o.kalemler);
  if (typeof kalemler === "string") return { hata: kalemler };
  const maliyetsiz = kalemler.filter((k) => k.alis === undefined);
  if (tutar === null && maliyetsiz.length) return { hata: g.tur === "danismanlik" ? "Maliyeti ya da teklif tutarını girin." : `Maliyeti bilinmiyor: ${maliyetsiz.map((k) => k.ad).join(", ")}. Maliyeti ya da teklif tutarını girin.` };
  const teklifTutari = tutar ?? otomatikTutar(teklifHesapla({ kalemler, kdvOrani: KDV_ORANI }).alis);
  if (!teklifTutari) return { hata: "Maliyet 0 TL olduğu için tutar hesaplanamadı. Teklif tutarını girin." };
  const temel = {
    ...alanlar,
    kalemler: tutariDagit(kalemler, teklifTutari),
    odeme: o.odeme || null,
    sartlar: o.sartlar || null,
    guncellenme: new Date(),
  };
  const musteriId = Number(g.musteriId);
  if (musteriId) {
    const [m] = await db.select({ tip: crmCariler.tip }).from(crmCariler).where(eq(crmCariler.id, musteriId));
    if (m?.tip !== "musteri") return { hata: "Müşteri bulunamadı, yeniden seçin." };
  }

  if (g.id) {
    const eski = await teklifGetir(Number(g.id));
    if (!eski || eski.t.tur !== g.tur) return { hata: "Teklif bulunamadı." };
    if (!musteriId) return { hata: "Müşteri seçin." };
    // Müşteriye gitmiş teklif değişirse yeni revizyon olur ve yeniden gönderilmesi gerekir.
    const gitmis = eski.t.durum !== "taslak";
    const ok = await db.transaction(async (tx) => {
      const [y] = await tx
        .update(crmTeklifler)
        .set({ ...temel, musteriId, ...(gitmis ? { durum: "taslak", revizyon: eski.t.revizyon + 1, gonderimTarihi: null, goruntulenme: null, hatirlatma: null, yanitTarihi: null, yanitlayan: null, yanitGorev: null, yanitNotu: null } : {}) })
        .where(and(eq(crmTeklifler.id, eski.t.id), eq(crmTeklifler.durum, eski.t.durum), eq(crmTeklifler.revizyon, eski.t.revizyon), ne(crmTeklifler.durum, "onaylandi"), ne(crmTeklifler.durum, "evrak"), ne(crmTeklifler.durum, "inceleme")))
        .returning({ id: crmTeklifler.id });
      // Yeni revizyon henüz gönderilmedi; çıkarılan belgeler de yeniden bildirim bekler.
      if (y && gitmis) await gozetimlereYansit(tx, eski.t, "bekliyor");
      return y;
    });
    if (!ok) return { hata: "Teklif onaylandığı veya başka bir yerde değiştiği için kaydedilemedi. Sayfayı yenileyin." };
    don(yolu(ok.id), "kaydedildi");
  }

  const hazirlayan = (await auth())?.user?.name?.slice(0, 160) ?? null;
  const id = await db.transaction(async (tx) => {
    const mId = musteriId || (await tx.insert(crmCariler).values({ tip: "musteri", adres: yeni.adres || null, belgeAdresleri: (g.tur === "sistem" ? o.detay.adresler : yeni.belgeAdresleri) || null, unvan: yeni.unvan, yetkili: yeni.yetkili || null, email: yeni.email || null, telefon: yeni.telefon || null }).returning({ id: crmCariler.id }))[0].id;
    return teklifEkle(tx, { ...temel, tur: g.tur, musteriId: mId, kdvOrani: KDV_ORANI, hazirlayan });
  });
  don(yolu(id), "kaydedildi");
}

export async function teklifKopyala(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k || k.t.tur === "gozetim") return;
  const { tur, musteriId, kalemler, detay, kdvOrani, odeme, sartlar } = k.t;
  const hazirlayan = (await auth())?.user?.name?.slice(0, 160) ?? null;
  const tamam = await kalemleriTamamla(tur, kalemler);
  const id = await db.transaction((tx) => teklifEkle(tx, { tur, musteriId, kalemler: tamam, detay, kdvOrani, odeme, sartlar, hazirlayan, tarih: bugun(), gecerlilik: gunEkle(bugun(), 30) }));
  don(`${yolu(id)}/duzenle`, "kopya");
}

export async function teklifSil(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k) return;
  const s = await db.transaction(async (tx) => {
    const [y] = await tx.delete(crmTeklifler).where(and(eq(crmTeklifler.id, k.t.id), isNull(crmTeklifler.islenme))).returning({ id: crmTeklifler.id });
    if (y) await gozetimlereYansit(tx, k.t, "bekliyor");
    return y;
  });
  if (!s) don(yolu(k.t.id), "teklifislendi");
  don(k.t.tur === "gozetim" ? "/crm/gozetim-yazilari" : "/crm/teklifler", "silindi");
}

export async function gozetimHatirlatmaDurdur(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k || k.t.tur !== "gozetim" || k.t.durum !== "gonderildi" || k.t.revizyon !== Number(fd.get("revizyon"))) return;
  await takipAyir(k.t, "durdu");
  revalidatePath(yolu(k.t.id));
}

export async function sertifikaTakibiDurdur(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k) return;
  await sertifikaHatirlatmaDurdur(k.t, k.musteri);
  revalidatePath(yolu(k.t.id));
}

/** E-postayla gönderir ya da (paylas=1) yalnızca müşteri bağlantısını açar. */
export async function teklifGonder(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k || !["taslak", "gonderildi"].includes(k.t.durum)) return;
  const geri = yolu(k.t.id);
  // Gözetimler art arda gönderilir; gönderim bitince sıradaki firma için takip ekranına dönülür.
  const bitis = k.t.tur === "gozetim" ? "/crm/gozetimler" : geri;
  const bilgi = sadeceBilgi(k.t);
  if (!bilgi && k.t.gecerlilik < bugun()) don(geri, "teklifsure");
  const paylas = fd.get("paylas") === "1";
  if (bilgi && paylas) return;
  if (!paylas) {
    const g = gonderimOku(fd, (await crmAyarlari()).denemeEposta);
    if (typeof g === "string") don(geri, g);
    // Yeniden gönderilen yazı yeni gönderim sayılır; eski askı koşulu ekte yer almaz.
    if (!(await teklifBildir({ ...k.t, gonderimTarihi: null }, k.musteri, g))) don(geri, "gonderilemedi");
    if (g.deneme) don(geri, "deneme");
    // Kartta adres yoksa yazılan adres, yazışılan kişinin (danışman varsa danışmanın) kartına kaydedilir.
    if (k.t.tur === "gozetim") await db.update(crmCariler).set({ email: g.alici, guncellenme: new Date() }).where(and(eq(crmCariler.id, k.musteri.danismanId ?? k.musteri.id), or(isNull(crmCariler.email), eq(crmCariler.email, ""))));
    if (bilgi) don(bitis, "gonderildi");
  }
  await teklifiGonderildiYap(k.t);
  if (paylas) don(geri, "baglanti");
  don(bitis, "gonderildi");
}

/** Onay veren ama evrakı eksik müşteriye yükleme bağlantısı. */
export async function evrakIste(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k) return;
  const geri = yolu(k.t.id), evraklar = await beklenenEvraklar(k.t);
  if (!evraklar.length) don(geri, "evrakyok");
  const g = gonderimOku(fd, (await crmAyarlari()).denemeEposta);
  if (typeof g === "string") don(geri, g);
  if (!(await evrakIsteBildir(k.t, k.musteri, evraklar, g))) don(geri, "gonderilemedi");
  don(geri, g.deneme ? "deneme" : "gonderildi");
}

/** Telefonla ya da imzalı nüshayla gelen yanıtın ekip tarafından işlenmesi. */
export async function teklifYanitiIsle(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  const secim = String(fd.get("durum"));
  const durum = secim === "onaylandi" ? (!k || k.t.tur === "gozetim" || !(await beklenenEvraklar({ ...k.t, durum: "evrak" })).length ? "onaylandi" : "evrak") : "reddedildi";
  if (!k || !["taslak", "gonderildi"].includes(k.t.durum) || !["onaylandi", "reddedildi"].includes(secim)) return;
  const yanitNotu = "Yanıt ekip tarafından işlendi";
  await db.transaction(async (tx) => {
    const [y] = await tx
      .update(crmTeklifler)
      .set({ durum, yanitTarihi: new Date(), yanitlayan: null, yanitGorev: null, yanitNotu })
      .where(and(eq(crmTeklifler.id, k.t.id), eq(crmTeklifler.durum, k.t.durum), eq(crmTeklifler.revizyon, k.t.revizyon), isNull(crmTeklifler.islenme)))
      .returning({ id: crmTeklifler.id });
    if (y) await gozetimlereYansit(tx, k.t, durum === "evrak" ? "bildirildi" : durum, yanitNotu);
  });
  don(yolu(k.t.id), "kaydedildi");
}

/** Çift tıklamada ikinci istek hiçbir satır güncellemez ve durur. */
const isleme = (tx: Islem, id: number) =>
  tx.update(crmTeklifler).set({ islenme: new Date() }).where(and(eq(crmTeklifler.id, id), eq(crmTeklifler.durum, "onaylandi"), isNull(crmTeklifler.islenme))).returning({ id: crmTeklifler.id });

/**
 * Onaylanan sistem ve ürün teklifleri: her kalem için bir iş açılır; teklif tutarı işlere maliyet oranında bölünür.
 * Fiyatı girilmemiş mevcut iş varsa yenisi açılmaz, tutar o işe yazılır.
 */
export async function tekliftenIsAc(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k || !isAcilir(k.t.tur)) return;
  const { t, musteri } = k;
  const guncellenen: number[] = [];
  const not = [`Teklif: ${t.no}`, t.detay.gozetim ? `Teklifteki toplam yıllık gözetim bedeli: ${paraYaz(t.detay.gozetim)} + KDV` : ""].filter(Boolean).join("\n");
  const tamam = await db.transaction(async (tx) => {
    if (!(await isleme(tx, t.id)).length) return false;
    const mevcut = t.tur === "sistem" ? mevcutIsler(t.kalemler, await tx.select().from(crmIsler).where(eq(crmIsler.musteriId, t.musteriId)).orderBy(crmIsler.id).for("update")) : [];
    for (const [i, is] of mevcut.entries()) {
      if (!is) continue;
      const eskiNot = (is.notlar ?? "").replace("Satış fiyatı henüz girilmedi.", "").trim();
      await tx.update(crmIsler).set({ satisFiyati: kurusDb(t.kalemler[i].fiyat), kdvOrani: t.kdvOrani, notlar: [eskiNot, not].filter(Boolean).join("\n"), guncellenme: new Date() }).where(eq(crmIsler.id, is.id));
      guncellenen.push(is.id);
    }
    const yeniler = t.kalemler.filter((_, i) => !mevcut[i]);
    if (yeniler.length) await tx.insert(crmIsler).values(
      yeniler.map((x) => ({
        musteriId: t.musteriId,
        tedarikciId: x.tedarikciId ?? null,
        standart: x.ad,
        akreditasyon: x.akreditasyon ?? "",
        kapsam: (t.tur === "urun" ? [x.urun, x.marka && `Marka: ${x.marka}`, x.tip && `Model / tip: ${x.tip}`].filter(Boolean).join("\n") : t.detay.kapsam) || null,
        kapsamEn: t.detay.kapsamEn || null,
        satisFiyati: kurusDb(x.fiyat),
        alisFiyati: kurusDb(x.alis ?? 0),
        kdvOrani: t.kdvOrani,
        notlar: not,
      })),
    );
    if (!musteri.belgeAdresleri && t.detay.adresler) await tx.update(crmCariler).set({ belgeAdresleri: t.detay.adresler }).where(eq(crmCariler.id, musteri.id));
    return true;
  });
  for (const id of guncellenen) await isiCariyeIsle(id);
  if (tamam) don(`/crm/cariler/${t.musteriId}?sekme=isler`, "teklifis");
}

/** Eğitim ve danışmanlık tamamlanınca: satış cariye yazılır, muhasebeye fatura bildirimi gider. */
export async function teklifiCariyeIsle(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k || !cariyeIslenir(k.t.tur)) return;
  const { t, musteri } = k;
  const tarih = String(fd.get("tarih") ?? "");
  if (!tarihGecerli(tarih)) don(yolu(t.id), "tarih");
  const h = teklifHesapla(t);
  const tamam = await db.transaction(async (tx) => {
    if (!(await isleme(tx, t.id)).length) return false;
    if (h.toplam > 0 && !musteri.parasutId) {
      await tx.insert(crmCariHareketleri).values({
        cariId: t.musteriId, tur: "satis", tarih, aciklama: `${TEKLIF_TURLERI[t.tur as TeklifTuru].ad} (${t.no})`,
        matrah: kurusDb(h.matrah), kdv: kurusDb(h.kdv), toplam: kurusDb(h.toplam), kaynak: `teklif:${t.id}:satis`,
      });
    }
    return true;
  });
  if (!tamam) return;
  if (h.toplam === 0) don(yolu(t.id), "kaydedildi");
  if (await parasutHazir()) don(yolu(t.id), "faturabekliyor");
  const ok = await teklifFaturaBildir(t, musteri, tarih);
  if (ok) await db.update(crmTeklifler).set({ faturaBildirimi: new Date() }).where(eq(crmTeklifler.id, t.id));
  don(yolu(t.id), ok ? "belge" : "muhasebe");
}

/** Onaylanan gözetim teklifi: bütün gözetimler anlaşılan fiyatlarla tamamlanır, yenilemeler için yeni iş açılır. */
export async function teklifGozetimleriniTamamla(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k || k.t.tur !== "gozetim" || k.t.durum !== "onaylandi" || k.t.islenme) return;
  const tarih = String(fd.get("tarih") ?? "");
  if (!tarihGecerli(tarih)) don(yolu(k.t.id), "tarih");
  let mesaj = "kaydedildi";
  for (const x of await teklifGozetimleri(k.t.kalemler)) {
    if (x.g.durum === "tamamlandi") continue;
    const alis = (x.g.tedarikciId ?? x.is.tedarikciId) ? dbKurus(x.g.alisFiyati) : 0;
    const r = await gozetimiBitir(x, { tarih, satis: dbKurus(x.g.satisFiyati), satisFaturali: x.g.satisFaturali, alis, alisFaturali: x.g.alisFaturali });
    if (r && "mesaj" in r && r.mesaj !== "kaydedildi") mesaj = r.mesaj;
  }
  don(yolu(k.t.id), mesaj);
}


/** Ekip, evrakları beyanla karşılaştırdıktan sonra onayı tamamlar. */
export async function evrakKontrol(fd: FormData) {
  await yetkiKontrol();
  const kayit = await getir(fd);
  if (!kayit || kayit.t.durum !== "inceleme") return;
  const { t, musteri } = kayit;
  const kabul = fd.get("sonuc") === "uygun";
  const kontrolNotu = String(fd.get("not") ?? "").trim().slice(0, 500);
  if (kabul ? fd.get("dogrulandi") !== "on" : fd.get("sonuc") !== "eksik" || !kontrolNotu) return;
  const teyit = t.detay.teyit;
  const gerekli = gerekenler(t.tur === "gozetim", teyit), kartta = await karttakiEvraklar(t);
  const sonuc = await db.transaction(async tx => {
    const [kilit] = await tx.select({ id: crmTeklifler.id }).from(crmTeklifler)
      .where(and(eq(crmTeklifler.id, t.id), eq(crmTeklifler.durum, "inceleme"), eq(crmTeklifler.revizyon, t.revizyon))).for("update");
    if (!kilit) return;
    if (kabul) {
      const dosyalar = await tx.select({ tur: crmEvraklar.tur }).from(crmEvraklar)
        .where(and(eq(crmEvraklar.teklifId, t.id), eq(crmEvraklar.cariId, musteri.id), eq(crmEvraklar.tamam, true))).for("share");
      if (!gerekli.every(([tur]) => kartta.has(tur) || dosyalar.some(e => e.tur === tur))) return;
      if (teyit && farklar(teyit).length) {
        const [m] = await tx.select().from(crmCariler).where(eq(crmCariler.id, musteri.id)).for("update");
        const simdi = mevcutBilgi(m, t.detay);
        if (farklar({ once: teyit.once, sonra: simdi }).some(k => simdi[k] !== teyit.sonra[k])) return;
        const degisen = farklar(teyit);
        await tx.update(crmCariler).set({
          ...(degisen.includes("unvan") && { unvan: teyit.sonra.unvan }),
          ...(degisen.includes("merkez") && { adres: teyit.sonra.merkez }),
          ...(degisen.includes("adresler") && { belgeAdresleri: teyit.sonra.adresler }),
        }).where(eq(crmCariler.id, musteri.id));
      }
    }
    const [y] = await tx.update(crmTeklifler).set({
      durum: kabul ? "onaylandi" : "evrak",
      detay: { ...t.detay, kontrolNotu: kabul ? undefined : kontrolNotu,
        ...(kabul && teyit && farklar(teyit).includes("adresler") ? { adresler: teyit.sonra.adresler } : {}) },
    }).where(eq(crmTeklifler.id, t.id)).returning();
    if (kabul) await gozetimlereYansit(tx, y, "onaylandi", y.yanitNotu);
    return y;
  });
  don(yolu(t.id), sonuc ? "kaydedildi" : "evrakkontrol");
}

"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray, isNull, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { formGonderileri, adminKullanicilar, crmCariHareketleri, crmCariler, crmEvraklar, crmGozetimler, crmIsler, crmTedarikciUrunleri, crmTeklifler } from "@/lib/db/schema";
import { akreditasyonOku } from "@/lib/crm/teklif";
import { crmAyarlari, crmAyarYaz } from "@/lib/crm/ayarlar";
import { ibanGecerli, ibanSade } from "@/lib/crm/banka";
import { basimTalebiBildir, faturaBildir } from "@/lib/crm/bildirim";
import { parasutHazir } from "@/lib/crm/fatura-kes";
import { gonderimOku } from "@/lib/crm/gonderim";
import { dogrudanTedarikci, gozetimAlisiSil, gozetimTeklifleri, gozetimiBitir, takibeAl, takiptenCikar } from "@/lib/crm/gozetim";
import { kaseImzaYaz, kaseUygun } from "@/lib/crm/kase";
import { dbKurus, gozetimTakvimi, KAPALI_GOZETIM, danismanMi, HAREKETLER, KART_TURLERI, kartTuru, KDV_ORANI, kurusDb, kurusOku, tarihGecerli } from "@/lib/crm/hesap";
import { evrakIcerigi, faturasizSatisVar, isiCariyeIsle, parasutaBagli } from "@/lib/crm/veri";
import { waNumara, waYaz } from "@/lib/crm/whatsapp";
import { yetkiKontrol } from "@/lib/crm/yetki";
import { SIFRESIZ } from "@/lib/sifre";
import { auth } from "@/auth";

const EPOSTA = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function s(fd: FormData, k: string): string {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
}
const bos = (v: string) => v || null;
const no = (fd: FormData, k: string) => {
  const n = Number(s(fd, k));
  return Number.isInteger(n) && n > 0 ? n : null;
};
/** Boş alan 0 kabul edilir; okunamayan tutar null döner. */
const tutar = (fd: FormData, k: string) => (s(fd, k) ? kurusOku(s(fd, k)) : 0);

/** Sonuç mesajı ekranda _Bildirim bileşeninin kod listesinden gösterilir. */
function don(yol: string, kod: string): never {
  revalidatePath("/crm", "layout");
  redirect(`${yol}${yol.includes("?") ? "&" : "?"}m=${kod}&t=${Date.now()}`);
}

async function cariGetir(id: number) {
  return (await db.select().from(crmCariler).where(eq(crmCariler.id, id)))[0];
}
async function isGetir(id: number) {
  return (await db.select().from(crmIsler).where(eq(crmIsler.id, id)))[0];
}

// ============ CARİ KARTLAR ============
/** Kart, bırakacağı rolle bir yerde kullanılıyorsa o rolden çıkamaz. */
async function birakilanRoldeKullaniliyor(c: typeof crmCariler.$inferSelect, yeni: { tip: string; danismanlik: boolean }): Promise<boolean> {
  const say: Promise<number>[] = [];
  if (c.tip === "musteri" && yeni.tip !== "musteri") say.push(db.$count(crmIsler, eq(crmIsler.musteriId, c.id)), db.$count(crmTeklifler, eq(crmTeklifler.musteriId, c.id)));
  if (c.tip === "tedarikci" && yeni.tip !== "tedarikci") say.push(db.$count(crmIsler, eq(crmIsler.tedarikciId, c.id)), db.$count(crmTedarikciUrunleri, eq(crmTedarikciUrunleri.tedarikciId, c.id)));
  if (danismanMi(c) && !danismanMi(yeni)) say.push(db.$count(crmIsler, and(eq(crmIsler.faturaCariId, c.id), or(isNull(crmIsler.tedarikciId), ne(crmIsler.tedarikciId, c.id)))), db.$count(crmCariler, eq(crmCariler.danismanId, c.id)));
  return (await Promise.all(say)).some((n) => n > 0);
}

export async function cariKaydet(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  // "tedarikci_danisman": tek kartta iki rol, tek cari hesap.
  const danismanlik = s(fd, "tip") === "tedarikci_danisman";
  const tip = danismanlik ? "tedarikci" : kartTuru(s(fd, "tip"));
  const geri = id ? `/crm/cariler/${id}` : KART_TURLERI[tip].yol;
  const danismanId = tip === "musteri" ? no(fd, "danismanId") : null;
  if (danismanId && !danismanMi(await cariGetir(danismanId))) don(geri, "danisman");
  const whatsapp = waNumara(s(fd, "whatsapp"));
  const temel = {
    unvan: s(fd, "unvan").replace(/\s+/g, " "),
    vergiDairesi: bos(s(fd, "vergiDairesi").slice(0, 120)),
    vergiNo: bos(s(fd, "vergiNo").replace(/\s/g, "")),
    yetkili: bos(s(fd, "yetkili").slice(0, 160)),
    telefon: bos(s(fd, "telefon").slice(0, 40)),
    ...(fd.has("whatsapp") ? { whatsapp: whatsapp && waYaz(whatsapp) } : {}),
    email: bos(s(fd, "email").toLowerCase()),
    adres: bos(s(fd, "adres")),
    danismanlik,
    danismanId,
    ...(fd.has("belgeAdresleri") ? { belgeAdresleri: bos(s(fd, "belgeAdresleri")) } : {}),
    ...(fd.has("iban") ? { iban: bos(s(fd, "iban").replace(/\s/g, "").slice(0, 40)) } : {}),
    notlar: bos(s(fd, "notlar")),
    guncellenme: new Date(),
  };
  if (!temel.unvan) don(geri, "unvan");
  if (temel.email && !EPOSTA.test(temel.email)) don(geri, "eposta");
  if (s(fd, "whatsapp") && !whatsapp) don(geri, "wanumara");
  if (temel.vergiNo && !/^\d{10,11}$/.test(temel.vergiNo)) don(geri, "vergino");
  if (id) {
    const eski = await cariGetir(id);
    if (!eski) return;
    if (await birakilanRoldeKullaniliyor(eski, { tip, danismanlik })) don(geri, "karttur");
    await db.update(crmCariler).set({ ...temel, tip, aktif: fd.get("aktif") === "on" }).where(eq(crmCariler.id, id));
    don(geri, "kaydedildi");
  }
  const [y] = await db.insert(crmCariler).values({ ...temel, tip }).returning({ id: crmCariler.id });
  don(`/crm/cariler/${y.id}`, "kaydedildi");
}

/** Yalnızca işi ve cari hareketi olmayan kart silinebilir (veritabanı kısıtı engeller). */
export async function basvuruSil(fd: FormData) {
  await yetkiKontrol();
  const id = Number(s(fd, "id"));
  if (!Number.isSafeInteger(id) || id <= 0) return;
  await db.delete(formGonderileri).where(and(eq(formGonderileri.id, id), eq(formGonderileri.tip, "basvuru")));
  revalidatePath("/crm/basvurular");
  revalidatePath("/admin/gonderiler");
}

export async function cariSil(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  const cari = id ? await cariGetir(id) : null;
  if (!id || !cari) return;
  let silindi = true;
  try {
    await db.delete(crmCariler).where(eq(crmCariler.id, id));
  } catch {
    silindi = false;
  }
  if (!silindi) don(`/crm/cariler/${id}`, "kullanimda");
  don(KART_TURLERI[kartTuru(cari.tip)].yol, "silindi");
}

// ============ TEDARİKÇİ ÜRÜNLERİ ============
export async function urunKaydet(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  const tedarikciId = no(fd, "tedarikciId");
  if (!tedarikciId || (await cariGetir(tedarikciId))?.tip !== "tedarikci") return;
  const geri = `/crm/cariler/${tedarikciId}?sekme=urunler`;
  const fiyat = kurusOku(s(fd, "fiyat"));
  const ad = s(fd, "ad").replace(/\s+/g, " ");
  if (!ad || fiyat === null) don(geri, "urun");
  const temel = { ad, akreditasyon: akreditasyonOku(s(fd, "akreditasyon")).slice(0, 80), fiyat: kurusDb(fiyat), guncellenme: new Date() };
  if (id) {
    await db.update(crmTedarikciUrunleri).set(temel).where(and(eq(crmTedarikciUrunleri.id, id), eq(crmTedarikciUrunleri.tedarikciId, tedarikciId)));
  } else {
    await db.insert(crmTedarikciUrunleri).values({ ...temel, tedarikciId });
  }
  don(geri, "kaydedildi");
}

export async function urunSil(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  if (id) await db.delete(crmTedarikciUrunleri).where(eq(crmTedarikciUrunleri.id, id));
  revalidatePath("/crm", "layout");
}

// ============ CARİ HAREKETLER ============
/** Satış ve alış kayıtları yalnızca işlerden otomatik oluşur; elle girilenler bunlardır. */
const ELLE_GIRILEN = ["tahsilat", "odeme", "borc", "alacak"];

export async function hareketEkle(fd: FormData) {
  await yetkiKontrol();
  const cariId = no(fd, "cariId");
  if (!cariId) return;
  const geri = `/crm/cariler/${cariId}?sekme=cari`;
  const tur = s(fd, "tur");
  const tutarK = kurusOku(s(fd, "tutar"));
  const tarih = s(fd, "tarih");
  if (!ELLE_GIRILEN.includes(tur) || !tutarK || !tarihGecerli(tarih)) don(geri, "hareket");
  if (tur === "tahsilat" && (await parasutaBagli(cariId)) && !(await faturasizSatisVar(cariId))) don(geri, "parasuttahsilat");
  await db.insert(crmCariHareketleri).values({
    cariId,
    tur,
    tarih,
    aciklama: s(fd, "aciklama") || HAREKETLER[tur as keyof typeof HAREKETLER].ad,
    matrah: kurusDb(tutarK),
    toplam: kurusDb(tutarK),
  });
  don(geri, "kaydedildi");
}

export async function hareketSil(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  if (id) await db.delete(crmCariHareketleri).where(and(eq(crmCariHareketleri.id, id), isNull(crmCariHareketleri.kaynak)));
  revalidatePath("/crm", "layout");
}

// ============ İŞLER ============
export async function isKaydet(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  const musteriId = no(fd, "musteriId");
  const geri = id ? `/crm/isler/${id}` : "/crm/isler/yeni";
  const satis = tutar(fd, "satisFiyati");
  // "tedarikci": müşteriyle tedarikçi doğrudan çalışır, biz tedarikçiden komisyon alırız; alış olmaz.
  const tedarikciId = no(fd, "tedarikciId");
  const komisyon = s(fd, "faturaKime") === "tedarikci" || (tedarikciId !== null && no(fd, "faturaKime") === tedarikciId);
  const alis = komisyon ? 0 : tutar(fd, "alisFiyati");
  const standart = s(fd, "standart").replace(/\s+/g, " ");
  if (!musteriId || !standart) don(geri, "is");
  if (satis === null || alis === null) don(geri, "tutar");
  if (alis > 0 && !tedarikciId) don(geri, "tedarikci");
  if (komisyon && !tedarikciId) don(geri, "komisyon");
  if ((await cariGetir(musteriId))?.tip !== "musteri") don(geri, "is");
  if (tedarikciId && (await cariGetir(tedarikciId))?.tip !== "tedarikci") don(geri, "is");
  const faturaCariId = komisyon ? tedarikciId : no(fd, "faturaKime");
  if (faturaCariId && !komisyon && !danismanMi(await cariGetir(faturaCariId))) don(geri, "danisman");
  const temel = {
    tedarikciId,
    faturaCariId,
    standart,
    akreditasyon: akreditasyonOku(s(fd, "akreditasyon")).slice(0, 80),
    satisFiyati: kurusDb(satis),
    satisFaturali: s(fd, "satisFaturali") !== "0",
    alisFiyati: kurusDb(alis),
    alisFaturali: s(fd, "alisFaturali") === "1",
    notlar: bos(s(fd, "notlar")),
    guncellenme: new Date(),
  };
  if (id) {
    await db.update(crmIsler).set(temel).where(eq(crmIsler.id, id));
    await isiCariyeIsle(id);
    don(geri, "kaydedildi");
  }
  const [y] = await db
    .insert(crmIsler)
    .values({ ...temel, musteriId, kapsam: bos(s(fd, "kapsam")), kapsamEn: bos(s(fd, "kapsamEn")), kdvOrani: KDV_ORANI })
    .returning({ id: crmIsler.id });
  don(`/crm/isler/${y.id}`, "kaydedildi");
}

async function isFaturasiBildir(id: number): Promise<boolean> {
  const is = await isGetir(id);
  const musteri = is && (await cariGetir(is.musteriId));
  const fatura = is?.faturaCariId ? await cariGetir(is.faturaCariId) : musteri;
  if (!is?.belgeTarihi || !is.satisFaturali || !musteri || !fatura) return false;
  const ok = await faturaBildir({
    is,
    musteri,
    fatura,
    konu: [is.standart, is.akreditasyon, "belgelendirme"].filter(Boolean).join(" "),
    tarih: is.belgeTarihi,
    satis: dbKurus(is.satisFiyati),
  });
  if (ok) await db.update(crmIsler).set({ faturaBildirimi: new Date() }).where(eq(crmIsler.id, id));
  return ok;
}

/**
 * Belge bilgisi girişi: cariye işler, gözetim takvimini kurar. Paraşüt bağlıysa fatura CRM'den kesilir;
 * değilse muhasebeye ilk girişte bildirilir. İkisi birden yapılsa aynı hizmete iki fatura kesilebilirdi.
 */
export async function belgeKaydet(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  const is = id ? await isGetir(id) : null;
  if (!id || !is) return;
  const geri = `/crm/isler/${id}?sekme=belge`;
  const belgeTarihi = s(fd, "belgeTarihi");
  const gecerlilikTarihi = s(fd, "gecerlilikTarihi");
  if (!tarihGecerli(belgeTarihi) || !tarihGecerli(gecerlilikTarihi) || gecerlilikTarihi <= belgeTarihi) don(geri, "belgetarih");
  await db
    .update(crmIsler)
    .set({
      durum: "belgelendi",
      belgeNo: bos(s(fd, "belgeNo").slice(0, 80)),
      belgeKurulusu: bos(s(fd, "belgeKurulusu")),
      kapsam: bos(s(fd, "kapsam")),
      kapsamEn: bos(s(fd, "kapsamEn")),
      belgeTarihi,
      gecerlilikTarihi,
      guncellenme: new Date(),
    })
    .where(eq(crmIsler.id, id));
  await isiCariyeIsle(id);

  // Tarihler değiştiyse henüz bildirilmemiş gözetimleri yeniden planla.
  if (is.belgeTarihi !== belgeTarihi || is.gecerlilikTarihi !== gecerlilikTarihi) {
    await db.transaction(async (tx) => {
      await tx.delete(crmGozetimler).where(and(eq(crmGozetimler.isId, id), eq(crmGozetimler.durum, "bekliyor")));
      const kalan = await tx.select({ tur: crmGozetimler.tur, sira: crmGozetimler.sira }).from(crmGozetimler).where(eq(crmGozetimler.isId, id));
      const yeni = gozetimTakvimi(belgeTarihi, gecerlilikTarihi).filter(
        (t) => !kalan.some((k) => k.tur === t.tur && (t.tur === "yenileme" || k.sira === t.sira)),
      );
      if (yeni.length) {
        await tx.insert(crmGozetimler).values(
          yeni.map((t) => ({ isId: id, tur: t.tur, sira: t.sira, planlananTarih: t.tarih, token: randomBytes(24).toString("hex"), satisFaturali: is.satisFaturali, alisFaturali: is.alisFaturali })),
        );
      }
    });
  }
  if (is.faturaBildirimi || is.faturaKesimId || !is.satisFaturali || dbKurus(is.satisFiyati) === 0) don(geri, "kaydedildi");
  if (await parasutHazir()) don(geri, "faturabekliyor");
  don(geri, (await isFaturasiBildir(id)) ? "belge" : "muhasebe");
}

export async function faturaBildirimiGonder(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  if (id) don(`/crm/isler/${id}?sekme=belge`, (await isFaturasiBildir(id)) ? "gonderildi" : "gonderilemedi");
}

export async function isIptalDegistir(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  const is = id ? await isGetir(id) : null;
  if (!id || !is) return;
  await db
    .update(crmIsler)
    .set({ durum: is.durum !== "iptal" ? "iptal" : is.belgeTarihi ? "belgelendi" : "acik", guncellenme: new Date() })
    .where(eq(crmIsler.id, id));
  if (!is.belgeTarihi) await isiCariyeIsle(id);
  don(`/crm/isler/${id}`, "kaydedildi");
}

// ============ GÖZETİMLER ============
async function gozetimGetir(fd: FormData) {
  const id = no(fd, "id");
  const g = id ? (await db.select().from(crmGozetimler).where(eq(crmGozetimler.id, id)))[0] : null;
  const is = g && (await isGetir(g.isId));
  const musteri = is && (await cariGetir(is.musteriId));
  return g && is && musteri ? { g, is, musteri } : null;
}

export async function gozetimTarihiDegistir(fd: FormData) {
  await yetkiKontrol();
  const k = await gozetimGetir(fd);
  const tarih = s(fd, "planlananTarih");
  if (!k || KAPALI_GOZETIM.includes(k.g.durum)) return;
  const geri = `/crm/isler/${k.is.id}?sekme=gozetim`;
  if (!tarihGecerli(tarih)) don(geri, "tarih");
  await db.update(crmGozetimler).set({ planlananTarih: tarih, ekipEsik: null, musteriEsik: null }).where(eq(crmGozetimler.id, k.g.id));
  don(geri, "kaydedildi");
}

/** Telefonla alınan yanıtın ekip tarafından işlenmesi. */
export async function gozetimYanitiIsle(fd: FormData) {
  await yetkiKontrol();
  const k = await gozetimGetir(fd);
  const durum = s(fd, "durum");
  if (!k || KAPALI_GOZETIM.includes(k.g.durum) || !["onaylandi", "reddedildi"].includes(durum)) return;
  if ((await gozetimTeklifleri()).has(k.g.id)) return;
  await db.update(crmGozetimler).set({ durum, yanitTarihi: new Date(), yanitNotu: "Ekip tarafından işlendi" }).where(eq(crmGozetimler.id, k.g.id));
  if (durum === "reddedildi") await gozetimAlisiSil(db, [k.g.id]);
  don(`/crm/isler/${k.is.id}?sekme=gozetim`, "kaydedildi");
}

export async function gozetimTamamla(fd: FormData) {
  await yetkiKontrol();
  const k = await gozetimGetir(fd);
  if (!k || KAPALI_GOZETIM.includes(k.g.durum)) return;
  const { g, is } = k;
  const teklif = (await gozetimTeklifleri()).get(g.id);
  if (teklif && teklif.durum !== "onaylandi") return;
  const geri = `/crm/isler/${is.id}?sekme=gozetim`;
  const tarih = s(fd, "tamamlanmaTarihi");
  if (!tarihGecerli(tarih)) don(geri, "tarih");
  const yenileme = g.tur === "yenileme";
  const satis = yenileme ? 0 : tutar(fd, "satisFiyati");
  const alis = yenileme || dogrudanTedarikci(is) ? 0 : tutar(fd, "alisFiyati");
  if (satis === null || alis === null) don(geri, "tutar");
  if (alis > 0 && !(g.tedarikciId ?? is.tedarikciId)) don(geri, "tedarikci");
  const r = await gozetimiBitir(k, { tarih, satis, satisFaturali: s(fd, "satisFaturali") !== "0", alis, alisFaturali: s(fd, "alisFaturali") === "1" });
  if (!r) return;
  if ("yeniIs" in r) don(`/crm/isler/${r.yeniIs}`, "yenileme");
  don(geri, r.mesaj);
}

/** Formun açıldığı ekrana dönülür; yalnızca CRM içi yollar kabul edilir. */
const geriYol = (fd: FormData) => (/^\/crm\/[\w/-]+(\?sekme=\w+)?$/.test(s(fd, "geri")) ? s(fd, "geri") : "/crm/gozetimler");

/** Firma gözetim ya da yenileme istemiyor (bkz. lib/crm/gozetim.ts takiptenCikar). */
export async function firmaDevamEtmiyor(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  if (!id) return;
  const isler = fd.getAll("is").map(Number).filter(Number.isInteger);
  if (!isler.length) don(geriYol(fd), "takipsec");
  const not = [s(fd, "neden").slice(0, 100), s(fd, "not").slice(0, 500)].filter(Boolean).join(" · ") || "Firma devam etmiyor";
  don(geriYol(fd), (await takiptenCikar(id, isler, not)) ? "takipcikti" : "takipyazi");
}

export async function firmaTakibeAl(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  if (!id) return;
  await takibeAl(id);
  don(geriYol(fd), "takipgeri");
}

// ============ BELGE BASIM TALEBİ ============
const EK_SINIRI = 25 * 1024 * 1024;

/** Sertifika bilgilerini ve seçilen evrakları tedarikçiye gönderir; adres ve kapsam düzeltmeleri kaydedilir. */
export async function basimTalebiGonder(fd: FormData) {
  await yetkiKontrol();
  const musteriId = no(fd, "musteriId");
  const tedarikciId = no(fd, "tedarikciId");
  if (!musteriId || !tedarikciId) return;
  const [musteri, tedarikci] = await Promise.all([cariGetir(musteriId), cariGetir(tedarikciId)]);
  if (musteri?.tip !== "musteri" || tedarikci?.tip !== "tedarikci") return;
  const geri = `/crm/talep?musteri=${musteriId}&tedarikci=${tedarikciId}`;
  const secilen = (onek: string) => [...fd.keys()].filter((k) => k.startsWith(onek)).map((k) => Number(k.slice(onek.length))).filter((n) => Number.isInteger(n) && n > 0);
  const isIdleri = secilen("is-");
  const evrakIdleri = secilen("evrak-");
  if (!tedarikci.email && fd.get("deneme") !== "1") don(geri, "talepeposta");
  fd.set("alici", tedarikci.email ?? "");
  const gonderim = gonderimOku(fd, (await crmAyarlari()).denemeEposta);
  if (typeof gonderim === "string") don(geri, gonderim);
  const adresler = s(fd, "belgeAdresleri").split(/\r?\n/).map((a) => a.trim()).filter(Boolean);
  if (!adresler.length) don(geri, "talepadres");

  // Yalnızca bu müşterinin bu tedarikçideki işleri ve kendi evrakları kullanılabilir.
  const isler = isIdleri.length
    ? (await db.select().from(crmIsler).where(and(inArray(crmIsler.id, isIdleri), eq(crmIsler.musteriId, musteriId), eq(crmIsler.tedarikciId, tedarikciId), ne(crmIsler.durum, "iptal"))).orderBy(crmIsler.id))
        .map((i) => ({ ...i, kapsam: bos(s(fd, `kapsam-${i.id}`)), kapsamEn: bos(s(fd, `kapsamEn-${i.id}`)) }))
    : [];
  if (!isler.length) don(geri, "talepis");
  if (isler.some((i) => !i.kapsam)) don(geri, "talepkapsam");
  const evraklar = evrakIdleri.length
    ? await db.select().from(crmEvraklar).where(and(inArray(crmEvraklar.id, evrakIdleri), eq(crmEvraklar.cariId, musteriId), eq(crmEvraklar.tamam, true), ne(crmEvraklar.tur, "fatura"))).orderBy(crmEvraklar.id)
    : [];
  if (evraklar.reduce((t, e) => t + e.boyut, 0) > EK_SINIRI) don(geri, "talepboyut");

  if (!gonderim.deneme) await db.transaction(async (tx) => {
    await tx.update(crmCariler).set({ belgeAdresleri: adresler.join("\n"), guncellenme: new Date() }).where(eq(crmCariler.id, musteriId));
    for (const i of isler) await tx.update(crmIsler).set({ kapsam: i.kapsam, kapsamEn: i.kapsamEn, guncellenme: new Date() }).where(eq(crmIsler.id, i.id));
  });
  const ekler = [];
  for (const e of evraklar) ekler.push({ ad: e.ad, dosyaAdi: e.dosyaAdi, veri: await evrakIcerigi(e.id) });
  const ok = await basimTalebiBildir({ musteri, isler, adresler, evraklar: ekler, not: s(fd, "not"), gonderim });
  if (gonderim.deneme) don(geri, ok ? "denemegitti" : "gonderilemedi");
  if (ok) for (const i of isler) await isiCariyeIsle(i.id);
  don(ok ? `/crm/isler/${isler[0].id}?sekme=epostalar` : geri, ok ? "talep" : "gonderilemedi");
}

// ============ EVRAK / AYARLAR ============
export async function evrakSil(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id");
  if (id) await db.delete(crmEvraklar).where(eq(crmEvraklar.id, id));
  revalidatePath("/crm", "layout");
}

/** Ayarlar'daki her kart yalnızca kendi alanlarını gönderir. */
export async function ayarlariKaydet(fd: FormData) {
  await yetkiKontrol();
  const adresler = (["ekipEposta", "muhasebeEposta", "denemeEposta"] as const).filter((ad) => fd.has(ad)).map((ad) => [ad, s(fd, ad).toLowerCase()]);
  if (!adresler.every(([, e]) => EPOSTA.test(e))) don("/crm/ayarlar", "eposta");
  if (fd.get("kart") === "banka") {
    const iban = ibanSade(s(fd, "iban")), unvan = s(fd, "unvan").slice(0, 200);
    if (!unvan) don("/crm/ayarlar", "unvan");
    if (iban && !ibanGecerli(iban)) don("/crm/ayarlar", "iban");
    await crmAyarYaz({ unvan, banka: s(fd, "banka").slice(0, 120), iban });
    don("/crm/ayarlar", "kaydedildi");
  }
  await crmAyarYaz(Object.fromEntries(adresler));
  don("/crm/ayarlar", "kaydedildi");
}

/** Tekliflere basılan kaşe-imza. kaldir=1 görseli siler. */
export async function kaseKaydet(fd: FormData) {
  await yetkiKontrol();
  if (fd.get("kaldir") === "1") {
    await kaseImzaYaz(null);
    don("/crm/ayarlar", "silindi");
  }
  const dosya = fd.get("kase");
  const veri = dosya instanceof File ? Buffer.from(await dosya.arrayBuffer()) : null;
  if (!veri || !kaseUygun(veri)) don("/crm/ayarlar", "kase");
  await kaseImzaYaz(veri);
  don("/crm/ayarlar", "kaydedildi");
}

// ============ KULLANICILAR ============
/** Şifre burada girilmez: kullanıcı giriş sayfasındaki "Şifremi unuttum" ile kendisi belirler. */
export async function kullaniciEkle(fd: FormData) {
  await yetkiKontrol();
  const ad = s(fd, "ad").slice(0, 120), email = s(fd, "email").toLowerCase();
  if (!ad) don("/crm/ayarlar", "kullaniciad");
  if (!EPOSTA.test(email) || email.length > 255) don("/crm/ayarlar", "eposta");
  const eklenen = await db.insert(adminKullanicilar).values({ ad, email, sifreHash: SIFRESIZ }).onConflictDoNothing({ target: adminKullanicilar.email }).returning({ id: adminKullanicilar.id });
  don("/crm/ayarlar", eklenen.length ? "kullanicieklendi" : "kullanicivar");
}

/** Silinen kullanıcının açık oturumu da kapanır (auth.ts). */
export async function kullaniciSil(fd: FormData) {
  await yetkiKontrol();
  const id = no(fd, "id"), ben = (await auth())?.user?.email;
  if (!ben) throw new Error("Yetkisiz erişim");
  if (!id) don("/crm/ayarlar", "silindi");
  const [k] = await db.select({ email: adminKullanicilar.email }).from(adminKullanicilar).where(eq(adminKullanicilar.id, id));
  if (k?.email === ben) don("/crm/ayarlar", "kullanicikendi");
  await db.delete(adminKullanicilar).where(eq(adminKullanicilar.id, id));
  don("/crm/ayarlar", "silindi");
}

"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, gte, inArray, isNull } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { crmBildirimler, crmEvraklar, crmIsler, crmMutabakatlar } from "@/lib/db/schema";
import { crmAyarlari, yaziSablonuYaz } from "@/lib/crm/ayarlar";
import { ekstreGonder, type Gonderim, ihtarGonder, iptalBildir, odemeHatirlat, sertifikaMusteriyeGonder, yaziTestGonder } from "@/lib/crm/bildirim";
import { cariEkstresi, cariGetir, gecerliSertifikalar, gonderimOku, gunBasi, odemesiGecikenler, sertifikalar } from "@/lib/crm/gonderim";
import { bugun, epostaListesi, tarihGecerli, tarihYaz } from "@/lib/crm/hesap";
import { iptalAdaylari } from "@/lib/crm/iptal";
import { muhatap } from "@/lib/crm/veri";
import { bilinmeyenAlanlar, iptalDegerleri, odemeDegerleri, YAZILAR, yaziDoldur, type YaziKodu } from "@/lib/crm/yazilar";
import { yetkiKontrol } from "@/lib/crm/yetki";

function don(yol: string, kod: string): never {
  revalidatePath("/crm", "layout");
  redirect(`${yol}${yol.includes("?") ? "&" : "?"}m=${kod}&t=${Date.now()}`);
}
const s = (fd: FormData, ad: string) => String(fd.get(ad) ?? "").trim();
/** E-posta ekleri base64 ile üçte bir büyür; Resend'in sınırı 40 MB. */
const EK_SINIRI = 25 * 1024 * 1024;
const secilenIdler = (fd: FormData, on: string) => [...fd.keys()].filter((k) => k.startsWith(`${on}-`)).map((k) => Number(k.slice(on.length + 1))).filter((n) => Number.isInteger(n) && n > 0);

async function gonderimiAl(fd: FormData, geri: string): Promise<Gonderim> {
  const g = gonderimOku(fd, (await crmAyarlari()).denemeEposta);
  if (typeof g === "string") don(geri, g);
  return g;
}

// ============ SERTİFİKA ============
export async function sertifikaGonder(fd: FormData) {
  await yetkiKontrol();
  const cari = await cariGetir(Number(fd.get("cariId")));
  if (!cari) return;
  const geri = `/crm/gonder/sertifika/${cari.id}`;
  const g = await gonderimiAl(fd, geri);
  const idler = secilenIdler(fd, "evrak");
  const secilen = (await sertifikalar(eq(crmIsler.musteriId, cari.id))).filter((x) => idler.includes(x.evrakId));
  if (!secilen.length) don(geri, "sertifikasec");
  if (secilen.reduce((t, x) => t + x.boyut, 0) > EK_SINIRI) don(geri, "talepboyut");
  const ok = await sertifikaMusteriyeGonder(cari, secilen, g);
  if (!ok || g.deneme) don(geri, ok ? "denemegitti" : "gonderilemedi");
  don(`/crm/cariler/${cari.id}?sekme=isler`, "gonderildi");
}

/** Sertifikaları CRM dışında iletilmiş müşteriyi yapılacaklardan çıkarır. */
export async function sertifikaGonderildiSay(fd: FormData) {
  await yetkiKontrol();
  const id = Number(fd.get("cariId"));
  const liste = (await sertifikalar(eq(crmIsler.musteriId, id))).filter((x) => !x.epostaTarihi);
  if (liste.length) await db.update(crmEvraklar).set({ epostaTarihi: new Date() }).where(inArray(crmEvraklar.id, liste.map((x) => x.evrakId)));
  don(`/crm/cariler/${id}?sekme=isler`, "kaydedildi");
}

// ============ CARİ EKSTRE ============
export async function ekstreyiGonder(fd: FormData) {
  await yetkiKontrol();
  const cari = await cariGetir(Number(fd.get("cariId")));
  const bas = s(fd, "bas"), bit = s(fd, "bit");
  if (!cari || !tarihGecerli(bas) || !tarihGecerli(bit) || bas > bit) return;
  const geri = `/crm/gonder/ekstre/${cari.id}?bas=${bas}&bit=${bit}`;
  const g = await gonderimiAl(fd, geri);
  const ekstre = await cariEkstresi(cari.id, bas, bit);
  // Metindeki bakiye ile eki aynı olmalı: form açıkken cari değiştiyse gönderilmez.
  if (String(ekstre.bakiye) !== s(fd, "bakiye") || String(ekstre.satirlar.length) !== s(fd, "satir")) don(geri, "ekstredegisti");
  const gonderen = (await auth())?.user?.name?.slice(0, 160) ?? null;
  const [m] = await db.insert(crmMutabakatlar).values({ cariId: cari.id, token: randomBytes(24).toString("hex"), durum: g.deneme ? "deneme" : "gonderildi", ekstre, alici: g.alici, gonderen }).returning();
  if (!(await ekstreGonder(m, cari, g))) {
    await db.delete(crmMutabakatlar).where(eq(crmMutabakatlar.id, m.id));
    don(geri, "gonderilemedi");
  }
  don(g.deneme ? geri : `/crm/cariler/${cari.id}?sekme=cari`, g.deneme ? "denemegitti" : "ekstregitti");
}

export async function mutabakatIncelendi(fd: FormData) {
  await yetkiKontrol();
  const [m] = await db.update(crmMutabakatlar).set({ incelenme: new Date() }).where(and(eq(crmMutabakatlar.id, Number(fd.get("id"))), eq(crmMutabakatlar.durum, "degil"), isNull(crmMutabakatlar.incelenme))).returning({ cariId: crmMutabakatlar.cariId });
  if (m) don(`/crm/cariler/${m.cariId}?sekme=cari`, "kaydedildi");
}

// ============ ÖDEME HATIRLATMA VE İHTAR ============
/** Seçilen her firmaya kendi faturalarıyla ayrı e-posta gider. Aynı yazı aynı gün aynı firmaya ikinci kez gönderilmez. */
export async function odemeHatirlatmalariGonder(fd: FormData) {
  await yetkiKontrol();
  const kod = fd.get("yazi") === "ihtar" ? "ihtar" : "odeme", ihtar = kod === "ihtar";
  const geri = ihtar ? "/crm/odemeler?sekme=ihtar" : "/crm/odemeler";
  const konu = s(fd, "konu").slice(0, 200).replace(/\s+/g, " "), metin = s(fd, "metin").slice(0, 4000);
  if (!konu || !metin) don(geri, "epostametin");
  if (bilinmeyenAlanlar(kod, { konu, metin }).length) don(geri, "yazialan");
  const sonTarih = s(fd, "sonTarih");
  if (ihtar && (!tarihGecerli(sonTarih) || sonTarih <= bugun())) don(geri, "ihtartarih");
  const deneme = fd.get("deneme") === "1";
  const idler = deneme ? [Number(fd.get("onizlenen"))] : secilenIdler(fd, "cari");
  const liste = idler.length ? await odemesiGecikenler(idler) : [];
  if (!liste.length) don(geri, "odemesec");
  const { denemeEposta } = await crmAyarlari();
  const gidecek = liste.map((x) => ({ ...x, alici: epostaListesi(deneme ? denemeEposta : s(fd, `alici-${x.cari.id}`)) }));
  if (gidecek.some((x) => x.alici?.length !== 1)) don(geri, "odemealici");
  const bugunkuler = deneme ? [] : await db.select({ id: crmBildirimler.cariId }).from(crmBildirimler).where(and(eq(crmBildirimler.tur, kod), eq(crmBildirimler.kanal, "eposta"), eq(crmBildirimler.basarili, true), gte(crmBildirimler.olusturulma, gunBasi(bugun()))));
  const kalan = gidecek.filter((x) => !bugunkuler.some((b) => b.id === x.cari.id));
  if (!kalan.length) don(geri, "odemebugun");
  const belgeler = ihtar ? await gecerliSertifikalar(kalan.map((x) => x.cari.id)) : null;
  let giden = 0;
  for (const [i, x] of kalan.entries()) {
    // Resend saniyede iki isteğe izin verir.
    if (i) await new Promise((r) => setTimeout(r, 600));
    const m = await muhatap(x.cari);
    const y = yaziDoldur({ konu, metin }, { ...odemeDegerleri(x.faturalar, x.cari.unvan, m.yetkili), ...(ihtar && { sonTarih: tarihYaz(sonTarih) }) }, Boolean(m.danisman));
    const g = { alici: x.alici![0], cc: [], ...y, deneme };
    if (await (belgeler ? ihtarGonder(x.cari, x.faturalar, sonTarih, belgeler.get(x.cari.id) ?? [], g) : odemeHatirlat(x.cari, x.faturalar, g))) giden++;
  }
  don(geri, !giden ? "gonderilemedi" : giden < kalan.length ? "odemekismi" : deneme ? "denemegitti" : ihtar ? "ihtargitti" : "odemegitti");
}

// ============ SERTİFİKA İPTALİ ============
/** Seçilen firmalara ayrı ayrı gider; liste gönderim anında yeniden okunur. Aynı gün ikinci kez gönderilmez. */
export async function iptalBildirimleriGonder(fd: FormData) {
  await yetkiKontrol();
  const geri = "/crm/iptaller";
  const konu = s(fd, "konu").slice(0, 200).replace(/\s+/g, " "), metin = s(fd, "metin").slice(0, 4000);
  if (!konu || !metin) don(geri, "epostametin");
  if (bilinmeyenAlanlar("iptal", { konu, metin }).length) don(geri, "yazialan");
  const deneme = fd.get("deneme") === "1";
  const idler = deneme ? [Number(fd.get("onizlenen"))] : secilenIdler(fd, "cari");
  const liste = (await iptalAdaylari()).filter((x) => idler.includes(x.cari.id));
  if (!liste.length) don(geri, "odemesec");
  const { denemeEposta } = await crmAyarlari();
  const gidecek = liste.map((x) => ({ ...x, alici: epostaListesi(deneme ? denemeEposta : s(fd, `alici-${x.cari.id}`)) }));
  if (gidecek.some((x) => x.alici?.length !== 1)) don(geri, "odemealici");
  const kalan = gidecek.filter((x) => deneme || !x.son || x.son.olusturulma < gunBasi(bugun()));
  if (!kalan.length) don(geri, "iptalbugun");
  let giden = 0;
  for (const [i, x] of kalan.entries()) {
    // Resend saniyede iki isteğe izin verir.
    if (i) await new Promise((r) => setTimeout(r, 600));
    const m = await muhatap(x.cari);
    const y = yaziDoldur({ konu, metin }, iptalDegerleri(x.belgeler, x.cari.unvan, m.yetkili, bugun()), Boolean(m.danisman));
    if (await iptalBildir(x.cari, x.belgeler, { alici: x.alici![0], cc: [], ...y, deneme })) giden++;
  }
  don(geri, !giden ? "gonderilemedi" : giden < kalan.length ? "odemekismi" : deneme ? "denemegitti" : "iptalgitti");
}

// ============ E-POSTA YAZILARI ============
export async function yaziKaydet(fd: FormData) {
  await yetkiKontrol();
  const kod = s(fd, "kod");
  if (!Object.hasOwn(YAZILAR, kod)) return;
  const k = kod as YaziKodu, geri = "/crm/ayarlar";
  if (fd.get("varsayilan") === "1") {
    await yaziSablonuYaz(k, null);
    don(geri, "yazivarsayilan");
  }
  const y = { konu: s(fd, "konu").slice(0, 200).replace(/\s+/g, " "), metin: s(fd, "metin").slice(0, 4000) };
  if (!y.konu || !y.metin) don(geri, "epostametin");
  if (bilinmeyenAlanlar(k, y).length) don(geri, "yazialan");
  if (fd.get("deneme") === "1") don(geri, (await yaziTestGonder(k, y, (await crmAyarlari()).denemeEposta)) ? "testgitti" : "gonderilemedi");
  await yaziSablonuYaz(k, y);
  don(geri, "kaydedildi");
}

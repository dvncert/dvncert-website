"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmBildirimler, crmCariler, crmFaturalar } from "@/lib/db/schema";
import { waSablonuYaz } from "@/lib/crm/ayarlar";
import { cariGetir, odemesiGecikenler } from "@/lib/crm/gonderim";
import { teklifiGonderildiYap } from "@/lib/crm/gozetim";
import { bugun } from "@/lib/crm/hesap";
import { beklenenEvraklar, teklifGetir } from "@/lib/crm/teklif-veri";
import { WA_YAZILAR, waBilinmeyenAlanlar, type WaKodu, waNumara, waYaz } from "@/lib/crm/whatsapp";
import { yetkiKontrol } from "@/lib/crm/yetki";

type Cari = typeof crmCariler.$inferSelect;

function don(yol: string, kod: string): never {
  revalidatePath("/crm", "layout");
  redirect(`${yol}${yol.includes("?") ? "&" : "?"}m=${kod}&t=${Date.now()}`);
}
const s = (fd: FormData, ad: string) => String(fd.get(ad) ?? "").trim();

/** Gönderim geçmişine yazar; numara, yazışılan kişinin (danışman varsa danışmanın) kartında saklanır. */
async function kaydet(cari: Cari, tur: string, numara: string, konu: string, teklifId: number | null = null) {
  const whatsapp = waYaz(numara);
  await db.insert(crmBildirimler).values({ tur, kanal: "whatsapp", cariId: cari.id, teklifId, alici: `WhatsApp ${whatsapp}`, konu, basarili: true });
  await db.update(crmCariler).set({ whatsapp }).where(eq(crmCariler.id, cari.danismanId ?? cari.id));
}

/** WhatsApp açılırken çalışır: müşteri bağlantısı etkinleşir, gözetim teklifiyse gözetimler bildirildi olur. */
export async function teklifWhatsApp(fd: FormData) {
  await yetkiKontrol();
  const k = await teklifGetir(Number(fd.get("id")));
  if (!k || !["taslak", "gonderildi"].includes(k.t.durum)) return;
  const geri = `/crm/teklifler/${k.t.id}`, numara = waNumara(s(fd, "telefon"));
  if (!numara) don(geri, "wanumara");
  if (k.t.gecerlilik < bugun()) don(geri, "teklifsure");
  await teklifiGonderildiYap(k.t);
  await kaydet(k.musteri, "teklif", numara, `${k.t.no} WhatsApp ${fd.get("hatirlatma") ? "hatırlatması" : "mesajı"}`, k.t.id);
  don(k.t.tur === "gozetim" ? "/crm/gozetimler" : geri, "wateklif");
}

export async function evrakWhatsApp(fd: FormData) {
  await yetkiKontrol();
  const k = await teklifGetir(Number(fd.get("id")));
  if (!k) return;
  const geri = `/crm/teklifler/${k.t.id}`, numara = waNumara(s(fd, "telefon"));
  if (!numara) don(geri, "wanumara");
  if (!(await beklenenEvraklar(k.t)).length) don(geri, "evrakyok");
  await kaydet(k.musteri, "teklif", numara, `${k.t.no} WhatsApp evrak talebi`, k.t.id);
  don(geri, "wakayit");
}

export async function faturaWhatsApp(fd: FormData) {
  await yetkiKontrol();
  const geri = s(fd, "geri"), yol = /^\/crm\/(faturalar|cariler)\/\d+(\?sekme=faturalar)?$/.test(geri) ? geri : "/crm/faturalar";
  const numara = waNumara(s(fd, "telefon"));
  if (!numara) don(yol, "wanumara");
  const [x] = await db
    .select({ f: crmFaturalar, cari: crmCariler })
    .from(crmFaturalar)
    .innerJoin(crmCariler, eq(crmCariler.parasutId, crmFaturalar.parasutCariId))
    .where(and(eq(crmFaturalar.parasutId, s(fd, "parasutId")), isNotNull(crmFaturalar.evrakId)));
  if (!x) return;
  await kaydet(x.cari, "efatura", numara, `Fatura ${x.f.no ?? ""} WhatsApp mesajı`);
  await db.update(crmFaturalar).set({ epostaTarihi: new Date(), epostaAlici: `WhatsApp ${waYaz(numara)}` }).where(eq(crmFaturalar.parasutId, x.f.parasutId));
  don(yol, "wakayit");
}

export async function odemeWhatsApp(fd: FormData) {
  await yetkiKontrol();
  const geri = "/crm/odemeler", cari = await cariGetir(Number(fd.get("cariId"))), numara = waNumara(s(fd, "telefon"));
  if (!cari) return;
  if (!numara) don(geri, "wanumara");
  if (!(await odemesiGecikenler([cari.id])).length) don(geri, "odemesec");
  await kaydet(cari, "odeme", numara, "Ödeme hatırlatması WhatsApp mesajı");
  don(geri, "wakayit");
}

/** Ayarlar'daki mesaj metni. */
export async function waYaziKaydet(fd: FormData) {
  await yetkiKontrol();
  const kod = s(fd, "kod"), geri = "/crm/ayarlar";
  if (!Object.hasOwn(WA_YAZILAR, kod)) return;
  const k = kod as WaKodu;
  if (fd.get("varsayilan") === "1") {
    await waSablonuYaz(k, null);
    don(geri, "yazivarsayilan");
  }
  const metin = s(fd, "metin").replace(/\r\n/g, "\n").slice(0, 2000);
  if (!metin) don(geri, "wametin");
  if (waBilinmeyenAlanlar(k, metin).length) don(geri, "yazialan");
  await waSablonuYaz(k, metin);
  don(geri, "kaydedildi");
}

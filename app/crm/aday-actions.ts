"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { and, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmAdaylar, crmCariler } from "@/lib/db/schema";
import { adayAyarlari, adayAyarYaz, ajanHazir, retVar } from "@/lib/crm/aday";
import { adayCalistir } from "@/lib/crm/aday-arastirma";
import { yetkiKontrol } from "@/lib/crm/yetki";

const YOL = "/crm/adaylar";
function don(kod: string, yol = YOL): never {
  revalidatePath("/crm", "layout");
  redirect(`${yol}${yol.includes("?") ? "&" : "?"}m=${kod}&t=${Date.now()}`);
}
const kimlik = (fd: FormData) => {
  const n = Number(fd.get("id"));
  if (!Number.isInteger(n) || n <= 0) throw new Error("Geçersiz kayıt");
  return n;
};

/** Zamanlanmış çalışmayı beklemeden araştırır; iş, yanıt döndükten sonra arka planda sürer. */
export async function adayArastir() {
  await yetkiKontrol();
  if (!ajanHazir((await adayAyarlari()).yontem)) don("ajananahtar");
  const bitis = Date.now() + 280_000;
  after(() => adayCalistir(bitis, true));
  don("ajanbasladi");
}

/** Gmail'de gönderilen tanıtım yazısının kaydı. Gönderimi kullanıcı yapar. */
export async function adayYazildi(fd: FormData) {
  await yetkiKontrol();
  const id = kimlik(fd), alici = String(fd.get("alici") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(alici)) don("eposta");
  if (fd.get("iys") !== "1") don("adayiys");
  if (await retVar(alici)) don("adayret");
  await db.update(crmAdaylar).set({ durum: "yazildi", yazilmaTarihi: new Date(), yazilanAdres: alici, guncellenme: new Date() }).where(and(eq(crmAdaylar.id, id), inArray(crmAdaylar.durum, ["yeni", "yazildi"])));
  don("adayyazildi");
}

export async function adayDurum(fd: FormData) {
  await yetkiKontrol();
  const id = kimlik(fd), durum = String(fd.get("durum"));
  if (!["ilgilendi", "reddetti", "gecildi", "yeni"].includes(durum)) throw new Error("Geçersiz durum");
  // Ret bildirimi geri alınmaz; "yeni" yalnızca geçilen firmayı listeye döndürür.
  await db.update(crmAdaylar).set({ durum, elemeNedeni: durum === "gecildi" ? "Listeden siz çıkardınız" : null, guncellenme: new Date() })
    .where(and(eq(crmAdaylar.id, id), durum === "yeni" ? eq(crmAdaylar.durum, "gecildi") : inArray(crmAdaylar.durum, ["yeni", "yazildi", "ilgilendi"])));
  don("kaydedildi");
}

/** Firmayı müşteri kartına çevirir. */
export async function adayMusteri(fd: FormData) {
  await yetkiKontrol();
  const id = kimlik(fd);
  const cariId = await db.transaction(async (tx) => {
    const [a] = await tx.select().from(crmAdaylar).where(and(eq(crmAdaylar.id, id), ne(crmAdaylar.durum, "reddetti"))).for("update");
    if (!a) throw new Error("Kayıt bulunamadı");
    if (a.cariId) return a.cariId;
    const [c] = await tx.insert(crmCariler).values({ tip: "musteri", unvan: a.unvan, adres: a.adres, email: a.email, telefon: a.telefon?.slice(0, 40), notlar: `Firma araştırmasından eklendi. ${a.web}` }).returning({ id: crmCariler.id });
    await tx.update(crmAdaylar).set({ durum: "musteri", cariId: c.id, guncellenme: new Date() }).where(eq(crmAdaylar.id, id));
    return c.id;
  });
  don("kaydedildi", `/crm/cariler/${cariId}`);
}

export async function adayAyarKaydet(fd: FormData) {
  await yetkiKontrol();
  const liste = (ad: string) => [...new Set(String(fd.get(ad) ?? "").split(/[\n,;]+/).map((x) => x.trim().slice(0, 80)).filter(Boolean))].slice(0, 60);
  const sayi = (ad: string, ust: number) => {
    const n = Number(fd.get(ad));
    return Number.isInteger(n) && n >= 1 && n <= ust ? n : null;
  };
  const gunluk = sayi("gunluk", 500), sinir = sayi("sinir", 100), sektorler = liste("sektorler"), iller = liste("iller");
  if (!gunluk || !sinir || !sektorler.length || !iller.length) don("adayayar", "/crm/ayarlar");
  await adayAyarYaz({ acik: fd.get("acik") === "1", yontem: fd.get("yontem") === "ajan" ? "ajan" : "tarama", gunluk, sinir, sektorler, iller });
  don("kaydedildi", "/crm/ayarlar");
}

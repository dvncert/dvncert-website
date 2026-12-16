import "server-only";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { siteAyarlari } from "@/lib/db/schema";
import { siteConfig } from "@/lib/site-config";
import type { Banka } from "./banka";
import { WA_YAZILAR, type WaKodu } from "./whatsapp";
import { type Yazi, YAZILAR, type YaziKodu } from "./yazilar";

const ANAHTARLAR = ["crm.ekipEposta", "crm.muhasebeEposta", "crm.denemeEposta", "crm.unvan", "crm.banka", "crm.iban"];

export type CrmAyarlari = { ekipEposta: string; muhasebeEposta: string; denemeEposta: string; } & Banka;

export async function crmAyarlari(): Promise<CrmAyarlari> {
  const satirlar = await db.select().from(siteAyarlari).where(inArray(siteAyarlari.anahtar, ANAHTARLAR));
  const h = new Map(satirlar.map((r) => [r.anahtar, r.deger]));
  const varsayilan = process.env.ILETISIM_ALICI || siteConfig.email;
  const ekipEposta = h.get("crm.ekipEposta") || varsayilan;
  return {
    ekipEposta,
    denemeEposta: h.get("crm.denemeEposta") || ekipEposta,
    muhasebeEposta: h.get("crm.muhasebeEposta") || varsayilan,
    unvan: h.get("crm.unvan") || siteConfig.ticariUnvan,
    banka: h.get("crm.banka") ?? "",
    iban: h.get("crm.iban") ?? "",
  };
}

/** Yalnızca verilen ayarları yazar; Ayarlar'daki her kart kendi alanlarını kaydeder. */
export async function crmAyarYaz(a: Partial<CrmAyarlari>): Promise<void> {
  for (const [ad, v] of Object.entries(a)) {
    const anahtar = `crm.${ad}`, deger = v;
    await db
      .insert(siteAyarlari)
      .values({ anahtar, deger })
      .onConflictDoUpdate({ target: siteAyarlari.anahtar, set: { deger, guncellenme: new Date() } });
  }
}

/** E-posta yazısı: Ayarlar'da değiştirilmişse o, değilse varsayılan. */
export async function yaziSablonu(kod: YaziKodu): Promise<Yazi & { degisti: boolean }> {
  const { konu, metin } = YAZILAR[kod];
  const [r] = await db.select({ deger: siteAyarlari.deger }).from(siteAyarlari).where(eq(siteAyarlari.anahtar, `crm.yazi.${kod}`));
  return r?.deger ? { ...(JSON.parse(r.deger) as Yazi), degisti: true } : { konu, metin, degisti: false };
}

/** null: varsayılan yazıya döner. */
export async function yaziSablonuYaz(kod: YaziKodu, y: Yazi | null): Promise<void> {
  const anahtar = `crm.yazi.${kod}`;
  if (!y) return void (await db.delete(siteAyarlari).where(eq(siteAyarlari.anahtar, anahtar)));
  const deger = JSON.stringify({ konu: y.konu, metin: y.metin });
  await db.insert(siteAyarlari).values({ anahtar, deger }).onConflictDoUpdate({ target: siteAyarlari.anahtar, set: { deger, guncellenme: new Date() } });
}

/** WhatsApp mesajı: Ayarlar'da değiştirilmişse o, değilse varsayılan. */
export async function waSablonu(kod: WaKodu): Promise<{ metin: string; degisti: boolean }> {
  const [r] = await db.select({ deger: siteAyarlari.deger }).from(siteAyarlari).where(eq(siteAyarlari.anahtar, `crm.wa.${kod}`));
  return r?.deger ? { metin: r.deger, degisti: true } : { metin: WA_YAZILAR[kod].metin, degisti: false };
}
/** null: varsayılan metne döner. */
export async function waSablonuYaz(kod: WaKodu, metin: string | null): Promise<void> {
  const anahtar = `crm.wa.${kod}`;
  if (metin === null) return void (await db.delete(siteAyarlari).where(eq(siteAyarlari.anahtar, anahtar)));
  await db.insert(siteAyarlari).values({ anahtar, deger: metin }).onConflictDoUpdate({ target: siteAyarlari.anahtar, set: { deger: metin, guncellenme: new Date() } });
}

import "server-only";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { siteAyarlari } from "@/lib/db/schema";
import { siteConfig } from "@/lib/site-config";
import { type Yazi, YAZILAR, type YaziKodu } from "./yazilar";

const ANAHTARLAR = ["crm.ekipEposta", "crm.muhasebeEposta", "crm.otomatikGonderim"];

export type CrmAyarlari = { ekipEposta: string; muhasebeEposta: string; otomatikGonderim: boolean };

export async function crmAyarlari(): Promise<CrmAyarlari> {
  const satirlar = await db.select().from(siteAyarlari).where(inArray(siteAyarlari.anahtar, ANAHTARLAR));
  const h = new Map(satirlar.map((r) => [r.anahtar, r.deger]));
  const varsayilan = process.env.ILETISIM_ALICI || siteConfig.email;
  return {
    ekipEposta: h.get("crm.ekipEposta") || varsayilan,
    muhasebeEposta: h.get("crm.muhasebeEposta") || varsayilan,
    otomatikGonderim: h.get("crm.otomatikGonderim") === "1",
  };
}

export async function crmAyarYaz(a: CrmAyarlari): Promise<void> {
  const degerler: [string, string][] = [
    ["crm.ekipEposta", a.ekipEposta],
    ["crm.muhasebeEposta", a.muhasebeEposta],
    ["crm.otomatikGonderim", a.otomatikGonderim ? "1" : "0"],
  ];
  for (const [anahtar, deger] of degerler) {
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

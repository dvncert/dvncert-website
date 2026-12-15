import "server-only";
import { and, asc, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/lib/db";
import { crmCariHareketleri as h, crmCariler, crmEvraklar, crmGozetimler, crmIsler } from "@/lib/db/schema";
import { BORC_TURLERI, dbKurus, kdvHesapla, kurusDb } from "./hesap";

const bakiyeSql = sql<string>`coalesce(sum(case when ${inArray(h.tur, BORC_TURLERI)} then ${h.toplam} else -${h.toplam} end), 0)`;

/** Cari id → bakiye (kuruş). */
export async function bakiyeler(): Promise<Map<number, number>> {
  const r = await db.select({ id: h.cariId, b: bakiyeSql }).from(h).groupBy(h.cariId);
  return new Map(r.map((x) => [x.id, dbKurus(x.b)]));
}

export const musteri = alias(crmCariler, "musteri");
export const tedarikci = alias(crmCariler, "tedarikci");

export function isListesi(kosul?: SQL) {
  return db
    .select({ is: crmIsler, musteri: musteri.unvan, tedarikci: tedarikci.unvan })
    .from(crmIsler)
    .innerJoin(musteri, eq(crmIsler.musteriId, musteri.id))
    .leftJoin(tedarikci, eq(crmIsler.tedarikciId, tedarikci.id))
    .where(kosul)
    .orderBy(desc(crmIsler.id));
}

/** Gözetimler; iptal edilen işlerinkiler hariç. */
export function gozetimListesi(kosul?: SQL) {
  return db
    .select({ g: crmGozetimler, is: crmIsler, musteri })
    .from(crmGozetimler)
    .innerJoin(crmIsler, eq(crmGozetimler.isId, crmIsler.id))
    .innerJoin(musteri, eq(crmIsler.musteriId, musteri.id))
    .where(and(eq(crmIsler.durum, "belgelendi"), kosul))
    .orderBy(asc(crmGozetimler.planlananTarih));
}

export function evrakListesi(cariId: number) {
  return db
    .select()
    .from(crmEvraklar)
    .where(and(eq(crmEvraklar.cariId, cariId), eq(crmEvraklar.tamam, true)))
    .orderBy(desc(crmEvraklar.id));
}

/**
 * Bir işin ya da gözetimin satış/alış kayıtlarını cariye işler. Kaynak anahtarı
 * benzersizdir: tekrar çağrılırsa mevcut kayıt güncellenir, tutar 0 ise silinir.
 */
export async function cariyeIsle(p: {
  kaynak: string;
  isId: number;
  musteriId: number;
  tedarikciId: number | null;
  tarih: string;
  aciklama: string;
  satis: number;
  alis: number;
  alisFaturali: boolean;
  kdvOrani: number;
}) {
  const kayitlar = [
    { tur: "satis", cariId: p.musteriId as number | null, t: kdvHesapla(p.satis, p.kdvOrani) },
    { tur: "alis", cariId: p.tedarikciId, t: kdvHesapla(p.alis, p.alisFaturali ? p.kdvOrani : 0) },
  ];
  await db.transaction(async (tx) => {
    for (const k of kayitlar) {
      const kaynak = `${p.kaynak}:${k.tur}`;
      if (!k.cariId || k.t.toplam === 0) {
        await tx.delete(h).where(eq(h.kaynak, kaynak));
        continue;
      }
      const deger = {
        cariId: k.cariId,
        isId: p.isId,
        tur: k.tur,
        tarih: p.tarih,
        aciklama: p.aciklama + (k.tur === "alis" && !p.alisFaturali ? " (faturasız)" : ""),
        matrah: kurusDb(k.t.matrah),
        kdv: kurusDb(k.t.kdv),
        toplam: kurusDb(k.t.toplam),
      };
      await tx.insert(h).values({ ...deger, kaynak }).onConflictDoUpdate({ target: h.kaynak, set: deger });
    }
  });
}

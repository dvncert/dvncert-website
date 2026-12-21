/**
 * Üst navigasyon şeridine admin panelinden eklenen ek menü öğeleri.
 * Aktif olanları sıraya göre döndürür. Hata olursa boş dizi.
 */

import { asc, eq } from "drizzle-orm";
import { db } from "./db";
import { onbellekli } from "./onbellek";
import { ekstraMenuOgeleri } from "./db/schema";

export type EkstraMenuOgesi = {
  id: number;
  baslik: string;
  href: string;
  yeniSekme: boolean;
};

/** Admin kaydedince updateTag("ust-menu") ile temizlenir. */
export const ekstraMenuOgeleriGetir = onbellekli<EkstraMenuOgesi[]>("ekstraMenuOgeleriGetir", ["ust-menu"], () =>
  db
    .select({
      id: ekstraMenuOgeleri.id,
      baslik: ekstraMenuOgeleri.baslik,
      href: ekstraMenuOgeleri.href,
      yeniSekme: ekstraMenuOgeleri.yeniSekme,
    })
    .from(ekstraMenuOgeleri)
    .where(eq(ekstraMenuOgeleri.aktif, true))
    .orderBy(asc(ekstraMenuOgeleri.sira), asc(ekstraMenuOgeleri.id)), () => []);

import "server-only";
import { and, desc, eq, gt, inArray, lte, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmBildirimler, crmCariHareketleri, crmGozetimler, crmIsler } from "@/lib/db/schema";
import { dogrudanTedarikci, gozetimTeklifleri } from "./gozetim";
import type { Cari } from "./gonderim";
import { bugun, gunEkle } from "./hesap";
import { ASKI_KALKTI } from "./teklif";
import { gozetimListesi } from "./veri";
import type { IptalBelgesi } from "./yazilar";

/** Geçerlilik sonundan kaç gün sonra firma iptal listesine girer. */
export const IPTAL_GUNU = 2;

export type IptalAdayi = {
  cari: Cari;
  belgeler: IptalBelgesi[];
  /** Gözetim yazısının son gönderimi; hiç gitmediyse null. */
  yazi: Date | null;
  /** Bütün belgeler için gönderilmiş son iptal bildirimi; eksik belge varsa null. */
  son: typeof crmBildirimler.$inferSelect | null;
  /** Göndermeden önce bakılması gerekenler. */
  uyarilar: string[];
};

/** Süresi dolduğu hâlde o dönemin gözetimi ya da yenilemesi tamamlanmamış belgeler, firma başına. Takipten çıkarılanlar yer almaz. */
export async function iptalAdaylari(gun = bugun()): Promise<IptalAdayi[]> {
  const [liste, yazilar] = await Promise.all([gozetimListesi(and(ne(crmGozetimler.durum, "tamamlandi"), lte(crmIsler.gecerlilikTarihi, gunEkle(gun, -IPTAL_GUNU)))), gozetimTeklifleri()]);
  const firmalar = new Map<number, { cari: Cari; satirlar: typeof liste }>();
  const gorulen = new Set<number>();
  for (const x of liste) {
    if (gorulen.has(x.is.id)) continue;
    gorulen.add(x.is.id);
    // İşlemi yapılmış, yalnızca kayıttaki bitiş tarihi ilerletilmemiş belge iptal edilmez.
    if (x.g.planlananTarih > x.is.gecerlilikTarihi! || dogrudanTedarikci(x.is)) continue;
    const f = firmalar.get(x.musteri.id) ?? { cari: x.musteri, satirlar: [] };
    f.satirlar.push(x);
    firmalar.set(x.musteri.id, f);
  }
  if (!firmalar.size) return [];
  const isler = [...firmalar.values()].flatMap((f) => f.satirlar.map((x) => x.is.id));
  const ilkYazi = [...firmalar.values()].flatMap((f) => f.satirlar.flatMap((x) => x.g.bildirimTarihi ?? [])).sort((a, b) => a.getTime() - b.getTime())[0];
  const [gidenler, tahsilatlar] = await Promise.all([
    db.select().from(crmBildirimler).where(and(eq(crmBildirimler.tur, "iptal"), eq(crmBildirimler.basarili, true), inArray(crmBildirimler.isId, isler))).orderBy(desc(crmBildirimler.id)),
    ilkYazi ? db.select({ cariId: crmCariHareketleri.cariId, isId: crmCariHareketleri.isId, tarih: crmCariHareketleri.olusturulma }).from(crmCariHareketleri).where(and(eq(crmCariHareketleri.tur, "tahsilat"), gt(crmCariHareketleri.olusturulma, ilkYazi), or(inArray(crmCariHareketleri.cariId, [...firmalar.values()].flatMap((f) => [f.cari.id, f.cari.danismanId ?? f.cari.id])), inArray(crmCariHareketleri.isId, isler)))) : [],
  ]);
  return [...firmalar.values()].map(({ cari, satirlar }) => {
    const yazi = satirlar.flatMap((x) => x.g.bildirimTarihi ?? []).sort((a, b) => b.getTime() - a.getTime())[0] ?? null;
    // Belge sonradan yenilenip yeniden dolarsa önceki dönemin bildirimi sayılmaz.
    const giden = satirlar.map((x) => gidenler.find((b) => b.isId === x.is.id && b.olusturulma > new Date(`${x.is.gecerlilikTarihi}T00:00:00+03:00`)));
    const durumlar = satirlar.map((x) => (x.g.durum === "onaylandi" ? "onaylandi" : yazilar.get(x.g.id)?.durum));
    return {
      cari, yazi, son: giden.every(Boolean) ? giden[0]! : null,
      belgeler: satirlar.map(({ is }) => ({ isId: is.id, standart: is.standart, akreditasyon: is.akreditasyon, belgeNo: is.belgeNo, bitis: is.gecerlilikTarihi! })),
      uyarilar: [
        durumlar.some((d) => ["onaylandi", "evrak", "inceleme"].includes(d ?? "")) && "Müşteri gözetimi onayladı, işlemi sürüyor",
        yazi && tahsilatlar.some((h) => h.tarih > yazi && (h.cariId === cari.id || h.cariId === cari.danismanId || satirlar.some((x) => x.is.id === h.isId))) && "Yazıdan sonra tahsilat girilmiş",
        yazi && yazi < ASKI_KALKTI && "Gözetim yazısında üç ay askı süresi tanındı",
        !yazi && "Gözetim yazısı gönderilmemiş",
      ].filter((u): u is string => Boolean(u)),
    };
  }).sort((a, b) => a.belgeler[0].bitis.localeCompare(b.belgeler[0].bitis));
}

export const bekleyenIptal = async () => (await iptalAdaylari()).filter((x) => !x.son).length;

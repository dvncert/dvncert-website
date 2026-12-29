import "server-only";
import { eq } from "drizzle-orm";
import { crmGozetimler } from "@/lib/db/schema";
import { dogrudanTedarikci, teklifGozetimleri } from "./gozetim";
import { teklifGetir } from "./teklif-veri";
import { gozetimListesi } from "./veri";

/** İş emri açılabilecek gözetimler: müşterinin onayladığı, henüz tamamlanmamış olanlar. Yazısı olmayan (telefonla onaylanan) gözetim tek başına açılır. */
export async function isEmriKaydi(teklif: unknown, gozetim: unknown) {
  const teklifId = Number(teklif), gozetimId = Number(gozetim);
  const gecerli = (n: number) => Number.isInteger(n) && n > 0 && n < 2 ** 31;
  let liste: Awaited<ReturnType<typeof gozetimListesi>> = [];
  if (gecerli(teklifId)) {
    const k = await teklifGetir(teklifId);
    if (k?.t.tur !== "gozetim" || k.t.durum !== "onaylandi" || k.t.islenme) return null;
    liste = await teklifGozetimleri(k.t.kalemler);
  } else if (gecerli(gozetimId)) liste = await gozetimListesi(eq(crmGozetimler.id, gozetimId));
  const satirlar = liste.filter(({ g, is }) => g.durum === "onaylandi" && !dogrudanTedarikci(is));
  if (!satirlar.length) return null;
  const teklifli = gecerli(teklifId);
  return {
    satirlar, musteri: satirlar[0].musteri, teklifId: teklifli ? teklifId : null,
    yol: teklifli ? `/crm/is-emri?teklif=${teklifId}` : `/crm/is-emri?gozetim=${gozetimId}`,
    geri: teklifli ? `/crm/teklifler/${teklifId}` : `/crm/isler/${satirlar[0].is.id}?sekme=gozetim`,
  };
}

/** Standartlar tedarikçiye göre ayrılır; bir tedarikçinin e-postasına yalnızca kendi grubu girer. */
export function tedarikciyeAyir<T extends { tedarikciId: number }>(isler: T[]): Map<number, T[]> {
  const gruplar = new Map<number, T[]>();
  for (const x of isler) gruplar.set(x.tedarikciId, [...(gruplar.get(x.tedarikciId) ?? []), x]);
  return gruplar;
}

/** Formdaki "alici-{tedarikçi}" gibi alanlardan tek tedarikçinin gönderim formu. */
export function tedarikciFormu(fd: FormData, tedarikciId: number): FormData {
  const y = new FormData();
  if (fd.get("deneme") === "1") y.set("deneme", "1");
  for (const ad of ["alici", "cc", "konu", "metin"]) y.set(ad, String(fd.get(`${ad}-${tedarikciId}`) ?? ""));
  return y;
}

/** Aynı adres iki tedarikçinin e-postasında (alıcı ya da CC) yer alıyorsa birbirlerinin işini görürler. */
export function ortakAdres(gonderimler: { alici: string; cc: string[] }[]): boolean {
  const adresler = gonderimler.flatMap((g) => [...new Set([g.alici, ...g.cc].map((a) => a.toLowerCase()))]);
  return new Set(adresler).size !== adresler.length;
}

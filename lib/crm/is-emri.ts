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

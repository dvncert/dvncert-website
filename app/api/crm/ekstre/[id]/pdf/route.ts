import { auth } from "@/auth";
import { ekstrePdf, ekstrePdfAdi } from "@/lib/crm/ekstre-pdf";
import { cariEkstresi, cariGetir } from "@/lib/crm/gonderim";
import { tarihGecerli } from "@/lib/crm/hesap";
import { pdfYaniti } from "@/lib/crm/teklif-pdf";

/** Gönderilmeden önceki ekstre. Yalnızca ekip oturumuyla. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const p = new URL(req.url).searchParams, bas = p.get("bas") ?? "", bit = p.get("bit") ?? "";
  const cari = (await auth())?.user && tarihGecerli(bas) && tarihGecerli(bit) ? await cariGetir(Number((await params).id)) : null;
  if (!cari) return new Response("Bulunamadı", { status: 404 });
  const e = await cariEkstresi(cari.id, bas, bit);
  return pdfYaniti(await ekstrePdf(e, cari), ekstrePdfAdi(e), false);
}

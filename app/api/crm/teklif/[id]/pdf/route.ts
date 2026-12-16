import { auth } from "@/auth";
import { pdfYaniti, teklifPdf, teklifPdfAdi } from "@/lib/crm/teklif-pdf";
import { teklifGetir } from "@/lib/crm/teklif-veri";

/** Teklif PDF'i. Yalnızca ekip oturumuyla. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const k = (await auth())?.user ? await teklifGetir(Number((await params).id)) : null;
  if (!k) return new Response("Bulunamadı", { status: 404 });
  return pdfYaniti(await teklifPdf(k.t, k.musteri), teklifPdfAdi(k.t), new URL(req.url).searchParams.has("indir"));
}

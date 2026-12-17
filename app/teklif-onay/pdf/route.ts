import { pdfYaniti, teklifPdf, teklifPdfAdi } from "@/lib/crm/teklif-pdf";
import { belgeGosterimi } from "@/lib/crm/gozetim-deneme";

/** Müşterinin kendi teklifi; bağlantıyı açınca alınan çerezle. */
export async function GET(req: Request) {
  const k = await belgeGosterimi();
  const belge = new URL(req.url).searchParams.get("belge");
  if (!k || (belge !== null && belge !== String(k.t.id)) || (!k.deneme && k.t.durum === "taslak")) return new Response("Bulunamadı", { status: 404 });
  return pdfYaniti(await teklifPdf(k.t, k.musteri), teklifPdfAdi(k.t), true);
}

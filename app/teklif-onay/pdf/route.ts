import { pdfYaniti, teklifPdf, teklifPdfAdi } from "@/lib/crm/teklif-pdf";
import { cerezTeklifi } from "@/lib/crm/teklif-veri";

/** Müşterinin kendi teklifi; bağlantıyı açınca alınan çerezle. */
export async function GET() {
  const k = await cerezTeklifi();
  if (!k || k.t.durum === "taslak") return new Response("Bulunamadı", { status: 404 });
  return pdfYaniti(await teklifPdf(k.t, k.musteri), teklifPdfAdi(k.t), true);
}

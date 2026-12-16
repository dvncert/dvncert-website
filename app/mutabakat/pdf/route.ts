import { ekstrePdf, ekstrePdfAdi } from "@/lib/crm/ekstre-pdf";
import { cerezMutabakati } from "@/lib/crm/gonderim";
import { pdfYaniti } from "@/lib/crm/teklif-pdf";

/** Karşı tarafın kendi ekstresi; bağlantıyı açınca alınan çerezle. */
export async function GET() {
  const k = await cerezMutabakati();
  if (!k) return new Response("Bulunamadı", { status: 404 });
  return pdfYaniti(await ekstrePdf(k.m.ekstre, k.cari, k.m), ekstrePdfAdi(k.m.ekstre), true);
}

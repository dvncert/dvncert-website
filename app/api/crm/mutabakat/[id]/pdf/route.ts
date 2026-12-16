import { auth } from "@/auth";
import { ekstrePdf, ekstrePdfAdi } from "@/lib/crm/ekstre-pdf";
import { mutabakatGetir } from "@/lib/crm/gonderim";
import { pdfYaniti } from "@/lib/crm/teklif-pdf";

/** Gönderilmiş ekstre, varsa yanıtıyla. Yalnızca ekip oturumuyla. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const k = (await auth())?.user ? await mutabakatGetir(Number((await params).id)) : null;
  if (!k) return new Response("Bulunamadı", { status: 404 });
  return pdfYaniti(await ekstrePdf(k.m.ekstre, k.cari, k.m), ekstrePdfAdi(k.m.ekstre), false);
}

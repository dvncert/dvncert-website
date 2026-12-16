import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmFaturalar } from "@/lib/db/schema";
import { faturaBaglantisiCoz } from "@/lib/crm/fatura-baglantisi";
import { evrakIcerigi } from "@/lib/crm/veri";

/** Müşteriye WhatsApp'tan iletilen fatura bağlantısı; yalnızca o faturanın PDF'ini açar. */
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const basliklar = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };
  const parasutId = faturaBaglantisiCoz((await params).token);
  const [f] = parasutId
    ? await db.select({ no: crmFaturalar.no, evrakId: crmFaturalar.evrakId }).from(crmFaturalar).where(and(eq(crmFaturalar.parasutId, parasutId), isNotNull(crmFaturalar.eBelge)))
    : [];
  if (!f?.evrakId) return new Response("Fatura bulunamadı. Lütfen bizimle iletişime geçin.", { status: 404, headers: { ...basliklar, "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(new Uint8Array(await evrakIcerigi(f.evrakId)), {
    headers: { ...basliklar, "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="Fatura ${(f.no ?? "").replace(/[^\w-]/g, "")}.pdf"` },
  });
}

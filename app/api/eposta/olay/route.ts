import { eq } from "drizzle-orm";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { crmBildirimler } from "@/lib/db/schema";
import { TESLIM_OLAYLARI, teslimYaz } from "@/lib/crm/teslim";

/** Resend webhook'u: gönderilen CRM e-postalarının teslim durumu. İmza RESEND_WEBHOOK_SECRET ile doğrulanır. */
export async function POST(req: Request) {
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;
  if (!webhookSecret) return new Response("Tanımlı değil", { status: 503 });
  const bas = (ad: string) => req.headers.get(`svix-${ad}`) ?? "";
  let olay;
  try {
    olay = new Resend(process.env.RESEND_API_KEY || "re_yok").webhooks.verify({ payload: await req.text(), headers: { id: bas("id"), timestamp: bas("timestamp"), signature: bas("signature") }, webhookSecret });
  } catch {
    return new Response("Geçersiz imza", { status: 401 });
  }
  const teslim = TESLIM_OLAYLARI[olay.type.replace("email.", "")];
  if (!teslim || !("email_id" in olay.data)) return new Response(null, { status: 204 });
  const [b] = await db.select().from(crmBildirimler).where(eq(crmBildirimler.saglayiciId, olay.data.email_id));
  // Olay, gönderim kaydı yazılmadan gelmiş olabilir: yeni olayda Resend tekrar denesin. Site formlarının e-postaları CRM'de kayıtlı değildir.
  if (!b) return new Response(null, { status: Date.now() - Date.parse(olay.created_at) < 60_000 ? 503 : 204 });
  await teslimYaz(b, teslim, new Date(olay.created_at));
  return new Response(null, { status: 204 });
}

import { eq } from "drizzle-orm";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { crmBildirimler } from "@/lib/db/schema";
import { ulasmadiBildir } from "@/lib/crm/bildirim";
import { type TeslimDurumu, teslimIlerler } from "@/lib/crm/hesap";

/** Resend webhook'u: gönderilen CRM e-postalarının teslim durumu. İmza RESEND_WEBHOOK_SECRET ile doğrulanır. */
const OLAYLAR: Record<string, TeslimDurumu> = {
  "email.delivery_delayed": "gecikti",
  "email.delivered": "iletildi",
  "email.opened": "acildi",
  "email.clicked": "tiklandi",
  "email.bounced": "ulasmadi",
  "email.failed": "ulasmadi",
  "email.suppressed": "ulasmadi",
  "email.complained": "spam",
};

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
  const teslim = OLAYLAR[olay.type];
  if (!teslim || !("email_id" in olay.data)) return new Response(null, { status: 204 });
  // Basım talebinde aynı e-posta her iş için ayrı kayıttır; durum hepsine yazılır.
  const kosul = eq(crmBildirimler.saglayiciId, olay.data.email_id);
  const [b] = await db.select().from(crmBildirimler).where(kosul);
  // Olay, gönderim kaydı yazılmadan gelmiş olabilir: yeni olayda Resend tekrar denesin. Site formlarının e-postaları CRM'de kayıtlı değildir.
  if (!b) return new Response(null, { status: Date.now() - Date.parse(olay.created_at) < 60_000 ? 503 : 204 });
  if (teslimIlerler(b.teslim, teslim)) {
    await db.update(crmBildirimler).set({ teslim, teslimTarihi: new Date(olay.created_at) }).where(kosul);
    // Ekibe giden uyarının kendisi ulaşmazsa yeniden uyarı üretilmez.
    if (teslim === "ulasmadi" && b.tur !== "ulasmadi") await ulasmadiBildir(b);
  }
  return new Response(null, { status: 204 });
}

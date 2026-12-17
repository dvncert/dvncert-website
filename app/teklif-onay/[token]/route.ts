import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { crmTeklifler } from "@/lib/db/schema";
import { belgeGosterimi } from "@/lib/crm/gozetim-deneme";
import { TEKLIF_CEREZI } from "@/lib/crm/teklif-veri";

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const k = await belgeGosterimi(token);
  const yanit = NextResponse.redirect(new URL(k?.t.tur === "gozetim" || token.startsWith("test-") ? "/gozetim-onay" : "/teklif-onay", req.url));
  yanit.headers.set("Cache-Control", "no-store");
  yanit.headers.set("Referrer-Policy", "no-referrer");
  if (k) {
    // Ekibin kendi denemesi ve WhatsApp'ın mesajda gösterdiği önizleme görüntüleme sayılmaz.
    const onizleme = /whatsapp|facebookexternalhit/i.test(req.headers.get("user-agent") ?? "");
    if (!k.deneme && !onizleme && k.t.durum === "gonderildi" && !k.t.goruntulenme && !(await auth())?.user) await db.update(crmTeklifler).set({ goruntulenme: new Date() }).where(eq(crmTeklifler.id, k.t.id));
    yanit.cookies.set(TEKLIF_CEREZI, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
  } else {
    yanit.cookies.delete(TEKLIF_CEREZI);
  }
  return yanit;
}

import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { crmTeklifler } from "@/lib/db/schema";
import { TEKLIF_CEREZI, tokenTeklifi } from "@/lib/crm/teklif-veri";

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const yanit = NextResponse.redirect(new URL("/teklif-onay", req.url));
  yanit.headers.set("Cache-Control", "no-store");
  yanit.headers.set("Referrer-Policy", "no-referrer");
  const k = await tokenTeklifi(token);
  if (k) {
    // Ekibin kendi denemesi ve WhatsApp'ın mesajda gösterdiği önizleme görüntüleme sayılmaz.
    const onizleme = /whatsapp|facebookexternalhit/i.test(req.headers.get("user-agent") ?? "");
    if (!onizleme && k.t.durum === "gonderildi" && !k.t.goruntulenme && !(await auth())?.user) await db.update(crmTeklifler).set({ goruntulenme: new Date() }).where(eq(crmTeklifler.id, k.t.id));
    yanit.cookies.set(TEKLIF_CEREZI, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
  } else {
    yanit.cookies.delete(TEKLIF_CEREZI);
  }
  return yanit;
}

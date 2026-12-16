import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { crmMutabakatlar } from "@/lib/db/schema";
import { MUTABAKAT_CEREZI, tokenMutabakati } from "@/lib/crm/gonderim";

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const yanit = NextResponse.redirect(new URL("/mutabakat", req.url));
  yanit.headers.set("Cache-Control", "no-store");
  yanit.headers.set("Referrer-Policy", "no-referrer");
  const k = await tokenMutabakati(token);
  if (k) {
    // Ekibin kendi denemesi görüntüleme sayılmaz.
    if (!k.m.goruntulenme && !(await auth())?.user) await db.update(crmMutabakatlar).set({ goruntulenme: new Date() }).where(eq(crmMutabakatlar.id, k.m.id));
    yanit.cookies.set(MUTABAKAT_CEREZI, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
  } else {
    yanit.cookies.delete(MUTABAKAT_CEREZI);
  }
  return yanit;
}

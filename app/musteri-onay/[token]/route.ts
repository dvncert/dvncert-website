import { NextResponse } from "next/server";
import { ONAY_CEREZI, tokenGozetimi } from "@/lib/crm/musteri-baglantisi";

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const yanit = NextResponse.redirect(new URL("/musteri-onay", req.url));
  yanit.headers.set("Cache-Control", "no-store");
  yanit.headers.set("Referrer-Policy", "no-referrer");
  if (await tokenGozetimi(token)) {
    yanit.cookies.set(ONAY_CEREZI, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
  } else {
    yanit.cookies.delete(ONAY_CEREZI);
  }
  return yanit;
}

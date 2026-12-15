import { NextResponse } from "next/server";
import { TEKLIF_CEREZI, tokenTeklifi } from "@/lib/crm/teklif-veri";

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const yanit = NextResponse.redirect(new URL("/teklif-onay", req.url));
  yanit.headers.set("Cache-Control", "no-store");
  yanit.headers.set("Referrer-Policy", "no-referrer");
  if (await tokenTeklifi(token)) {
    yanit.cookies.set(TEKLIF_CEREZI, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
  } else {
    yanit.cookies.delete(TEKLIF_CEREZI);
  }
  return yanit;
}

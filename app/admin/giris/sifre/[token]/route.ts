import { NextResponse } from "next/server";
import { SIFRE_CEREZI, SIFRE_SURESI, sifreBaglantisiCoz } from "@/lib/sifre";

/** Mailden gelen bağlantı. Anahtar çereze alınır ki adres çubuğunda ve ziyaret istatistiklerinde kalmasın. */
export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const yanit = NextResponse.redirect(new URL("/admin/giris/sifre", req.url));
  yanit.headers.set("Cache-Control", "no-store");
  yanit.headers.set("Referrer-Policy", "no-referrer");
  const gecerli = await sifreBaglantisiCoz(token);
  yanit.cookies.set(SIFRE_CEREZI, gecerli ? token : "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/admin/giris", maxAge: gecerli ? SIFRE_SURESI : 0 });
  return yanit;
}

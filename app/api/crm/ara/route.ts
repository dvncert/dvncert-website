import { desc, eq, ilike, or } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { crmCariler, crmIsler } from "@/lib/db/schema";
import { isKodu, kartKodu } from "@/lib/crm/hesap";

/** Üst çubuktaki arama: kart ve iş. */
export async function GET(req: Request) {
  if (!(await auth())?.user) return Response.json({ hata: "Yetkisiz" }, { status: 401 });
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return Response.json([]);
  const d = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const [cariler, isler] = await Promise.all([
    db
      .select({ id: crmCariler.id, tip: crmCariler.tip, unvan: crmCariler.unvan })
      .from(crmCariler)
      .where(or(ilike(crmCariler.unvan, d), ilike(crmCariler.yetkili, d), ilike(crmCariler.vergiNo, d), ilike(crmCariler.email, d)))
      .orderBy(crmCariler.unvan)
      .limit(8),
    db
      .select({ id: crmIsler.id, standart: crmIsler.standart, belgeNo: crmIsler.belgeNo, musteri: crmCariler.unvan })
      .from(crmIsler)
      .innerJoin(crmCariler, eq(crmIsler.musteriId, crmCariler.id))
      .where(or(ilike(crmIsler.belgeNo, d), ilike(crmIsler.standart, d), ilike(crmCariler.unvan, d)))
      .orderBy(desc(crmIsler.id))
      .limit(8),
  ]);
  return Response.json([
    ...cariler.map((c) => ({ href: `/crm/cariler/${c.id}`, ad: c.unvan, kod: kartKodu(c.tip, c.id), tur: c.tip === "musteri" ? "Müşteri" : "Tedarikçi" })),
    ...isler.map((i) => ({ href: `/crm/isler/${i.id}`, ad: `${i.musteri} — ${i.standart}`, kod: i.belgeNo ?? isKodu(i.id), tur: "İş" })),
  ]);
}

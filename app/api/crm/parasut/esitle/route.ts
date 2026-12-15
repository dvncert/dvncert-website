import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { faturalariAl, hatayiYaz, pdfleriAl } from "@/lib/crm/parasut-esitle";

export const maxDuration = 300;

/** Eşitlemenin bir adımı: {"adim":"fatura"} listeyi, {"adim":"pdf"} yaklaşık 30 saniyelik PDF grubunu alır. */
export async function POST(req: Request) {
  if (!(await auth())?.user) return Response.json({ hata: "Yetkisiz" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { adim?: string } | null;
  try {
    const sonuc = b?.adim === "pdf" ? { kalan: await pdfleriAl(30_000) } : { fatura: await faturalariAl() };
    revalidatePath("/crm", "layout");
    return Response.json(sonuc);
  } catch (e) {
    return Response.json({ hata: await hatayiYaz(e) }, { status: 502 });
  }
}

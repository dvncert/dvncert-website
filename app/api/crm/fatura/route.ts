import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { kesimiIlerlet } from "@/lib/crm/fatura-kes";

export const maxDuration = 300;

/** Başlatılmış fatura kesiminin bir adımı: {"id": 12}. */
export async function POST(req: Request) {
  if (!(await auth())?.user) return Response.json({ durum: "hata", hata: "Yetkisiz" }, { status: 401 });
  const id = Number(((await req.json().catch(() => null)) as { id?: number } | null)?.id);
  if (!Number.isInteger(id) || id < 1) return Response.json({ durum: "hata", hata: "Geçersiz istek" }, { status: 400 });
  const s = await kesimiIlerlet(id);
  if (s.durum !== "suruyor") revalidatePath("/crm", "layout");
  return Response.json(s);
}

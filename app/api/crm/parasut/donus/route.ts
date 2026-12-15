import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { bagla, PARASUT_CEREZI } from "@/lib/crm/parasut";

/** Paraşüt onayından sonraki dönüş adresi (DevHub başvurusunda kayıtlı redirect URI). */
export async function GET(req: Request) {
  if (!(await auth())?.user) redirect("/admin/giris?hedef=/crm/parasut");
  const q = new URL(req.url).searchParams;
  const kavanoz = await cookies();
  const cerez = kavanoz.get(PARASUT_CEREZI)?.value;
  kavanoz.set(PARASUT_CEREZI, "", { path: "/api/crm/parasut", maxAge: 0 });
  let sonuc = "parasutbagli";
  const kod = q.get("code");
  if (!kod) sonuc = "parasutret";
  else {
    try {
      await bagla(kod, q.get("state") ?? "", cerez);
    } catch (e) {
      console.error("parasut baglanti", e instanceof Error ? e.message : e);
      sonuc = "parasuthata";
    }
  }
  redirect(`/crm/parasut?m=${sonuc}&t=${Date.now()}`);
}

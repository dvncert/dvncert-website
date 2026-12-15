"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baglantiSil, firmaSec, PARASUT_CEREZI, parasutTanimli, yetkiAdresi } from "@/lib/crm/parasut";
import { cariyiYenile, eslesmeyiKaldir, eslestir, firmalariEkle } from "@/lib/crm/parasut-esitle";
import { yetkiKontrol } from "@/lib/crm/yetki";

function don(kod: string): never {
  revalidatePath("/crm", "layout");
  redirect(`/crm/parasut?m=${kod}&t=${Date.now()}`);
}

/** Paraşüt giriş sayfasına gönderir; dönüş /api/crm/parasut/donus adresine olur. */
export async function parasutaGit() {
  await yetkiKontrol();
  if (!parasutTanimli()) don("parasuthata");
  const { adres, cerez } = yetkiAdresi();
  (await cookies()).set(PARASUT_CEREZI, cerez, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/crm/parasut", maxAge: 900 });
  redirect(adres);
}

export async function parasutFirmaSec(fd: FormData) {
  await yetkiKontrol();
  await firmaSec(String(fd.get("firmaId") ?? ""));
  don("kaydedildi");
}

export async function baglantiyiKes() {
  await yetkiKontrol();
  await baglantiSil();
  don("parasutkesildi");
}

export async function firmaBagla(fd: FormData) {
  await yetkiKontrol();
  const ok = await eslestir(String(fd.get("parasutId") ?? ""), Number(fd.get("cariId")) || 0);
  if (ok) await cariyiYenile();
  don(ok ? "eslesti" : "eslesme");
}

export async function firmalariMusteriYap(fd: FormData) {
  await yetkiKontrol();
  const n = await firmalariEkle(fd.getAll("parasutId").map(String));
  if (n) await cariyiYenile();
  don(n ? "parasuteklendi" : "eslesme");
}

export async function eslesmeKaldir(fd: FormData) {
  await yetkiKontrol();
  await eslesmeyiKaldir(Number(fd.get("id")) || 0);
  don("eslesmekalkti");
}

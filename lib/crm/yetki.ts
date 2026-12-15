import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** Server action'lar için: oturum yoksa hata. Koruma her action'ın gövdesinde olmalı. */
export async function yetkiKontrol() {
  const oturum = await auth();
  if (!oturum?.user) throw new Error("Yetkisiz erişim");
}

/** Sayfalar için: oturum yoksa girişe yönlendirir (proxy.ts'e ek ikinci kontrol). */
export async function oturumGerekli() {
  const oturum = await auth();
  if (!oturum?.user) redirect("/admin/giris?hedef=/crm");
  return oturum.user;
}

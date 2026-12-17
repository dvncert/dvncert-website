import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** Server action'lar için: oturum yoksa hata. Koruma her action'ın gövdesinde olmalı. */
export async function yetkiKontrol() {
  const oturum = await auth();
  if (!oturum?.user) throw new Error("Yetkisiz erişim");
}

/** Sayfalar için: oturum yoksa girişe yönlendirir (proxy.ts'e ek ikinci kontrol). */
export async function oturumGerekli(giris = "/admin/giris?hedef=/crm") {
  const oturum = await auth();
  if (!oturum?.user) redirect(giris);
  return oturum.user;
}

/**
 * Site paneli sayfaları için. Layout'taki kontrol yetmez: tarayıcı sayfalar arası geçişte yalnızca sayfayı ister,
 * layout yeniden çalışmaz. Bu yüzden her sayfa kendi kontrolünü yapar.
 */
export const panelOturumu = () => oturumGerekli("/admin/giris");

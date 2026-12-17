"use client";

import { usePathname } from "next/navigation";

/**
 * Genel site "kabuğunu" (header/footer/yüzen butonlar) /admin, /crm ve müşteri onay sayfasında gizler.
 * Server bileşenleri (ör. Footer) children olarak geçilip koşullu render edilir.
 */
export default function ChromeGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname === "/crm" || pathname?.startsWith("/crm/") || pathname === "/teklif-onay" || pathname === "/gozetim-onay" || pathname === "/mutabakat") return null;
  return <>{children}</>;
}

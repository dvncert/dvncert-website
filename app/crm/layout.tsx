import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { signOut } from "@/auth";
import { oturumGerekli } from "@/lib/crm/yetki";
import Bildirim from "./_Bildirim";
import Menu from "./_Menu";
import "./crm.css";

export const metadata: Metadata = {
  title: "CRM",
  robots: { index: false, follow: false },
};

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const kullanici = await oturumGerekli();
  return (
    <div className="crm">
      <header className="crm-ust">
        <Link href="/crm" className="crm-logo">DVN Cert CRM</Link>
        <Menu />
        <div className="crm-ust-sag">
          <span>{kullanici.email}</span>
          <Link href="/admin">Site yönetimi</Link>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/admin/giris?hedef=/crm" });
            }}
          >
            <button type="submit">Çıkış</button>
          </form>
        </div>
      </header>
      <main className="crm-govde">
        <Suspense>
          <Bildirim />
        </Suspense>
        {children}
      </main>
    </div>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import { signOut } from "@/auth";
import { menuSayilari } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import Bildirim from "./_Bildirim";
import Kabuk from "./_Kabuk";
import "./crm.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], display: "swap" });

export const metadata: Metadata = {
  title: "CRM",
  robots: { index: false, follow: false },
};

function selamla(): string {
  const saat = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: "Europe/Istanbul" }).format(new Date()));
  if (saat >= 5 && saat < 12) return "Günaydın";
  if (saat >= 12 && saat < 18) return "İyi günler";
  if (saat >= 18 && saat < 22) return "İyi akşamlar";
  return "İyi geceler";
}

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const kullanici = await oturumGerekli();
  const tarih = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long", timeZone: "Europe/Istanbul" }).format(new Date());
  return (
    <div className={`crm-kap ${inter.className}`}>
      <Kabuk
        ad={kullanici.name || "Yönetici"}
        email={kullanici.email ?? ""}
        selam={selamla()}
        tarih={tarih}
        sayilar={await menuSayilari()}
        cikis={async () => {
          "use server";
          await signOut({ redirectTo: "/admin/giris?hedef=/crm" });
        }}
      >
        <Suspense>
          <Bildirim />
        </Suspense>
        {children}
      </Kabuk>
    </div>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { istekAdresi } from "@/lib/istemci";
import { sifreIstegiSayilir, sifreMailiGonder } from "@/lib/sifre";
import { Alan, AltBaglanti, Cerceve, Dugme, FORM, Kutu } from "../_Cerceve";

export const metadata: Metadata = { title: "Şifremi Unuttum", robots: { index: false, follow: false } };

async function iste(fd: FormData) {
  "use server";
  const deger = fd.get("email");
  const email = typeof deger === "string" ? deger.trim().toLowerCase() : "";
  // Yanıttan sonra gönderilir: kayıtlı adres, yanıtın süresinden de anlaşılmaz.
  const ip = await istekAdresi();
  if (email && email.length <= 255) after(async () => { if (await sifreIstegiSayilir(ip)) await sifreMailiGonder(email); });
  redirect("/admin/giris/unuttum?durum=istendi");
}

export default async function SifremiUnuttum({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  const istendi = (await searchParams).durum === "istendi";
  return (
    <Cerceve baslik="Şifremi unuttum" alt="E-posta adresinizi yazın, şifre belirleme bağlantısını gönderelim.">
      {istendi && <Kutu iyi>Adres kayıtlıysa bağlantı gönderildi. Birkaç dakika içinde gelmezse istenmeyen e-posta klasörünü kontrol edin.</Kutu>}
      <form action={iste} style={FORM}>
        <Alan etiket="E-posta" type="email" name="email" autoComplete="username" />
        <Dugme>{istendi ? "Yeniden gönder" : "Bağlantı gönder"}</Dugme>
      </form>
      <AltBaglanti href="/admin/giris?hedef=/crm">Girişe dön</AltBaglanti>
    </Cerceve>
  );
}

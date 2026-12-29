import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthError, CredentialsSignin } from "next-auth";
import { signIn } from "@/auth";
import { CRM_SIMGESI } from "@/lib/crm/simge";
import { AltBaglanti, Alan, Cerceve, Dugme, FORM, Kutu } from "./_Cerceve";

export const metadata: Metadata = {
  ...CRM_SIMGESI,
  title: "Admin Girişi",
  robots: { index: false, follow: false },
};

export default async function AdminGirisSayfasi({
  searchParams,
}: {
  searchParams: Promise<{ hata?: string; hedef?: string; sifre?: string }>;
}) {
  const { hata, hedef: istenen, sifre } = await searchParams;
  // Yalnızca site içi CRM yolları kabul edilir (açık yönlendirme olmasın).
  const hedef = istenen && /^\/crm(\/[\w/-]*)?$/.test(istenen) ? istenen : "/admin";

  async function girisYap(formData: FormData) {
    "use server";
    try {
      await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirectTo: hedef,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        // Şifre hatası CredentialsSignin'dir; diğerleri (ör. veritabanına ulaşılamaması) şifre hatası gibi gösterilmez.
        redirect(`/admin/giris?hata=${error instanceof CredentialsSignin ? "1" : "sistem"}&hedef=${encodeURIComponent(hedef)}`);
      }
      throw error; // başarı yönlendirmesi (NEXT_REDIRECT) dahil diğer hatalar
    }
  }

  return (
    <Cerceve baslik="DVN Cert Yönetim" alt="Devam etmek için giriş yapın.">
      {hata && <Kutu>{hata === "sistem" ? "Sisteme şu anda ulaşılamıyor. Şifrenizle ilgili bir sorun değildir; lütfen daha sonra yeniden deneyin." : "E-posta veya şifre hatalı."}</Kutu>}
      {sifre === "tamam" && !hata && <Kutu iyi>Şifreniz kaydedildi. Yeni şifrenizle giriş yapın.</Kutu>}
      <form action={girisYap} style={FORM}>
        <Alan etiket="E-posta" type="email" name="email" autoComplete="username" />
        <Alan etiket="Şifre" type="password" name="password" autoComplete="current-password" />
        <Dugme>Giriş Yap</Dugme>
      </form>
      <AltBaglanti href="/admin/giris/unuttum">Şifremi unuttum</AltBaglanti>
    </Cerceve>
  );
}

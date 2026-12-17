import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cerezKullanicisi, SIFRE_CEREZI, SIFRE_EN_AZ, sifreBelirle } from "@/lib/sifre";
import { Alan, AltBaglanti, Cerceve, Dugme, FORM, Kutu } from "../_Cerceve";

export const metadata: Metadata = { title: "Şifre Belirle", robots: { index: false, follow: false } };

const HATALAR: Record<string, string> = {
  // bcrypt 72 bayttan sonrasını yok sayar.
  uzunluk: `Şifre en az ${SIFRE_EN_AZ} karakter olmalı, 72 karakteri geçmemelidir.`,
  farkli: "İki şifre aynı değil. Yeniden yazın.",
};

async function kaydet(fd: FormData) {
  "use server";
  const k = await cerezKullanicisi();
  if (!k) redirect("/admin/giris/sifre");
  const sifre = fd.get("sifre"), tekrar = fd.get("tekrar");
  if (typeof sifre !== "string" || sifre.length < SIFRE_EN_AZ || Buffer.byteLength(sifre) > 72) redirect("/admin/giris/sifre?hata=uzunluk");
  if (sifre !== tekrar) redirect("/admin/giris/sifre?hata=farkli");
  if (!(await sifreBelirle(k, sifre))) redirect("/admin/giris/sifre");
  (await cookies()).set(SIFRE_CEREZI, "", { path: "/admin/giris", maxAge: 0 });
  redirect("/admin/giris?hedef=/crm&sifre=tamam");
}

export default async function SifreBelirle({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  const [k, { hata }] = await Promise.all([cerezKullanicisi(), searchParams]);
  if (!k) {
    return (
      <Cerceve baslik="Bağlantı geçersiz" alt="Bağlantının süresi dolmuş ya da bağlantı daha önce kullanılmış.">
        <AltBaglanti href="/admin/giris/unuttum">Yeni bağlantı iste</AltBaglanti>
      </Cerceve>
    );
  }
  return (
    <Cerceve baslik="Şifrenizi belirleyin" alt={k.email}>
      {hata && HATALAR[hata] && <Kutu>{HATALAR[hata]}</Kutu>}
      <form action={kaydet} style={FORM}>
        <input type="hidden" name="username" autoComplete="username" value={k.email} readOnly />
        <Alan etiket={`Yeni şifre (en az ${SIFRE_EN_AZ} karakter)`} type="password" name="sifre" autoComplete="new-password" minLength={SIFRE_EN_AZ} maxLength={72} />
        <Alan etiket="Yeni şifre (tekrar)" type="password" name="tekrar" autoComplete="new-password" minLength={SIFRE_EN_AZ} maxLength={72} />
        <Dugme>Şifreyi kaydet</Dugme>
      </form>
    </Cerceve>
  );
}

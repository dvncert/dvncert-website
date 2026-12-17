import type { NextAuthConfig } from "next-auth";

/**
 * Edge-güvenli temel yapılandırma (DB/bcrypt İÇERMEZ) — middleware bunu kullanır.
 * DB sorgulu Credentials sağlayıcısı auth.ts'te (Node) tanımlıdır.
 */
export const authConfig = {
  pages: {
    signIn: "/admin/giris",
  },
  callbacks: {
    authorized({ auth, request }) {
      const girisYapildi = Boolean(auth?.user);
      const { pathname } = request.nextUrl;
      const adminBolgesi = pathname.startsWith("/admin");
      const girisSayfasi = pathname === "/admin/giris" || pathname.startsWith("/admin/giris/");
      // Giriş ve şifre belirleme sayfaları hariç tüm /admin alanı koruma altında
      if (adminBolgesi && !girisSayfasi) return girisYapildi;
      // CRM'den gelen, girişten sonra CRM'e dönsün (bkz. /admin/giris "hedef").
      if ((pathname === "/crm" || pathname.startsWith("/crm/")) && !girisYapildi) {
        const giris = new URL("/admin/giris", request.nextUrl);
        giris.searchParams.set("hedef", pathname);
        return Response.redirect(giris);
      }
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;

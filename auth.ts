import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { and, eq, gte, lt, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { authConfig } from "./auth.config";
import { db } from "@/lib/db";
import { adminKullanicilar, girisDenemeleri } from "@/lib/db/schema";
import { istemciAdresi } from "@/lib/istemci";
import { SIFRESIZ } from "@/lib/sifre";

// Şifre deneme koruması (15 dakikalık pencere). Denemeler iki ayrı sınırla sayılır:
// aynı adresten 8, aynı hesaba bütün adreslerden toplam 30 hatalı deneme.
const PENCERE_DK = 15;
const ADRES_SINIRI = 8;
const HESAP_SINIRI = 30;
/** Hesap sınırı dolduğunda, son 90 günde bu hesaba girmiş adresler yine deneyebilir: saldırı gerçek kullanıcıyı dışarıda bırakmasın. */
const TANINMA_GUN = 90;
const gunOnce = (n: number) => new Date(Date.now() - n * 86_400_000);

/** Kayıtlı olmayan adreste de aynı süre harcansın diye karşılaştırılan özet; hiçbir şifrenin karşılığı değildir. */
const BOS_OZET = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO7ZVfFh4KxHhQeXwq9J1r5nq9r3m8l2S";
const OZET_MALIYETI = 12;

/** Denemeyi şifreye bakılmadan önce kaydeder; aynı anda gelen istekler sınırı aşamaz. Sınır dolduysa null, değilse kaydın numarası. */
async function denemeAc(ip: string, email: string): Promise<number | null> {
  const [{ id }] = await db.insert(girisDenemeleri).values({ ip, email, basarili: false }).returning({ id: girisDenemeleri.id });
  const [n] = await db
    .select({
      adres: sql<number>`(count(*) filter (where ${girisDenemeleri.ip} = ${ip}))::int`,
      hesap: sql<number>`(count(*) filter (where ${girisDenemeleri.email} = ${email}))::int`,
    })
    .from(girisDenemeleri)
    .where(and(eq(girisDenemeleri.basarili, false), gte(girisDenemeleri.olusturulma, new Date(Date.now() - PENCERE_DK * 60_000))));
  let izin = n.adres <= ADRES_SINIRI;
  if (izin && n.hesap > HESAP_SINIRI) {
    const tanidik = await db
      .select({ id: girisDenemeleri.id })
      .from(girisDenemeleri)
      .where(and(eq(girisDenemeleri.ip, ip), eq(girisDenemeleri.email, email), eq(girisDenemeleri.basarili, true), gte(girisDenemeleri.olusturulma, gunOnce(TANINMA_GUN))))
      .limit(1);
    izin = tanidik.length > 0;
  }
  if (izin) return id;
  // Reddedilen deneme sayılmaz; kilit, bekleyen kullanıcı yeniden denedikçe uzamasın.
  await db.delete(girisDenemeleri).where(eq(girisDenemeleri.id, id));
  return null;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    /** Her kontrolde veritabanına bakılır: silinen kullanıcının ve şifresi değişenin açık oturumları kapanır. */
    jwt: async ({ token, user }) => {
      if (user) token.sub = user.id;
      const id = Number(token.sub);
      if (!Number.isInteger(id)) return null;
      const [k] = await db.select({ degisim: adminKullanicilar.sifreDegisim }).from(adminKullanicilar).where(eq(adminKullanicilar.id, id)).limit(1);
      if (!k) return null;
      const damga = k.degisim?.getTime() ?? 0;
      if (user) token.damga = damga;
      // Damgasız oturumlar bu kontrolden önce açılmıştır; şifre o günden beri değişmediyse geçerlidir.
      return (token.damga ?? 0) === damga ? token : null;
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "E-posta", type: "email" },
        password: { label: "Şifre", type: "password" },
      },
      authorize: async (creds, request) => {
        const email = typeof creds?.email === "string" ? creds.email.trim().toLowerCase() : "";
        const password = typeof creds?.password === "string" ? creds.password : "";
        if (!email || !password || email.length > 255 || password.length > 200) return null;

        const deneme = await denemeAc(istemciAdresi((request as Request | undefined)?.headers), email);
        if (deneme === null) return null;

        const [kullanici] = await db.select().from(adminKullanicilar).where(eq(adminKullanicilar.email, email)).limit(1);
        const ozet = kullanici && kullanici.sifreHash !== SIFRESIZ ? kullanici.sifreHash : null;
        const dogru = await bcrypt.compare(password, ozet ?? BOS_OZET);
        if (!kullanici || !ozet || !dogru) return null;

        await db.update(girisDenemeleri).set({ basarili: true }).where(eq(girisDenemeleri.id, deneme));
        await db.delete(girisDenemeleri).where(lt(girisDenemeleri.olusturulma, gunOnce(2 * TANINMA_GUN)));
        // Eski, daha zayıf özet ilk girişte güncellenir; şifre ve açık oturumlar değişmez.
        if (bcrypt.getRounds(ozet) < OZET_MALIYETI) {
          await db.update(adminKullanicilar).set({ sifreHash: await bcrypt.hash(password, OZET_MALIYETI) }).where(and(eq(adminKullanicilar.id, kullanici.id), eq(adminKullanicilar.sifreHash, ozet)));
        }
        return { id: String(kullanici.id), email: kullanici.email, name: kullanici.ad ?? null };
      },
    }),
  ],
});

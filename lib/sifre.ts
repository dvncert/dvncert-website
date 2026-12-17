import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, asc, count, eq, gte, isNull, lt, or } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { adminKullanicilar, girisDenemeleri } from "@/lib/db/schema";
import { epostaGonder } from "@/lib/email";
import { siteConfig } from "@/lib/site-config";

/** Şifresini henüz belirlememiş kullanıcının sifre_hash değeri. Geçerli bir bcrypt özeti değildir; hiçbir şifreyle eşleşmez. */
export const SIFRESIZ = "-";
export const SIFRE_CEREZI = "dvn-sifre";
/** Bağlantının geçerlilik süresi (saniye). */
export const SIFRE_SURESI = 60 * 60;
const MAIL_ARASI_MS = 2 * 60_000;
export const SIFRE_EN_AZ = 10;

type Kullanici = typeof adminKullanicilar.$inferSelect;

export async function kullanicilar() {
  const l = await db.select().from(adminKullanicilar).orderBy(asc(adminKullanicilar.id));
  return l.map((k) => ({ id: k.id, ad: k.ad, email: k.email, sifreli: k.sifreHash !== SIFRESIZ }));
}

/** Mevcut şifre özeti imzaya girer: şifre değişince bağlantı kendiliğinden geçersiz olur (tek kullanımlık). */
function imza(k: Kullanici, bitis: number): string {
  const anahtar = process.env.AUTH_SECRET;
  if (!anahtar) throw new Error("AUTH_SECRET tanımlı değil");
  return createHmac("sha256", anahtar).update(JSON.stringify(["sifre-baglantisi", k.id, k.email, k.sifreHash, k.sifreDegisim?.getTime() ?? 0, bitis])).digest("base64url");
}

/** Bir adresten saatte en çok 5 şifre bağlantısı istenebilir. Kayıt, hatalı giriş sayılmasın diye "başarılı" yazılır. */
const ISTEK_KAYDI = "(şifre isteği)", SAATLIK_ISTEK = 5;
export async function sifreIstegiSayilir(ip: string): Promise<boolean> {
  await db.insert(girisDenemeleri).values({ ip, email: ISTEK_KAYDI, basarili: true });
  const [r] = await db.select({ n: count() }).from(girisDenemeleri).where(and(eq(girisDenemeleri.ip, ip), eq(girisDenemeleri.email, ISTEK_KAYDI), gte(girisDenemeleri.olusturulma, new Date(Date.now() - 3_600_000))));
  return r.n <= SAATLIK_ISTEK;
}

/** "Şifremi unuttum": adres kayıtlıysa bağlantıyı gönderir. Sonuç ekrana yansıtılmaz, hangi adresin kayıtlı olduğu anlaşılmasın. */
export async function sifreMailiGonder(email: string): Promise<void> {
  const simdi = new Date();
  const [k] = await db
    .update(adminKullanicilar)
    .set({ sifreIstek: simdi })
    .where(and(eq(adminKullanicilar.email, email), or(isNull(adminKullanicilar.sifreIstek), lt(adminKullanicilar.sifreIstek, new Date(simdi.getTime() - MAIL_ARASI_MS)))))
    .returning();
  if (!k) return;
  const bitis = Math.floor(simdi.getTime() / 1000) + SIFRE_SURESI;
  const gitti = await epostaGonder({
    alici: k.email,
    konu: "DVN CERT yönetim paneli şifreniz",
    baslik: "Şifrenizi belirleyin",
    paragraflar: [`Sayın ${k.ad || "Yetkili"},`, "DVN CERT yönetim paneli için şifre belirleme isteği aldık. Aşağıdaki düğmeyle yeni şifrenizi belirleyebilirsiniz."],
    buton: { ad: "Şifremi belirle", url: `${siteConfig.url}/admin/giris/sifre/${k.id}.${bitis}.${imza(k, bitis)}` },
    altParagraflar: ["Bağlantı 1 saat geçerlidir ve yalnızca bir kez kullanılabilir. Bu isteği siz yapmadıysanız bu e-postayı dikkate almayın; şifreniz değişmez."],
  });
  if (!gitti) await db.update(adminKullanicilar).set({ sifreIstek: null }).where(eq(adminKullanicilar.id, k.id));
}

/** Bağlantı geçerliyse kullanıcısı, değilse null. */
export async function sifreBaglantisiCoz(token: string | undefined): Promise<Kullanici | null> {
  const m = /^(\d{1,9})\.(\d{10})\.([\w-]{43})$/.exec(token ?? "");
  if (!m || Number(m[2]) * 1000 < Date.now()) return null;
  const [k] = await db.select().from(adminKullanicilar).where(eq(adminKullanicilar.id, Number(m[1])));
  return k && timingSafeEqual(Buffer.from(m[3]), Buffer.from(imza(k, Number(m[2])))) ? k : null;
}
export const cerezKullanicisi = async () => sifreBaglantisiCoz((await cookies()).get(SIFRE_CEREZI)?.value);

/** Bağlantı bu arada kullanıldıysa false. */
export async function sifreBelirle(k: Kullanici, sifre: string): Promise<boolean> {
  const degisen = await db
    .update(adminKullanicilar)
    .set({ sifreHash: await bcrypt.hash(sifre, 12), sifreDegisim: new Date(), sifreIstek: null })
    .where(and(eq(adminKullanicilar.id, k.id), eq(adminKullanicilar.sifreHash, k.sifreHash)))
    .returning({ id: adminKullanicilar.id });
  if (!degisen.length) return false;
  // Eski şifreyle yapılan hatalı denemeler yeni şifreyle girişi kilitlemesin.
  await db.delete(girisDenemeleri).where(and(eq(girisDenemeleri.email, k.email), eq(girisDenemeleri.basarili, false)));
  return true;
}

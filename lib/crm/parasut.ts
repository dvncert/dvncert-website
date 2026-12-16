import "server-only";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { siteAyarlari } from "@/lib/db/schema";
import { siteConfig } from "@/lib/site-config";

/**
 * Paraşüt API v4 istemcisi (https://devhub.parasut.com). Paraşüt'e yalnızca kullanıcının
 * başlattığı fatura kesimi yazar (lib/crm/fatura-kes.ts); eşitleme yalnızca okur.
 *
 * PARASUT_CLIENT_ID ve PARASUT_CLIENT_SECRET DevHub başvurusundan gelir. Kullanıcı hesabını
 * /crm/parasut sayfasından bağlar; alınan anahtarlar şifreli saklanır.
 */
const OIDC = process.env.PARASUT_OIDC_URL || "https://id.parasut.com/realms/parasut/protocol/openid-connect";
const API = process.env.PARASUT_API_URL || "https://api.parasut.com/v4";
/** DevHub başvurusunda kayıtlı adres; başvurudan sonra değiştirilemez. */
export const DONUS_URL = process.env.PARASUT_DONUS_URL || `${siteConfig.url}/api/crm/parasut/donus`;
export const PARASUT_CEREZI = "dvn-parasut";
const ANAHTAR = "crm.parasut";

/** Mesajı ekranda gösterilebilir hata; durum, API'nin HTTP kodudur. */
export class ParasutHatasi extends Error {
  constructor(mesaj: string, readonly durum = 0, readonly ek: Record<string, unknown> = {}) {
    super(mesaj);
  }
}
const YENIDEN_BAGLAN = "Paraşüt bağlantısının süresi dolmuş. Hesabı yeniden bağlayın.";

export function parasutTanimli(): boolean {
  return Boolean(process.env.PARASUT_CLIENT_ID && process.env.PARASUT_CLIENT_SECRET);
}

export type Firma = { id: string; ad: string };
type Baglanti = { erisim: string; bitis: number; yenileme: string; firma: Firma | null; firmalar: Firma[] };

// ---------- Şifreli saklama ----------
function gizliAnahtar() {
  const gizli = process.env.AUTH_SECRET;
  if (!gizli) throw new Error("AUTH_SECRET tanımlı değil");
  return Buffer.from(crypto.hkdfSync("sha256", gizli, "", "crm-parasut", 32));
}
function kilitle(veri: unknown): string {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", gizliAnahtar(), iv);
  const govde = Buffer.concat([c.update(JSON.stringify(veri), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), govde]).toString("base64url");
}
function ac<T>(sifreli: string | undefined): T | null {
  if (!sifreli) return null;
  try {
    const b = Buffer.from(sifreli, "base64url");
    const d = crypto.createDecipheriv("aes-256-gcm", gizliAnahtar(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8")) as T;
  } catch {
    return null;
  }
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
async function yaz(b: Baglanti, t: Tx | typeof db = db) {
  const deger = kilitle(b);
  await t.insert(siteAyarlari).values({ anahtar: ANAHTAR, deger }).onConflictDoUpdate({ target: siteAyarlari.anahtar, set: { deger, guncellenme: new Date() } });
}
export async function baglantiOku(): Promise<Baglanti | null> {
  return ac<Baglanti>((await db.select().from(siteAyarlari).where(eq(siteAyarlari.anahtar, ANAHTAR)))[0]?.deger);
}
export async function baglantiSil() {
  await db.delete(siteAyarlari).where(eq(siteAyarlari.anahtar, ANAHTAR));
}

// ---------- OAuth (Authorization Code + PKCE) ----------
export function yetkiAdresi(): { adres: string; cerez: string } {
  const durum = crypto.randomBytes(24).toString("base64url");
  const dogrulayici = crypto.randomBytes(48).toString("base64url");
  const q = new URLSearchParams({
    client_id: process.env.PARASUT_CLIENT_ID ?? "",
    redirect_uri: DONUS_URL,
    response_type: "code",
    scope: "openid offline_access",
    state: durum,
    code_challenge: crypto.createHash("sha256").update(dogrulayici).digest("base64url"),
    code_challenge_method: "S256",
    kc_idp_hint: "parasut",
  });
  return { adres: `${OIDC}/auth?${q.toString().replace(/\+/g, "%20")}`, cerez: kilitle({ durum, dogrulayici }) };
}

async function tokenIste(alanlar: Record<string, string>) {
  const r = await fetch(`${OIDC}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({ client_id: process.env.PARASUT_CLIENT_ID ?? "", client_secret: process.env.PARASUT_CLIENT_SECRET ?? "", ...alanlar }),
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });
  const j = (await r.json().catch(() => null)) as { access_token?: string; refresh_token?: string; expires_in?: number; error?: string } | null;
  if (!r.ok || !j?.access_token) {
    console.error("parasut token", r.status, j?.error);
    throw new ParasutHatasi(j?.error === "invalid_grant" ? YENIDEN_BAGLAN : `Paraşüt oturum anahtarı vermedi (${r.status}). Uygulama bilgilerini kontrol edin.`, r.status);
  }
  return { erisim: j.access_token, bitis: Date.now() + (j.expires_in ?? 300) * 1000, yenileme: j.refresh_token };
}

/** Paraşüt'ten dönen kodu anahtara çevirir ve erişilebilen firmaları kaydeder. */
export async function bagla(kod: string, durum: string, cerez: string | undefined) {
  const c = ac<{ durum: string; dogrulayici: string }>(cerez);
  if (!c || c.durum !== durum) throw new ParasutHatasi("Bağlantı isteği doğrulanamadı.");
  const t = await tokenIste({ grant_type: "authorization_code", code: kod, redirect_uri: DONUS_URL, code_verifier: c.dogrulayici });
  if (!t.yenileme) throw new ParasutHatasi("Paraşüt kalıcı erişim vermedi.");
  const r = await cagir(`${API}/me?include=companies`, t.erisim);
  if (!r.ok) throw new ParasutHatasi(`Paraşüt firma bilgisi alınamadı (${r.status}).`, r.status);
  const ben = (await r.json()) as Yanit;
  const firmalar = (ben.included ?? []).filter((x) => x.type === "companies").map((x) => ({ id: x.id, ad: metin(x.attributes.name) || `Firma ${x.id}` }));
  if (!firmalar.length) throw new ParasutHatasi("Bu Paraşüt kullanıcısının erişebildiği firma yok.");
  const onceki = await baglantiOku();
  const firma = firmalar.length === 1 ? firmalar[0] : (firmalar.find((f) => f.id === onceki?.firma?.id) ?? null);
  await yaz({ erisim: t.erisim, bitis: t.bitis, yenileme: t.yenileme, firma, firmalar });
}

export async function firmaSec(id: string) {
  const b = await baglantiOku();
  const firma = b?.firmalar.find((f) => f.id === id);
  if (b && firma) await yaz({ ...b, firma });
}

/** Geçerli anahtar; süresi dolmak üzereyse yeniler. Satır kilidi aynı anda iki yenilemeyi önler. */
async function erisimAnahtari(eski?: string): Promise<string> {
  const b = await baglantiOku();
  if (!b) throw new ParasutHatasi("Paraşüt hesabı bağlı değil.");
  const taze = (x: Baglanti) => x.erisim !== eski && x.bitis - 45_000 > Date.now();
  if (taze(b)) return b.erisim;
  return db.transaction(async (t) => {
    const g = ac<Baglanti>((await t.select().from(siteAyarlari).where(eq(siteAyarlari.anahtar, ANAHTAR)).for("update"))[0]?.deger);
    if (!g) throw new ParasutHatasi("Paraşüt hesabı bağlı değil.");
    if (taze(g)) return g.erisim;
    const y = await tokenIste({ grant_type: "refresh_token", refresh_token: g.yenileme });
    await yaz({ ...g, erisim: y.erisim, bitis: y.bitis, yenileme: y.yenileme ?? g.yenileme }, t);
    return y.erisim;
  });
}

// ---------- API ----------
type Baglac = { id: string; type: string };
export type Kaynak = Baglac & { attributes: Record<string, unknown>; relationships?: Record<string, { data?: Baglac | Baglac[] | null }> };
export type Yanit = { data: Kaynak | Kaynak[]; included?: Kaynak[]; meta?: { total_pages?: number; total_count?: number } };
export const metin = (v: unknown) => (typeof v === "string" ? v.trim() : "");

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Ücretsiz paket 10 saniyede 10 istek verir; istekler bu hıza göre aralıklandırılır. */
const ARALIK = Number(process.env.PARASUT_ARALIK_MS ?? 1100);
let sonIstek = 0;

async function cagir(url: string, erisim: string, yontem = "GET", govde?: unknown): Promise<Response> {
  const sira = Math.max(Date.now(), sonIstek + ARALIK);
  sonIstek = sira;
  await bekle(sira - Date.now());
  return fetch(url, {
    method: yontem,
    headers: { Authorization: `Bearer ${erisim}`, Accept: "application/vnd.api+json", ...(govde ? { "Content-Type": "application/vnd.api+json" } : {}) },
    body: govde ? JSON.stringify(govde) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });
}

/** Firmanın bir kaynağını okur. 401'de bir kez yeniler; 429 ve 5xx'te bekleyip en çok üç kez daha dener. */
export const parasutOku = (yol: string) => istek("GET", yol);

/**
 * Paraşüt'e yazar. Sunucu hatasında ya da yanıt gelmediğinde kendiliğinden yinelenmez: istek
 * işlenmiş olabilir. Çağıran, yinelemeden önce Paraşüt'teki durumu okumalıdır.
 */
export const parasutYaz = (yontem: "POST" | "DELETE", yol: string, govde?: unknown) => istek(yontem, yol, govde);

async function istek(yontem: string, yol: string, govde?: unknown): Promise<Yanit> {
  const firma = (await baglantiOku())?.firma;
  if (!firma) throw new ParasutHatasi("Paraşüt hesabı bağlı değil ya da firma seçilmedi.");
  let erisim = await erisimAnahtari();
  let yenilendi = false;
  for (let deneme = 1; ; deneme++) {
    const r = await cagir(`${API}/${firma.id}/${yol}`, erisim, yontem, govde).catch((e) => {
      console.error("parasut", yontem, yol.split("?")[0], e instanceof Error ? e.message : e);
      throw new ParasutHatasi("Paraşüt'ten yanıt alınamadı. Biraz sonra yeniden deneyin.");
    });
    if (r.ok) return r.status === 204 ? { data: [] } : ((await r.json()) as Yanit);
    if (r.status === 401 && !yenilendi) {
      yenilendi = true;
      erisim = await erisimAnahtari(erisim);
      continue;
    }
    if ((r.status === 429 || (r.status >= 500 && yontem === "GET")) && deneme < 4) {
      const sure = Number(r.headers.get("retry-after"));
      await bekle(sure > 0 && sure <= 60 ? sure * 1000 : ARALIK * 5 * deneme);
      continue;
    }
    const ayrinti = ((await r.json().catch(() => null)) as { errors?: { title?: string; detail?: string; meta?: Record<string, unknown> }[] } | null)?.errors ?? [];
    console.error("parasut", yontem, r.status, yol.split("?")[0]);
    const mesaj: Record<number, string> = {
      401: YENIDEN_BAGLAN,
      402: "Paraşüt kullanım süreniz sona ermiş görünüyor.",
      403: "Paraşüt bu firmaya erişime izin vermedi. Paraşüt'te Ayarlar > Kullanıcılar bölümünden kullanıcınızın \"Uygulama Entegrasyonları\" yetkisini açın.",
      429: "Paraşüt istek sınırı doldu. Bir süre sonra yeniden deneyin.",
    };
    // 400 ve 422'de Paraşüt neyin eksik olduğunu yazar; kullanıcı bunu görmelidir.
    const neden = [400, 422].includes(r.status) ? ayrinti.map((e) => metin(e.detail) || metin(e.title)).filter(Boolean).join(" ").slice(0, 500) : "";
    throw new ParasutHatasi(neden ? `Paraşüt: ${neden}` : (mesaj[r.status] ?? `Paraşüt isteği yanıtlamadı (${r.status}).`), r.status, ayrinti[0]?.meta);
  }
}

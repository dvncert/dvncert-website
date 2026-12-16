import { and, count, eq, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { crmCariler, crmEvraklar, crmEvrakParcalari, crmIsler } from "@/lib/db/schema";
import { coz, sifrele } from "@/lib/kripto";
import { DOSYA_TURLERI, EVRAK_ADLARI, EVRAK_MAKS_BAYT, PARCA_BAYT, uzanti } from "@/lib/crm/hesap";
import { cerezGozetimi } from "@/lib/crm/musteri-baglantisi";
import { cerezTeklifi } from "@/lib/crm/teklif-veri";

/**
 * Parçalı evrak yükleme: POST (künye) → PUT ?id&sira (ham parça) → PATCH ?id (doğrula ve tamamla).
 * Ekip oturumla, müşteri onay bağlantısının çereziyle yükler; müşteri yalnızca
 * kendi carisine ve onayladığı gözetime ya da teklife dosya ekleyebilir.
 */

const MUSTERI_DOSYA_SINIRI = 30;
const hata = (mesaj: string, status = 400) => Response.json({ hata: mesaj }, { status });

/** Müşteri kipinde (?musteri=gozetim|teklif) oturum dikkate alınmaz. */
async function yukleyen(req: Request) {
  const kip = new URL(req.url).searchParams.get("musteri");
  if (kip === "teklif") {
    const k = await cerezTeklifi();
    return k?.t.durum === "onaylandi" ? { tip: "musteri" as const, cariId: k.musteri.id, isId: null, gozetimId: null, teklifId: k.t.id } : null;
  }
  if (kip) {
    const k = await cerezGozetimi();
    return k?.g.durum === "onaylandi" ? { tip: "musteri" as const, cariId: k.musteri.id, isId: k.is.id, gozetimId: k.g.id, teklifId: null } : null;
  }
  const oturum = await auth();
  return oturum?.user ? { tip: "ekip" as const } : null;
}
type Yukleyen = NonNullable<Awaited<ReturnType<typeof yukleyen>>>;

async function bekleyenEvrak(y: Yukleyen, id: number) {
  if (!Number.isInteger(id)) return null;
  const e = (await db.select().from(crmEvraklar).where(and(eq(crmEvraklar.id, id), eq(crmEvraklar.tamam, false))))[0];
  if (!e || e.yukleyen !== y.tip || (y.tip === "musteri" && (e.gozetimId !== y.gozetimId || e.teklifId !== y.teklifId))) return null;
  return e;
}

export async function POST(req: Request) {
  const y = await yukleyen(req);
  if (!y) return hata("Yetkisiz", 401);
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const metin = (k: string) => (typeof b?.[k] === "string" ? (b[k] as string).trim() : "");
  const dosyaAdi = metin("dosyaAdi").replace(/[\\/\u0000-\u001f]/g, "_").slice(-200);
  const mime = DOSYA_TURLERI[uzanti(dosyaAdi)];
  const boyut = Number(b?.boyut);
  const tur = metin("tur");
  if (!mime) return hata("Desteklenmeyen dosya türü. PDF, JPG, PNG, WEBP, DOCX veya XLSX yükleyin.");
  if (!Number.isInteger(boyut) || boyut <= 0 || boyut > EVRAK_MAKS_BAYT) return hata("Dosya en fazla 20 MB olabilir.");
  if (!(tur in EVRAK_ADLARI) || (tur === "belge" && y.tip === "musteri")) return hata("Geçersiz evrak türü.");
  const ad = tur === "ek" || tur === "belge" ? metin("ad").slice(0, 200) || (tur === "belge" ? EVRAK_ADLARI.belge : "") : EVRAK_ADLARI[tur];
  if (!ad) return hata("Doküman adını yazın.");

  let hedef: { cariId: number; isId: number | null; gozetimId: number | null; teklifId: number | null };
  if (y.tip === "musteri") {
    const [{ n }] = await db.select({ n: count() }).from(crmEvraklar).where(y.teklifId ? eq(crmEvraklar.teklifId, y.teklifId) : eq(crmEvraklar.gozetimId, y.gozetimId!));
    if (n >= MUSTERI_DOSYA_SINIRI) return hata("Dosya sayısı sınırına ulaşıldı. Lütfen bizimle iletişime geçin.");
    hedef = y;
  } else {
    const cariId = Number(b?.cariId);
    const isId = b?.isId ? Number(b.isId) : null;
    if (!Number.isInteger(cariId) || !(await db.select({ id: crmCariler.id }).from(crmCariler).where(eq(crmCariler.id, cariId)))[0]) return hata("Cari bulunamadı.");
    if (isId !== null && !(await db.select({ id: crmIsler.id }).from(crmIsler).where(and(eq(crmIsler.id, isId), eq(crmIsler.musteriId, cariId))))[0]) return hata("İş bulunamadı.");
    hedef = { cariId, isId, gozetimId: null, teklifId: null };
  }
  const [e] = await db
    .insert(crmEvraklar)
    .values({ cariId: hedef.cariId, isId: hedef.isId, gozetimId: hedef.gozetimId, teklifId: hedef.teklifId, tur, ad, dosyaAdi, mime, boyut, yukleyen: y.tip })
    .returning({ id: crmEvraklar.id });
  return Response.json({ id: e.id });
}

export async function PUT(req: Request) {
  const y = await yukleyen(req);
  if (!y) return hata("Yetkisiz", 401);
  const q = new URL(req.url).searchParams;
  const e = await bekleyenEvrak(y, Number(q.get("id")));
  if (!e) return hata("Yükleme bulunamadı.", 404);
  const sira = Number(q.get("sira"));
  if (!q.get("sira") || !Number.isInteger(sira) || sira < 0 || sira >= Math.ceil(e.boyut / PARCA_BAYT)) return hata("Geçersiz parça.");
  const ham = Buffer.from(await req.arrayBuffer());
  if (ham.length !== Math.min(PARCA_BAYT, e.boyut - sira * PARCA_BAYT)) return hata("Parça boyutu hatalı.");
  const veri = sifrele(ham);
  await db.insert(crmEvrakParcalari).values({ evrakId: e.id, sira, veri }).onConflictDoUpdate({
    target: [crmEvrakParcalari.evrakId, crmEvrakParcalari.sira],
    set: { veri },
  });
  return Response.json({ ok: true });
}

/** İçeriğin ilk baytları uzantıyla uyuşuyor mu? */
function imzaUygun(mime: string, b: Buffer): boolean {
  if (mime === "application/pdf") return b.subarray(0, 1024).includes("%PDF-");
  if (mime === "image/jpeg") return b[0] === 0xff && b[1] === 0xd8;
  if (mime === "image/png") return b.subarray(1, 4).toString("latin1") === "PNG";
  if (mime === "image/webp") return b.subarray(8, 12).toString("latin1") === "WEBP";
  return b.subarray(0, 2).toString("latin1") === "PK"; // docx / xlsx
}

export async function PATCH(req: Request) {
  const y = await yukleyen(req);
  if (!y) return hata("Yetkisiz", 401);
  const e = await bekleyenEvrak(y, Number(new URL(req.url).searchParams.get("id")));
  if (!e) return hata("Yükleme bulunamadı.", 404);
  const [{ n }] = await db.select({ n: count() }).from(crmEvrakParcalari).where(eq(crmEvrakParcalari.evrakId, e.id));
  const ilk = (await db.select({ veri: crmEvrakParcalari.veri }).from(crmEvrakParcalari).where(and(eq(crmEvrakParcalari.evrakId, e.id), eq(crmEvrakParcalari.sira, 0))))[0];
  if (!ilk || n !== Math.ceil(e.boyut / PARCA_BAYT)) return hata("Dosya eksik yüklendi, tekrar deneyin.");
  if (!imzaUygun(e.mime, coz(ilk.veri))) {
    await db.delete(crmEvraklar).where(eq(crmEvraklar.id, e.id));
    return hata("Dosya içeriği uzantısıyla uyuşmuyor.");
  }
  await db.update(crmEvraklar).set({ tamam: true, olusturulma: sql`now()` }).where(eq(crmEvraklar.id, e.id));
  return Response.json({ ok: true });
}

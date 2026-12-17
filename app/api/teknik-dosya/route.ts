import { createHash, randomBytes } from "node:crypto";
import { and, eq, gte, isNotNull, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { basvuruDosyalari as d } from "@/lib/db/schema";
import { coz, sifrele } from "@/lib/kripto";
import { istekAdresi } from "@/lib/istemci";
import { DOSYA_LIMIT, TOPLAM_LIMIT, turUygun } from "@/lib/teknik-dosya";

function uygun(ad: string, b: Buffer) {
  switch (ad.split(".").pop()?.toLowerCase()) {
    case "pdf": return b.subarray(0, 5).toString() === "%PDF-";
    case "jpg": case "jpeg": return b.subarray(0, 3).toString("hex") === "ffd8ff";
    case "png": return b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
    case "webp": return b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP";
    case "docx": case "xlsx": return b.subarray(0, 4).toString("hex") === "504b0304" &&
      b.includes("[Content_Types].xml") && b.includes(ad.toLowerCase().endsWith(".docx") ? "word/document.xml" : "xl/workbook.xml");
    default: return false;
  }
}

export async function POST(req: Request) {
  const hata = (hata: string, status = 400) => Response.json({ hata }, { status });
  if (req.headers.get("x-basvuru") !== "urun") return hata("Geçersiz istek.");
  const boyut = Number(req.headers.get("content-length"));
  if (!(boyut > 0 && boyut <= DOSYA_LIMIT)) return hata("Dosya boş veya 4 MB sınırını aşıyor.");
  let ad: string;
  try { ad = decodeURIComponent(req.headers.get("x-dosya") || "").replace(/[\\/\x00-\x1f"\x7f]/g, "_").slice(-200); }
  catch { return hata("Dosya adı okunamadı."); }
  if (!turUygun(ad)) return hata("Bu dosya türü desteklenmiyor.");
  const b = Buffer.from(await req.arrayBuffer());
  if (b.length !== boyut || !uygun(ad, b)) return hata("Dosya içeriği uzantısıyla eşleşmiyor.");
  const ip = await istekAdresi();
  const anahtar = randomBytes(32).toString("hex");
  const ok = await db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"ce:" + ip}))`);
    const [r] = await tx.select({ n: sql<number>`count(*)::int`, toplam: sql<number>`coalesce(sum(${d.boyut}),0)::int` })
      .from(d).where(and(eq(d.ip, ip), gte(d.tarih, new Date(Date.now() - 3600000))));
    if (r.n >= 60 || r.toplam + boyut > 3 * TOPLAM_LIMIT) return false;
    await tx.insert(d).values({ ad, ip, boyut, veri: sifrele(b), anahtar: createHash("sha256").update(anahtar).digest("hex") });
    return true;
  });
  return ok ? Response.json({ anahtar }) : hata("Yükleme sınırına ulaşıldı. Daha sonra tekrar deneyin.", 429);
}

export async function GET(req: Request) {
  if (!(await auth())?.user) return new Response(null, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1 || id >= 2 ** 31) return new Response(null, { status: 400 });
  const [file] = await db.select({ ad: d.ad, veri: d.veri }).from(d).where(and(eq(d.id, id), isNotNull(d.basvuruId)));
  if (!file) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(coz(file.veri)), { headers: {
    "Content-Type": "application/octet-stream", "X-Content-Type-Options": "nosniff",
    "Content-Disposition": "attachment; filename*=UTF-8''" + encodeURIComponent(file.ad).replaceAll("'", "%27"),
    "Cache-Control": "private, no-store",
  } });
}

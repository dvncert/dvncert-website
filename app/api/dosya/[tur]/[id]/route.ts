import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { logoDosyalari, dokumanlar, formGonderileri } from "@/lib/db/schema";
import { auth } from "@/auth";
import { coz } from "@/lib/kripto";

const EKRANDA_ACILAN = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"]);

/**
 * Veritabanında saklanan binary dosyaları (PDF / DOCX / XLSX / görsel vb.) sunar.
 * /api/dosya/{tur}/{id}  — tur: logo | dokuman | basvuru
 *
 * Görseller için /api/gorsel rotası kullanılır (WebP'e çevrilmiş kapaklar).
 * Bu rota orijinal binary'yi olduğu gibi indirilebilir biçimde döner.
 */
export async function GET(req: Request, { params }: { params: Promise<{ tur: string; id: string }> }) {
  const { tur, id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1 || n > 2_147_483_647) return new Response("Geçersiz id", { status: 400 });

  // Kariyer başvurusu CV'leri kişisel veridir — yalnızca admin oturumuyla erişilir.
  if (tur === "basvuru" && !(await auth())?.user) return new Response("Bulunamadı", { status: 404 });

  let satir: { v: Buffer | null; mime: string | null; ad?: string | null; yayinda?: boolean } | undefined;
  if (tur === "logo") {
    satir = (
      await db
        .select({ v: logoDosyalari.dosyaVeri, mime: logoDosyalari.dosyaMime, ad: logoDosyalari.dosyaAdi, yayinda: logoDosyalari.yayinda })
        .from(logoDosyalari)
        .where(eq(logoDosyalari.id, n))
        .limit(1)
    )[0];
  } else if (tur === "dokuman") {
    satir = (
      await db
        .select({ v: dokumanlar.dosyaVeri, mime: dokumanlar.dosyaMime, ad: dokumanlar.dosyaAdi, yayinda: dokumanlar.yayinda })
        .from(dokumanlar)
        .where(eq(dokumanlar.id, n))
        .limit(1)
    )[0];
  } else if (tur === "basvuru") {
    // Kariyer başvurusunda yüklenen CV (yalnızca admin panelinden erişilir).
    satir = (
      await db
        .select({ v: formGonderileri.dosyaVeri, mime: formGonderileri.dosyaMime, ad: formGonderileri.dosyaAdi })
        .from(formGonderileri)
        .where(eq(formGonderileri.id, n))
        .limit(1)
    )[0];
  } else {
    return new Response("Geçersiz tür", { status: 400 });
  }

  if (!satir?.v) return new Response("Bulunamadı", { status: 404 });
  // Yayından kaldırılan logo ve dokümanı yalnızca yönetici açar.
  const gizli = tur === "basvuru" || !satir.yayinda;
  if (gizli && tur !== "basvuru" && !(await auth())?.user) return new Response("Bulunamadı", { status: 404 });

  // CV'ler depoda şifreli olabilir (bkz. lib/kripto.ts). coz() şifreli
  // değilse veriyi aynen döndürür; diğer türler zaten düz metin.
  const veri = tur === "basvuru" ? coz(satir.v) : satir.v;

  // Kayıttaki tür yükleyenin beyanıdır. Betik çalıştırabilen türler (SVG, HTML, XML) tarayıcıda sayfa olarak açılmaz;
  // SVG logolar <img> içinde çalışmaya devam eder.
  const kayitli = (satir.mime ?? "").toLowerCase();
  const inline = EKRANDA_ACILAN.has(kayitli);
  const mime = inline || (tur === "logo" && kayitli === "image/svg+xml") || /^application\/(msword|vnd\.[\w.-]+)$/.test(kayitli) ? kayitli : "application/octet-stream";
  // Dosya güncellendiğinde URL'deki ?v= damgası değişir (bkz. lib/faz2-icerik.ts).
  // Damgalı istekler uzun süre cache'lenebilir; damgasız istekler (eski linkler,
  // admin panel bağlantıları) her seferinde doğrulanmalı — aksi halde içerik
  // değişse bile tarayıcı/CDN eski dosyayı sunar.
  // CV'ler kişisel veri: hiçbir ara katmanda cache'lenmemeli.
  const surumlu = new URL(req.url).searchParams.has("v");
  const headers: Record<string, string> = {
    "Content-Type": mime,
    "Cache-Control":
      gizli
        ? "private, no-store"
        : surumlu
          ? "public, max-age=31536000, immutable"
          : "public, max-age=0, must-revalidate",
    // Chrome'un PDF görüntüleyicisi "sandbox" altında açılmaz; PDF zaten sitenin yetkisiyle betik çalıştıramaz.
    ...(mime === "application/pdf" ? {} : { "Content-Security-Policy": "sandbox; default-src 'none'; style-src 'unsafe-inline'" }),
  };
  if (satir.ad) {
    const disp = inline ? "inline" : "attachment";
    // RFC 5987: ASCII fallback + UTF-8 filename
    const guvenli = satir.ad.replace(/[^\x20-\x7e]|["\\]/g, "_");
    headers["Content-Disposition"] = `${disp}; filename="${guvenli}"; filename*=UTF-8''${encodeURIComponent(satir.ad)}`;
  }

  return new Response(new Uint8Array(veri), { headers });
}

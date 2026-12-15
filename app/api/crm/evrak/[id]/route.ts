import { and, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { crmEvraklar, crmEvrakParcalari } from "@/lib/db/schema";
import { coz } from "@/lib/kripto";
import { PARCA_BAYT } from "@/lib/crm/hesap";

/** Evrak görüntüleme / indirme (?indir=1). Yalnızca ekip oturumuyla. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const oturum = await auth();
  if (!oturum?.user) return new Response("Bulunamadı", { status: 404 });
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return new Response("Geçersiz id", { status: 400 });
  const e = (await db.select().from(crmEvraklar).where(and(eq(crmEvraklar.id, id), eq(crmEvraklar.tamam, true))))[0];
  if (!e) return new Response("Bulunamadı", { status: 404 });

  // Parça parça akıtılır: yanıt, fonksiyonun gövde boyutu sınırına takılmaz.
  const parcaSayisi = Math.ceil(e.boyut / PARCA_BAYT);
  let sira = 0;
  const akis = new ReadableStream<Uint8Array>({
    async pull(c) {
      if (sira >= parcaSayisi) return c.close();
      const p = (await db.select({ veri: crmEvrakParcalari.veri }).from(crmEvrakParcalari).where(and(eq(crmEvrakParcalari.evrakId, id), eq(crmEvrakParcalari.sira, sira))))[0];
      if (!p) return c.error(new Error("Evrak parçası eksik"));
      sira++;
      c.enqueue(new Uint8Array(coz(p.veri)));
    },
  });
  const inline = !new URL(req.url).searchParams.has("indir") && (e.mime.startsWith("image/") || e.mime === "application/pdf");
  return new Response(akis, {
    headers: {
      "Content-Type": e.mime,
      "Cache-Control": "private, no-store",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${e.dosyaAdi.replace(/[^\x20-\x7e]|"/g, "_")}"; filename*=UTF-8''${encodeURIComponent(e.dosyaAdi)}`,
    },
  });
}

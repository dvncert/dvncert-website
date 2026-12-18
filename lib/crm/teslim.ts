import "server-only";
import { and, eq, gte, inArray, isNotNull, isNull, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmBildirimler } from "@/lib/db/schema";
import { crmAyarlari } from "./ayarlar";
import { ulasmadiBildir } from "./bildirim";
import { type TeslimDurumu, teslimIlerler } from "./hesap";

/** Resend'in olay adları (webhook'ta "email." önekiyle gelir). */
export const TESLIM_OLAYLARI: Record<string, TeslimDurumu> = {
  delivery_delayed: "gecikti",
  delivered: "iletildi",
  opened: "acildi",
  clicked: "tiklandi",
  bounced: "ulasmadi",
  failed: "ulasmadi",
  suppressed: "ulasmadi",
  complained: "spam",
};

type Kayit = typeof crmBildirimler.$inferSelect;

/** Basım talebinde aynı e-posta her iş için ayrı kayıttır; durum hepsine yazılır. Aynı olay iki kez işlenirse uyarı bir kez gider. */
export async function teslimYaz(b: Kayit, teslim: TeslimDurumu, tarih: Date | null) {
  if (!b.saglayiciId || !teslimIlerler(b.teslim, teslim)) return;
  const yazilan = await db.update(crmBildirimler).set({ teslim, teslimTarihi: tarih })
    .where(and(eq(crmBildirimler.saglayiciId, b.saglayiciId), b.teslim === null ? isNull(crmBildirimler.teslim) : eq(crmBildirimler.teslim, b.teslim)))
    .returning({ id: crmBildirimler.id });
  // Ekibe giden uyarının kendisi ulaşmazsa yeniden uyarı üretilmez.
  if (yazilan.length && teslim === "ulasmadi" && b.tur !== "ulasmadi") await ulasmadiBildir(b);
}

let son = 0;
/**
 * Son 30 günün teslim durumlarını Resend'den alır. Hesabın tek webhook hakkı DBYS'de olduğu için sorgulanır.
 * Dakikada bir istek gider; hata sayfayı durdurmaz. Resend olay saatini vermediğinden tarih boş kalır.
 */
export async function teslimleriYenile(): Promise<void> {
  const anahtar = process.env.RESEND_API_KEY;
  if (!anahtar || Date.now() - son < 60_000) return;
  son = Date.now();
  try {
    const bekleyen = new Map((await db.select().from(crmBildirimler).where(and(
      isNotNull(crmBildirimler.saglayiciId),
      gte(crmBildirimler.olusturulma, new Date(Date.now() - 30 * 86_400_000)),
      or(isNull(crmBildirimler.teslim), inArray(crmBildirimler.teslim, ["gecikti", "iletildi", "acildi"])),
    ))).map((b) => [b.saglayiciId!, b]));
    let sonra = "";
    for (let sayfa = 0; sayfa < 5 && bekleyen.size; sayfa++) {
      const r = await fetch(`https://api.resend.com/emails?limit=100${sonra && `&after=${sonra}`}`, { headers: { Authorization: `Bearer ${anahtar}` }, cache: "no-store", signal: AbortSignal.timeout(4000) });
      if (!r.ok) throw new Error(`Resend ${r.status}`);
      const { data, has_more } = (await r.json()) as { data: { id: string; last_event: string }[]; has_more: boolean };
      for (const e of data) {
        const b = bekleyen.get(e.id), teslim = TESLIM_OLAYLARI[e.last_event];
        bekleyen.delete(e.id);
        if (b && teslim) await teslimYaz(b, teslim, null);
      }
      if (!has_more || !data.length) break;
      sonra = data[data.length - 1].id;
    }
  } catch (e) {
    console.error("E-posta teslim durumları alınamadı:", e);
  }
}

/** Tekliflerin son müşteri gönderimi (test mailleri ve ekibe giden yanıt bildirimleri hariç). */
export async function sonGonderimler(teklifIdler: number[]) {
  if (!teklifIdler.length) return new Map<number, Kayit>();
  const { ekipEposta } = await crmAyarlari();
  const r = await db.select().from(crmBildirimler).where(and(inArray(crmBildirimler.teklifId, teklifIdler), eq(crmBildirimler.tur, "teklif"), ne(crmBildirimler.alici, ekipEposta))).orderBy(crmBildirimler.id);
  return new Map(r.map((b) => [b.teklifId!, b]));
}

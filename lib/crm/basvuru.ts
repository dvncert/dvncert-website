import "server-only";
import { egitimler } from "@/lib/egitimler";
import { kapsamOnerisi } from "@/lib/basvuru-kapsami";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { basvuruDosyalari as d, formGonderileri as f } from "@/lib/db/schema";

export async function basvurular(id?: number) {
  const rows = await db.select({ id: f.id, ad: f.ad, telefon: f.telefon, email: f.email, konu: f.konu,
    mesaj: f.mesaj, bilgi: f.ekVeri, tarih: f.olusturulma, durum: f.durum })
    .from(f).where(and(eq(f.tip, "basvuru"), id === undefined ? undefined : eq(f.id, id))).orderBy(desc(f.id));
  const ids = rows.filter(r => r.bilgi?.tur === "urun").map(r => r.id);
  const belgeler = ids.length ? await db.select({ id: d.id, basvuru: d.basvuruId, urun: d.urun, ad: d.ad })
    .from(d).where(inArray(d.basvuruId, ids)).orderBy(d.id) : [];
  return rows.map(({ bilgi, ...r }) => {
    const oku = (k: string) => String(bilgi?.[k] ?? "");
    const merkez = oku("merkez").replace(/\s+/g, " ");
    const sube = oku("sube");
    const denetim = oku("tur") === "denetim";
    const yer = denetim ? oku("nokta") + " nokta" : oku("yer");
    const kapsam = denetim ? [
      oku("saha") && "Denetlenecek yerler — " + oku("saha"),
      [yer, oku("siklik"), oku("ayrinti"), oku("donem")].filter(Boolean).join(" · "),
      oku("kriter") && "İncelenecek konular — " + oku("kriter"),
      oku("beklenti") && "Denetimden beklentiler — " + oku("beklenti"),
      oku("kapsam"),
    ].filter(Boolean).join("\n") : [oku("tur") === "egitim" && oku("egitimBeklentisi") && "Eğitimden beklentiler — " + oku("egitimBeklentisi"), oku("kapsam")].filter(Boolean).join("\n");
    const kodlar = oku("egitimKodlari").split("|");
    const kurslar = oku("tur") === "egitim" ? egitimler.filter(e => kodlar.includes(e.slug)).map(({ slug, baslik }) => ({ slug, baslik })) : [];
    return { ...r, kurslar, belgeler: belgeler.filter(x => x.basvuru === r.id), sektor: oku("sektor"), faaliyet: oku("faaliyet"), oneri: kapsamOnerisi(kapsam, oku("faaliyet")), tur: oku("tur"), akreditasyon: oku("akreditasyon"), ayrinti: oku("ayrinti"), merkez, sube, yer, unvan: oku("firma"), calisan: oku("calisan"), kapsam,
      adresler: denetim ? "" : [yer === "Şube" ? "" : merkez, yer === "Merkez" ? "" : sube].filter(Boolean).join("\n") };
  });
}

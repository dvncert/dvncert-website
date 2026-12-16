"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull, ne } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { crmCariHareketleri, crmCariler, crmIsler, crmTeklifler } from "@/lib/db/schema";
import { teklifBildir, teklifFaturaBildir } from "@/lib/crm/bildirim";
import { bugun, KDV_ORANI, kurusDb, paraYaz, tarihGecerli } from "@/lib/crm/hesap";
import { isAcilir, otomatikTutar, TEKLIF_TURLERI, teklifHesapla, teklifOku, tutariDagit, type TeklifGirdisi, type TeklifTuru } from "@/lib/crm/teklif";
import { kalemleriTamamla, teklifGetir } from "@/lib/crm/teklif-veri";
import { gunEkle, muhatap } from "@/lib/crm/veri";
import { yetkiKontrol } from "@/lib/crm/yetki";

function don(yol: string, kod: string): never {
  revalidatePath("/crm", "layout");
  redirect(`${yol}${yol.includes("?") ? "&" : "?"}m=${kod}&t=${Date.now()}`);
}
const yeniToken = () => randomBytes(24).toString("hex");
const yolu = (id: number) => `/crm/teklifler/${id}`;
const getir = (fd: FormData) => teklifGetir(Number(fd.get("id")));

type Yeni = Omit<typeof crmTeklifler.$inferInsert, "no" | "token">;
type Islem = Parameters<Parameters<typeof db.transaction>[0]>[0];
async function teklifEkle(tx: Islem, t: Yeni): Promise<number> {
  const token = yeniToken();
  const [y] = await tx.insert(crmTeklifler).values({ ...t, token, no: token.slice(0, 30) }).returning({ id: crmTeklifler.id });
  await tx.update(crmTeklifler).set({ no: `TKF-${bugun().slice(0, 4)}-${String(y.id).padStart(4, "0")}` }).where(eq(crmTeklifler.id, y.id));
  return y.id;
}

/** Hata metni döner; başarılıysa teklif sayfasına yönlendirir. */
export async function teklifKaydet(g: TeklifGirdisi): Promise<{ hata: string }> {
  await yetkiKontrol();
  const o = teklifOku(g);
  if (typeof o === "string") return { hata: o };
  const { yeni, tutar, ...alanlar } = o;
  const kalemler = await kalemleriTamamla(g.tur, o.kalemler);
  const maliyetsiz = kalemler.filter((k) => k.alis === undefined);
  if (tutar === null && maliyetsiz.length) return { hata: g.tur === "danismanlik" ? "Maliyeti ya da teklif tutarını girin." : `Maliyeti bilinmiyor: ${maliyetsiz.map((k) => k.ad).join(", ")}. Maliyeti ya da teklif tutarını girin.` };
  const teklifTutari = tutar ?? otomatikTutar(teklifHesapla({ kalemler, kdvOrani: KDV_ORANI }).alis);
  if (!teklifTutari) return { hata: "Maliyet 0 TL olduğu için tutar hesaplanamadı. Teklif tutarını girin." };
  const temel = {
    ...alanlar,
    kalemler: tutariDagit(kalemler, teklifTutari),
    odeme: o.odeme || null,
    sartlar: o.sartlar || null,
    guncellenme: new Date(),
  };
  const musteriId = Number(g.musteriId);
  if (musteriId) {
    const [m] = await db.select({ tip: crmCariler.tip }).from(crmCariler).where(eq(crmCariler.id, musteriId));
    if (m?.tip !== "musteri") return { hata: "Müşteri bulunamadı, yeniden seçin." };
  }

  if (g.id) {
    const eski = await teklifGetir(Number(g.id));
    if (!eski || eski.t.tur !== g.tur) return { hata: "Teklif bulunamadı." };
    if (!musteriId) return { hata: "Müşteri seçin." };
    // Müşteriye gitmiş teklif değişirse yeni revizyon olur ve yeniden gönderilmesi gerekir.
    const gitmis = eski.t.durum !== "taslak";
    const [ok] = await db
      .update(crmTeklifler)
      .set({ ...temel, musteriId, ...(gitmis ? { durum: "taslak", revizyon: eski.t.revizyon + 1, gonderimTarihi: null, yanitTarihi: null, yanitlayan: null, yanitGorev: null, yanitNotu: null } : {}) })
      .where(and(eq(crmTeklifler.id, eski.t.id), eq(crmTeklifler.durum, eski.t.durum), eq(crmTeklifler.revizyon, eski.t.revizyon), ne(crmTeklifler.durum, "onaylandi")))
      .returning({ id: crmTeklifler.id });
    if (!ok) return { hata: "Teklif onaylandığı veya başka bir yerde değiştiği için kaydedilemedi. Sayfayı yenileyin." };
    don(yolu(ok.id), "kaydedildi");
  }

  const hazirlayan = (await auth())?.user?.name?.slice(0, 160) ?? null;
  const id = await db.transaction(async (tx) => {
    const mId = musteriId || (await tx.insert(crmCariler).values({ tip: "musteri", unvan: yeni.unvan, yetkili: yeni.yetkili || null, email: yeni.email || null, telefon: yeni.telefon || null }).returning({ id: crmCariler.id }))[0].id;
    return teklifEkle(tx, { ...temel, tur: g.tur, musteriId: mId, kdvOrani: KDV_ORANI, hazirlayan });
  });
  don(yolu(id), "kaydedildi");
}

export async function teklifKopyala(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k) return;
  const { tur, musteriId, kalemler, detay, kdvOrani, odeme, sartlar } = k.t;
  const hazirlayan = (await auth())?.user?.name?.slice(0, 160) ?? null;
  const tamam = await kalemleriTamamla(tur, kalemler);
  const id = await db.transaction((tx) => teklifEkle(tx, { tur, musteriId, kalemler: tamam, detay, kdvOrani, odeme, sartlar, hazirlayan, tarih: bugun(), gecerlilik: gunEkle(bugun(), 30) }));
  don(`${yolu(id)}/duzenle`, "kopya");
}

export async function teklifSil(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k) return;
  const [s] = await db.delete(crmTeklifler).where(and(eq(crmTeklifler.id, k.t.id), isNull(crmTeklifler.islenme))).returning({ id: crmTeklifler.id });
  if (!s) don(yolu(k.t.id), "teklifislendi");
  don("/crm/teklifler", "silindi");
}

/** E-postayla gönderir ya da (paylas=1) yalnızca müşteri bağlantısını açar. */
export async function teklifGonder(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k || !["taslak", "gonderildi"].includes(k.t.durum)) return;
  const geri = yolu(k.t.id);
  if (k.t.gecerlilik < bugun()) don(geri, "teklifsure");
  const paylas = fd.get("paylas") === "1";
  if (!paylas) {
    const m = await muhatap(k.musteri);
    if (!m.email) don(geri, m.danisman ? "danismaneposta" : "epostayok");
    if (!(await teklifBildir(k.t, k.musteri, String(fd.get("not") ?? "").trim().slice(0, 2000)))) don(geri, "gonderilemedi");
  }
  await db
    .update(crmTeklifler)
    .set({ durum: "gonderildi", gonderimTarihi: new Date() })
    .where(and(eq(crmTeklifler.id, k.t.id), eq(crmTeklifler.durum, k.t.durum), eq(crmTeklifler.revizyon, k.t.revizyon)));
  don(geri, paylas ? "baglanti" : "gonderildi");
}

/** Telefonla ya da imzalı nüshayla gelen yanıtın ekip tarafından işlenmesi. */
export async function teklifYanitiIsle(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  const durum = String(fd.get("durum"));
  if (!k || !["onaylandi", "reddedildi"].includes(durum)) return;
  await db
    .update(crmTeklifler)
    .set({ durum, yanitTarihi: new Date(), yanitlayan: null, yanitGorev: null, yanitNotu: "Yanıt ekip tarafından işlendi" })
    .where(and(eq(crmTeklifler.id, k.t.id), eq(crmTeklifler.durum, k.t.durum), eq(crmTeklifler.revizyon, k.t.revizyon), isNull(crmTeklifler.islenme)));
  don(yolu(k.t.id), "kaydedildi");
}

/** Çift tıklamada ikinci istek hiçbir satır güncellemez ve durur. */
const isleme = (tx: Islem, id: number) =>
  tx.update(crmTeklifler).set({ islenme: new Date() }).where(and(eq(crmTeklifler.id, id), eq(crmTeklifler.durum, "onaylandi"), isNull(crmTeklifler.islenme))).returning({ id: crmTeklifler.id });

/** Onaylanan sistem ve ürün teklifleri: her kalem için bir iş açılır; teklif tutarı işlere maliyet oranında bölünür. */
export async function tekliftenIsAc(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k || !isAcilir(k.t.tur)) return;
  const { t, musteri } = k;
  const tamam = await db.transaction(async (tx) => {
    if (!(await isleme(tx, t.id)).length) return false;
    await tx.insert(crmIsler).values(
      t.kalemler.map((x) => ({
        musteriId: t.musteriId,
        tedarikciId: x.tedarikciId ?? null,
        standart: x.ad,
        akreditasyon: x.akreditasyon ?? "",
        kapsam: (t.tur === "urun" ? [x.urun, x.marka && `Marka: ${x.marka}`, x.tip && `Model / tip: ${x.tip}`].filter(Boolean).join("\n") : t.detay.kapsam) || null,
        kapsamEn: t.detay.kapsamEn || null,
        satisFiyati: kurusDb(x.fiyat),
        alisFiyati: kurusDb(x.alis ?? 0),
        kdvOrani: t.kdvOrani,
        notlar: [`Teklif: ${t.no}`, t.detay.gozetim ? `Teklifteki toplam yıllık gözetim bedeli: ${paraYaz(t.detay.gozetim)} + KDV` : ""].filter(Boolean).join("\n"),
      })),
    );
    if (!musteri.belgeAdresleri && t.detay.adresler) await tx.update(crmCariler).set({ belgeAdresleri: t.detay.adresler }).where(eq(crmCariler.id, musteri.id));
    return true;
  });
  if (tamam) don(`/crm/cariler/${t.musteriId}?sekme=isler`, "teklifis");
}

/** Eğitim ve danışmanlık tamamlanınca: satış cariye yazılır, muhasebeye fatura bildirimi gider. */
export async function teklifiCariyeIsle(fd: FormData) {
  await yetkiKontrol();
  const k = await getir(fd);
  if (!k || isAcilir(k.t.tur)) return;
  const { t, musteri } = k;
  const tarih = String(fd.get("tarih") ?? "");
  if (!tarihGecerli(tarih)) don(yolu(t.id), "tarih");
  const h = teklifHesapla(t);
  const tamam = await db.transaction(async (tx) => {
    if (!(await isleme(tx, t.id)).length) return false;
    if (h.toplam > 0 && !musteri.parasutId) {
      await tx.insert(crmCariHareketleri).values({
        cariId: t.musteriId, tur: "satis", tarih, aciklama: `${TEKLIF_TURLERI[t.tur as TeklifTuru].ad} (${t.no})`,
        matrah: kurusDb(h.matrah), kdv: kurusDb(h.kdv), toplam: kurusDb(h.toplam), kaynak: `teklif:${t.id}:satis`,
      });
    }
    return true;
  });
  if (!tamam) return;
  if (h.toplam === 0) don(yolu(t.id), "kaydedildi");
  don(yolu(t.id), (await teklifFaturaBildir(t, musteri, tarih)) ? "belge" : "muhasebe");
}

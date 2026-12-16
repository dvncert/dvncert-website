import "server-only";
import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, inArray, isNotNull, isNull, like, lt, ne, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler, crmFaturaKesimleri as k, crmFaturalar, crmGozetimler, crmIsler, crmTeklifler } from "@/lib/db/schema";
import { adresiAyir, type FaturaKalemi, type Senaryo, YENI_URUN } from "./fatura";
import { dbKurus, gozetimAdi, kdvHesapla, kurusDb } from "./hesap";
import { baglantiOku, type Kaynak, metin, ParasutHatasi, parasutOku, parasutTanimli, parasutYaz, type Yanit } from "./parasut";
import { cariyiYenile, eslestir, faturaPdfAl, faturayiKaydet, tekIliski } from "./parasut-esitle";
import { teklifHesapla, TEKLIF_TURLERI, type TeklifTuru } from "./teklif";
import { musteri } from "./veri";

type Kesim = typeof k.$inferSelect;
type Cari = typeof crmCariler.$inferSelect;

export async function parasutHazir(): Promise<boolean> {
  return parasutTanimli() && Boolean((await baglantiOku())?.firma);
}

// ---------- Faturası kesilecek işler ----------
/** Faturası kesilmemiş tamamlanmış işler, gözetimler ve teklifler; kart verilmezse tüm kartlar. */
export async function faturalanacaklar(cariId?: number): Promise<(FaturaKalemi & { cariId: number })[]> {
  const fatura = sql<number>`coalesce(${crmIsler.faturaCariId}, ${crmIsler.musteriId})`;
  const [isler, gozetimler, teklifler] = await Promise.all([
    db
      .select({ is: crmIsler, ad: musteri.unvan, cariId: fatura })
      .from(crmIsler)
      .innerJoin(musteri, eq(crmIsler.musteriId, musteri.id))
      .where(and(eq(crmIsler.durum, "belgelendi"), eq(crmIsler.satisFaturali, true), isNull(crmIsler.faturaKesimId), cariId ? eq(fatura, cariId) : undefined))
      .orderBy(asc(crmIsler.id)),
    db
      .select({ g: crmGozetimler, is: crmIsler, ad: musteri.unvan, cariId: fatura })
      .from(crmGozetimler)
      .innerJoin(crmIsler, eq(crmGozetimler.isId, crmIsler.id))
      .innerJoin(musteri, eq(crmIsler.musteriId, musteri.id))
      .where(and(eq(crmGozetimler.durum, "tamamlandi"), eq(crmGozetimler.satisFaturali, true), isNull(crmGozetimler.faturaKesimId), ne(crmIsler.durum, "iptal"), cariId ? eq(fatura, cariId) : undefined))
      .orderBy(asc(crmGozetimler.id)),
    db
      .select()
      .from(crmTeklifler)
      .where(and(isNotNull(crmTeklifler.islenme), inArray(crmTeklifler.tur, ["egitim", "danismanlik"]), isNull(crmTeklifler.faturaKesimId), cariId ? eq(crmTeklifler.musteriId, cariId) : undefined))
      .orderBy(asc(crmTeklifler.id)),
  ]);
  const hizmet = (is: typeof crmIsler.$inferSelect, ad: string) => (is.faturaCariId && is.faturaCariId === is.tedarikciId ? `${ad} komisyon bedeli` : `${ad} hizmeti`);
  const liste = [
    ...isler.map(({ is, ad, cariId: c }) => ({
      kaynak: `is:${is.id}`, cariId: c, konu: is.standart, hizmet: hizmet(is, "belgelendirme"), firma: c === is.musteriId ? null : ad,
      tarih: is.belgeTarihi ?? "", tutar: dbKurus(is.satisFiyati), kdvOrani: is.kdvOrani, bildirildi: is.faturaBildirimi?.toISOString() ?? null,
    })),
    ...gozetimler.map(({ g, is, ad, cariId: c }) => ({
      kaynak: `gozetim:${g.id}`, cariId: c, konu: is.standart, hizmet: hizmet(is, gozetimAdi(g).toLocaleLowerCase("tr-TR")), firma: c === is.musteriId ? null : ad,
      tarih: g.tamamlanmaTarihi ?? "", tutar: dbKurus(g.satisFiyati), kdvOrani: is.kdvOrani, bildirildi: g.faturaBildirimi?.toISOString() ?? null,
    })),
    ...teklifler.map((t) => ({
      kaynak: `teklif:${t.id}`, cariId: t.musteriId, konu: t.kalemler.map((x) => x.ad).join(", "), hizmet: `${TEKLIF_TURLERI[t.tur as TeklifTuru].ad.toLocaleLowerCase("tr-TR")} hizmeti`, firma: null,
      tarih: t.islenme ? new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(t.islenme) : "", tutar: teklifHesapla(t).matrah, kdvOrani: t.kdvOrani, bildirildi: t.faturaBildirimi?.toISOString() ?? null,
    })),
  ];
  // Ücretsiz verilen belge tek başına faturalanmaz; aynı gün çıkan ücretli belgelerin açıklamasında yer alır.
  return liste.filter((x) => x.tutar > 0 || (x.kaynak.startsWith("is:") && liste.some((y) => y.tutar > 0 && y.cariId === x.cariId && y.firma === x.firma && y.tarih === x.tarih)));
}

/** Fatura bekleyen kartlar; muhasebeye bildirilmiş ya da dışarıda kesilmiş olanlar sayılmaz. */
export async function faturaBekleyenler() {
  const acik = (await faturalanacaklar()).filter((x) => !x.bildirildi);
  const idler = [...new Set(acik.filter((x) => x.tutar > 0).map((x) => x.cariId))];
  if (!idler.length) return [];
  const kartlar = await db.select({ id: crmCariler.id, unvan: crmCariler.unvan }).from(crmCariler).where(inArray(crmCariler.id, idler)).orderBy(asc(crmCariler.unvan));
  return kartlar.map((c) => {
    const kalemler = acik.filter((x) => x.cariId === c.id);
    return { ...c, konular: [...new Set(kalemler.map((x) => x.konu))], tutar: kalemler.reduce((t, x) => t + x.tutar, 0) };
  });
}

/** Kalemlerin kayıtlarını günceller; beklenen durumda olmayan varsa false döner. */
type Islem = Parameters<Parameters<typeof db.transaction>[0]>[0];
async function kaynaklariYaz(t: Islem, kaynaklar: string[], deger: { faturaKesimId: number } | { faturaBildirimi: Date }): Promise<boolean> {
  let n = 0;
  for (const [on, tablo] of [["is", crmIsler], ["gozetim", crmGozetimler], ["teklif", crmTeklifler]] as const) {
    const idler = kaynaklar.filter((x) => x.startsWith(`${on}:`)).map((x) => Number(x.split(":")[1]));
    if (idler.length) n += (await t.update(tablo).set(deger).where(and(inArray(tablo.id, idler), isNull(tablo.faturaKesimId))).returning({ id: tablo.id })).length;
  }
  return n === kaynaklar.length;
}
export const disaridaKesildi = (kaynaklar: string[]) => db.transaction((t) => kaynaklariYaz(t, kaynaklar, { faturaBildirimi: new Date() }));

// ---------- Form ----------
/** Paraşüt'teki hizmet kayıtları ve formun önerileri; son faturalarda kullanılan senaryo ve hizmet seçili gelir. */
export async function parasutSecenekleri(): Promise<{ urunler: { id: string; ad: string }[]; urunId: string; senaryo: Senaryo }> {
  const urunler: { id: string; ad: string }[] = [];
  for (let sayfa = 1, son = 1; sayfa <= son && sayfa <= 4; sayfa++) {
    const y = await parasutOku(`products?sort=name&page[size]=25&page[number]=${sayfa}`);
    son = y.meta?.total_pages ?? 1;
    for (const u of Array.isArray(y.data) ? y.data : []) if (!u.attributes.archived) urunler.push({ id: u.id, ad: metin(u.attributes.name) || `Ürün ${u.id}` });
  }
  const onceki = (await db.select({ urunId: k.urunId }).from(k).where(isNotNull(k.urunId)).orderBy(desc(k.id)).limit(1))[0]?.urunId;
  const secili = urunler.find((u) => u.id === onceki) ?? urunler.find((u) => u.ad.toLocaleLowerCase("tr-TR").includes("belgelendirme"));
  const sonFatura = (await db.select({ e: crmFaturalar.eBelge }).from(crmFaturalar).where(like(crmFaturalar.eBelge, "e_invoices/%")).orderBy(desc(crmFaturalar.tarih), desc(crmFaturalar.no)).limit(1))[0]?.e;
  const e = sonFatura ? await parasutOku(sonFatura).catch(() => null) : null;
  const senaryo = e && !Array.isArray(e.data) && e.data.attributes.scenario === "commercial" ? "commercial" : "basic";
  return { urunler, urunId: secili?.id ?? "", senaryo };
}

/** Faturanın kesilebilmesi için kartta eksik olan bilgiler. */
export function eksikFaturaBilgisi(c: Cari): string[] {
  return [
    ...(/^\d{10,11}$/.test(c.vergiNo ?? "") ? [] : ["vergi numarası"]),
    ...(c.vergiDairesi || c.vergiNo?.length === 11 ? [] : ["vergi dairesi"]),
    ...(c.adres ? [] : ["fatura adresi"]),
  ];
}

type Yeni = Pick<typeof k.$inferInsert, "cariId" | "tarih" | "vade" | "aciklama" | "matrah" | "kdvOrani" | "il" | "ilce" | "urunId" | "senaryo" | "olusturan">;
/** Kesimi kaydeder ve işleri bu faturaya ayırır. Paraşüt'e henüz bir şey gitmez. */
export async function kesimBaslat(yeni: Yeni, kaynaklar: string[]): Promise<number | null> {
  return db
    .transaction(async (t) => {
      const [y] = await t.insert(k).values({ ...yeni, anahtar: randomUUID() }).returning({ id: k.id });
      if (!(await kaynaklariYaz(t, kaynaklar, { faturaKesimId: y.id }))) throw new Error("ayrilmis");
      return y.id;
    })
    .catch((e) => {
      if (e instanceof Error && e.message === "ayrilmis") return null;
      throw e;
    });
}

// ---------- Kesim ----------
const ILISKI = "include=contact,payments,active_e_document";
const tekil = (y: Yanit) => (Array.isArray(y.data) ? null : y.data);
const yaz = (id: number, s: Partial<typeof k.$inferInsert>) => db.update(k).set(s).where(eq(k.id, id));
const KILIT_MS = 4 * 60_000;

async function kilitle<T>(id: number, is: (x: Kesim) => Promise<T>): Promise<T | null> {
  const [x] = await db.update(k).set({ kilit: new Date() }).where(and(eq(k.id, id), or(isNull(k.kilit), lt(k.kilit, new Date(Date.now() - KILIT_MS))))).returning();
  if (!x) return null;
  try {
    return await is(x);
  } finally {
    await yaz(id, { kilit: null });
  }
}

export type Ilerleme = { durum: "suruyor" | "pdf" | "bitti" | "hata"; adim: string; hata?: string };

/**
 * Kesimi bir adım ilerletir: taslak → resmileştirme → Paraşüt'ün işlemi bitirmesi → kayıt ve PDF.
 * Her adım Paraşüt'teki durumu okuyarak başlar; yarıda kalan istek ikinci faturaya yol açmaz.
 */
export async function kesimiIlerlet(id: number): Promise<Ilerleme> {
  const sonuc = await kilitle(id, async (x): Promise<Ilerleme> => {
    try {
      const s = x.durum === "kesildi" ? await pdfAdimi(x) : !x.parasutId ? await taslakAdimi(x) : await resmiAdimi(x, x.parasutId);
      if (x.hata) await yaz(id, { hata: null });
      return s;
    } catch (e) {
      const bilinen = e instanceof ParasutHatasi;
      if (!bilinen) console.error("fatura kesimi", e);
      const hata = bilinen ? e.message : "Fatura işlemi tamamlanamadı. Yeniden deneyin.";
      await yaz(id, { hata });
      return { durum: "hata", adim: "", hata };
    }
  });
  return sonuc ?? { durum: "suruyor", adim: "İşlem sürüyor..." };
}

/** Anahtarla daha önce oluşturulmuş fatura; yanıtı kaybolan istekten sonra buradan bulunur. */
async function anahtarlaBul(anahtar: string): Promise<Kaynak | null> {
  const y = await parasutOku(`sales_invoices/find_by_external_reference_key?external_reference_key=${anahtar}&include=active_e_document`).catch((e) => {
    if (e instanceof ParasutHatasi && e.durum === 404) return null;
    throw e;
  });
  return y && tekil(y);
}

async function parasutCarisi(c: Cari, x: Kesim): Promise<string> {
  if (c.parasutId) return c.parasutId;
  const y = await parasutOku(`contacts?filter[tax_number]=${c.vergiNo}`);
  const ayni = (Array.isArray(y.data) ? y.data : []).filter((f) => metin(f.attributes.tax_number) === c.vergiNo);
  const var_ = ayni.find((f) => !f.attributes.archived) ?? ayni[0];
  if (var_) {
    const [baska] = await db.select({ unvan: crmCariler.unvan }).from(crmCariler).where(eq(crmCariler.parasutId, var_.id));
    if (baska) throw new ParasutHatasi(`Bu vergi numarası Paraşüt'te "${baska.unvan}" kartına bağlı. Önce kartları kontrol edin.`);
    return var_.id;
  }
  const a = adresiAyir(c.adres);
  const yeni = tekil(
    await parasutYaz("POST", "contacts", {
      data: {
        type: "contacts",
        attributes: {
          name: c.unvan, account_type: "customer", contact_type: c.vergiNo?.length === 11 ? "person" : "company", tax_number: c.vergiNo, tax_office: c.vergiDairesi ?? "",
          address: a.il ? a.adres : c.adres, district: x.ilce, city: x.il, country: "Türkiye", email: c.email ?? undefined, phone: c.telefon ?? undefined, is_abroad: false,
        },
      },
    }),
  );
  if (!yeni) throw new ParasutHatasi("Paraşüt müşteri kaydını açmadı.");
  return yeni.id;
}

async function parasutUrunu(x: Kesim): Promise<string> {
  if (x.urunId) return x.urunId;
  const y = await parasutOku(`products?filter[name]=${encodeURIComponent(YENI_URUN)}`);
  const id = (Array.isArray(y.data) ? y.data : []).find((u) => metin(u.attributes.name) === YENI_URUN)?.id
    ?? tekil(await parasutYaz("POST", "products", { data: { type: "products", attributes: { name: YENI_URUN, vat_rate: x.kdvOrani, unit: "Adet", inventory_tracking: false } } }))?.id;
  if (!id) throw new ParasutHatasi("Paraşüt hizmet kaydını açmadı.");
  await yaz(x.id, { urunId: id });
  return id;
}

async function taslakAdimi(x: Kesim): Promise<Ilerleme> {
  let parasutId = (await anahtarlaBul(x.anahtar))?.id;
  if (!parasutId) {
    const [c] = await db.select().from(crmCariler).where(eq(crmCariler.id, x.cariId));
    const cari = await parasutCarisi(c, x);
    const urun = await parasutUrunu(x);
    const a = adresiAyir(c.adres);
    const y = await parasutYaz("POST", "sales_invoices", {
      data: {
        type: "sales_invoices",
        attributes: {
          item_type: "invoice", description: x.aciklama.slice(0, 250), issue_date: x.tarih, due_date: x.vade, currency: "TRL",
          tax_number: c.vergiNo, tax_office: c.vergiDairesi ?? "", billing_address: a.il ? a.adres : c.adres, district: x.ilce, city: x.il, country: "Türkiye", is_abroad: false,
        },
        relationships: {
          contact: { data: { id: cari, type: "contacts" } },
          details: {
            data: [{
              type: "sales_invoice_details",
              attributes: { quantity: 1, unit_price: dbKurus(x.matrah) / 100, vat_rate: x.kdvOrani, description: x.aciklama },
              relationships: { product: { data: { id: urun, type: "products" } } },
            }],
          },
          external_reference_key: { data: { type: "external_reference_keys", attributes: { key: x.anahtar } } },
        },
      },
    }).catch((e) => {
      const onceki = e instanceof ParasutHatasi ? e.ek.sales_invoice_id : null;
      if (onceki) return { data: { id: String(onceki), type: "sales_invoices", attributes: {} } } as Yanit;
      throw e;
    });
    parasutId = tekil(y)?.id;
  }
  if (!parasutId) throw new ParasutHatasi("Paraşüt faturayı oluşturmadı.");
  await yaz(x.id, { parasutId });
  return { durum: "suruyor", adim: "Fatura resmileştiriliyor..." };
}

const BEKLE: Ilerleme = { durum: "suruyor", adim: "Paraşüt'ün faturayı onaylaması bekleniyor..." };

async function resmiAdimi(x: Kesim, parasutId: string): Promise<Ilerleme> {
  if (x.isNo) {
    const is = tekil(await parasutOku(`trackable_jobs/${x.isNo}`))?.attributes;
    if (is?.status === "error") {
      await yaz(x.id, { isNo: null, resmiDenemesi: null });
      const nedenler = Array.isArray(is.errors) ? is.errors.filter((e) => typeof e === "string").join(" ") : "";
      throw new ParasutHatasi(`Fatura resmileşmedi. ${nedenler || "Paraşüt neden bildirmedi."}`.slice(0, 500));
    }
    if (is?.status !== "done") return BEKLE;
  }
  const y = await parasutOku(`sales_invoices/${parasutId}?${ILISKI}`).catch((e) => {
    if (e instanceof ParasutHatasi && e.durum === 404) throw new ParasutHatasi("Taslak fatura Paraşüt'te bulunamadı. Vazgeçip faturayı yeniden hazırlayın.", 404);
    throw e;
  });
  const f = tekil(y);
  if (!f) throw new ParasutHatasi("Paraşüt fatura bilgisini vermedi.");
  const belge = tekIliski(f, "active_e_document");
  const gib = belge && (y.included ?? []).find((i) => i.id === belge.id && i.type === belge.type)?.attributes;
  if (gib?.status === "failed") throw new ParasutHatasi(`e-Fatura alıcıya iletilemedi. ${metin(gib.status_message)} Faturayı Paraşüt'te kontrol edin.`);
  if (belge) return bitir(x, y);
  if (x.isNo) return BEKLE;
  // Yanıtı kaybolan resmileştirme isteği işleniyor olabilir; ikincisi hemen gönderilmez.
  if (x.resmiDenemesi && Date.now() - x.resmiDenemesi.getTime() < 120_000) return BEKLE;

  const beklenen = kdvHesapla(dbKurus(x.matrah), x.kdvOrani).toplam;
  const gelen = Math.round(Number(f.attributes.net_total) * 100);
  if (gelen !== beklenen) throw new ParasutHatasi(`Paraşüt'teki taslağın toplamı (${kurusDb(gelen || 0)} TL) beklenen tutardan (${kurusDb(beklenen)} TL) farklı. Fatura resmileştirilmedi.`);

  const [c] = await db.select({ vergiNo: crmCariler.vergiNo }).from(crmCariler).where(eq(crmCariler.id, x.cariId));
  const kutular = await parasutOku(`e_invoice_inbox_checks?tax_number=${c.vergiNo}&issue_date=${x.tarih}`);
  const adresler = (Array.isArray(kutular.data) ? kutular.data : []).map((b) => metin(b.attributes.e_invoice_address)).filter(Boolean);
  const kime = adresler.find((a) => /defaultpk/i.test(a)) ?? adresler[0];
  const fatura = { data: { id: parasutId, type: "sales_invoices" } };
  await yaz(x.id, { resmiDenemesi: new Date() });
  const is = await (kime
    ? parasutYaz("POST", "e_invoices", { data: { type: "e_invoices", attributes: { scenario: x.senaryo, to: kime }, relationships: { invoice: fatura } } })
    : parasutYaz("POST", "e_archives", { data: { type: "e_archives", attributes: {}, relationships: { sales_invoice: fatura } } })
  ).catch(async (e) => {
    // Açıkça reddedilen istek işlenmemiştir, hemen yeniden denenebilir.
    if (e instanceof ParasutHatasi && e.durum >= 400 && e.durum < 500) await yaz(x.id, { resmiDenemesi: null });
    throw e;
  });
  await yaz(x.id, { isNo: tekil(is)?.id ?? null });
  return BEKLE;
}

/** Resmileşen faturayı CRM'e yazar, kartı Paraşüt'teki firmaya bağlar ve cariyi yeniler. */
async function bitir(x: Kesim, y: Yanit): Promise<Ilerleme> {
  const f = await faturayiKaydet(y);
  if (!f) throw new ParasutHatasi("Fatura kesildi ancak bilgileri okunamadı. Yeniden deneyin.");
  await yaz(x.id, { durum: "kesildi" });
  await eslestir(f.cariParasutId, x.cariId);
  await cariyiYenile();
  return { durum: "pdf", adim: "PDF hazırlanıyor..." };
}

async function pdfAdimi(x: Kesim): Promise<Ilerleme> {
  const [f] = await db.select().from(crmFaturalar).where(eq(crmFaturalar.parasutId, x.parasutId ?? ""));
  if (!f || f.evrakId) return { durum: "bitti", adim: "" };
  // Numara resmileşmeden sonra gelir; numarasız kaydedilmişse PDF'ten önce tamamlanır.
  if (!f.no) await faturayiKaydet(await parasutOku(`sales_invoices/${f.parasutId}?${ILISKI}`)).then(() => cariyiYenile());
  const [g] = await db.select().from(crmFaturalar).where(eq(crmFaturalar.parasutId, f.parasutId));
  return (await faturaPdfAl(g, x.cariId)) ? { durum: "bitti", adim: "" } : { durum: "pdf", adim: "PDF hazırlanıyor..." };
}

/** Resmileşmemiş kesimi bırakır: Paraşüt'teki taslağı siler, işleri yeniden faturalanabilir yapar. */
export async function kesimdenVazgec(id: number): Promise<string> {
  const r = await kilitle(id, async (x) => {
    try {
      if (x.durum === "kesildi") return "Fatura resmileşmiş; CRM'den geri alınamaz.";
      const f = x.parasutId
        ? await parasutOku(`sales_invoices/${x.parasutId}?include=active_e_document`).then(tekil).catch((e) => {
            if (e instanceof ParasutHatasi && e.durum === 404) return null;
            throw e;
          })
        : await anahtarlaBul(x.anahtar);
      const gonderildi = x.isNo || (x.resmiDenemesi && Date.now() - x.resmiDenemesi.getTime() < 120_000);
      if (f && (gonderildi || tekIliski(f, "active_e_document"))) return "Fatura resmileştirilmek üzere gönderilmiş. Önce sonucunu bekleyin.";
      if (f) await parasutYaz("DELETE", `sales_invoices/${f.id}`);
      if (f) await db.delete(crmFaturalar).where(eq(crmFaturalar.parasutId, f.id));
      await db.delete(k).where(eq(k.id, id));
      if (f) await cariyiYenile();
      return "";
    } catch (e) {
      if (!(e instanceof ParasutHatasi)) throw e;
      return e.message;
    }
  });
  return r ?? "Kesim işlemi sürüyor. Biraz sonra yeniden deneyin.";
}

// ---------- Ekran ----------
export async function kesimGetir(id: number) {
  if (!Number.isInteger(id)) return null;
  const [r] = await db.select({ k, cari: crmCariler, f: crmFaturalar }).from(k).innerJoin(crmCariler, eq(k.cariId, crmCariler.id)).leftJoin(crmFaturalar, eq(crmFaturalar.parasutId, k.parasutId)).where(eq(k.id, id));
  return r ?? null;
}

export const kesimListesi = (kosul = eq(k.durum, "suruyor")) =>
  db.select({ id: k.id, cariId: k.cariId, unvan: crmCariler.unvan, aciklama: k.aciklama, matrah: k.matrah, hata: k.hata }).from(k).innerJoin(crmCariler, eq(k.cariId, crmCariler.id)).where(kosul).orderBy(desc(k.id));

/** Paraşüt'ten alınan ve CRM'den kesilen bütün faturalar, yeniden eskiye. */
export const sonFaturalar = (adet: number) =>
  db.select({ f: crmFaturalar, cariId: crmCariler.id, unvan: crmCariler.unvan }).from(crmFaturalar).innerJoin(crmCariler, eq(crmCariler.parasutId, crmFaturalar.parasutCariId)).orderBy(desc(crmFaturalar.tarih), desc(crmFaturalar.no)).limit(adet);

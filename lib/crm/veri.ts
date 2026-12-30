import "server-only";
import { and, asc, desc, eq, gte, inArray, isNull, like, lte, ne, notInArray, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/lib/db";
import { crmAdaylar, crmBildirimler, crmCariHareketleri as h, crmCariler, crmEvrakParcalari, crmEvraklar, crmGozetimler, crmIsler, crmTedarikciUrunleri, crmTeklifler } from "@/lib/db/schema";
import { coz } from "@/lib/kripto";
import { gunEkle, ayEkle, BORC_TURLERI, bugun, dbKurus, isKodu, danismanMi, kartKodu, type KartTuru, kartTuru, kdvHesapla, kurusDb, ZORUNLU_EVRAKLAR, KAPALI_GOZETIM } from "./hesap";
import { cepMi, waNumara } from "./whatsapp";

const bakiyeSql = sql<string>`coalesce(sum(case when ${inArray(h.tur, BORC_TURLERI)} then ${h.toplam} else -${h.toplam} end), 0)`;

/** Cari id → bakiye (kuruş). */
export async function bakiyeler(): Promise<Map<number, number>> {
  const r = await db.select({ id: h.cariId, b: bakiyeSql }).from(h).groupBy(h.cariId);
  return new Map(r.map((x) => [x.id, dbKurus(x.b)]));
}

export const musteri = alias(crmCariler, "musteri");
export const tedarikci = alias(crmCariler, "tedarikci");
const faturaCarisi = alias(crmCariler, "fatura_carisi");

export function isListesi(kosul?: SQL) {
  return db
    .select({ is: crmIsler, musteri: musteri.unvan, danismanId: musteri.danismanId, tedarikci: tedarikci.unvan, fatura: faturaCarisi.unvan })
    .from(crmIsler)
    .innerJoin(musteri, eq(crmIsler.musteriId, musteri.id))
    .leftJoin(tedarikci, eq(crmIsler.tedarikciId, tedarikci.id))
    .leftJoin(faturaCarisi, eq(crmIsler.faturaCariId, faturaCarisi.id))
    .where(kosul)
    .orderBy(desc(crmIsler.id));
}

/** Gözetimler; iptal edilen işlerinkiler ve devam etmeyen firmalarınkiler hariç. */
export const gozetimListesi = (kosul?: SQL) => gozetimSorgusu(and(ne(crmGozetimler.durum, "birakildi"), kosul));
/** Devam etmediği için takipten çıkarılan gözetimler. */
export const birakilanGozetimler = (kosul?: SQL) => gozetimSorgusu(and(eq(crmGozetimler.durum, "birakildi"), kosul));

function gozetimSorgusu(kosul?: SQL) {
  return db
    .select({ g: crmGozetimler, is: crmIsler, musteri })
    .from(crmGozetimler)
    .innerJoin(crmIsler, eq(crmGozetimler.isId, crmIsler.id))
    .innerJoin(musteri, eq(crmIsler.musteriId, musteri.id))
    .where(and(eq(crmIsler.durum, "belgelendi"), kosul))
    .orderBy(asc(crmGozetimler.planlananTarih));
}

/** Cari kartın evrakları. Satış faturaları ayrı sekmededir; tedarikçiye giden ek seçiminde de çıkmamalıdır. */
export function evrakListesi(cariId: number) {
  return db
    .select()
    .from(crmEvraklar)
    .where(and(eq(crmEvraklar.cariId, cariId), eq(crmEvraklar.tamam, true), ne(crmEvraklar.tur, "fatura")))
    .orderBy(desc(crmEvraklar.olusturulma), desc(crmEvraklar.id));
}

/** Evrakın çözülmüş içeriği (e-posta eki için). */
export async function evrakIcerigi(id: number): Promise<Buffer> {
  const p = await db.select({ veri: crmEvrakParcalari.veri }).from(crmEvrakParcalari).where(eq(crmEvrakParcalari.evrakId, id)).orderBy(asc(crmEvrakParcalari.sira));
  return Buffer.concat(p.map((x) => coz(x.veri)));
}

/**
 * Bir işin ya da gözetimin satış/alış kayıtlarını cariye işler. Kaynak anahtarı
 * benzersizdir: tekrar çağrılırsa mevcut kayıt güncellenir, tutar 0 ise silinir.
 * Satış, faturanın kesildiği karta yazılır (boşsa müşteri). O kart Paraşüt'e bağlıysa hiç
 * yazılmaz; borç, kesilen faturadan gelir. Faturasız satışın Paraşüt'te karşılığı olmadığı için
 * bağlı karta da KDV'siz yazılır.
 */
export async function cariyeIsle(p: {
  kaynak: string;
  isId: number;
  musteriId: number;
  tedarikciId: number | null;
  faturaCariId: number | null;
  tarih: string;
  aciklama: string;
  satis: number;
  satisFaturali: boolean;
  alis: number;
  alisFaturali: boolean;
  kdvOrani: number;
  /** Talep gönderildi, iş henüz bitmedi: yalnızca tedarikçiye borç yazılır, satışa dokunulmaz. */
  yalnizAlis?: boolean;
}) {
  const borclu = p.faturaCariId ?? p.musteriId;
  const satisYazilir = !p.satisFaturali || !(await parasutaBagli(borclu));
  const kayitlar = [
    { tur: "satis", cariId: satisYazilir ? borclu : null, t: kdvHesapla(p.satis, p.satisFaturali ? p.kdvOrani : 0) },
    { tur: "alis", cariId: p.tedarikciId, t: kdvHesapla(p.alis, p.alisFaturali ? p.kdvOrani : 0) },
  ];
  await db.transaction(async (tx) => {
    for (const k of kayitlar) {
      if (p.yalnizAlis && k.tur !== "alis") continue;
      const kaynak = `${p.kaynak}:${k.tur}`;
      if (!k.cariId || k.t.toplam === 0) {
        await tx.delete(h).where(eq(h.kaynak, kaynak));
        continue;
      }
      const deger = {
        cariId: k.cariId,
        isId: p.isId,
        tur: k.tur,
        tarih: p.tarih,
        aciklama: p.aciklama + ((k.tur === "alis" ? p.alisFaturali : p.satisFaturali) ? "" : " (faturasız)"),
        matrah: kurusDb(k.t.matrah),
        kdv: kurusDb(k.t.kdv),
        toplam: kurusDb(k.t.toplam),
      };
      await tx.insert(h).values({ ...deger, kaynak }).onConflictDoUpdate({ target: h.kaynak, set: deger });
    }
  });
}

const gunu = (t: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(t);

/** Açık işin tedarikçiye yazılacağı gün: bugünkü tedarikçisine ilk talebin gittiği gün; yenilemeyle gelen kayıtta kayıttaki gün. Talep gitmediyse null. */
async function talepGunu(is: typeof crmIsler.$inferSelect): Promise<string | null> {
  if (is.durum !== "acik" || !is.tedarikciId) return null;
  const b = crmBildirimler;
  const [talep] = await db.select({ t: b.olusturulma }).from(b).where(and(eq(b.isId, is.id), eq(b.cariId, is.tedarikciId), eq(b.tur, "basim"), eq(b.basarili, true))).orderBy(asc(b.id)).limit(1);
  if (talep) return gunu(talep.t);
  const [kayit] = await db.select({ t: h.tarih }).from(h).where(and(eq(h.kaynak, `is:${is.id}:alis`), eq(h.cariId, is.tedarikciId)));
  return kayit?.t ?? null;
}

/**
 * İşin tutarlarını cariye yazar. Belgelendirilmiş işte satış ve alış; tedarikçiye talebi gönderilmiş açık işte yalnızca alış.
 * Belge çıkınca aynı alış kaydı güncellenir. Tedarikçisi değişen ya da belgesi çıkmadan iptal edilen işin alış kaydı silinir.
 */
export async function isiCariyeIsle(id: number) {
  const [is] = await db.select().from(crmIsler).where(eq(crmIsler.id, id));
  if (!is) return;
  const belgeli = is.durum === "belgelendi" && is.belgeTarihi;
  const tarih = belgeli || (await talepGunu(is));
  if (!tarih) {
    if (!is.belgeTarihi) await db.delete(h).where(eq(h.kaynak, `is:${id}:alis`));
    return;
  }
  await cariyeIsle({
    yalnizAlis: !belgeli,
    kaynak: `is:${is.id}`,
    isId: is.id,
    musteriId: is.musteriId,
    tedarikciId: is.tedarikciId,
    faturaCariId: is.faturaCariId,
    tarih,
    aciklama: [is.standart, is.akreditasyon, "belgelendirme"].filter(Boolean).join(" "),
    satis: dbKurus(is.satisFiyati),
    satisFaturali: is.satisFaturali,
    alis: dbKurus(is.alisFiyati),
    alisFaturali: is.alisFaturali,
    kdvOrani: is.kdvOrani,
  });
}

export async function parasutaBagli(cariId: number): Promise<boolean> {
  return Boolean((await db.select({ p: crmCariler.parasutId }).from(crmCariler).where(eq(crmCariler.id, cariId)))[0]?.p);
}

/** Paraşüt'e bağlı kartta işlerden gelen satış yalnızca faturasızdır; tahsilatı elle girilir. */
export async function faturasizSatisVar(cariId: number): Promise<boolean> {
  return (await db.$count(h, and(eq(h.cariId, cariId), eq(h.tur, "satis"), or(like(h.kaynak, "is:%"), like(h.kaynak, "gozetim:%"))))) > 0;
}

/** Müşteriyle yazışılacak kişi: danışmanı varsa bütün bildirimler danışmana gider, müşteriye yazılmaz. */
export async function muhatap(musteri: typeof crmCariler.$inferSelect) {
  const danisman = musteri.danismanId ? (await db.select().from(crmCariler).where(eq(crmCariler.id, musteri.danismanId)))[0] : null;
  const k = danisman ?? musteri;
  return { email: k.email, whatsapp: k.whatsapp ?? (cepMi(waNumara(k.telefon)) ? k.telefon : null), yetkili: k.yetkili || (danisman ? danisman.unvan : "Yetkili"), danisman: danisman ? { id: danisman.id, unvan: danisman.unvan } : null };
}

// ---------- Ekran listeleri ----------
export { gunEkle };

const acikGozetim = and(eq(crmIsler.durum, "belgelendi"), notInArray(crmGozetimler.durum, KAPALI_GOZETIM));

/** Menüdeki sayaçlar: onaylanıp işleme alınmamış teklif, belgesi beklenen iş ve 90 gün içinde tarihi gelen gözetim. */
export async function menuSayilari() {
  const [acik, teklif, yazi, aday, gozetim] = await Promise.all([
    db.$count(crmIsler, eq(crmIsler.durum, "acik")),
    db.$count(crmTeklifler, and(ne(crmTeklifler.tur, "gozetim"), eq(crmTeklifler.durum, "onaylandi"), isNull(crmTeklifler.islenme))),
    db.$count(crmTeklifler, and(eq(crmTeklifler.tur, "gozetim"), eq(crmTeklifler.durum, "onaylandi"), isNull(crmTeklifler.islenme))),
    db.$count(crmAdaylar, eq(crmAdaylar.durum, "yeni")),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(crmGozetimler)
      .innerJoin(crmIsler, eq(crmGozetimler.isId, crmIsler.id))
      .where(and(acikGozetim, lte(crmGozetimler.planlananTarih, gunEkle(bugun(), 90)))),
  ]);
  return { acik, teklif, yazi, aday, gozetim: gozetim[0].n };
}

/** İş id → tamamlanmamış en yakın gözetim tarihi. */
async function siradakiGozetimler(): Promise<Map<number, string>> {
  const r = await db
    .select({ isId: crmGozetimler.isId, t: sql<string>`min(${crmGozetimler.planlananTarih})` })
    .from(crmGozetimler)
    .innerJoin(crmIsler, eq(crmGozetimler.isId, crmIsler.id))
    .where(acikGozetim)
    .groupBy(crmGozetimler.isId);
  return new Map(r.map((x) => [x.isId, x.t]));
}

/** Cari id → yüklenmemiş zorunlu evrak sayısı (kaydı olmayan cari: tümü eksik). */
export async function eksikEvraklar(): Promise<(cariId: number) => number> {
  const r = await db
    .select({ id: crmEvraklar.cariId, n: sql<number>`count(distinct ${crmEvraklar.tur})::int` })
    .from(crmEvraklar)
    .where(and(eq(crmEvraklar.tamam, true), inArray(crmEvraklar.tur, ZORUNLU_EVRAKLAR.map(([t]) => t))))
    .groupBy(crmEvraklar.cariId);
  const m = new Map(r.map((x) => [x.id, x.n]));
  return (id) => ZORUNLU_EVRAKLAR.length - (m.get(id) ?? 0);
}

/** Kart listesi; tür verilmezse tüm kartlar. */
export async function cariSatirlari(tur?: KartTuru) {
  const [cariler, bakiye, isler, siradaki, eksik, urunler] = await Promise.all([
    db.select().from(crmCariler).orderBy(asc(crmCariler.unvan)),
    bakiyeler(),
    db.select({ id: crmIsler.id, musteriId: crmIsler.musteriId, tedarikciId: crmIsler.tedarikciId, faturaCariId: crmIsler.faturaCariId, standart: crmIsler.standart }).from(crmIsler).where(ne(crmIsler.durum, "iptal")),
    siradakiGozetimler(),
    eksikEvraklar(),
    db.select({ tedarikciId: crmTedarikciUrunleri.tedarikciId, ad: crmTedarikciUrunleri.ad }).from(crmTedarikciUrunleri),
  ]);
  const kartlar = new Map(cariler.map((c) => [c.id, c]));
  return cariler.filter((c) => !tur || c.tip === tur || (tur === "danisman" && danismanMi(c))).map((c) => {
    const tip = kartTuru(c.tip);
    const danisman = danismanMi(c);
    const kendi = isler.filter((i) =>
      tip === "musteri" ? i.musteriId === c.id : i.tedarikciId === c.id || (danisman && (i.faturaCariId === c.id || kartlar.get(i.musteriId)?.danismanId === c.id)),
    );
    const urun = urunler.filter((u) => u.tedarikciId === c.id);
    return {
      id: c.id,
      tip,
      kod: kartKodu(tip, c.id),
      danismanlik: c.danismanlik,
      danisman: c.danismanId ? (kartlar.get(c.danismanId)?.unvan ?? null) : null,
      musteriSayisi: danisman ? cariler.filter((m) => m.danismanId === c.id).length : 0,
      unvan: c.unvan,
      vergiNo: c.vergiNo,
      yetkili: c.yetkili,
      telefon: c.telefon,
      email: c.email,
      aktif: c.aktif,
      bakiye: bakiye.get(c.id) ?? 0,
      standartlar: [...new Set([...kendi, ...urun.map((u) => ({ standart: u.ad }))].map((x) => x.standart))].sort(),
      sonrakiGozetim: kendi.map((i) => siradaki.get(i.id)).filter((t) => t !== undefined).sort()[0] ?? null,
      eksikEvrak: eksik(c.id),
      isSayisi: kendi.length,
      urunSayisi: urun.length,
    };
  });
}

export async function isSatirlari(kosul?: SQL) {
  const [liste, siradaki, birakilan] = await Promise.all([isListesi(kosul), siradakiGozetimler(), db.selectDistinct({ id: crmGozetimler.isId }).from(crmGozetimler).where(eq(crmGozetimler.durum, "birakildi"))]);
  const devamsiz = new Set(birakilan.map((x) => x.id));
  return liste.map(({ is, musteri: ad, tedarikci: ted, fatura }) => ({
    id: is.id,
    kod: isKodu(is.id),
    musteriId: is.musteriId,
    musteri: ad,
    tedarikci: ted,
    /** Faturası müşteriden başkasına kesiliyorsa o kartın ünvanı. */
    fatura,
    komisyon: is.faturaCariId !== null && is.faturaCariId === is.tedarikciId,
    standart: is.standart,
    akreditasyon: is.akreditasyon,
    belgeNo: is.belgeNo,
    belgeTarihi: is.belgeTarihi,
    gecerlilikTarihi: is.gecerlilikTarihi,
    sonrakiGozetim: siradaki.get(is.id) ?? null,
    satis: dbKurus(is.satisFiyati),
    alis: dbKurus(is.alisFiyati),
    /** Kayıtta "belgelendi" kalır (fatura ve cari etkilenmesin); firma devam etmiyorsa listelerde ayrı görünür. */
    durum: is.durum === "belgelendi" && devamsiz.has(is.id) ? "birakildi" : is.durum,
  }));
}

/** Son 12 ayın hareket toplamları (kuruş). Satış ve alış KDV hariçtir. */
export async function aylikOzet() {
  const buAy = bugun().slice(0, 7);
  const aylar = Array.from({ length: 12 }, (_, i) => ayEkle(buAy, i - 11));
  const ay = sql<string>`substr(${h.tarih}, 1, 7)`;
  const r = await db
    .select({ ay, tur: h.tur, matrah: sql<string>`sum(${h.matrah})`, toplam: sql<string>`sum(${h.toplam})` })
    .from(h)
    .where(and(gte(h.tarih, `${aylar[0]}-01`), lte(h.tarih, `${buAy}-31`)))
    .groupBy(sql`1`, h.tur);
  const bul = (a: string, tur: string, alan: "matrah" | "toplam") => dbKurus(r.find((x) => x.ay === a && x.tur === tur)?.[alan]);
  return aylar.map((a) => ({
    ay: a,
    satis: bul(a, "satis", "matrah"),
    alis: bul(a, "alis", "matrah"),
    tahsilat: bul(a, "tahsilat", "toplam"),
    odeme: bul(a, "odeme", "toplam"),
  }));
}

export function sonHareketler(adet: number) {
  return db
    .select({ h, cari: crmCariler.unvan })
    .from(h)
    .innerJoin(crmCariler, eq(h.cariId, crmCariler.id))
    .orderBy(desc(h.tarih), desc(h.id))
    .limit(adet);
}

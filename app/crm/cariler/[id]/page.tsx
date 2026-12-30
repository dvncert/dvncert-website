import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, or } from "drizzle-orm";
import {
  Award, Banknote, Building2, ChevronLeft, CircleArrowDown, CircleArrowUp, Eye, FileSignature, FileText, Hash, Landmark, Mail, MapPin, NotebookText, Pencil, Phone, Plus,
  ReceiptText, Scale, Send, Tags, UserRound, UserRoundCheck, WalletCards,
} from "lucide-react";
import { db } from "@/lib/db";
import { crmCariHareketleri, crmCariler, crmIsler, crmTedarikciUrunleri, crmTeklifler } from "@/lib/db/schema";
import { AKREDITESIZ } from "@/lib/crm/teklif";
import { bakiyeAciklama, BORC_TURLERI, bugun, dbKurus, danismanMi, HAREKETLER, type HareketTuru, KART_TURLERI, kartKodu, kartTuru, KDV_ORANI, kdvHesapla, paraGirdi, paraYaz, tarihYaz, ZORUNLU_EVRAKLAR } from "@/lib/crm/hesap";
import { crmAyarlari, waSablonu, yaziSablonu } from "@/lib/crm/ayarlar";
import { faturaUrl } from "@/lib/crm/fatura-baglantisi";
import { bankaSatirlari } from "@/lib/crm/banka";
import { MUTABAKAT_DURUMLARI } from "@/lib/crm/ekstre";
import { mutabakatlar } from "@/lib/crm/gonderim";
import { cariFaturalari } from "@/lib/crm/parasut-esitle";
import { faturalanacaklar } from "@/lib/crm/fatura-kes";
import { evrakListesi, isSatirlari, musteri as musteriKarti, muhatap } from "@/lib/crm/veri";
import { teklifSatirlari } from "@/lib/crm/teklif-veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { cariSil, hareketEkle, hareketSil, urunKaydet, urunSil } from "../../actions";
import { mutabakatIncelendi } from "../../gonderim-actions";
import CariFormu from "../../_CariFormu";
import Evraklar from "../../_Evraklar";
import HareketIkonu from "../../_HareketIkonu";
import { FaturaSatirlari, IsSatirlari, SertifikaTablosu, TeklifSatirlari } from "../../_Listeler";
import { Avatar, Bakiye, Bilgiler, Bos, Halka, Ikon, Sekmeler } from "../../_parcalar";
import Pencere from "../../_Pencere";
import Sil from "../../_Sil";
import { TakipDugmesi } from "../../_TakipFormu";

const zaman = (d: Date) => d.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });

type Urun = typeof crmTedarikciUrunleri.$inferSelect;

function UrunFormu({ tedarikciId, urun }: { tedarikciId: number; urun?: Urun }) {
  return (
    <form action={urunKaydet}>
      <input type="hidden" name="tedarikciId" value={tedarikciId} />
      {urun && <input type="hidden" name="id" value={urun.id} />}
      <div className="crm-izgara">
        <label>Ürün / standart<input name="ad" required defaultValue={urun?.ad ?? ""} placeholder="ISO 9001:2015" className="crm-girdi" /></label>
        <label>Akreditasyon<input name="akreditasyon" defaultValue={urun?.akreditasyon ?? ""} placeholder="UAF" maxLength={80} className="crm-girdi" /></label>
        <label>Fiyat (KDV hariç)<input name="fiyat" required inputMode="decimal" defaultValue={paraGirdi(urun?.fiyat)} placeholder="15.000" className="crm-girdi" /></label>
      </div>
      <button type="submit" className="crm-btn crm-btn-ana">{urun ? "Güncelle" : "Ürünü kaydet"}</button>
    </form>
  );
}

export default async function CariSayfasi({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ sekme?: string }> }) {
  await oturumGerekli();
  const id = Number((await params).id);
  const cari = Number.isInteger(id) ? (await db.select().from(crmCariler).where(eq(crmCariler.id, id)))[0] : null;
  if (!cari) notFound();
  const tur = KART_TURLERI[kartTuru(cari.tip)];
  const musteri = cari.tip === "musteri";
  const tedarikci = cari.tip === "tedarikci";
  const danisman = danismanMi(cari);
  const [hareketler, isler, evraklar, urunler, teklifler, faturalar, danismanlar, getirdikleri] = await Promise.all([
    db.select().from(crmCariHareketleri).where(eq(crmCariHareketleri.cariId, id)).orderBy(asc(crmCariHareketleri.tarih), asc(crmCariHareketleri.id)),
    isSatirlari(musteri ? eq(crmIsler.musteriId, id) : or(eq(crmIsler.tedarikciId, id), ...(danisman ? [eq(crmIsler.faturaCariId, id), eq(musteriKarti.danismanId, id)] : []))),
    evrakListesi(id),
    !tedarikci ? [] : db.select().from(crmTedarikciUrunleri).where(eq(crmTedarikciUrunleri.tedarikciId, id)).orderBy(asc(crmTedarikciUrunleri.ad), asc(crmTedarikciUrunleri.akreditasyon)),
    musteri ? teklifSatirlari(eq(crmTeklifler.musteriId, id)) : [],
    cari.parasutId ? cariFaturalari(cari.parasutId) : [],
    musteri ? db.select({ id: crmCariler.id, unvan: crmCariler.unvan }).from(crmCariler).where(or(eq(crmCariler.tip, "danisman"), eq(crmCariler.danismanlik, true))).orderBy(asc(crmCariler.unvan)) : [],
    danisman ? db.select({ id: crmCariler.id, unvan: crmCariler.unvan, yetkili: crmCariler.yetkili, telefon: crmCariler.telefon }).from(crmCariler).where(eq(crmCariler.danismanId, id)).orderBy(asc(crmCariler.unvan)) : [],
  ]);

  // Yürüyen bakiye eskiden yeniye hesaplanır, liste yeniden eskiye gösterilir.
  const ekstre: { h: (typeof hareketler)[number]; borc: boolean; tutar: number; bakiye: number }[] = [];
  for (const h of hareketler) {
    const borc = BORC_TURLERI.includes(h.tur as HareketTuru);
    const tutar = dbKurus(h.toplam);
    ekstre.push({ h, borc, tutar, bakiye: (ekstre.at(-1)?.bakiye ?? 0) + (borc ? tutar : -tutar) });
  }
  const bakiye = ekstre.at(-1)?.bakiye ?? 0;
  const [kime, faturasiz, sablon, ayar, mutabakat, wa] = await Promise.all([muhatap(cari), faturalanacaklar(id), yaziSablonu("fatura"), crmAyarlari(), mutabakatlar(id), waSablonu("fatura")]);
  const kesilecek = faturasiz.filter((x) => !x.bildirildi);
  const tahsilatElle = !cari.parasutId || hareketler.some((x) => x.tur === "satis" && /^(is|gozetim):/.test(x.kaynak ?? ""));
  const toplam = (borc: boolean) => ekstre.filter((e) => e.borc === borc).reduce((t, e) => t + e.tutar, 0);
  const evrakTam = ZORUNLU_EVRAKLAR.filter(([t]) => evraklar.some((e) => e.tur === t)).length;
  const eksik = musteri ? ZORUNLU_EVRAKLAR.length - evrakTam : 0;

  const sekmeler = [
    { kod: "genel", ad: "Genel bilgiler", ikon: Building2 },
    ...(tedarikci ? [{ kod: "urunler", ad: "Ürünler", ikon: Tags }] : []),
    ...(danisman ? [{ kod: "musteriler", ad: "Müşterileri", ikon: UserRoundCheck }] : []),
    { kod: "isler", ad: musteri ? "Sertifikalar" : "İşler ve belgeler", ikon: Award },
    ...(musteri ? [{ kod: "teklifler", ad: "Teklifler", ikon: FileSignature }] : []),
    ...(musteri || cari.parasutId ? [{ kod: "faturalar", ad: "Faturalar", ikon: ReceiptText, rozet: kesilecek.length ? `${kesilecek.length} kesilecek` : undefined }] : []),
    { kod: "cari", ad: "Cari hesap", ikon: WalletCards },
    { kod: "evraklar", ad: "Evraklar", ikon: FileText, rozet: eksik ? `${eksik} eksik` : undefined },
  ];
  const { sekme: istenen } = await searchParams;
  const sekme = sekmeler.some((s) => s.kod === istenen) ? istenen! : "genel";

  return (
    <>
      <Link href={tur.yol} className="crm-geri"><ChevronLeft size={15} /> {tur.cogul}</Link>
      <section className="crm-kart">
        <div className="crm-kayit">
          <Avatar ad={cari.unvan} id={id} buyuk />
          <div>
            <div className="crm-kayit-ust">
              <span className="crm-kod">{kartKodu(cari.tip, id)}</span>
              {!musteri && <span className="crm-etiket crm-etiket-bilgi">{tur.ad}</span>}
              {tedarikci && danisman && <span className="crm-etiket crm-etiket-bilgi">Danışman</span>}
              <span className={`crm-etiket ${cari.aktif ? "crm-etiket-iyi" : ""}`}>{cari.aktif ? "Aktif" : "Pasif"}</span>
            </div>
            <h1>{cari.unvan}</h1>
            <p>
              {cari.yetkili && <span><UserRound size={14} /> {cari.yetkili}</span>}
              {cari.telefon && <a href={`tel:${cari.telefon.replace(/[^\d+]/g, "")}`}><Phone size={14} /> {cari.telefon}</a>}
              {cari.email && <a href={`mailto:${cari.email}`}><Mail size={14} /> {cari.email}</a>}
            </p>
          </div>
          <div className="crm-dugmeler">
            <Pencere baslik="Kart bilgilerini düzenle" dugme={<><Pencil size={15} /> Düzenle</>}>
              <CariFormu key={cari.guncellenme.getTime()} cari={cari} tip={cari.tip} danismanlar={danismanlar} />
              <div style={{ borderTop: "1px solid var(--cizgi)", marginTop: 18, paddingTop: 16 }}><Sil id={id} action={cariSil} etiket="Kartı sil" /></div>
            </Pencere>
            <Pencere baslik="Cari hareket ekle" dugme={<><Banknote size={15} /> {tedarikci ? "Ödeme gir" : tahsilatElle ? "Tahsilat gir" : "Hareket ekle"}</>}>
              <form action={hareketEkle}>
                <input type="hidden" name="cariId" value={id} />
                <div className="crm-izgara">
                  <label>
                    İşlem
                    <select name="tur" defaultValue={tedarikci ? "odeme" : tahsilatElle ? "tahsilat" : "alacak"} className="crm-girdi">
                      {(["tahsilat", "odeme", "borc", "alacak"] as const).filter((t) => t !== "tahsilat" || tahsilatElle).map((t) => <option key={t} value={t}>{HAREKETLER[t].ad}</option>)}
                    </select>
                  </label>
                  <label>Tarih<input type="date" name="tarih" required defaultValue={bugun()} className="crm-girdi" /></label>
                  <label>Tutar (TL)<input name="tutar" required inputMode="decimal" placeholder="10.000" className="crm-girdi" /></label>
                  <label className="crm-tam">Açıklama<input name="aciklama" placeholder="Havale, dekont no" className="crm-girdi" /></label>
                </div>
                <button type="submit" className="crm-btn crm-btn-ana">Hareketi kaydet</button>
              </form>
            </Pencere>
            {musteri && <TakipDugmesi musteriId={id} isler={isler} geri={`/crm/cariler/${id}`} />}
            {faturasiz.some((x) => !x.bildirildi) && <Link href={`/crm/faturalar/yeni?cari=${id}`} className="crm-btn"><ReceiptText size={15} /> Fatura kes</Link>}
            {musteri && isler.length > 0 && <Link href={`/crm/talep?musteri=${id}`} className="crm-btn"><Send size={15} /> Basım talebi</Link>}
            {musteri && <Link href={`/crm/teklifler/yeni?musteri=${id}`} className="crm-btn"><FileSignature size={15} /> Yeni teklif</Link>}
            {musteri && <Link href={`/crm/isler/yeni?musteri=${id}`} className="crm-btn crm-btn-ana"><Plus size={15} /> Yeni iş</Link>}
          </div>
        </div>
        <div className="crm-kayit-ozet">
          <div><Ikon ikon={Scale} renk={bakiye < 0 ? "turuncu" : "yesil"} /><div><span>Bakiye</span><strong><Bakiye kurus={bakiye} /></strong></div></div>
          <div><Ikon ikon={CircleArrowUp} renk="teal" /><div><span>Toplam borç</span><strong>{paraYaz(toplam(true))}</strong></div></div>
          <div><Ikon ikon={CircleArrowDown} renk="mavi" /><div><span>Toplam alacak</span><strong>{paraYaz(toplam(false))}</strong></div></div>
          {musteri ? (
            <div><Halka dolu={evrakTam} toplam={ZORUNLU_EVRAKLAR.length} boy={44} /><div><span>Yasal evrak</span><strong>{eksik ? `${eksik} eksik` : "Tamam"}</strong></div></div>
          ) : (
            <div><Ikon ikon={danisman ? UserRoundCheck : Tags} renk="mor" /><div><span>{danisman ? "Getirdiği müşteri" : "Tanımlı ürün"}</span><strong>{danisman ? getirdikleri.length : urunler.length}</strong></div></div>
          )}
        </div>
      </section>

      <Sekmeler yol={`/crm/cariler/${id}`} secili={sekme} sekmeler={sekmeler} />
      <section className="crm-kart crm-sekme-ic">
        {sekme === "genel" && (
          <div className="crm-kart-ic">
            <h2 className="crm-alt-baslik"><ReceiptText size={17} /> Fatura bilgileri</h2>
            <Bilgiler
              satirlar={[
                ["Ticari ünvan", cari.unvan, Building2],
                ["Vergi dairesi", cari.vergiDairesi, Landmark],
                ["Vergi no / T.C. kimlik no", cari.vergiNo, Hash],
                ...(musteri ? [] : ([["IBAN", cari.iban, Banknote]] as [string, string | null, typeof Banknote][])),
                [musteri ? "Fatura adresi" : "Adres", cari.adres, MapPin],
              ]}
            />
            {musteri && (
              <>
                <h2 className="crm-alt-baslik"><Award size={17} /> Sertifika bilgileri</h2>
                <Bilgiler satirlar={(cari.belgeAdresleri ?? "").split("\n").map((a, i, t): [string, string, typeof MapPin] => [t.length > 1 ? `Sertifika adresi ${i + 1}` : "Sertifika adresi", a, MapPin])} />
              </>
            )}
            <h2 className="crm-alt-baslik"><UserRound size={17} /> İletişim ve notlar</h2>
            <Bilgiler
              satirlar={[
                ...(musteri ? ([["Danışmanı", danismanlar.find((x) => x.id === cari.danismanId)?.unvan ?? "Doğrudan müşterimiz", UserRoundCheck]] as [string, string, typeof UserRound][]) : []),
                ["Yetkili", cari.yetkili, UserRound],
                ["Telefon", cari.telefon, Phone],
                ["E-posta", cari.email, Mail],
                ...(cari.danismanId ? ([["Bildirimler", `Danışmana gider: ${danismanlar.find((x) => x.id === cari.danismanId)?.unvan ?? ""}`, Mail]] as [string, string, typeof Mail][]) : []),
                ["Notlar", cari.notlar, NotebookText],
              ]}
            />
          </div>
        )}

        {sekme === "urunler" && (
          <div className="crm-kart-ic">
            <div className="crm-baslik">
              <h2 style={{ fontSize: 15.5, fontWeight: 600, margin: 0 }}>Ürünler ve alış fiyatları</h2>
              <Pencere baslik="Yeni ürün" sinif="crm-btn crm-btn-ana" dugme={<><Plus size={15} /> Ürün ekle</>}><UrunFormu tedarikciId={id} /></Pencere>
            </div>
            {urunler.length === 0 ? (
              <Bos ikon={Tags}>Bu tedarikçinin henüz ürünü yok.</Bos>
            ) : (
              <div className="crm-tablo-kap">
                <table className="crm-tablo crm-urun-tablo">
                  <thead><tr><th>Standart / ürün</th><th>Akreditasyon</th><th className="sayi">Faturasız</th><th className="sayi">Faturalı (+%{KDV_ORANI})</th><th aria-label="İşlemler" /></tr></thead>
                  <tbody>
                    {[...urunler].sort((x, y) => x.ad.localeCompare(y.ad, "tr", { numeric: true }) || x.akreditasyon.localeCompare(y.akreditasyon, "tr")).map((u) => (
                      <tr key={u.id}>
                        <td><b>{u.ad}</b></td>
                        <td>{u.akreditasyon || AKREDITESIZ}</td>
                        <td className="sayi">{paraYaz(dbKurus(u.fiyat))}</td>
                        <td className="sayi">{paraYaz(kdvHesapla(dbKurus(u.fiyat), KDV_ORANI).toplam)}</td>
                        <td><div className="crm-urun-islem">
                          <Pencere baslik="Ürünü düzenle" kimlik={u.id} sinif="crm-btn crm-btn-kucuk" dugme={<><Pencil size={14} /> Düzenle</>}><UrunFormu key={u.guncellenme.getTime()} tedarikciId={id} urun={u} /></Pencere>
                          <Sil id={u.id} action={urunSil} />
                        </div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {sekme === "musteriler" && (getirdikleri.length ? (
          <div className="crm-liste">
            {getirdikleri.map((m) => <Link key={m.id} href={`/crm/cariler/${m.id}`}><Avatar ad={m.unvan} id={m.id} /><div><b>{m.unvan}</b><small>{[kartKodu("musteri", m.id), m.yetkili, m.telefon].filter(Boolean).join(" · ")}</small></div></Link>)}
          </div>
        ) : <Bos ikon={UserRoundCheck}>Bu danışmana bağlı müşteri yok. Müşteri kartındaki Düzenle penceresinden danışmanı seçin.</Bos>)}

        {sekme === "isler" && musteri && isler.some((i) => !i.komisyon && evraklar.some((e) => e.tur === "belge" && e.isId === i.id)) && (
          <div className="crm-sekme-ust"><Link href={`/crm/gonder/sertifika/${id}`} className="crm-btn crm-btn-ana"><Mail size={15} /> Sertifikaları gönder</Link></div>
        )}
        {sekme === "isler" && (isler.length ? <div className="crm-tablo-kap">{musteri ? <SertifikaTablosu cariId={id} satirlar={isler} dosyalar={evraklar.filter((e) => e.tur === "belge").map(({ id: eid, isId, dosyaAdi, epostaTarihi, epostaAlici }) => ({ id: eid, isId, dosyaAdi, epostaTarihi, epostaAlici }))} /> : <IsSatirlari satirlar={isler} />}</div> : <Bos ikon={Award}>{musteri ? "Henüz sertifika yok. Yeni iş açtığınızda burada görünür." : "Bu cariye ait iş yok."}</Bos>)}

        {sekme === "teklifler" && (teklifler.length ? <div className="crm-tablo-kap"><TeklifSatirlari satirlar={teklifler} /></div> : <Bos ikon={FileSignature}>Bu müşteriye henüz teklif hazırlanmadı.</Bos>)}

        {sekme === "faturalar" && kesilecek.length > 0 && (
          <div className="crm-sekme-ust">
            <p><b>Faturası kesilecek: {paraYaz(kesilecek.reduce((t, x) => t + x.tutar, 0))} + KDV</b><small>{kesilecek.map((x) => x.konu).join(", ")}</small></p>
            <Link href={`/crm/faturalar/yeni?cari=${id}`} className="crm-btn crm-btn-ana"><ReceiptText size={15} /> Fatura kes</Link>
          </div>
        )}
        {sekme === "faturalar" && (faturalar.length ? <div className="crm-tablo-kap"><FaturaSatirlari satirlar={faturalar.map((f) => ({ ...f, baglanti: faturaUrl(f.parasutId) }))} kime={{ cariId: id, whatsapp: kime.whatsapp, waSablon: wa.metin, unvan: cari.unvan, yetkili: kime.yetkili, email: kime.email, danisman: kime.danisman?.unvan ?? null, sablon, denemeAdresi: ayar.denemeEposta, banka: bankaSatirlari(ayar) }} /></div> : <Bos ikon={ReceiptText}>Bu karta kesilmiş fatura yok.</Bos>)}

        {sekme === "cari" && ekstre.length > 0 && <div className="crm-sekme-ust"><Link href={`/crm/gonder/ekstre/${id}`} className="crm-btn crm-btn-ana"><Mail size={15} /> Ekstre gönder, mutabakat iste</Link></div>}
        {sekme === "cari" && mutabakat.length > 0 && (
          <>
            <h2 className="crm-alt-baslik" style={{ margin: "4px 18px 8px" }}><Scale size={17} /> Mutabakatlar</h2>
            <div>
              {mutabakat.map(({ m }) => (
                <div key={m.id} className="crm-olay">
                  <div>
                    <b>{tarihYaz(m.ekstre.bit)} ekstresi: {paraYaz(Math.abs(m.ekstre.bakiye))}{m.ekstre.bakiye !== 0 && ` (${bakiyeAciklama(m.ekstre.bakiye)})`}</b>
                    <small>{m.alici} · {zaman(m.olusturulma)}{m.durum === "gonderildi" && (m.goruntulenme ? ` · ${zaman(m.goruntulenme)} tarihinde açıldı` : " · henüz açılmadı")}</small>
                    {m.yanitTarihi && <small>{[m.yanitlayan, m.yanitGorev].filter(Boolean).join(", ")} · {zaman(m.yanitTarihi)}</small>}
                    {m.yanitNotu && <p className="crm-itiraz">{m.yanitNotu}</p>}
                  </div>
                  <span className={`crm-etiket crm-etiket-${MUTABAKAT_DURUMLARI[m.durum][0]}`}>{MUTABAKAT_DURUMLARI[m.durum][1]}</span>
                  <a className="crm-btn crm-btn-kucuk" href={`/api/crm/mutabakat/${m.id}/pdf`} target="_blank" rel="noreferrer"><Eye size={14} /> PDF</a>
                  {m.durum === "degil" && !m.incelenme && <form action={mutabakatIncelendi}><input type="hidden" name="id" value={m.id} /><button className="crm-btn crm-btn-kucuk">İncelendi</button></form>}
                </div>
              ))}
            </div>
            <h2 className="crm-alt-baslik" style={{ margin: "18px 18px 8px" }}><WalletCards size={17} /> Hareketler</h2>
          </>
        )}
        {sekme === "cari" && cari.parasutId && <p className="crm-not" style={{ margin: "14px 18px" }}>Satış ve tahsilatlar Paraşüt&apos;teki faturalardan gelir. Belgelendirilen iş, faturası kesilince borca yansır. Faturasız satışlar doğrudan borca yazılır; tahsilatları elle girilir.</p>}
        {sekme === "cari" &&
          (ekstre.length === 0 ? (
            <Bos ikon={WalletCards}>Henüz hareket yok. Satış, belge bilgisi girilince; alış, tedarikçiye talep gönderilince otomatik oluşur.</Bos>
          ) : (
            <div className="crm-tablo-kap">
              <table className="crm-tablo">
                <thead><tr><th>İşlem</th><th>Tarih</th><th className="sayi">KDV</th><th className="sayi">Borç</th><th className="sayi">Alacak</th><th className="sayi">Bakiye</th><th /></tr></thead>
                <tbody>
                  {ekstre.toReversed().map(({ h, borc, tutar, bakiye: b }) => (
                    <tr key={h.id}>
                      <td>
                        <div className="crm-firma-ad">
                          <HareketIkonu tur={h.tur} />
                          <div>{HAREKETLER[h.tur as HareketTuru]?.ad ?? h.tur}<small>{h.isId ? <Link href={`/crm/isler/${h.isId}`} className="crm-bag">{h.aciklama}</Link> : h.aciklama !== HAREKETLER[h.tur as HareketTuru]?.ad && h.aciklama}</small></div>
                        </div>
                      </td>
                      <td>{tarihYaz(h.tarih)}</td>
                      <td className="sayi">{dbKurus(h.kdv) ? paraYaz(dbKurus(h.kdv)) : "—"}</td>
                      <td className="sayi">{borc ? paraYaz(tutar) : ""}</td>
                      <td className="sayi">{borc ? "" : paraYaz(tutar)}</td>
                      <td className="sayi"><Bakiye kurus={b} /></td>
                      <td>{!h.kaynak && <Sil id={h.id} action={hareketSil} />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}

        {sekme === "evraklar" && <div className="crm-kart-ic"><Evraklar cariId={id} evraklar={evraklar.filter((e) => e.tur !== "belge" || !e.isId)} zorunlu={musteri} /></div>}
      </section>
    </>
  );
}

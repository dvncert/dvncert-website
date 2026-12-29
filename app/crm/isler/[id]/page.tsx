import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, desc, eq, inArray, or } from "drizzle-orm";
import {
  Award, Ban, BellRing, Building2, CalendarCheck, CalendarClock, CalendarDays, Check, ChevronLeft, CircleArrowDown, ClipboardList, FileBadge, FilePlus2,
  Handshake, Hash, Landmark, Mail, MailCheck, MailX, NotebookText, Pencil, ReceiptText, RotateCcw, Send, Target, ThumbsDown, ThumbsUp, TrendingUp, type LucideIcon,
} from "lucide-react";
import { db } from "@/lib/db";
import { crmBildirimler, crmCariler, crmGozetimler, crmIsler, crmTedarikciUrunleri } from "@/lib/db/schema";
import { AKREDITESIZ } from "@/lib/crm/teklif";
import { bugun, danismanMi, dbKurus, GOZETIM_BILDIRIM, gozetimAdi, gunFarki, isKodu, KAPALI_GOZETIM, KDV_ORANI, kdvHesapla, paraGirdi, paraYaz, tarihYaz, teslimMetni } from "@/lib/crm/hesap";
import { gozetimTeklifleri } from "@/lib/crm/gozetim";
import { teslimleriYenile } from "@/lib/crm/teslim";
import { evrakListesi, isSatirlari, muhatap } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { faturaBildirimiGonder, gozetimTamamla, gozetimTarihiDegistir, gozetimYanitiIsle, isIptalDegistir } from "../../actions";
import BelgeFormu from "../../_BelgeFormu";
import EvrakYukle from "../../_EvrakYukle";
import { EvrakSatiri } from "../../_Evraklar";
import IsFormu from "../../_IsFormu";
import { Bilgiler, Bos, Durum, Ikon, Kalan, Sekmeler, StdIkon } from "../../_parcalar";
import Pencere from "../../_Pencere";
import { TakipDugmesi } from "../../_TakipFormu";

const zaman = new Intl.DateTimeFormat("tr-TR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Istanbul" });
type Gozetim = typeof crmGozetimler.$inferSelect;

function Adimlar({ adimlar }: { adimlar: { ad: string; alt?: string; ikon: LucideIcon; bitti: boolean }[] }) {
  const sira = adimlar.findIndex((a) => !a.bitti);
  return (
    <ol className="crm-adimlar">
      {adimlar.map(({ ad, alt, ikon: I, bitti }, i) => (
        <li key={ad} className={bitti ? "bitti" : i === sira ? "sira" : ""} aria-current={i === sira ? "step" : undefined}>
          <i>{bitti ? <Check size={19} strokeWidth={2.5} /> : <I size={18} strokeWidth={1.75} />}</i>
          {ad}
          {alt && <small>{alt}</small>}
        </li>
      ))}
    </ol>
  );
}

/** Belge tarihinden bitişe kadar olan süre; noktalar tarihlerine göre yerleşir. */
function BelgeOmru({ bas, bit: gecerlilik, gozetimler }: { bas: string; bit: string; gozetimler: Gozetim[] }) {
  // Her yıl yeniden basılan belgelerde üç yıllık döngü, belgedeki geçerlilikten sonra da sürer.
  const bit = [gecerlilik, ...gozetimler.map((g) => g.planlananTarih)].sort().at(-1)!;
  const yer = (t: string) => Math.min(100, Math.max(0, (gunFarki(bas, t) / gunFarki(bas, bit)) * 100));
  const ara = gozetimler.filter((g) => g.tur === "gozetim");
  return (
    <div className="crm-omur">
      <i /><i style={{ width: `${yer(bugun())}%` }} />
      <div className="bitti" style={{ left: 0 }}><span><Award size={16} /></span>Belge<small>{tarihYaz(bas)}</small></div>
      {ara.map((g) => {
        const kalan = gunFarki(bugun(), g.planlananTarih);
        return (
          <div key={g.id} className={g.durum === "tamamlandi" ? "bitti" : kalan <= 90 ? "yakin" : ""} style={{ left: `${yer(g.planlananTarih)}%` }}>
            <span>{g.durum === "tamamlandi" ? <Check size={16} strokeWidth={2.5} /> : <CalendarCheck size={16} />}</span>{gozetimAdi(g)}<small>{tarihYaz(g.planlananTarih)}</small>
          </div>
        );
      })}
      <div className={gunFarki(bugun(), bit) <= 90 ? "yakin" : ""} style={{ left: "100%" }}><span><RotateCcw size={16} /></span>Yenileme<small>{tarihYaz(bit)}</small></div>
    </div>
  );
}

function GozetimKarti({ g, musteriId, teklif, siradaki, kdvOrani, kime, komisyon, satisFaturali, belgeli, tedarikciler }: { tedarikciler: { id: number; unvan: string }[]; g: Gozetim; musteriId: number; teklif?: { id: number; no: string; durum: string }; siradaki: boolean; belgeli: boolean; kdvOrani: number; kime: { email: string | null; danisman: { unvan: string } | null }; komisyon: boolean; satisFaturali: boolean }) {
  const ad = gozetimAdi(g);
  const bitti = g.durum === "tamamlandi";
  const yenileme = g.tur === "yenileme";
  const bitir = yenileme ? "Yenilemeyi başlat" : "Gözetimi tamamla";
  return (
    <article className="crm-gozetim">
      <div className="crm-gozetim-ust">
        <Ikon ikon={yenileme ? RotateCcw : CalendarCheck} renk={bitti ? "yesil" : yenileme ? "turuncu" : "teal"} />
        <div><b>{ad}</b><small>{bitti ? `${tarihYaz(g.tamamlanmaTarihi)} tarihinde tamamlandı` : `Planlanan: ${tarihYaz(g.planlananTarih)}`}</small></div>
        {!KAPALI_GOZETIM.includes(g.durum) && <Kalan tarih={g.planlananTarih} />}
        <Durum kod={g.durum} />
      </div>
      {g.durum === "birakildi" ? (
        <p className="crm-not">Firma devam etmediği için takipten çıkarıldı{g.yanitTarihi && `: ${zaman.format(g.yanitTarihi)}`}{g.yanitNotu && ` — ${g.yanitNotu}`}</p>
      ) : bitti ? (
        g.tur === "gozetim" && (
          <p className="crm-not">
            Satış {paraYaz(dbKurus(g.satisFiyati))}, alış {paraYaz(dbKurus(g.alisFiyati))} (KDV hariç).
            {!g.satisFaturali && " Satış faturasız."}
            {dbKurus(g.satisFiyati) > 0 && g.satisFaturali && !g.faturaBildirimi && !g.faturaKesimId && " Fatura henüz kesilmedi."}
          </p>
        )
      ) : (
        <>
          {(g.bildirimTarihi || g.yanitTarihi) && (
            <p className="crm-not">
              {g.bildirimTarihi && `Bildirildi: ${zaman.format(g.bildirimTarihi)}. `}
              {g.yanitTarihi && `Yanıt: ${zaman.format(g.yanitTarihi)}${g.yanitNotu ? ` — ${g.yanitNotu}` : ""}`}
            </p>
          )}
          {g.isEmriTarihi && <p className="crm-not">İş emri {zaman.format(g.isEmriTarihi)} tarihinde {tedarikciler.find((t) => t.id === g.tedarikciId)?.unvan ?? "tedarikçiye"} için gönderildi ({g.akreditasyon || AKREDITESIZ}).</p>}
          <div className="crm-dugmeler">
            {teklif ? (
              <Link href={`/crm/teklifler/${teklif.id}`} className="crm-btn crm-btn-ana"><Send size={15} /> Bildirimi aç ({teklif.no})</Link>
            ) : belgeli && siradaki && !komisyon && g.durum !== "onaylandi" && (
              <Link href={`/crm/teklifler/yeni?tur=gozetim&musteri=${musteriId}&gozetim=${g.id}`} className={`crm-btn ${gunFarki(bugun(), g.planlananTarih) <= GOZETIM_BILDIRIM ? "crm-btn-ana" : ""}`}><Send size={15} /> Fiyatlı bildirim hazırla</Link>
            )}
            {!teklif && (["onaylandi", "reddedildi"] as const).filter((d) => d !== g.durum).map((d) => (
              <form key={d} action={gozetimYanitiIsle}>
                <input type="hidden" name="id" value={g.id} />
                <input type="hidden" name="durum" value={d} />
                <button className="crm-btn">{d === "onaylandi" ? <><ThumbsUp size={15} /> Onayladı</> : <><ThumbsDown size={15} /> Onaylamadı</>}</button>
              </form>
            ))}
            {!teklif && !komisyon && g.durum === "onaylandi" && <Link href={`/crm/is-emri?gozetim=${g.id}`} className="crm-btn crm-btn-ana"><ClipboardList size={15} /> {g.isEmriTarihi ? "İş emrini tekrar gönder" : "İş emri oluştur"}</Link>}
            {(!teklif || teklif.durum === "onaylandi") && <Pencere baslik={`${ad}: ${bitir.toLocaleLowerCase("tr-TR")}`} sinif={`crm-btn ${g.durum === "onaylandi" ? "crm-btn-ana" : ""}`} dugme={<><Check size={15} /> {bitir}</>}>
              <form action={gozetimTamamla}>
                <input type="hidden" name="id" value={g.id} />
                <p className="crm-not">{yenileme ? "Aynı bilgilerle yeni bir iş açılır; tutarlar yeni işten yürür." : "Tutarlar cariye işlenir; fatura kesilecekse fatura bekleyenlere eklenir."}</p>
                <div className="crm-izgara">
                  <label>Tarih<input type="date" name="tamamlanmaTarihi" required defaultValue={bugun()} className="crm-girdi" /></label>
                  {!yenileme && (
                    <>
                      <label>{komisyon ? "Komisyon" : "Satış"} (KDV hariç)<input name="satisFiyati" inputMode="decimal" defaultValue={paraGirdi(g.satisFiyati)} className="crm-girdi" /></label>
                      <label>
                        Satış faturası
                        <select name="satisFaturali" defaultValue={satisFaturali ? "1" : "0"} className="crm-girdi">
                          <option value="1">Kesilecek (+%{kdvOrani} KDV)</option>
                          <option value="0">Kesilmeyecek</option>
                        </select>
                      </label>
                      {!komisyon && <><label>Alış (KDV hariç)<input name="alisFiyati" inputMode="decimal" defaultValue={paraGirdi(g.alisFiyati)} className="crm-girdi" /></label>
                      <label>
                        Tedarikçi faturası
                        <select name="alisFaturali" defaultValue={g.alisFaturali ? "1" : "0"} className="crm-girdi">
                          <option value="1">Faturalı (+%{kdvOrani} KDV)</option>
                          <option value="0">Faturasız</option>
                        </select>
                      </label></>}
                    </>
                  )}
                </div>
                <button className="crm-btn crm-btn-ana">{yenileme ? "Yeni iş aç" : "Gözetimi tamamla"}</button>
              </form>
            </Pencere>}
            <Pencere baslik={`${ad}: planlanan tarih`} dugme={<><CalendarDays size={15} /> Tarihi değiştir</>}>
              <form action={gozetimTarihiDegistir}>
                <input type="hidden" name="id" value={g.id} />
                <div className="crm-izgara">
                  <label>Planlanan tarih<input type="date" name="planlananTarih" required defaultValue={g.planlananTarih} className="crm-girdi" /></label>
                </div>
                <button className="crm-btn crm-btn-ana">Tarihi kaydet</button>
              </form>
            </Pencere>
            {!kime.email && <span className="crm-borclu">{kime.danisman ? `${kime.danisman.unvan} (danışman)` : "Müşteri"} kartında e-posta yok.</span>}
          </div>
        </>
      )}
    </article>
  );
}

export default async function IsSayfasi({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ sekme?: string }> }) {
  await oturumGerekli();
  const id = Number((await params).id);
  const is = Number.isInteger(id) ? (await db.select().from(crmIsler).where(eq(crmIsler.id, id)))[0] : null;
  if (!is) notFound();
  await teslimleriYenile();
  const [cariler, urunler, gozetimler, bildirimler, evraklar, kime, firmaIsleri] = await Promise.all([
    db
      .select({ id: crmCariler.id, unvan: crmCariler.unvan, tip: crmCariler.tip, danismanlik: crmCariler.danismanlik })
      .from(crmCariler)
      .where(or(inArray(crmCariler.id, [is.musteriId, is.tedarikciId, is.faturaCariId].filter((x) => x !== null)), and(inArray(crmCariler.tip, ["tedarikci", "danisman"]), eq(crmCariler.aktif, true))))
      .orderBy(asc(crmCariler.unvan)),
    db.select().from(crmTedarikciUrunleri).orderBy(asc(crmTedarikciUrunleri.ad)),
    db.select().from(crmGozetimler).where(eq(crmGozetimler.isId, id)).orderBy(asc(crmGozetimler.planlananTarih)),
    db.select().from(crmBildirimler).where(eq(crmBildirimler.isId, id)).orderBy(desc(crmBildirimler.id)).limit(20),
    evrakListesi(is.musteriId),
    db.select().from(crmCariler).where(eq(crmCariler.id, is.musteriId)).then(([m]) => muhatap(m)),
    isSatirlari(eq(crmIsler.musteriId, is.musteriId)),
  ]);
  const musteri = cariler.find((c) => c.id === is.musteriId)!;
  const tedarikciler = cariler.filter((c) => c.tip === "tedarikci");
  const tedarikci = tedarikciler.find((t) => t.id === is.tedarikciId);
  const faturali = cariler.find((c) => c.id === is.faturaCariId);
  const komisyon = Boolean(tedarikci) && faturali?.id === tedarikci?.id;
  const belgeDosyalari = evraklar.filter((e) => e.isId === id && e.tur === "belge");
  const satis = kdvHesapla(dbKurus(is.satisFiyati), is.satisFaturali ? is.kdvOrani : 0);
  const alis = kdvHesapla(dbKurus(is.alisFiyati), is.alisFaturali ? is.kdvOrani : 0);
  const talep = bildirimler.find((b) => b.tur === "basim" && b.basarili);
  const belgeli = is.durum === "belgelendi";
  const gozetimTeklifi = await gozetimTeklifleri();
  const siradaki = gozetimler.find((g) => !KAPALI_GOZETIM.includes(g.durum));
  const devamsiz = belgeli && gozetimler.some((g) => g.durum === "birakildi");

  const sekmeler = [
    { kod: "genel", ad: "Genel", ikon: ClipboardList },
    { kod: "belge", ad: "Belge ve fatura", ikon: FileBadge },
    { kod: "gozetim", ad: "Gözetim takvimi", ikon: CalendarClock },
    { kod: "epostalar", ad: "E-postalar", ikon: Mail },
  ];
  const istenen = (await searchParams).sekme;
  const sekme = sekmeler.some((s) => s.kod === istenen) ? istenen! : "genel";

  return (
    <>
      <Link href="/crm/isler" className="crm-geri"><ChevronLeft size={15} /> İşler ve belgeler</Link>
      <section className="crm-kart">
        <div className="crm-kayit">
          <StdIkon ad={is.standart} buyuk />
          <div>
            <div className="crm-kayit-ust"><span className="crm-kod">{isKodu(id)}</span><Durum kod={devamsiz ? "birakildi" : is.durum} /></div>
            <h1>{[is.standart, is.akreditasyon].filter(Boolean).join(" · ")}</h1>
            <p>
              <Link href={`/crm/cariler/${musteri.id}`} className="crm-bag"><Building2 size={14} /> {musteri.unvan}</Link>
              {tedarikci && <Link href={`/crm/cariler/${tedarikci.id}`} className="crm-bag"><Handshake size={14} /> {tedarikci.unvan}</Link>}
              {faturali && !komisyon && <Link href={`/crm/cariler/${faturali.id}`} className="crm-bag"><ReceiptText size={14} /> {is.satisFaturali ? "Fatura" : "Borç"}: {faturali.unvan}</Link>}
            </p>
          </div>
          <div className="crm-dugmeler">
            <TakipDugmesi musteriId={is.musteriId} isler={firmaIsleri} geri={`/crm/isler/${id}?sekme=${sekme}`} />
            <form action={isIptalDegistir}>
              <input type="hidden" name="id" value={id} />
              <button className="crm-btn">{is.durum === "iptal" ? <><RotateCcw size={15} /> İptali geri al</> : <><Ban size={15} /> İşi iptal et</>}</button>
            </form>
            <Pencere baslik="İş bilgilerini düzenle" dugme={<><Pencil size={15} /> Düzenle</>}>
              <IsFormu key={is.guncellenme.getTime()} is={is} tedarikciler={tedarikciler} danismanlar={cariler.filter(danismanMi)} urunler={urunler} kdvOrani={is.kdvOrani ?? KDV_ORANI} />
            </Pencere>
            {is.durum !== "iptal" && tedarikci && <Link href={`/crm/talep?musteri=${is.musteriId}&is=${id}`} className="crm-btn"><Send size={15} /> {talep ? "Talebi tekrar gönder" : "Tedarikçiye gönder"}</Link>}
            {is.durum !== "iptal" && (
              <Pencere baslik="Belge bilgileri" sinif={`crm-btn ${belgeli ? "" : "crm-btn-ana"}`} dugme={<><FileBadge size={15} /> {belgeli ? "Belgeyi düzenle" : "Belge bilgisi gir"}</>}>
                <BelgeFormu key={is.guncellenme.getTime()} is={is} kurulusOnerisi={tedarikci?.unvan ?? ""} />
              </Pencere>
            )}
          </div>
        </div>
        {is.durum !== "iptal" && (
          <Adimlar
            adimlar={[
              { ad: "İş açıldı", alt: zaman.format(is.olusturulma).slice(0, 10), ikon: FilePlus2, bitti: true },
              { ad: "Tedarikçi seçildi", alt: !tedarikci ? "Bekliyor" : talep ? `Talep gönderildi: ${zaman.format(talep.olusturulma).slice(0, 10)}` : undefined, ikon: Handshake, bitti: Boolean(tedarikci) },
              { ad: "Belge çıktı", alt: is.belgeTarihi ? tarihYaz(is.belgeTarihi) : "Bekliyor", ikon: Award, bitti: belgeli },
              !is.satisFaturali ? { ad: "Faturasız satış", alt: "Fatura kesilmeyecek", ikon: ReceiptText, bitti: belgeli } : { ad: "Fatura", alt: is.faturaKesimId ? "CRM'den kesildi" : is.faturaBildirimi ? `Bildirildi: ${zaman.format(is.faturaBildirimi).slice(0, 10)}` : "Bekliyor", ikon: ReceiptText, bitti: Boolean(is.faturaKesimId || is.faturaBildirimi) },
              { ad: siradaki ? gozetimAdi(siradaki) : "Gözetim", alt: siradaki ? tarihYaz(siradaki.planlananTarih) : devamsiz ? "Devam etmiyor" : belgeli ? "Tamamlandı" : "Belgeden sonra", ikon: BellRing, bitti: belgeli && !siradaki && !devamsiz },
            ]}
          />
        )}
        <div className="crm-kayit-ozet">
          <div><Ikon ikon={ReceiptText} renk="teal" /><div><span>{komisyon ? "Komisyon" : "Satış"}</span><strong>{paraYaz(satis.matrah)}</strong><small>{is.satisFaturali ? `KDV dahil ${paraYaz(satis.toplam)}` : "Faturasız"}</small></div></div>
          <div><Ikon ikon={CircleArrowDown} renk="turuncu" /><div><span>Alış {is.alisFaturali ? "(faturalı)" : "(faturasız)"}</span><strong>{paraYaz(alis.matrah)}</strong><small>Ödenecek {paraYaz(alis.toplam)}</small></div></div>
          <div><Ikon ikon={TrendingUp} renk={satis.matrah < alis.matrah ? "kirmizi" : "yesil"} /><div><span>Brüt kâr</span><strong>{paraYaz(satis.matrah - alis.matrah)}</strong><small>{satis.matrah ? `Kâr oranı %${Math.round(((satis.matrah - alis.matrah) / satis.matrah) * 100)}` : "Satış fiyatı girilmedi"}</small></div></div>
        </div>
      </section>

      <Sekmeler yol={`/crm/isler/${id}`} secili={sekme} sekmeler={sekmeler} />
      <section className="crm-kart crm-sekme-ic">
        <div className="crm-kart-ic">
          {is.durum === "iptal" && is.belgeTarihi && (
            <p className="crm-not">İş iptal edildiği için gözetim hatırlatmaları durduruldu. Cariye işlenmiş tutarlar değişmedi; gerekiyorsa cari karttan düzeltme kaydı girin.</p>
          )}

          {sekme === "genel" && (
            <>
              {belgeli && is.belgeTarihi && is.gecerlilikTarihi && <BelgeOmru bas={is.belgeTarihi} bit={is.gecerlilikTarihi} gozetimler={gozetimler} />}
              <Bilgiler
                satirlar={[
                  ["Müşteri", musteri.unvan, Building2],
                  ["Tedarikçi", tedarikci?.unvan, Handshake],
                  [is.satisFaturali ? "Fatura kesilecek" : "Borç yazılan (faturasız)", komisyon ? `${faturali?.unvan} (komisyon; iş tedarikçi ile müşteri arasında yürür)` : (faturali?.unvan ?? musteri.unvan), ReceiptText],
                  ["Standart", is.standart, Award],
                  ["Akreditasyon", is.akreditasyon, Landmark],
                  ["Kapsam (Türkçe)", is.kapsam, Target],
                  ["Kapsam (İngilizce)", is.kapsamEn, Target],
                  ["Notlar", is.notlar, NotebookText],
                ]}
              />
            </>
          )}

          {sekme === "belge" &&
            (!is.belgeTarihi ? (
              <Bos ikon={FileBadge}>Belge henüz çıkmadı. Belge çıkınca yukarıdaki Belge bilgisi gir düğmesini kullanın.</Bos>
            ) : (
              <>
                <Bilgiler
                  satirlar={[
                    ["Belge no", is.belgeNo, Hash],
                    ["Düzenleyen kuruluş", is.belgeKurulusu, Landmark],
                    ["Belge tarihi", tarihYaz(is.belgeTarihi), CalendarCheck],
                    ["Geçerlilik bitişi", tarihYaz(is.gecerlilikTarihi), CalendarClock],
                    ["Belge kapsamı (Türkçe)", is.kapsam, Target],
                    ["Belge kapsamı (İngilizce)", is.kapsamEn, Target],
                  ]}
                />
                <div className="crm-evraklar" style={{ marginTop: 16 }}>
                  <article className={`crm-evrak ${belgeDosyalari.length ? "" : "eksik"}`}>
                    <header>
                      <Ikon ikon={FileBadge} renk={belgeDosyalari.length ? "yesil" : "sari"} />
                      <h3>Belge dosyası<small>{belgeDosyalari.length ? "Yüklendi" : "Henüz yüklenmedi"}</small></h3>
                      <EvrakYukle tur="belge" cariId={is.musteriId} isId={id} etiket="Yükle" />
                    </header>
                    {belgeDosyalari.map((e) => <EvrakSatiri key={e.id} e={e} />)}
                  </article>
                  <article className="crm-evrak">
                    <header>
                      <Ikon ikon={ReceiptText} renk={is.faturaKesimId || is.faturaBildirimi ? "yesil" : "mor"} />
                      <h3>Fatura<small>{is.faturaKesimId ? "CRM'den kesildi ya da kesiliyor" : is.faturaBildirimi ? `Bildirildi ya da kesildi: ${zaman.format(is.faturaBildirimi)}` : is.satisFaturali ? "Henüz kesilmedi" : "Bu işe fatura kesilmeyecek"}</small></h3>
                      {is.faturaKesimId && <Link href={`/crm/faturalar/${is.faturaKesimId}`} className="crm-btn crm-btn-kucuk"><ReceiptText size={14} /> Faturayı gör</Link>}
                      {belgeli && is.satisFaturali && !is.faturaKesimId && dbKurus(is.satisFiyati) > 0 && <Link href={`/crm/faturalar/yeni?cari=${is.faturaCariId ?? is.musteriId}&kaynak=is:${id}`} className="crm-btn crm-btn-kucuk crm-btn-ana"><ReceiptText size={14} /> Fatura kes</Link>}
                      {belgeli && is.satisFaturali && !is.faturaKesimId && (
                        <form action={faturaBildirimiGonder}>
                          <input type="hidden" name="id" value={id} />
                          <button className="crm-btn crm-btn-kucuk"><Send size={14} /> {is.faturaBildirimi ? "Tekrar bildir" : "Muhasebeye bildir"}</button>
                        </form>
                      )}
                    </header>
                  </article>
                </div>
              </>
            ))}

          {sekme === "gozetim" &&
            (belgeli && is.belgeTarihi && is.gecerlilikTarihi ? (
              <>
                <BelgeOmru bas={is.belgeTarihi} bit={is.gecerlilikTarihi} gozetimler={gozetimler} />
                {gozetimler.map((g) => <GozetimKarti key={g.id} g={g} tedarikciler={tedarikciler} musteriId={is.musteriId} teklif={gozetimTeklifi.get(g.id)} siradaki={g.id === siradaki?.id} belgeli={belgeli} kdvOrani={is.kdvOrani} kime={kime} komisyon={komisyon} satisFaturali={is.satisFaturali} />)}
              </>
            ) : (
              <Bos ikon={CalendarClock}>Gözetim takvimi, belge bilgileri girildiğinde otomatik oluşur.</Bos>
            ))}

          {sekme === "epostalar" &&
            (bildirimler.length === 0 ? (
              <Bos ikon={Mail}>Bu iş için henüz e-posta gönderilmedi.</Bos>
            ) : (
              bildirimler.map((b) => (
                <div key={b.id} className="crm-olay">
                  <Ikon ikon={teslimMetni(b).hata ? MailX : MailCheck} renk={teslimMetni(b).hata ? "kirmizi" : "yesil"} />
                  <div><b>{b.konu}</b><small>{b.alici}</small></div>
                  <div style={{ flex: "none", textAlign: "right" }}><b>{teslimMetni(b).ad}</b><small>{zaman.format(b.olusturulma)}</small></div>
                </div>
              ))
            ))}
        </div>
      </section>
    </>
  );
}

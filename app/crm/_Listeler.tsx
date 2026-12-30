"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Award, Building2, CalendarClock, Download, Eye, FileCheck2, FileWarning, Handshake, Hourglass, LayoutGrid, List, Mail, SearchX, UserRoundSearch, type LucideIcon } from "lucide-react";
import { ayEkle, AYLAR, bugun, dbKurus, gunFarki, KAPALI_GOZETIM, KART_TURLERI, type KartTuru, KDV_ORANI, kdvHesapla, paraTam, paraYaz, standartNo, tarihYaz } from "@/lib/crm/hesap";
import { AKREDITESIZ, TEKLIF_DURUMLARI, TEKLIF_TURLERI } from "@/lib/crm/teklif";
import type { teklifSatirlari } from "@/lib/crm/teklif-veri";
import type { cariFaturalari } from "@/lib/crm/parasut-esitle";
import type { cariSatirlari, isSatirlari } from "@/lib/crm/veri";
import EvrakYukle from "./_EvrakYukle";
import FaturaGonder, { type FaturaAlicisi } from "./_FaturaGonder";
import Pencere from "./_Pencere";
import { DevamEtmiyorFormu, TakibeAl, type TakipBelgesi } from "./_TakipFormu";
import { Avatar, Bakiye, Bos, Durum, Kalan, Std, StdIkon, TeklifIkon } from "./_parcalar";

/** Aramada I, ı, İ ve i aynı sayılır. */
const kucuk = (x: string | null | undefined) => (x ?? "").toLocaleLowerCase("tr-TR").replaceAll("ı", "i");

/** Filtre çubuğu + kayıt sayılı kart çerçevesi. Süzme tarayıcıda, yazdıkça yapılır. */
function Liste<T>({
  baslik,
  satirlar,
  metin,
  secimler,
  yerTutucu,
  bos,
  pano,
  say = (liste) => liste.length,
  children,
}: {
  baslik: string;
  satirlar: T[];
  metin: (s: T) => (string | null | undefined)[];
  secimler: { ad: string; secenekler: [string, string][]; uygun: (s: T, v: string) => boolean; ilk?: string }[];
  yerTutucu: string;
  bos: string;
  /** Verilirse Pano / Liste geçişi çıkar ve pano ile başlanır. */
  say?: (liste: T[]) => number;
  pano?: (s: T[]) => React.ReactNode;
  children: (s: T[]) => React.ReactNode;
}) {
  const [q, setQ] = useState("");
  const [secili, setSecili] = useState<string[]>(secimler.map((s) => s.ilk ?? ""));
  const [panoda, setPanoda] = useState(Boolean(pano) && !secimler.some((s) => s.ilk));
  const a = kucuk(q.trim());
  const suzulen = satirlar.filter((s) => (!a || metin(s).some((m) => kucuk(m).includes(a))) && secimler.every((f, i) => !secili[i] || f.uygun(s, secili[i])));
  const adet = say(suzulen), toplam = say(satirlar);
  return (
    <>
      <div className="crm-kart crm-filtre">
        <input type="search" className="crm-girdi" placeholder={yerTutucu} aria-label={yerTutucu} value={q} onChange={(e) => setQ(e.target.value)} />
        {secimler.map((f, i) => (
          <select key={f.ad} className="crm-girdi" aria-label={f.ad} value={secili[i]} onChange={(e) => setSecili(secili.map((x, j) => (j === i ? e.target.value : x)))}>
            <option value="">{f.ad}: tümü</option>
            {f.secenekler.map(([v, ad]) => <option key={v} value={v}>{ad}</option>)}
          </select>
        ))}
        {pano && (
          <div className="crm-gorunum">
            <button type="button" aria-pressed={panoda} onClick={() => setPanoda(true)}><LayoutGrid size={15} /> Pano</button>
            <button type="button" aria-pressed={!panoda} onClick={() => setPanoda(false)}><List size={15} /> Liste</button>
          </div>
        )}
      </div>
      {pano && panoda && suzulen.length > 0 ? (
        pano(suzulen)
      ) : (
        <section className="crm-kart">
          <div className="crm-kart-ust">
            <h2>{baslik}<small>{adet === toplam ? adet : `${adet} / ${toplam}`}</small></h2>
          </div>
          {suzulen.length === 0 ? <Bos ikon={SearchX}>{satirlar.length ? "Filtrelere uyan kayıt yok." : bos}</Bos> : <div className="crm-tablo-kap">{children(suzulen)}</div>}
        </section>
      )}
    </>
  );
}

const tekil = (x: string[]): [string, string][] => [...new Set(x.filter(Boolean))].sort((a, b) => a.localeCompare(b, "tr")).map((v) => [v, v]);

/** Satırın tamamı tıklanır; klavye erişimi ad sütunundaki bağlantıyla sağlanır. */
function Satir({ href, sinif = "", children }: { href: string; sinif?: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <tr className={`tikla ${sinif}`} onClick={(e) => !(e.target as HTMLElement).closest("a,button,input") && router.push(href)}>
      {children}
    </tr>
  );
}

function Firma({ id, ad, href, alt }: { id: number; ad: string; href: string; alt?: React.ReactNode }) {
  return (
    <td>
      <div className="crm-firma-ad">
        <Avatar ad={ad} id={id} />
        <div><Link href={href}>{ad}</Link>{alt && <small>{alt}</small>}</div>
      </div>
    </td>
  );
}

export function CariTablosu({ tip, satirlar }: { tip: KartTuru; satirlar: Awaited<ReturnType<typeof cariSatirlari>> }) {
  const musteri = tip === "musteri";
  const danisman = tip === "danisman";
  const { ad: turAdi, cogul } = KART_TURLERI[tip];
  return (
    <Liste
      baslik={cogul}
      satirlar={satirlar}
      yerTutucu="Ünvan, kod, yetkili, vergi no veya e-posta ara..."
      bos={`Henüz ${turAdi.toLocaleLowerCase("tr-TR")} yok. Yeni ${turAdi.toLocaleLowerCase("tr-TR")} düğmesiyle başlayın.`}
      metin={(s) => [s.unvan, s.kod, s.yetkili, s.vergiNo, s.email, s.telefon, s.danisman]}
      secimler={[
        {
          ad: "Durum",
          // Devam etmeyen müşteriler pasiftir; istenirse filtreden görülür.
          ilk: musteri ? "aktif" : undefined,
          secenekler: [["aktif", "Aktif"], ["pasif", "Pasif"], ["bakiye", "Bakiyesi olan"], ...(musteri ? ([["evrak", "Evrakı eksik"]] as [string, string][]) : [])],
          uygun: (s, v) => (v === "aktif" ? s.aktif : v === "pasif" ? !s.aktif : v === "bakiye" ? s.bakiye !== 0 : s.eksikEvrak > 0),
        },
        { ad: "Standart", secenekler: tekil(satirlar.flatMap((s) => s.standartlar)), uygun: (s, v) => s.standartlar.includes(v) },
        ...(satirlar.some((s) => s.danisman) ? [{ ad: "Danışman", secenekler: tekil(satirlar.map((s) => s.danisman ?? "")), uygun: (s: (typeof satirlar)[number], v: string) => s.danisman === v }] : []),
      ]}
    >
      {(liste) => (
        <table className="crm-tablo">
          <thead>
            <tr>
              <th>{turAdi}</th><th>Yetkili</th><th>Standartlar</th>
              {musteri ? <><th>Sıradaki gözetim</th><th>Evrak</th></> : <><th>{danisman ? "Müşteri" : "Ürün"}</th><th>İş</th></>}
              <th className="sayi">Bakiye</th>
            </tr>
          </thead>
          <tbody>
            {liste.map((s) => (
              <Satir key={s.id} href={`/crm/cariler/${s.id}`}>
                <Firma id={s.id} ad={s.unvan} href={`/crm/cariler/${s.id}`} alt={`${s.kod}${s.vergiNo ? ` · VKN ${s.vergiNo}` : ""}${s.danisman ? ` · Danışman: ${s.danisman}` : ""}${s.aktif ? "" : " · Pasif"}`} />
                <td>{s.yetkili ?? <span className="crm-soluk">—</span>}{(s.telefon || s.email) && <small>{s.telefon ?? s.email}</small>}</td>
                <td>{s.standartlar.length ? s.standartlar.map((x) => <Std key={x} ad={x} />) : <span className="crm-soluk">—</span>}</td>
                {musteri ? (
                  <>
                    <td>{s.sonrakiGozetim ? <Kalan tarih={s.sonrakiGozetim} /> : <span className="crm-soluk">—</span>}</td>
                    <td>{s.eksikEvrak ? <span className="crm-etiket crm-etiket-uyari"><FileWarning size={13} /> {s.eksikEvrak} eksik</span> : <span className="crm-etiket crm-etiket-iyi"><FileCheck2 size={13} /> Tamam</span>}</td>
                  </>
                ) : (
                  <><td>{danisman ? s.musteriSayisi : s.urunSayisi}</td><td>{s.isSayisi}</td></>
                )}
                <td className="sayi"><Bakiye kurus={s.bakiye} /></td>
              </Satir>
            ))}
          </tbody>
        </table>
      )}
    </Liste>
  );
}

export type IsSatiri = Awaited<ReturnType<typeof isSatirlari>>[number];

const yaklasti = (s: IsSatiri) => s.sonrakiGozetim !== null && gunFarki(bugun(), s.sonrakiGozetim) <= 90;
const SUTUNLAR: { ad: string; ikon: LucideIcon; renk: string; uygun: (s: IsSatiri) => boolean; bos: string }[] = [
  { ad: "Tedarikçi seçilecek", ikon: UserRoundSearch, renk: "#4f3fb0", uygun: (s) => s.durum === "acik" && !s.tedarikci, bos: "Tedarikçi bekleyen iş yok" },
  { ad: "Belge bekleniyor", ikon: Hourglass, renk: "#a14406", uygun: (s) => s.durum === "acik" && Boolean(s.tedarikci), bos: "Belge bekleyen iş yok" },
  { ad: "Belgelendi", ikon: Award, renk: "#067647", uygun: (s) => s.durum === "belgelendi" && !yaklasti(s), bos: "Belgelenen iş yok" },
  { ad: "Gözetim yaklaşıyor", ikon: CalendarClock, renk: "#b42318", uygun: (s) => s.durum === "belgelendi" && yaklasti(s), bos: "90 gün içinde gözetim yok" },
];
const PANO_SINIRI = 15;

/** Aynı müşterinin işleri tek grupta; grupların ve işlerin sırası listedeki gibidir. */
function musteriyeAyir(satirlar: IsSatiri[]): IsSatiri[][] {
  const gruplar = new Map<number, IsSatiri[]>();
  for (const s of satirlar) gruplar.set(s.musteriId, [...(gruplar.get(s.musteriId) ?? []), s]);
  return [...gruplar.values()];
}
const ilkGozetim = (grup: IsSatiri[]) => grup.flatMap((s) => (s.sonrakiGozetim ? [s.sonrakiGozetim] : [])).sort()[0] ?? null;
const topla = (grup: IsSatiri[], alan: "satis" | "alis") => grup.reduce((t, s) => t + (s.durum === "iptal" ? 0 : s[alan]), 0);

function PanoGrubu({ grup }: { grup: IsSatiri[] }) {
  const gozetim = ilkGozetim(grup);
  return (
    <div className="crm-is-kart crm-is-grup">
      <header><strong><Link href={`/crm/cariler/${grup[0].musteriId}?sekme=isler`}>{grup[0].musteri}</Link></strong><span className="crm-kod">{grup.length} belge</span></header>
      <ul>
        {grup.map((s) => (
          <li key={s.id}>
            <Link href={`/crm/isler/${s.id}`}><Std ad={s.standart} /><small>{[s.akreditasyon || AKREDITESIZ, s.tedarikci].filter(Boolean).join(" · ")}</small></Link>
          </li>
        ))}
      </ul>
      <footer><span>{paraTam(topla(grup, "satis"))}</span>{gozetim && <Kalan tarih={gozetim} />}</footer>
    </div>
  );
}

function Pano({ satirlar }: { satirlar: IsSatiri[] }) {
  return (
    <div className="crm-pano">
      {SUTUNLAR.map(({ ad, ikon: I, renk, uygun, bos }) => {
        const kartlar = satirlar.filter(uygun), gruplar = musteriyeAyir(kartlar);
        return (
          <section key={ad}>
            <h2><I size={17} color={renk} aria-hidden />{ad}<b>{kartlar.length}</b></h2>
            {kartlar.length === 0 && <p className="crm-pano-bos">{bos}</p>}
            {gruplar.slice(0, PANO_SINIRI).map((grup) => grup.length > 1 ? <PanoGrubu key={grup[0].id} grup={grup} /> : grup.map((s) => (
              <Link key={s.id} href={`/crm/isler/${s.id}`} className="crm-is-kart">
                <header><Std ad={s.standart} /><span className="crm-kod">{s.kod}</span></header>
                <strong>{s.musteri}</strong>
                {s.akreditasyon && <p><Award size={13} /> {s.akreditasyon}</p>}
                {s.tedarikci && <p><Handshake size={13} /> {s.tedarikci}</p>}
                <footer><span>{paraTam(s.satis)}</span>{s.sonrakiGozetim && <Kalan tarih={s.sonrakiGozetim} />}</footer>
              </Link>
            )))}
            {gruplar.length > PANO_SINIRI && <p className="crm-pano-bos">{gruplar.length - PANO_SINIRI} firma daha, liste görünümünde</p>}
          </section>
        );
      })}
    </div>
  );
}

export function IsTablosu({ satirlar, ilkDurum }: { satirlar: IsSatiri[]; ilkDurum?: string }) {
  return (
    <Liste
      baslik="İşler"
      satirlar={satirlar}
      yerTutucu="Müşteri, iş kodu, belge no veya standart ara..."
      bos="Henüz iş yok. Yeni iş düğmesiyle başlayın."
      metin={(s) => [s.kod, s.musteri, s.fatura, s.tedarikci, s.standart, s.akreditasyon, s.belgeNo]}
      pano={(liste) => <Pano satirlar={liste} />}
      secimler={[
        { ad: "Durum", ilk: ilkDurum, secenekler: [["acik", "Belge bekleniyor"], ["belgelendi", "Belgelendi"], ["birakildi", "Devam etmiyor"], ["iptal", "İptal"]], uygun: (s, v) => s.durum === v },
        { ad: "Standart", secenekler: tekil(satirlar.map((s) => s.standart)), uygun: (s, v) => s.standart === v },
        { ad: "Tedarikçi", secenekler: tekil(satirlar.map((s) => s.tedarikci ?? "")), uygun: (s, v) => s.tedarikci === v },
      ]}
    >
      {(liste) => <IsGruplari satirlar={liste} />}
    </Liste>
  );
}

const IS_BASLIKLARI = <><th>Müşteri</th><th>Standart</th><th>Tedarikçi</th><th>Belge</th><th>Sıradaki gözetim</th><th className="sayi">Satış</th><th className="sayi">Kâr</th><th>Durum</th></>;

function IsHucreleri({ s }: { s: IsSatiri }) {
  return (
    <>
      <td><Std ad={s.standart} />{s.akreditasyon && <small>{s.akreditasyon}</small>}</td>
      <td>{s.tedarikci ?? <span className="crm-etiket crm-etiket-uyari"><UserRoundSearch size={13} /> Seçilmedi</span>}</td>
      <td>{s.belgeTarihi ? <>{s.belgeNo ?? "Belge no yok"}<small>{tarihYaz(s.belgeTarihi)} – {tarihYaz(s.gecerlilikTarihi)}</small></> : <span className="crm-soluk">—</span>}</td>
      <td>{s.sonrakiGozetim ? <Kalan tarih={s.sonrakiGozetim} /> : <span className="crm-soluk">—</span>}</td>
      <td className="sayi">{paraTam(s.satis)}{s.fatura && <small>{s.komisyon ? "Komisyon" : `Fatura: ${s.fatura}`}</small>}</td>
      <td className={`sayi ${s.satis < s.alis ? "crm-borclu" : "crm-alacakli"}`}>{paraTam(s.satis - s.alis)}</td>
      <td><Durum kod={s.durum} /></td>
    </>
  );
}

/** Birden fazla işi olan müşteri tek satırdır; tıklanınca işleri altında açılır. İptal edilen iş toplama girmez. */
function IsGrubu({ grup }: { grup: IsSatiri[] }) {
  const [acik, setAcik] = useState(false);
  const { musteriId, musteri } = grup[0];
  const gozetim = ilkGozetim(grup), satis = topla(grup, "satis"), kar = satis - topla(grup, "alis");
  const tedarikciler = [...new Set(grup.flatMap((s) => (s.tedarikci ? [s.tedarikci] : [])))];
  return (
    <>
      <tr className="tikla" onClick={(e) => !(e.target as HTMLElement).closest("a,button") && setAcik(!acik)}>
        <Firma id={musteriId} ad={musteri} href={`/crm/cariler/${musteriId}?sekme=isler`} alt={`${grup.length} belge`} />
        <td><div className="crm-is-stdler">{[...new Set(grup.map((s) => s.standart))].map((ad) => <Std key={ad} ad={ad} />)}</div></td>
        <td>{tedarikciler.join(", ")}{grup.some((s) => !s.tedarikci) && <div><span className="crm-etiket crm-etiket-uyari"><UserRoundSearch size={13} /> Seçilmedi</span></div>}</td>
        <td><button type="button" className="crm-btn crm-btn-kucuk" aria-expanded={acik} aria-label={`${musteri}: ${acik ? "belgeleri kapat" : "belgeleri göster"}`} onClick={() => setAcik(!acik)}>{acik ? "Kapat" : "Belgeler"} <ChevronDown size={14} style={{ transform: acik ? "rotate(180deg)" : undefined }} /></button></td>
        <td>{gozetim ? <Kalan tarih={gozetim} /> : <span className="crm-soluk">—</span>}</td>
        <td className="sayi">{paraTam(satis)}</td>
        <td className={`sayi ${kar < 0 ? "crm-borclu" : "crm-alacakli"}`}>{paraTam(kar)}</td>
        <td><div className="crm-is-stdler">{[...new Set(grup.map((s) => s.durum))].map((kod) => <Durum key={kod} kod={kod} />)}</div></td>
      </tr>
      {acik && grup.map((s) => (
        <Satir key={s.id} href={`/crm/isler/${s.id}`} sinif="crm-is-alt">
          <td><Link href={`/crm/isler/${s.id}`} className="crm-bag">{s.kod}</Link></td>
          <IsHucreleri s={s} />
        </Satir>
      ))}
    </>
  );
}

function IsGruplari({ satirlar }: { satirlar: IsSatiri[] }) {
  return (
    <table className="crm-tablo">
      <thead><tr>{IS_BASLIKLARI}</tr></thead>
      <tbody>
        {musteriyeAyir(satirlar).map((grup) => grup.length > 1 ? <IsGrubu key={grup[0].musteriId} grup={grup} /> : <IsSatiriTek key={grup[0].musteriId} s={grup[0]} />)}
      </tbody>
    </table>
  );
}

const IsSatiriTek = ({ s }: { s: IsSatiri }) => (
  <Satir href={`/crm/isler/${s.id}`}>
    <Firma id={s.musteriId} ad={s.musteri} href={`/crm/isler/${s.id}`} alt={s.kod} />
    <IsHucreleri s={s} />
  </Satir>
);

export function IsSatirlari({ satirlar }: { satirlar: IsSatiri[] }) {
  return (
    <table className="crm-tablo">
      <thead><tr>{IS_BASLIKLARI}</tr></thead>
      <tbody>{satirlar.map((s) => <IsSatiriTek key={s.id} s={s} />)}</tbody>
    </table>
  );
}

/** Müşteri kartındaki sertifikalar: her iş standart numarası ve sertifika dosyasıyla. */
export function SertifikaTablosu({ cariId, satirlar, dosyalar }: { cariId: number; satirlar: IsSatiri[]; dosyalar: { id: number; isId: number | null; dosyaAdi: string; epostaTarihi: Date | null; epostaAlici: string | null }[] }) {
  return (
    <table className="crm-tablo crm-sertifikalar">
      <thead>
        <tr><th>Standart</th><th>Sertifika</th><th>Belge</th><th>Tedarikçi</th><th>Sıradaki gözetim</th><th className="sayi">Satış ve kâr</th><th>Durum</th></tr>
      </thead>
      <tbody>
        {satirlar.map((s) => {
          // Liste yeniden eskiye sıralıdır; eski dosyalar iş sayfasında durur.
          const d = dosyalar.find((e) => e.isId === s.id);
          return (
            <Satir key={s.id} href={`/crm/isler/${s.id}`}>
              <td><div className="crm-firma-ad"><StdIkon ad={s.standart} /><div><Link href={`/crm/isler/${s.id}`}>{standartNo(s.standart)}</Link><small>{s.akreditasyon || AKREDITESIZ} · {s.kod}</small></div></div></td>
              <td>
                {d ? (
                  <div className="crm-pdf">
                    <a className="crm-btn crm-btn-kucuk" href={`/api/crm/evrak/${d.id}`} target="_blank" rel="noreferrer" title={d.dosyaAdi}><Eye size={14} /> Görüntüle</a>
                    <a className="crm-ikon-btn" href={`/api/crm/evrak/${d.id}?indir=1`} aria-label={`İndir: ${d.dosyaAdi}`} title="İndir"><Download size={16} strokeWidth={1.75} /></a>
                    {!s.komisyon && <small title={d.epostaAlici ?? undefined}>{d.epostaAlici ? `Gönderildi ${d.epostaTarihi?.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric" })}` : d.epostaTarihi ? "" : "Müşteriye gönderilmedi"}</small>}
                  </div>
                ) : s.belgeTarihi ? (
                  <div className="crm-pdf"><EvrakYukle tur="belge" cariId={cariId} isId={s.id} etiket="Yükle" /></div>
                ) : (
                  <span className="crm-soluk">Belge bekleniyor</span>
                )}
              </td>
              <td className="crm-tek">{s.belgeTarihi ? <>{s.belgeNo ?? "Belge no yok"}<small>{tarihYaz(s.belgeTarihi)} – {tarihYaz(s.gecerlilikTarihi)}</small></> : <span className="crm-soluk">—</span>}</td>
              <td>{s.tedarikci ?? <span className="crm-etiket crm-etiket-uyari"><UserRoundSearch size={13} /> Seçilmedi</span>}</td>
              <td>{s.sonrakiGozetim ? <Kalan tarih={s.sonrakiGozetim} /> : <span className="crm-soluk">—</span>}</td>
              <td className="sayi">{paraTam(s.satis)}<small className={s.satis < s.alis ? "crm-borclu" : "crm-alacakli"}>{s.satis < s.alis ? "Zarar" : "Kâr"} {paraTam(Math.abs(s.satis - s.alis))}</small></td>
              <td><Durum kod={s.durum} /></td>
            </Satir>
          );
        })}
      </tbody>
    </table>
  );
}

export type GozetimSatiri = { id: number; isId: number; isKod: string; musteriId: number; musteri: string; standart: string; akreditasyon: string; islem: string; tarih: string; durum: string; hazirla: boolean; /** Sıradaki işlem, müşteriye henüz bildirilmedi. */ bildirilecek: boolean; /** Tarihi 90 gün içinde ya da geçmiş. */ yakin: boolean; yazi?: { id: number; no: string; teslim?: { ad: string; hata: boolean } } };

const firmaSayisi = (liste: GozetimSatiri[]) => new Set(liste.map(s => s.musteriId)).size;

// Önce belge filtreleri uygulanır. Aynı müşterinin ayrı işlerindeki alanlar birbirine karışmaz.
function firmalaraAyir(liste: GozetimSatiri[]) {
  const firmalar = new Map<number, GozetimSatiri[]>();
  for (const s of liste) {
    const grup = firmalar.get(s.musteriId) ?? [];
    grup.push(s);
    firmalar.set(s.musteriId, grup);
  }
  const sira = (a: GozetimSatiri, b: GozetimSatiri) =>
    Number(KAPALI_GOZETIM.includes(a.durum)) - Number(KAPALI_GOZETIM.includes(b.durum)) || a.tarih.localeCompare(b.tarih);
  return [...firmalar.values()].map(grup => grup.sort(sira)).sort((a,b) => sira(a[0], b[0]));
}

function FirmaGozetimi({ grup, cikar }: { grup: GozetimSatiri[]; cikar?: () => void }) {
  const [acik, setAcik] = useState(false);
  const ilk = grup[0];
  const standartlar = [...new Set(grup.map(s => s.standart))];
  const belgeler = new Set(grup.map(s => s.isId)).size;
  const yazilar = new Map(grup.flatMap(s => s.yazi ? [[s.yazi.id, s.yazi] as const] : []));
  const hazirla = grup.find(s => s.hazirla);
  const durumlar = [...new Set(grup.filter(s => s.tarih === ilk.tarih).map(s => s.durum))];
  return <>
    <tr>
      <Firma id={ilk.musteriId} ad={ilk.musteri} href={`/crm/cariler/${ilk.musteriId}?sekme=isler`} alt={belgeler + " belge"} />
      <td><div className="crm-dugmeler">{standartlar.map(ad => <Std key={ad} ad={ad} />)}</div></td>
      <td><b>{tarihYaz(ilk.tarih)}</b>{!KAPALI_GOZETIM.includes(ilk.durum) && <Kalan tarih={ilk.tarih} />}</td>
      <td>{durumlar.map(kod => <Durum key={kod} kod={kod} />)}</td>
      <td>
        {[...yazilar].map(([id, y]) => <div key={id}><Link className="crm-bag" href={`/crm/teklifler/${id}`}>{y.no}</Link>{y.teslim && <small className={y.teslim.hata ? "crm-borclu" : undefined}>{y.teslim.ad}</small>}</div>)}
        {hazirla && <Link className="crm-btn crm-btn-kucuk" href={`/crm/teklifler/yeni?tur=gozetim&musteri=${ilk.musteriId}&gozetim=${hazirla.id}`}>Yazı hazırla</Link>}
        {!hazirla && !yazilar.size && "—"}
      </td>
      <td><div className="crm-dugmeler">
        <button type="button" className="crm-btn crm-btn-kucuk" aria-expanded={acik} onClick={() => setAcik(!acik)}>
          {acik ? "Kapat" : "Detaylar"} <ChevronDown size={14} style={{ transform: acik ? "rotate(180deg)" : undefined }} />
        </button>
        {cikar && !KAPALI_GOZETIM.includes(ilk.durum) && <button type="button" className="crm-btn crm-btn-kucuk" onClick={cikar}>Devam etmiyor</button>}
        {grup.some((s) => s.durum === "birakildi") && <TakibeAl musteriId={ilk.musteriId} geri="/crm/gozetimler" sinif="crm-btn crm-btn-kucuk" />}
      </div></td>
    </tr>
    {acik && <tr><td colSpan={6} style={{ background: "#f7fafb" }}>
      <table className="crm-tablo" aria-label={ilk.musteri + " belge takvimi"}>
        <thead><tr><th>İş kodu</th><th>Standart</th><th>İşlem</th><th>Tarih</th><th>Durum</th></tr></thead>
        <tbody>{grup.map(s => {
          const href = `/crm/isler/${s.isId}?sekme=gozetim`;
          return <Satir key={s.id} href={href}>
            <td><Link className="crm-bag" href={href}>{s.isKod}</Link></td>
            <td>{s.standart}<small>{s.akreditasyon}</small></td>
            <td>{s.islem}</td><td>{tarihYaz(s.tarih)}</td><td><Durum kod={s.durum} /></td>
          </Satir>;
        })}</tbody>
      </table>
    </td></tr>}
  </>;
}

export function GozetimTablosu({ satirlar }: { satirlar: GozetimSatiri[] }) {
  const [ay, setAy] = useState("");
  const [cikan, setCikan] = useState<{ id: number; ad: string } | null>(null);
  // Filtreden bağımsız: firmanın açık gözetimi olan bütün belgeleri.
  const acikBelgeler = (musteriId: number): TakipBelgesi[] =>
    [...new Map(satirlar.filter((s) => s.musteriId === musteriId && !KAPALI_GOZETIM.includes(s.durum)).map((s) => [s.isId, { id: s.isId, standart: s.standart, akreditasyon: s.akreditasyon }])).values()];
  const buAy = bugun().slice(0, 7);
  const aylar = Array.from({ length: 12 }, (_, i) => ayEkle(buAy, i));
  const acik = satirlar.filter((s) => s.bildirilecek);
  return (
    <>
      <section className="crm-kart">
        <div className="crm-kart-ust"><h2>Önümüzdeki 12 ay<small>Bildirim gönderilecek firma</small></h2>{ay && <button type="button" className="crm-btn crm-btn-kucuk" onClick={() => setAy("")}>Tüm aylar</button>}</div>
        <div className="crm-aylar">
          {aylar.map((a) => {
            const n = firmaSayisi(acik.filter((s) => s.tarih.startsWith(a)));
            return (
              <button key={a} type="button" className={n ? "dolu" : ""} aria-pressed={a === ay} onClick={() => setAy(a === ay ? "" : a)}>
                <b>{n}</b>{AYLAR[Number(a.slice(5)) - 1].slice(0, 3)} {a.slice(2, 4)}
              </button>
            );
          })}
        </div>
      </section>
      <Liste
        baslik="Gözetimi ve yenilemesi olan firmalar"
        say={firmaSayisi}
        satirlar={ay ? satirlar.filter((s) => s.tarih.startsWith(ay)) : satirlar}
        yerTutucu="Müşteri, iş kodu veya standart ara..."
        bos={ay ? "Bu ay planlı gözetim yok." : "Planlı gözetim yok. Takvim, belge tarihi girildiğinde oluşur."}
        metin={(s) => [s.musteri, s.isKod, s.standart, s.akreditasyon, s.yazi?.no]}
        secimler={[
          {
            ad: "Durum",
            ilk: "bildirilecek",
            secenekler: [["bildirilecek", "Bildirim gönderilecek"], ["acik", "Açık olanların tümü"], ["bekliyor", "Planlandı"], ["bildirildi", "Müşteriye bildirildi"], ["onaylandi", "Müşteri onayladı"], ["reddedildi", "Müşteri onaylamadı"], ["tamamlandi", "Tamamlandı"], ["birakildi", "Devam etmeyenler"]],
            // Ay seçilmemişse yalnızca tarihi gelenler; ay seçilince o ayın bildirilecekleri.
            uygun: (s, v) => (v === "bildirilecek" ? s.bildirilecek && (ay !== "" || s.yakin) : v === "acik" ? !KAPALI_GOZETIM.includes(s.durum) : s.durum === v),
          },
          { ad: "Standart", secenekler: tekil(satirlar.map((s) => s.standart)), uygun: (s, v) => s.standart === v },
        ]}
      >
        {(liste) => (
          <table className="crm-tablo">
            <thead><tr><th>Firma</th><th>Standartlar</th><th>Öncelikli tarih</th><th>Durum</th><th>Gözetim yazısı</th><th>Takvim</th></tr></thead>
            <tbody>
              {firmalaraAyir(liste).map(grup => <FirmaGozetimi key={grup[0].musteriId} grup={grup} cikar={() => setCikan({ id: grup[0].musteriId, ad: grup[0].musteri })} />)}
            </tbody>
          </table>
        )}
      </Liste>
      {cikan && (
        <Pencere key={cikan.id} baslik="Firma devam etmiyor" kimlik={cikan.id} onKapat={() => setCikan(null)}>
          <h3>{cikan.ad}</h3>
          <DevamEtmiyorFormu musteriId={cikan.id} belgeler={acikBelgeler(cikan.id)} geri="/crm/gozetimler" />
        </Pencere>
      )}
    </>
  );
}

export type UrunSatiri = { id: number; tedarikciId: number; tedarikci: string; ad: string; akreditasyon: string; fiyat: string };

export function UrunTablosu({ satirlar }: { satirlar: UrunSatiri[] }) {
  // Aynı ürün + akreditasyonda birden çok tedarikçi varsa en ucuzu işaretlenir.
  const anahtar = (s: UrunSatiri) => `${s.ad}|${s.akreditasyon}`;
  const enUcuz = (s: UrunSatiri) => {
    const ayni = satirlar.filter((x) => anahtar(x) === anahtar(s));
    return ayni.length > 1 && dbKurus(s.fiyat) === Math.min(...ayni.map((x) => dbKurus(x.fiyat)));
  };
  return (
    <Liste
      baslik="Alış fiyatları"
      satirlar={satirlar}
      yerTutucu="Standart, akreditasyon veya tedarikçi ara..."
      bos="Henüz ürün yok. Ürünleri tedarikçi kartının Ürünler sekmesinden ekleyin."
      metin={(s) => [s.ad, s.akreditasyon, s.tedarikci]}
      secimler={[
        { ad: "Standart", secenekler: tekil(satirlar.map((s) => s.ad)), uygun: (s, v) => s.ad === v },
        { ad: "Akreditasyon", secenekler: tekil(satirlar.map((s) => s.akreditasyon)), uygun: (s, v) => s.akreditasyon === v },
        { ad: "Tedarikçi", secenekler: tekil(satirlar.map((s) => s.tedarikci)), uygun: (s, v) => s.tedarikci === v },
      ]}
    >
      {(liste) => (
        <table className="crm-tablo">
          <thead><tr><th>Ürün</th><th>Tedarikçi</th><th className="sayi">Faturasız</th><th className="sayi">Faturalı (+%{KDV_ORANI} KDV)</th><th /></tr></thead>
          <tbody>
            {liste.map((s) => (
              <Satir key={s.id} href={`/crm/cariler/${s.tedarikciId}?sekme=urunler`}>
                <td><div className="crm-firma-ad"><StdIkon ad={s.ad} /><div>{s.ad}<small>{s.akreditasyon || AKREDITESIZ}</small></div></div></td>
                <Firma id={s.tedarikciId} ad={s.tedarikci} href={`/crm/cariler/${s.tedarikciId}?sekme=urunler`} />
                <td className="sayi">{paraYaz(dbKurus(s.fiyat))}</td>
                <td className="sayi">{paraYaz(kdvHesapla(dbKurus(s.fiyat), KDV_ORANI).toplam)}</td>
                <td>{enUcuz(s) && <span className="crm-etiket crm-etiket-iyi">En uygun</span>}</td>
              </Satir>
            ))}
          </tbody>
        </table>
      )}
    </Liste>
  );
}

/** Yatay çubuklu cari sıralaması (en yüksek bakiyeler). */
export function CariCubuklari({ baslik, satirlar, renk, bos }: { baslik: string; satirlar: { id: number; unvan: string; tutar: number }[]; renk: string; bos: string }) {
  const enBuyuk = Math.max(...satirlar.map((s) => s.tutar), 1);
  return (
    <section className="crm-kart">
      <div className="crm-kart-ust"><h2>{baslik}</h2></div>
      {satirlar.length === 0 ? (
        <Bos ikon={Building2}>{bos}</Bos>
      ) : (
        <div className="crm-cubuklar">
          {satirlar.map((s) => (
            <Link key={s.id} href={`/crm/cariler/${s.id}?sekme=cari`}>
              <div><span>{s.unvan}</span><b>{paraTam(s.tutar)}</b></div>
              <i style={{ width: `${(s.tutar / enBuyuk) * 100}%`, background: renk }} />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

type FaturaSatiri = Awaited<ReturnType<typeof cariFaturalari>>[number] & { kart?: { id: number; unvan: string }; baglanti?: string };

/** [etiket rengi, etiket, Faturalar sayfasındaki grup]. Kısmen ödenen, vadesi geçmediyse ödeme bekleyenlerdedir. */
function faturaDurumu(f: FaturaSatiri): [string, string, "gecti" | "bekliyor" | "odendi"] {
  const [toplam, kalan] = [dbKurus(f.toplam), dbKurus(f.kalan)];
  if (!kalan) return ["iyi", "Ödendi", "odendi"];
  if (f.vade && f.vade < bugun()) return ["kotu", "Vadesi geçti", "gecti"];
  return kalan < toplam ? ["uyari", "Kısmen ödendi", "bekliyor"] : ["bilgi", "Ödeme bekliyor", "bekliyor"];
}

const FATURA_GRUPLARI = { "": "Tümü", gecti: "Vadesi geçenler", bekliyor: "Ödeme bekleyenler", odendi: "Ödenenler" };
const FATURA_SIRALARI: Record<string, [string, (a: FaturaSatiri, b: FaturaSatiri) => number]> = {
  yeni: ["Tarih: yeniden eskiye", () => 0], // sunucudan bu sırayla gelir
  vade: ["Vade: eskiden yeniye", (a, b) => (a.vade ?? "9999").localeCompare(b.vade ?? "9999")],
  kalan: ["Kalan tutar: yüksekten düşüğe", (a, b) => dbKurus(b.kalan) - dbKurus(a.kalan)],
  toplam: ["Fatura tutarı: yüksekten düşüğe", (a, b) => dbKurus(b.toplam) - dbKurus(a.toplam)],
  firma: ["Firma: A'dan Z'ye", (a, b) => (a.kart?.unvan ?? "").localeCompare(b.kart?.unvan ?? "", "tr")],
};

/** Kesilen faturalar: ödeme durumuna göre süzülür, aranır ve sıralanır. */
export function KesilenFaturalar({ satirlar }: { satirlar: FaturaSatiri[] }) {
  const [grup, setGrup] = useState("");
  const [sira, setSira] = useState("yeni");
  const [q, setQ] = useState("");
  const a = kucuk(q.trim());
  const aranan = satirlar.filter((f) => !a || [f.kart?.unvan, f.no, f.aciklama].some((m) => kucuk(m).includes(a)));
  const gruptaki = (g: string) => (g ? aranan.filter((f) => faturaDurumu(f)[2] === g) : aranan);
  const liste = gruptaki(grup).toSorted(FATURA_SIRALARI[sira][1]);
  const kalan = liste.reduce((t, f) => t + dbKurus(f.kalan), 0);
  return (
    <section className="crm-kart">
      <div className="crm-kart-ust">
        <h2>Kesilen faturalar<small>{liste.length}</small></h2>
        {kalan > 0 && <span>Kalan toplam <b>{paraYaz(kalan)}</b></span>}
      </div>
      <div className="crm-filtre crm-fatura-filtre">
        <div className="crm-gorunum" role="group" aria-label="Ödeme durumu">
          {Object.entries(FATURA_GRUPLARI).map(([g, ad]) => <button key={g} type="button" aria-pressed={grup === g} onClick={() => setGrup(g)}>{ad} ({gruptaki(g).length})</button>)}
        </div>
        <input type="search" className="crm-girdi" placeholder="Firma, fatura no veya hizmet ara" aria-label="Fatura ara" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="crm-girdi" aria-label="Sıralama" value={sira} onChange={(e) => setSira(e.target.value)}>
          {Object.entries(FATURA_SIRALARI).map(([k, [ad]]) => <option key={k} value={k}>{ad}</option>)}
        </select>
      </div>
      {liste.length === 0 ? <Bos ikon={SearchX}>Bu seçime uyan fatura yok.</Bos> : <div className="crm-tablo-kap"><FaturaSatirlari satirlar={liste} /></div>}
    </section>
  );
}

/** kime verilirse PDF'i olan her faturada e-postayla gönderme düğmesi çıkar. */
export function FaturaSatirlari({ satirlar, kime }: { satirlar: FaturaSatiri[]; kime?: FaturaAlicisi & { cariId: number } }) {
  return (
    <table className="crm-tablo">
      <thead><tr><th>Fatura</th><th>Tarih</th><th className="sayi">Toplam</th><th className="sayi">Ödenen</th><th className="sayi">Kalan</th><th>Durum</th><th>PDF</th></tr></thead>
      <tbody>
        {satirlar.map((f) => {
          const [toplam, kalan] = [dbKurus(f.toplam), dbKurus(f.kalan)];
          const [renk, durum] = faturaDurumu(f);
          return (
            <tr key={f.parasutId}>
              <td>{f.kart && <Link href={`/crm/cariler/${f.kart.id}?sekme=faturalar`} className="crm-bag">{f.kart.unvan}</Link>}{f.kart ? <small>{f.no ?? "Numarasız"}</small> : (f.no ?? "Numarasız")}{f.aciklama && <small>{f.aciklama}</small>}</td>
              <td style={{ whiteSpace: "nowrap" }}>{tarihYaz(f.tarih)}{f.vade && <small>Vade {tarihYaz(f.vade)}</small>}</td>
              <td className="sayi">{paraYaz(toplam)}<small>KDV {paraYaz(dbKurus(f.kdv))}</small>{f.paraBirimi !== "TRL" && <small>{f.paraBirimi} fatura, kendi kuruyla</small>}</td>
              <td className="sayi">{paraYaz(toplam - kalan)}</td>
              <td className="sayi">{paraYaz(kalan)}</td>
              <td><span className={`crm-etiket crm-etiket-${renk}`}>{durum}</span></td>
              <td>
                {f.evrakId ? (
                  <div style={{ display: "flex", gap: 4 }}>
                    <a className="crm-ikon-btn" href={`/api/crm/evrak/${f.evrakId}`} target="_blank" rel="noreferrer" aria-label={`${f.no ?? "Fatura"} PDF görüntüle`} title="Görüntüle"><Eye size={16} strokeWidth={1.75} /></a>
                    <a className="crm-ikon-btn" href={`/api/crm/evrak/${f.evrakId}?indir=1`} aria-label={`${f.no ?? "Fatura"} PDF indir`} title="İndir"><Download size={16} strokeWidth={1.75} /></a>
                    {kime && <FaturaGonder f={f} kime={kime} geri={`/crm/cariler/${kime.cariId}?sekme=faturalar`} sinif="crm-btn crm-btn-kucuk" dugme={<><Mail size={14} /> {f.epostaTarihi ? "Yeniden gönder" : "Gönder"}</>} />}
                  </div>
                ) : (
                  <small>{f.eBelge ? "Henüz alınmadı" : "Resmileşmemiş"}</small>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

type TeklifSatiri = Awaited<ReturnType<typeof teklifSatirlari>>[number];

export function TeklifSatirlari({ satirlar }: { satirlar: TeklifSatiri[] }) {
  return (
    <table className="crm-tablo">
      <thead><tr><th>Müşteri</th><th>Teklif</th><th>Konu</th><th>Tarih</th><th className="sayi">Tutar (KDV hariç)</th><th>Durum</th></tr></thead>
      <tbody>
        {satirlar.map((s) => (
          <Satir key={s.id} href={`/crm/teklifler/${s.id}`}>
            <Firma id={s.musteriId} ad={s.musteri} href={`/crm/teklifler/${s.id}`} alt={s.no} />
            <td><div className="crm-firma-ad"><TeklifIkon tur={s.tur} /><div>{TEKLIF_TURLERI[s.tur].ad}</div></div></td>
            <td>{s.konular.slice(0, 2).join(", ")}{s.konular.length > 2 && <small>ve {s.konular.length - 2} kalem daha</small>}</td>
            <td>{tarihYaz(s.tarih)}<small>Geçerlilik {tarihYaz(s.gecerlilik)}</small></td>
            <td className="sayi">{paraYaz(s.matrah)}</td>
            <td><Durum kod={s.durum} /></td>
          </Satir>
        ))}
      </tbody>
    </table>
  );
}

export function TeklifTablosu({ satirlar, ilkDurum, bildirim = false }: { bildirim?: boolean; satirlar: TeklifSatiri[]; ilkDurum?: string }) {
  return (
    <Liste
      baslik={bildirim ? "Gözetim Yazıları" : "Teklifler"}
      satirlar={satirlar}
      yerTutucu={bildirim ? "Müşteri, yazı no veya belge ara..." : "Müşteri, teklif no veya konu ara..."}
      bos={bildirim ? "Henüz gözetim yazısı yok." : "Henüz teklif yok. Yeni teklif düğmesiyle başlayın."}
      metin={(s) => [s.musteri, s.no, ...s.konular]}
      secimler={[
        { ad: "Durum", ilk: ilkDurum, secenekler: Object.entries(TEKLIF_DURUMLARI), uygun: (s, v) => s.durum === v },
        { ad: "Tür", secenekler: Object.entries(TEKLIF_TURLERI).filter(([k]) => (k === "gozetim") === bildirim).map(([k, v]): [string, string] => [k, v.ad]), uygun: (s, v) => s.tur === v },
      ]}
    >
      {(liste) => <TeklifSatirlari satirlar={liste} />}
    </Liste>
  );
}

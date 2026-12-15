import Link from "next/link";
import { Award, Download, Eye, FileCheck2, FileClock, FileImage, FilePlus2, FileSpreadsheet, FileText, Landmark, Upload } from "lucide-react";
import { boyutYaz, standartNo, tarihYaz, uzanti, ZORUNLU_EVRAKLAR } from "@/lib/crm/hesap";
import type { evrakListesi, isSatirlari } from "@/lib/crm/veri";
import { evrakSil } from "./actions";
import EvrakYukle from "./_EvrakYukle";
import { Bos, Halka, Ikon, StdIkon } from "./_parcalar";
import Sil from "./_Sil";

type Evrak = Awaited<ReturnType<typeof evrakListesi>>[number];
type Is = Awaited<ReturnType<typeof isSatirlari>>[number];

export function EvrakSatiri({ e }: { e: Evrak }) {
  const goruntulenir = e.mime.startsWith("image/") || e.mime === "application/pdf";
  const tarih = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(e.olusturulma);
  const u = uzanti(e.dosyaAdi);
  const Tur = e.mime.startsWith("image/") ? FileImage : u === "xlsx" ? FileSpreadsheet : FileText;
  return (
    <div className="crm-dosya">
      <Tur size={20} strokeWidth={1.5} aria-hidden />
      <div>
        <span title={e.dosyaAdi}>{e.dosyaAdi}</span>
        <small>{boyutYaz(e.boyut)} · {tarihYaz(tarih)} · {e.yukleyen === "musteri" ? "müşteri yükledi" : "ekip yükledi"}</small>
      </div>
      {goruntulenir && <a className="crm-ikon-btn" href={`/api/crm/evrak/${e.id}`} target="_blank" rel="noreferrer" aria-label="Görüntüle" title="Görüntüle"><Eye size={16} strokeWidth={1.75} /></a>}
      <a className="crm-ikon-btn" href={`/api/crm/evrak/${e.id}?indir=1`} aria-label="İndir" title="İndir"><Download size={16} strokeWidth={1.75} /></a>
      <Sil id={e.id} action={evrakSil} />
    </div>
  );
}

/** Her sertifika kendi standart numarasıyla; dosyası olmayan belgeler de eksik olarak görünür. */
function Sertifikalar({ cariId, isler, dosyalar }: { cariId: number; isler: Is[]; dosyalar: Evrak[] }) {
  const belgeler = isler
    .map((i) => ({ i, d: dosyalar.filter((e) => e.isId === i.id) }))
    .filter(({ i, d }) => d.length > 0 || i.durum === "belgelendi")
    .sort((a, b) => a.i.id - b.i.id);
  const sahipsiz = dosyalar.filter((e) => !isler.some((i) => i.id === e.isId));
  if (!belgeler.length && !sahipsiz.length) return <Bos ikon={Award}>Henüz sertifika yok. Bir işe belge bilgisi girildiğinde burada görünür.</Bos>;
  return (
    <div className="crm-evraklar">
      {belgeler.map(({ i, d }) => (
        <article key={i.id} className={`crm-evrak crm-sertifika ${d.length ? "" : "eksik"}`}>
          <header>
            <StdIkon ad={i.standart} />
            <h3><Link href={`/crm/isler/${i.id}?sekme=belge`}>{standartNo(i.standart)}</Link><small>{i.belgeNo || "Belge no girilmedi"}</small></h3>
            <span className={`crm-etiket ${i.akreditasyon ? "crm-etiket-iyi" : ""}`}>{i.akreditasyon || "Akreditesiz"}</span>
          </header>
          <p>{i.gecerlilikTarihi ? `${tarihYaz(i.belgeTarihi)} – ${tarihYaz(i.gecerlilikTarihi)}` : "Tarih girilmedi"}</p>
          {d.map((e) => <EvrakSatiri key={e.id} e={e} />)}
          <EvrakYukle tur="belge" cariId={cariId} isId={i.id} etiket={d.length ? "Yenisini yükle" : "Sertifikayı yükle"} />
        </article>
      ))}
      {sahipsiz.map((e) => (
        <article key={e.id} className="crm-evrak crm-sertifika">
          <header><Ikon ikon={Award} renk="mavi" /><h3>{e.ad}<small>Bir işe bağlı değil</small></h3></header>
          <EvrakSatiri e={e} />
        </article>
      ))}
    </div>
  );
}

/** Müşteri kartının evrak sekmesi: Resmi Evraklar ve Sertifikalar. */
export function MusteriEvraklari({ cariId, evraklar, isler, alt }: { cariId: number; evraklar: Evrak[]; isler: Is[]; alt?: string }) {
  const sertifika = alt === "sertifikalar";
  const dosyalar = evraklar.filter((e) => e.tur === "belge");
  return (
    <>
      <nav className="crm-alt-sekmeler" aria-label="Evrak türü">
        <Link href={`/crm/cariler/${cariId}?sekme=evraklar`} scroll={false} aria-current={sertifika ? undefined : "page"}><Landmark size={16} strokeWidth={1.75} aria-hidden /> Resmi Evraklar</Link>
        <Link href={`/crm/cariler/${cariId}?sekme=evraklar&alt=sertifikalar`} scroll={false} aria-current={sertifika ? "page" : undefined}><Award size={16} strokeWidth={1.75} aria-hidden /> Sertifikalar</Link>
      </nav>
      {sertifika ? <Sertifikalar cariId={cariId} isler={isler} dosyalar={dosyalar} /> : <Evraklar cariId={cariId} evraklar={evraklar.filter((e) => e.tur !== "belge")} zorunlu />}
    </>
  );
}

/** Yasal evraklar sabit kartlarda, ek dokümanlar elle yazılan adla. Yeni yükleme eskisini silmez. */
export default function Evraklar({ cariId, evraklar, zorunlu }: { cariId: number; evraklar: Evrak[]; zorunlu: boolean }) {
  const ekler = evraklar.filter((e) => !ZORUNLU_EVRAKLAR.some(([t]) => t === e.tur));
  const turler = zorunlu ? ZORUNLU_EVRAKLAR : ZORUNLU_EVRAKLAR.filter(([t]) => evraklar.some((e) => e.tur === t));
  const tam = ZORUNLU_EVRAKLAR.filter(([t]) => evraklar.some((e) => e.tur === t)).length;
  return (
    <>
      {zorunlu && (
        <div className="crm-evrak-ozet">
          <Halka dolu={tam} toplam={ZORUNLU_EVRAKLAR.length} />
          <div>
            <strong>{tam === ZORUNLU_EVRAKLAR.length ? "Yasal evraklar tamam" : `${ZORUNLU_EVRAKLAR.length - tam} yasal evrak eksik`}</strong>
            <span>PDF, JPG, PNG, WEBP, DOCX veya XLSX; en fazla 20 MB.</span>
          </div>
        </div>
      )}
      <div className="crm-evraklar">
        {turler.map(([tur, ad]) => {
          const dosyalar = evraklar.filter((e) => e.tur === tur);
          return (
            <article key={tur} className={`crm-evrak ${dosyalar.length ? "" : "eksik"}`}>
              <header>
                <Ikon ikon={dosyalar.length ? FileCheck2 : FileClock} renk={dosyalar.length ? "yesil" : "sari"} />
                <h3>{ad}<small>{dosyalar.length ? "Yüklendi" : "Eksik"}</small></h3>
                <EvrakYukle tur={tur} cariId={cariId} etiket={dosyalar.length ? "Yenile" : "Yükle"} />
              </header>
              {dosyalar.map((e) => <EvrakSatiri key={e.id} e={e} />)}
            </article>
          );
        })}
        {ekler.map((e) => (
          <article key={e.id} className="crm-evrak">
            <header><Ikon ikon={FileText} renk="mavi" /><h3>{e.ad}<small>{e.tur === "belge" ? "Sertifika" : "Ek doküman"}</small></h3></header>
            <EvrakSatiri e={e} />
          </article>
        ))}
        <article className="crm-evrak yeni">
          <header><Ikon ikon={FilePlus2} renk="teal" /><h3>Ek doküman yükle<small>Adını siz yazın</small></h3><Upload size={18} strokeWidth={1.5} aria-hidden /></header>
          <EvrakYukle tur="ek" cariId={cariId} adSor etiket="Dosya seç" />
        </article>
      </div>
    </>
  );
}

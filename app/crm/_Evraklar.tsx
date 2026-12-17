import { Download, Eye, FileCheck2, FileClock, FileImage, FilePlus2, FileSpreadsheet, FileText, Upload } from "lucide-react";
import { boyutYaz, tarihYaz, uzanti, ZORUNLU_EVRAKLAR } from "@/lib/crm/hesap";
import type { evrakListesi } from "@/lib/crm/veri";
import { evrakSil } from "./actions";
import EvrakYukle from "./_EvrakYukle";
import { Halka, Ikon } from "./_parcalar";
import Sil from "./_Sil";

type Evrak = Awaited<ReturnType<typeof evrakListesi>>[number];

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

/** Yasal evraklar sabit kartlarda, ek dokümanlar elle yazılan adla. Yeni yükleme eskisini silmez. */
export default function Evraklar({ cariId, evraklar, zorunlu }: { cariId: number; evraklar: Evrak[]; zorunlu: boolean }) {
  // Liste en yeniden eskiye sıralı. Her resmî evrakın son nüshasını üstte tut.
  const guncel = new Set(ZORUNLU_EVRAKLAR.map(([tur]) => evraklar.find(e => e.tur === tur)?.id));
  const arsiv = new Map<string, Evrak[]>();
  const yil = new Intl.DateTimeFormat("tr-TR", { year: "numeric", timeZone: "Europe/Istanbul" });
  for (const e of evraklar) {
    if (guncel.has(e.id) || !ZORUNLU_EVRAKLAR.some(([tur]) => tur === e.tur)) continue;
    const donem = yil.format(e.olusturulma);
    const grup = arsiv.get(donem) ?? [];
    grup.push(e);
    arsiv.set(donem, grup);
  }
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
          const dosyalar = evraklar.filter((e) => e.tur === tur && guncel.has(e.id));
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
      {arsiv.size > 0 && <section style={{ marginTop: 24 }}>
        <h3>Önceki evraklar</h3>
        {Array.from(arsiv, ([donem, dosyalar]) => <details key={donem} className="crm-kart" style={{ padding: 14, marginTop: 8 }}>
          <summary style={{ cursor: "pointer" }}>{donem} · {dosyalar.length} dosya</summary>
          {dosyalar.map(e => <div key={e.id} style={{ marginTop: 12 }}><b>{e.ad}</b><EvrakSatiri e={e} /></div>)}
        </details>)}
      </section>}
    </>
  );
}

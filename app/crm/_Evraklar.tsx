import { boyutYaz, tarihYaz, ZORUNLU_EVRAKLAR } from "@/lib/crm/hesap";
import type { evrakListesi } from "@/lib/crm/veri";
import SilButonu from "@/app/admin/(panel)/_SilButonu";
import { evrakSil } from "./actions";
import EvrakYukle from "./_EvrakYukle";

type Evrak = Awaited<ReturnType<typeof evrakListesi>>[number];

export function EvrakSatiri({ e }: { e: Evrak }) {
  const goruntulenir = e.mime.startsWith("image/") || e.mime === "application/pdf";
  const tarih = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(e.olusturulma);
  return (
    <div style={{ display: "flex", gap: 14, alignItems: "baseline", flexWrap: "wrap", fontSize: 13.5, padding: "3px 0" }}>
      <span style={{ overflowWrap: "anywhere" }}>{e.dosyaAdi}</span>
      <span style={{ color: "var(--dvn-gri-500)", fontSize: 12.5 }}>
        {boyutYaz(e.boyut)} · {tarihYaz(tarih)} · {e.yukleyen === "musteri" ? "müşteri yükledi" : "ekip yükledi"}
      </span>
      {goruntulenir && <a href={`/api/crm/evrak/${e.id}`} target="_blank" rel="noreferrer">Görüntüle</a>}
      <a href={`/api/crm/evrak/${e.id}?indir=1`}>İndir</a>
      <SilButonu id={e.id} action={evrakSil} />
    </div>
  );
}

/** Yasal evraklar sabit satırlarda, ek dokümanlar elle yazılan adla. Yeni yükleme eskisini silmez. */
export default function Evraklar({ cariId, evraklar, zorunlu }: { cariId: number; evraklar: Evrak[]; zorunlu: boolean }) {
  const ekler = evraklar.filter((e) => !ZORUNLU_EVRAKLAR.some(([t]) => t === e.tur));
  const turler = zorunlu ? ZORUNLU_EVRAKLAR : ZORUNLU_EVRAKLAR.filter(([t]) => evraklar.some((e) => e.tur === t));
  return (
    <section className="crm-kart">
      <h2 className="crm-alt">Evraklar</h2>
      {turler.length + ekler.length > 0 && <div className="crm-tablo-kap">
        <table className="crm-tablo">
          <thead><tr><th style={{ width: 210 }}>Evrak</th><th>Dosyalar</th><th style={{ width: 120 }} /></tr></thead>
          <tbody>
            {turler.map(([tur, ad]) => {
              const dosyalar = evraklar.filter((e) => e.tur === tur);
              return (
                <tr key={tur}>
                  <td>{ad}</td>
                  <td>{dosyalar.length ? dosyalar.map((e) => <EvrakSatiri key={e.id} e={e} />) : <span className="crm-etiket crm-etiket-uyari">Eksik</span>}</td>
                  <td><EvrakYukle tur={tur} cariId={cariId} etiket={dosyalar.length ? "Yenisini yükle" : "Yükle"} /></td>
                </tr>
              );
            })}
            {ekler.map((e) => (
              <tr key={e.id}>
                <td>{e.ad}</td>
                <td colSpan={2}><EvrakSatiri e={e} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
      <h3 style={{ fontSize: 13, fontWeight: 600, margin: "18px 0 8px" }}>Ek doküman</h3>
      <EvrakYukle tur="ek" cariId={cariId} adSor etiket="Dosya seç ve yükle" />
      <p className="crm-not" style={{ margin: "10px 0 0" }}>PDF, JPG, PNG, WEBP, DOCX veya XLSX; en fazla 20 MB.</p>
    </section>
  );
}

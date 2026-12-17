import { FileCheck2, FileClock, FilePlus2, FileText } from "lucide-react";

import EvrakYukle from "./_EvrakYukle";
import { Ikon } from "./_parcalar";

/** Müşterinin onaydan sonra evrak yüklediği alan. Yalnızca bu bağlantıdan yüklenen dosyaların adı görünür. */
export default function MusteriEvraklari({ yuklenen, teklifId, gerekli }: { gerekli: [string, string][]; teklifId: number; yuklenen: { id: number; tur: string; ad: string; dosyaAdi: string }[] }) {
  return (
    <>
      <div className="crm-evraklar">
        {gerekli.map(([tur, ad]) => {
          const d = yuklenen.filter((e) => e.tur === tur);
          const var_ = d.length > 0;
          return (
            <article key={tur} className={`crm-evrak ${var_ ? "" : "eksik"}`}>
              <header>
                <Ikon ikon={var_ ? FileCheck2 : FileClock} renk={var_ ? "yesil" : "sari"} />
                <h3>{ad}<small>{var_ ? "Yüklendi" : "Bekleniyor"}</small></h3>
                <EvrakYukle tur={tur} musteriKipi teklifId={teklifId} etiket={var_ ? "Yenile" : "Yükle"} />
              </header>
              {d.map((e) => <div key={e.id} className="crm-dosya"><FileText size={18} strokeWidth={1.5} /><div><span>{e.dosyaAdi}</span></div></div>)}
            </article>
          );
        })}
        {yuklenen.filter((e) => e.tur === "ek").map((e) => (
          <article key={e.id} className="crm-evrak">
            <header><Ikon ikon={FileCheck2} renk="yesil" /><h3>{e.ad}<small>Yüklendi</small></h3></header>
            <div className="crm-dosya"><FileText size={18} strokeWidth={1.5} /><div><span>{e.dosyaAdi}</span></div></div>
          </article>
        ))}
        <article className="crm-evrak yeni">
          <header><Ikon ikon={FilePlus2} /><h3>Başka bir doküman<small>Adını siz yazın</small></h3></header>
          <EvrakYukle tur="ek" musteriKipi teklifId={teklifId} adSor etiket="Dosya seç" />
        </article>
      </div>
      <p className="crm-not" style={{ marginTop: 14 }}>PDF, JPG, PNG, WEBP, DOCX veya XLSX; dosya başına en fazla 20 MB.</p>
    </>
  );
}

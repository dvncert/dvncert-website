import IcerikMetin, { metniBaglantiyaCevir } from "./IcerikMetin";
import type { HizmetBolumu } from "@/lib/hizmet-bolumleri";
import type { Kaynak } from "@/lib/blog-kaynaklar";

/** Hizmet sayfasının soru başlıklı bölümleri (lib/hizmet-bolumleri.ts). */
export default function HizmetBolumleri({ bolumler }: { bolumler: HizmetBolumu[] }) {
  return (
    <section style={{ background: "white", padding: "0 32px 24px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {bolumler.map((b) => (
          <div key={b.baslik} style={{ marginBottom: 44 }}>
            <h2 style={{ color: "var(--dvn-lacivert)", fontSize: 25, fontWeight: 500, margin: "0 0 12px", lineHeight: 1.3 }}>{b.baslik}</h2>
            <div style={{ maxWidth: 860 }}>
              <IcerikMetin metin={b.metin} paragrafStil={{ margin: "0 0 16px" }} />
              {b.maddeler && (
                <ul style={{ margin: "0 0 16px", paddingLeft: 22, listStyle: "disc", fontSize: 15, lineHeight: 1.75, color: "var(--dvn-gri-700)" }}>
                  {b.maddeler.map((m) => (
                    <li key={m} style={{ marginBottom: 6 }}>{metniBaglantiyaCevir(m)}</li>
                  ))}
                </ul>
              )}
              {b.alinti && (
                <blockquote cite={b.alinti.url} style={{ margin: "4px 0 16px", padding: "4px 0 4px 18px", borderLeft: "3px solid var(--dvn-altin)" }}>
                  <p style={{ margin: "0 0 6px", fontSize: 15.5, lineHeight: 1.75, color: "var(--dvn-lacivert)" }}>“{b.alinti.metin}”</p>
                  <footer style={{ fontSize: 13, color: "var(--dvn-gri-500)" }}>
                    <cite style={{ fontStyle: "normal" }}>{b.alinti.kaynak}</cite>
                  </footer>
                </blockquote>
              )}
            </div>
            {b.tablo && (
              <div className="dvn-karsilastirma-kap" style={{ marginTop: 6 }}>
                <table className="dvn-karsilastirma">
                  <thead>
                    <tr>{b.tablo.sutunlar.map((s) => <th key={s} scope="col">{s}</th>)}</tr>
                  </thead>
                  <tbody>
                    {b.tablo.satirlar.map((satir) => (
                      <tr key={satir[0]}>
                        <th scope="row">{satir[0]}</th>
                        {satir.slice(1).map((h, i) => <td key={i}>{metniBaglantiyaCevir(h)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {b.son && (
              <div style={{ maxWidth: 860, marginTop: b.tablo ? 16 : 0 }}>
                <IcerikMetin metin={b.son} paragrafStil={{ margin: "0 0 16px" }} />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/** Sayfanın resmî kaynakları. */
export function HizmetKaynaklari({ kaynaklar }: { kaynaklar: Kaynak[] }) {
  return (
    <section style={{ background: "white", padding: "40px 32px" }}>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <h2 style={{ fontSize: 17, fontWeight: 600, color: "var(--dvn-lacivert)", margin: "0 0 12px" }}>Kaynaklar</h2>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13.5, lineHeight: 1.7, color: "var(--dvn-gri-700)" }}>
          {kaynaklar.map((k) => (
            <li key={k.url} style={{ marginBottom: 4 }}>
              <a href={k.url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--dvn-lacivert)", textDecoration: "underline", textUnderlineOffset: "2px" }}>
                {k.ad}
              </a>
              <span style={{ color: "var(--dvn-gri-500)" }}> · {k.kurum}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

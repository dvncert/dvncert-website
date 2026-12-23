import { metniBaglantiyaCevir } from "./IcerikMetin";

const P = { fontSize: 15.5, color: "var(--dvn-gri-700)", lineHeight: 1.85, margin: "0 0 20px" } as const;

/** icerik metnini bloklara ayırıp H2/H3/liste/paragraf olarak render eder. */
export function icerikBloklari(icerik: string) {
  return icerik.split("\n\n").map((blok, i) => {
    if (blok.startsWith("## ")) {
      return (
        <h2 key={i} style={{ color: "var(--dvn-lacivert)", fontSize: 20, fontWeight: 600, margin: "32px 0 14px", lineHeight: 1.35 }}>
          {blok.slice(3)}
        </h2>
      );
    }
    if (blok.startsWith("### ")) {
      return (
        <h3 key={i} style={{ color: "var(--dvn-lacivert)", fontSize: 17, fontWeight: 600, margin: "24px 0 10px", lineHeight: 1.35 }}>
          {blok.slice(4)}
        </h3>
      );
    }
    const satirlar = blok.split("\n");
    if (satirlar.length > 1 && satirlar.every((s) => s.trim().startsWith("|"))) {
      const hucreler = (s: string) => s.trim().replace(/^\||\|$/g, "").split("|").map((h) => h.trim());
      const [baslik, ...govde] = satirlar.filter((s) => !/^\|?\s*:?-{3,}/.test(s.trim()));
      return (
        <div key={i} className="dvn-tablo-kap">
          <table className="dvn-tablo">
            <thead>
              <tr>{hucreler(baslik).map((h, j) => <th key={j} scope="col">{metniBaglantiyaCevir(h)}</th>)}</tr>
            </thead>
            <tbody>
              {govde.map((s, j) => (
                <tr key={j}>{hucreler(s).map((h, k) => <td key={k}>{metniBaglantiyaCevir(h)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (satirlar.length > 0 && satirlar.every((s) => /^\d+\.\s/.test(s))) {
      return (
        <ol key={i} style={{ listStyle: "decimal", margin: "0 0 20px", paddingLeft: 22, display: "flex", flexDirection: "column", gap: 10 }}>
          {satirlar.map((s, j) => (
            <li key={j} style={{ fontSize: 15, color: "var(--dvn-gri-700)", lineHeight: 1.7, paddingLeft: 4 }}>
              {metniBaglantiyaCevir(s.replace(/^\d+\.\s/, ""))}
            </li>
          ))}
        </ol>
      );
    }
    if (satirlar.length > 0 && satirlar.every((s) => s.startsWith("- "))) {
      return (
        <ul key={i} style={{ listStyle: "none", margin: "0 0 20px", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
          {satirlar.map((s, j) => (
            <li key={j} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <span style={{ flexShrink: 0, width: 7, height: 7, borderRadius: "50%", background: "var(--dvn-altin)", marginTop: 9 }} />
              <span style={{ fontSize: 15, color: "var(--dvn-gri-700)", lineHeight: 1.7 }}>{metniBaglantiyaCevir(s.slice(2))}</span>
            </li>
          ))}
        </ul>
      );
    }
    return (
      <p key={i} style={P}>
        {metniBaglantiyaCevir(blok)}
      </p>
    );
  });
}

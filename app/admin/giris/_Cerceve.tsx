import Image from "next/image";
import Link from "next/link";

export const FORM: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 14 };

/** Giriş ve şifre sayfalarının ortak görünümü. */
export function Cerceve({ baslik, alt, children }: { baslik: string; alt: string; children: React.ReactNode }) {
  return (
    <main style={{ minHeight: "100vh", background: "var(--dvn-gradient-lacivert)", display: "flex", alignItems: "center", justifyContent: "center", padding: "32px" }}>
      <div style={{ width: "100%", maxWidth: 400, background: "white", borderRadius: 16, padding: "36px 32px", boxShadow: "0 16px 48px rgba(0,0,0,0.3)" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 22 }}>
          <Image src="/logo.webp" alt="DVN Cert" width={180} height={99} priority style={{ height: 56, width: "auto" }} />
        </div>
        <h1 style={{ color: "var(--dvn-lacivert)", fontSize: 22, fontWeight: 600, margin: "0 0 4px", textAlign: "center" }}>{baslik}</h1>
        <p style={{ color: "var(--dvn-gri-500)", fontSize: 13.5, margin: "0 0 24px", textAlign: "center", overflowWrap: "anywhere" }}>{alt}</p>
        {children}
      </div>
    </main>
  );
}

export function Kutu({ iyi, children }: { iyi?: boolean; children: React.ReactNode }) {
  const renk = iyi ? "var(--dvn-lacivert)" : "var(--dvn-turuncu)";
  return (
    <div role={iyi ? "status" : "alert"} style={{ background: iyi ? "var(--dvn-gri-50)" : "var(--dvn-turuncu-soluk)", border: `0.5px solid ${renk}`, color: renk, borderRadius: 8, padding: "10px 14px", fontSize: 13, lineHeight: 1.5, marginBottom: 18 }}>
      {children}
    </div>
  );
}

export function Alan({ etiket, ...girdi }: { etiket: string } & React.ComponentProps<"input">) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 13, fontWeight: 500, color: "var(--dvn-lacivert)" }}>{etiket}</span>
      <input required {...girdi} style={{ padding: "11px 14px", fontSize: 14, fontFamily: "inherit", border: "1px solid var(--dvn-gri-300)", borderRadius: 8 }} />
    </label>
  );
}

export function Dugme({ children }: { children: React.ReactNode }) {
  return (
    <button type="submit" style={{ marginTop: 6, background: "var(--dvn-gradient-turuncu)", color: "white", border: "none", padding: "12px 20px", borderRadius: 8, fontWeight: 500, fontSize: 14, cursor: "pointer", boxShadow: "0 8px 20px rgba(245,130,32,0.3)" }}>
      {children}
    </button>
  );
}

export function AltBaglanti({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <p style={{ margin: "20px 0 0", textAlign: "center", fontSize: 13.5 }}>
      <Link href={href} style={{ color: "var(--dvn-lacivert)", textDecoration: "underline" }}>{children}</Link>
    </p>
  );
}

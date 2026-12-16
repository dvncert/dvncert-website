import type { Metadata } from "next";
import { CircleCheck, Download, Scale, TriangleAlert } from "lucide-react";
import { bakiyeKisa, bakiyeYazisi } from "@/lib/crm/ekstre";
import { cerezMutabakati } from "@/lib/crm/gonderim";
import { paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { siteConfig } from "@/lib/site-config";
import { Bos, Ikon } from "../crm/_parcalar";
import { inter } from "../crm/_yazi";
import Yanit from "./_Yanit";
import "../crm/crm.css";

export const metadata: Metadata = { title: "Cari hesap mutabakatı", robots: { index: false, follow: false } };

export default async function Mutabakat() {
  const k = await cerezMutabakati();
  if (!k) {
    return (
      <div className={`crm-kap ${inter.className}`}><main className="crm-dis"><section className="crm-kart">
        <Bos ikon={TriangleAlert}>
          <h1 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 6px" }}>Bağlantı açılamadı</h1>
          Lütfen size iletilen bağlantıya yeniden tıklayın. Sorun sürerse {siteConfig.telefonGorunen} numarasından bize ulaşabilirsiniz.
        </Bos>
      </section></main></div>
    );
  }
  const { m, cari } = k, e = m.ekstre;
  const para = (n: number) => (n ? paraYaz(n).replace(" TL", "") : "");
  return (
    <div className={`crm-kap ${inter.className}`}><main className="crm-dis">
      <div className="crm-dugmeler" style={{ justifyContent: "flex-end", marginBottom: 12 }}><a href="/mutabakat/pdf" download className="crm-btn"><Download size={15} /> PDF indir</a></div>
      {m.yanitTarihi && <p className="crm-mesaj" style={{ margin: "0 0 12px" }}><CircleCheck size={20} /> Yanıtınız kaydedildi: {m.durum === "mutabik" ? "mutabıkız" : "mutabık değiliz. Kayıtları inceleyip sizinle iletişime geçeceğiz"}.</p>}
      <section className="crm-kart">
        <div className="crm-kayit">
          <Ikon ikon={Scale} />
          <div>
            <h1>Cari hesap ekstresi</h1>
            <p>{cari.unvan}</p>
            <p>{siteConfig.ticariUnvan} · {tarihYaz(e.bas)} – {tarihYaz(e.bit)}</p>
          </div>
        </div>
        <div className="crm-kayit-ozet"><div><div><span>{tarihYaz(e.bit)} bakiyesi</span><strong>{bakiyeYazisi(e.bakiye)}</strong></div></div></div>
        <div className="crm-tablo-kap">
          <table className="crm-tablo">
            <thead><tr><th>Tarih</th><th>İşlem</th><th className="sayi">Borç</th><th className="sayi">Alacak</th><th className="sayi">Bakiye</th></tr></thead>
            <tbody>
              <tr><td>{tarihYaz(e.bas)}</td><td>Devir bakiyesi</td><td /><td /><td className="sayi">{bakiyeKisa(e.devir)}</td></tr>
              {e.satirlar.map((s, i) => <tr key={i}><td>{tarihYaz(s.tarih)}</td><td>{s.islem}{s.aciklama && <small>{s.aciklama}</small>}</td><td className="sayi">{para(s.borc)}</td><td className="sayi">{para(s.alacak)}</td><td className="sayi">{bakiyeKisa(s.bakiye)}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p className="crm-not" style={{ margin: "12px 18px 16px" }}>Tutarlar TL&apos;dir. B: borç bakiyesi, A: alacak bakiyesi.</p>
      </section>
      {m.durum === "gonderildi" && <section className="crm-kart crm-kart-ic"><Yanit /></section>}
      {m.durum === "deneme" && <section className="crm-kart crm-kart-ic"><p className="crm-not" style={{ margin: 0 }}>Bu bir deneme gönderimidir. Müşteri bu alanda &quot;Mutabıkız&quot; ya da &quot;Mutabık değiliz&quot; yanıtını verir.</p></section>}
    </main></div>
  );
}

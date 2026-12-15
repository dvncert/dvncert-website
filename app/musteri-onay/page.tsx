import type { Metadata } from "next";
import Image from "next/image";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmEvraklar } from "@/lib/db/schema";
import { tarihYaz, ZORUNLU_EVRAKLAR } from "@/lib/crm/hesap";
import { cerezGozetimi } from "@/lib/crm/musteri-baglantisi";
import { siteConfig } from "@/lib/site-config";
import EvrakYukle from "../crm/_EvrakYukle";
import { yanitla } from "./actions";
import "../crm/crm.css";

export const metadata: Metadata = {
  title: "Gözetim Bildirimi",
  robots: { index: false, follow: false },
};

function Logo() {
  return <Image src="/logo.webp" alt="DVN Cert" width={180} height={99} priority style={{ height: 52, width: "auto", display: "block", marginBottom: 22 }} />;
}

export default async function MusteriOnay() {
  const k = await cerezGozetimi();
  if (!k) {
    return (
      <main className="crm-govde" style={{ maxWidth: 720, minHeight: "100vh" }}>
        <Logo />
        <div className="crm-kart">
          <h1 className="crm-alt" style={{ fontSize: 20 }}>Bağlantı açılamadı</h1>
          <p>Lütfen size gönderilen e-postadaki bağlantıya yeniden tıklayın. Sorun sürerse {siteConfig.telefonGorunen} numarasından bize ulaşabilirsiniz.</p>
        </div>
      </main>
    );
  }
  const { g, is, musteri } = k;
  const yenileme = g.tur === "yenileme";
  // Müşteri yalnızca bu gözetim için kendi yüklediği dosyaların adını görür.
  const yuklenen = await db
    .select({ id: crmEvraklar.id, tur: crmEvraklar.tur, ad: crmEvraklar.ad, dosyaAdi: crmEvraklar.dosyaAdi })
    .from(crmEvraklar)
    .where(and(eq(crmEvraklar.gozetimId, g.id), eq(crmEvraklar.tamam, true)))
    .orderBy(desc(crmEvraklar.id));
  const bilgiler = [
    ["Firma", musteri.unvan],
    ["Standart", [is.standart, is.akreditasyon].filter(Boolean).join(" · ")],
    ["Belgeyi düzenleyen kuruluş", is.belgeKurulusu],
    ["Belge no", is.belgeNo],
    ["Kapsam", is.kapsam],
    [yenileme ? "Geçerlilik bitişi" : "Planlanan gözetim tarihi", tarihYaz(g.planlananTarih)],
  ].filter(([, v]) => v);

  return (
    <main className="crm-govde" style={{ maxWidth: 820, minHeight: "100vh", color: "var(--dvn-gri-800)" }}>
      <Logo />
      <div className="crm-baslik"><h1>{yenileme ? "Belge yenileme bildirimi" : "Gözetim bildirimi"}</h1></div>
      <section className="crm-kart">
        <table className="crm-tablo">
          <tbody>
            {bilgiler.map(([a, v]) => (
              <tr key={a}><th scope="row" style={{ borderBottom: "1px solid #eef2f6", whiteSpace: "normal" }}>{a}</th><td>{v}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      {(g.durum === "bekliyor" || g.durum === "bildirildi") && (
        <form action={yanitla} className="crm-kart">
          <h2 className="crm-alt">{yenileme ? "Belgenizin yenilenmesini onaylıyor musunuz?" : "Gözetimin yapılmasını onaylıyor musunuz?"}</h2>
          <label style={{ fontSize: 13, fontWeight: 600 }}>
            Notunuz (isteğe bağlı)
            <textarea name="not" rows={3} maxLength={1000} placeholder="Adres, kapsam veya çalışan sayısı değişikliği varsa yazabilirsiniz." className="crm-girdi" />
          </label>
          <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
            <button name="yanit" value="onay" className="crm-btn crm-btn-ana">Onaylıyorum</button>
            <button name="yanit" value="red" className="crm-btn" style={{ padding: "10px 18px" }}>Onaylamıyorum</button>
          </div>
        </form>
      )}

      {g.durum === "reddedildi" && (
        <p className="crm-kart">Yanıtınız alındı: onaylanmadı. Kararınız değişirse {siteConfig.telefonGorunen} numarasından bize ulaşabilirsiniz.</p>
      )}
      {g.durum === "tamamlandi" && <p className="crm-kart">Bu işlem tamamlandı. Teşekkür ederiz.</p>}

      {g.durum === "onaylandi" && (
        <section className="crm-kart">
          <h2 className="crm-alt">Onayınız alındı. Güncel evraklarınızı yükleyin</h2>
          <div className="crm-tablo-kap">
            <table className="crm-tablo">
              <tbody>
                {ZORUNLU_EVRAKLAR.map(([tur, ad]) => {
                  const d = yuklenen.filter((e) => e.tur === tur);
                  return (
                    <tr key={tur}>
                      <td>{ad}</td>
                      <td>{d.length ? d.map((e) => <div key={e.id}>{e.dosyaAdi} <span className="crm-etiket crm-etiket-iyi">Yüklendi</span></div>) : <span className="crm-etiket">Bekleniyor</span>}</td>
                      <td><EvrakYukle tur={tur} musteriKipi etiket={d.length ? "Yenisini yükle" : "Yükle"} /></td>
                    </tr>
                  );
                })}
                {yuklenen.filter((e) => e.tur === "ek").map((e) => (
                  <tr key={e.id}><td>{e.ad}</td><td colSpan={2}>{e.dosyaAdi} <span className="crm-etiket crm-etiket-iyi">Yüklendi</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 style={{ fontSize: 13.5, fontWeight: 600, margin: "18px 0 8px" }}>Başka bir doküman</h3>
          <EvrakYukle tur="ek" musteriKipi adSor etiket="Dosya seç ve yükle" />
          <p className="crm-not" style={{ margin: "12px 0 0" }}>PDF, JPG, PNG, WEBP, DOCX veya XLSX; dosya başına en fazla 20 MB.</p>
        </section>
      )}
      <p className="crm-not">{siteConfig.ticariUnvan} · {siteConfig.telefonGorunen} · {siteConfig.email}</p>
    </main>
  );
}

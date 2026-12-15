import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariler } from "@/lib/db/schema";
import { bakiyeler } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { cariKaydet } from "./actions";
import { Bakiye } from "./_tablolar";

type Cari = typeof crmCariler.$inferSelect;

export function CariFormu({ cari, tip }: { cari?: Cari; tip: string }) {
  return (
    <form action={cariKaydet}>
      {cari && <input type="hidden" name="id" value={cari.id} />}
      <input type="hidden" name="tip" value={tip} />
      <div className="crm-izgara">
        <label className="crm-tam">Ünvan<input name="unvan" required defaultValue={cari?.unvan ?? ""} className="crm-girdi" /></label>
        <label>Yetkili<input name="yetkili" defaultValue={cari?.yetkili ?? ""} maxLength={160} className="crm-girdi" /></label>
        <label>Telefon<input name="telefon" type="tel" defaultValue={cari?.telefon ?? ""} maxLength={40} className="crm-girdi" /></label>
        <label>E-posta<input name="email" type="email" defaultValue={cari?.email ?? ""} maxLength={255} className="crm-girdi" /></label>
        <label>Vergi dairesi<input name="vergiDairesi" defaultValue={cari?.vergiDairesi ?? ""} maxLength={120} className="crm-girdi" /></label>
        <label>Vergi no / T.C. kimlik no<input name="vergiNo" inputMode="numeric" defaultValue={cari?.vergiNo ?? ""} className="crm-girdi" /></label>
        {tip === "tedarikci" && <label>IBAN<input name="iban" defaultValue={cari?.iban ?? ""} maxLength={40} className="crm-girdi" /></label>}
        <label className="crm-tam">Adres<textarea name="adres" rows={2} defaultValue={cari?.adres ?? ""} className="crm-girdi" /></label>
        <label className="crm-tam">Notlar<textarea name="notlar" rows={2} defaultValue={cari?.notlar ?? ""} className="crm-girdi" /></label>
        {cari && (
          <label className="crm-tam" style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" name="aktif" defaultChecked={cari.aktif} /> Aktif
          </label>
        )}
      </div>
      <button type="submit" className="crm-btn crm-btn-ana">{cari ? "Kaydet" : "Oluştur"}</button>
    </form>
  );
}

/** Müşteri ve tedarikçi liste sayfalarının ortak gövdesi. */
export async function CariListesi({ tip, ara }: { tip: "musteri" | "tedarikci"; ara?: string }) {
  await oturumGerekli();
  const [hepsi, bakiye] = await Promise.all([
    db.select().from(crmCariler).where(eq(crmCariler.tip, tip)).orderBy(asc(crmCariler.unvan)),
    bakiyeler(),
  ]);
  const q = (ara ?? "").trim().toLocaleLowerCase("tr-TR");
  const cariler = hepsi.filter((c) => !q || [c.unvan, c.yetkili, c.vergiNo, c.email].some((x) => x?.toLocaleLowerCase("tr-TR").includes(q)));
  const ad = tip === "musteri" ? "müşteri" : "tedarikçi";
  return (
    <>
      <div className="crm-baslik">
        <h1>{tip === "musteri" ? "Müşteriler" : "Tedarikçiler"}</h1>
        <form style={{ display: "flex", gap: 8 }}>
          <input name="ara" type="search" defaultValue={ara ?? ""} placeholder="Ünvan, yetkili, vergi no" aria-label="Ara" className="crm-girdi" style={{ marginTop: 0, width: 250 }} />
          <button className="crm-btn">Ara</button>
        </form>
      </div>
      <section className="crm-kart">
        <details open={hepsi.length === 0}>
          <summary>Yeni {ad} ekle</summary>
          <CariFormu tip={tip} />
        </details>
      </section>
      <section className="crm-kart">
        {cariler.length === 0 ? (
          <p className="crm-bos">{q ? "Aramayla eşleşen kayıt yok." : `Henüz ${ad} eklenmedi.`}</p>
        ) : (
          <div className="crm-tablo-kap">
            <table className="crm-tablo">
              <thead><tr><th>Ünvan</th><th>Yetkili</th><th>Telefon</th><th>E-posta</th><th className="sayi">Bakiye</th></tr></thead>
              <tbody>
                {cariler.map((c) => (
                  <tr key={c.id} style={{ opacity: c.aktif ? 1 : 0.55 }}>
                    <td><Link href={`/crm/cariler/${c.id}`}>{c.unvan}</Link>{!c.aktif && " (pasif)"}</td>
                    <td>{c.yetkili ?? "—"}</td>
                    <td>{c.telefon ?? "—"}</td>
                    <td>{c.email ?? "—"}</td>
                    <td className="sayi"><Bakiye kurus={bakiye.get(c.id) ?? 0} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

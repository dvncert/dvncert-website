import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, desc, eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmBildirimler, crmCariler, crmGozetimler, crmIsler, crmTedarikciUrunleri } from "@/lib/db/schema";
import { bugun, dbKurus, gozetimAdi, KDV_ORANI, paraGirdi, paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { onayUrl } from "@/lib/crm/bildirim";
import { evrakListesi } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { faturaBildirimiGonder, gozetimBildirimiGonder, gozetimTamamla, gozetimTarihiDegistir, gozetimYanitiIsle, isIptalDegistir } from "../../actions";
import BelgeFormu from "../../_BelgeFormu";
import EvrakYukle from "../../_EvrakYukle";
import { EvrakSatiri } from "../../_Evraklar";
import IsFormu from "../../_IsFormu";
import { Durum, Kalan } from "../../_tablolar";

const zaman = new Intl.DateTimeFormat("tr-TR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Istanbul" });

export default async function IsSayfasi({ params }: { params: Promise<{ id: string }> }) {
  await oturumGerekli();
  const id = Number((await params).id);
  const is = Number.isInteger(id) ? (await db.select().from(crmIsler).where(eq(crmIsler.id, id)))[0] : null;
  if (!is) notFound();
  const [cariler, urunler, gozetimler, bildirimler, evraklar] = await Promise.all([
    db
      .select({ id: crmCariler.id, unvan: crmCariler.unvan, tip: crmCariler.tip, email: crmCariler.email })
      .from(crmCariler)
      .where(or(eq(crmCariler.id, is.musteriId), and(eq(crmCariler.tip, "tedarikci"), is.tedarikciId ? or(eq(crmCariler.aktif, true), eq(crmCariler.id, is.tedarikciId)) : eq(crmCariler.aktif, true))))
      .orderBy(asc(crmCariler.unvan)),
    db.select().from(crmTedarikciUrunleri).orderBy(asc(crmTedarikciUrunleri.ad)),
    db.select().from(crmGozetimler).where(eq(crmGozetimler.isId, id)).orderBy(asc(crmGozetimler.planlananTarih)),
    db.select().from(crmBildirimler).where(eq(crmBildirimler.isId, id)).orderBy(desc(crmBildirimler.id)).limit(20),
    evrakListesi(is.musteriId),
  ]);
  const musteri = cariler.find((c) => c.id === is.musteriId)!;
  const tedarikciler = cariler.filter((c) => c.tip === "tedarikci");
  const belgeDosyalari = evraklar.filter((e) => e.isId === id && e.tur === "belge");

  return (
    <>
      <div className="crm-baslik">
        <div>
          <h1>{[is.standart, is.akreditasyon].filter(Boolean).join(" · ")}</h1>
          <p>
            İş no {is.id} · <Link href={`/crm/cariler/${musteri.id}`} style={{ color: "var(--dvn-lacivert-acik)" }}>{musteri.unvan}</Link>
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Durum kod={is.durum} />
          <form action={isIptalDegistir}>
            <input type="hidden" name="id" value={id} />
            <button className="crm-btn">{is.durum === "iptal" ? "İptali geri al" : "İşi iptal et"}</button>
          </form>
        </div>
      </div>

      <IsFormu key={`is-${id}`} is={is} tedarikciler={tedarikciler} urunler={urunler} kdvOrani={is.kdvOrani ?? KDV_ORANI} />

      {is.durum !== "iptal" && (
        <BelgeFormu key={`belge-${id}`} is={is} kurulusOnerisi={tedarikciler.find((t) => t.id === is.tedarikciId)?.unvan ?? ""} />
      )}
      {is.durum === "iptal" && is.belgeTarihi && (
        <p className="crm-not">İş iptal edildiği için gözetim hatırlatmaları durduruldu. Cariye işlenmiş tutarlar değişmedi; gerekiyorsa cari karttan düzeltme kaydı girin.</p>
      )}

      {is.durum === "belgelendi" && (
        <>
          <section className="crm-kart">
            <h2 className="crm-alt">Belge dosyası ve fatura</h2>
            {belgeDosyalari.map((e) => <EvrakSatiri key={e.id} e={e} />)}
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center", marginTop: 10 }}>
              <EvrakYukle tur="belge" cariId={is.musteriId} isId={id} etiket="Belge dosyası yükle" />
              <form action={faturaBildirimiGonder}>
                <input type="hidden" name="id" value={id} />
                <button className="crm-btn">{is.faturaBildirimi ? "Muhasebeye tekrar bildir" : "Muhasebeye bildir"}</button>
              </form>
              <span style={{ fontSize: 13, color: "var(--dvn-gri-500)" }}>
                {is.faturaBildirimi ? `Fatura bildirimi: ${zaman.format(is.faturaBildirimi)}` : "Muhasebeye henüz bildirilmedi."}
              </span>
            </div>
          </section>

          <section className="crm-kart">
            <h2 className="crm-alt">Gözetim ve yenileme takvimi</h2>
            {gozetimler.map((g) => (
              <div key={g.id} className="crm-gozetim">
                <div className="crm-gozetim-ust">
                  <strong>{gozetimAdi(g)}</strong>
                  <span>{tarihYaz(g.planlananTarih)}</span>
                  {g.durum !== "tamamlandi" && <Kalan tarih={g.planlananTarih} />}
                  <Durum kod={g.durum} />
                </div>
                {g.durum === "tamamlandi" ? (
                  <p className="crm-not" style={{ margin: 0 }}>
                    {tarihYaz(g.tamamlanmaTarihi)} tarihinde tamamlandı.
                    {g.tur === "gozetim" && ` Satış ${paraYaz(dbKurus(g.satisFiyati))}, alış ${paraYaz(dbKurus(g.alisFiyati))} (KDV hariç).`}
                    {g.tur === "gozetim" && dbKurus(g.satisFiyati) > 0 && !g.faturaBildirimi && " Muhasebeye e-posta gönderilemedi, lütfen elle bildirin."}
                  </p>
                ) : (
                  <>
                    {(g.bildirimTarihi || g.yanitTarihi) && (
                      <p className="crm-not">
                        {g.bildirimTarihi && `Müşteriye bildirildi: ${zaman.format(g.bildirimTarihi)}. `}
                        {g.yanitTarihi && `Yanıt: ${zaman.format(g.yanitTarihi)}${g.yanitNotu ? ` — ${g.yanitNotu}` : ""}`}
                      </p>
                    )}
                    <div className="crm-satirici" style={{ marginBottom: 10 }}>
                      <form action={gozetimBildirimiGonder}>
                        <input type="hidden" name="id" value={g.id} />
                        <button className="crm-btn" disabled={!musteri.email}>{g.bildirimTarihi ? "Müşteriye tekrar gönder" : "Müşteriye e-posta gönder"}</button>
                      </form>
                      {g.durum !== "onaylandi" && (
                        <form action={gozetimYanitiIsle}>
                          <input type="hidden" name="id" value={g.id} />
                          <input type="hidden" name="durum" value="onaylandi" />
                          <button className="crm-btn">Onaylandı olarak işaretle</button>
                        </form>
                      )}
                      {g.durum !== "reddedildi" && (
                        <form action={gozetimYanitiIsle}>
                          <input type="hidden" name="id" value={g.id} />
                          <input type="hidden" name="durum" value="reddedildi" />
                          <button className="crm-btn">Onaylanmadı olarak işaretle</button>
                        </form>
                      )}
                      {!musteri.email && <span style={{ fontSize: 12.5, color: "#b91c1c" }}>Müşteri kartında e-posta yok.</span>}
                    </div>
                    <details>
                      <summary>{g.tur === "yenileme" ? "Yenilemeyi başlat" : "Gözetimi tamamla"}</summary>
                      <form action={gozetimTamamla} className="crm-satirici">
                        <input type="hidden" name="id" value={g.id} />
                        <label>Tarih<input type="date" name="tamamlanmaTarihi" required defaultValue={bugun()} className="crm-girdi" /></label>
                        {g.tur === "gozetim" && (
                          <>
                            <label>Satış (KDV hariç)<input name="satisFiyati" inputMode="decimal" defaultValue={paraGirdi(g.satisFiyati)} className="crm-girdi" /></label>
                            <label>Alış (KDV hariç)<input name="alisFiyati" inputMode="decimal" defaultValue={paraGirdi(g.alisFiyati)} className="crm-girdi" /></label>
                            <label>
                              Tedarikçi faturası
                              <select name="alisFaturali" defaultValue={g.alisFaturali ? "1" : "0"} className="crm-girdi">
                                <option value="1">Faturalı (+%{is.kdvOrani} KDV)</option>
                                <option value="0">Faturasız</option>
                              </select>
                            </label>
                          </>
                        )}
                        <button className="crm-btn crm-btn-ana">{g.tur === "yenileme" ? "Yeni iş aç" : "Tamamla ve muhasebeye bildir"}</button>
                      </form>
                    </details>
                    <details>
                      <summary>Tarihi değiştir veya müşteri bağlantısını al</summary>
                      <form action={gozetimTarihiDegistir} className="crm-satirici" style={{ marginBottom: 12 }}>
                        <input type="hidden" name="id" value={g.id} />
                        <label>Planlanan tarih<input type="date" name="planlananTarih" required defaultValue={g.planlananTarih} className="crm-girdi" /></label>
                        <button className="crm-btn">Tarihi kaydet</button>
                      </form>
                      <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                        Müşteriye özel bağlantı
                        <input readOnly value={onayUrl(g.token)} className="crm-girdi" />
                      </label>
                    </details>
                  </>
                )}
              </div>
            ))}
          </section>
        </>
      )}

      {bildirimler.length > 0 && (
        <section className="crm-kart">
          <h2 className="crm-alt">Gönderilen e-postalar</h2>
          <div className="crm-tablo-kap">
            <table className="crm-tablo">
              <thead><tr><th>Zaman</th><th>Alıcı</th><th>Konu</th><th>Sonuç</th></tr></thead>
              <tbody>
                {bildirimler.map((b) => (
                  <tr key={b.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{zaman.format(b.olusturulma)}</td>
                    <td>{b.alici}</td>
                    <td>{b.konu}</td>
                    <td><span className={`crm-etiket ${b.basarili ? "crm-etiket-iyi" : "crm-etiket-kotu"}`}>{b.basarili ? "Gönderildi" : "Gönderilemedi"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}

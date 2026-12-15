import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { crmCariHareketleri, crmCariler, crmIsler, crmTedarikciUrunleri } from "@/lib/db/schema";
import { BORC_TURLERI, bugun, dbKurus, HAREKETLER, type HareketTuru, KDV_ORANI, kdvHesapla, paraGirdi, paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { evrakListesi, isListesi } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import SilButonu from "@/app/admin/(panel)/_SilButonu";
import { cariSil, hareketEkle, hareketSil, urunKaydet, urunSil } from "../../actions";
import { CariFormu } from "../../_cari";
import { Bakiye, IsTablosu } from "../../_tablolar";
import Evraklar from "../../_Evraklar";

type Urun = typeof crmTedarikciUrunleri.$inferSelect;

function UrunFormu({ tedarikciId, urun }: { tedarikciId: number; urun?: Urun }) {
  return (
    <form action={urunKaydet} className="crm-satirici">
      <input type="hidden" name="tedarikciId" value={tedarikciId} />
      {urun && <input type="hidden" name="id" value={urun.id} />}
      <label>Ürün / standart<input name="ad" required defaultValue={urun?.ad ?? ""} placeholder="ISO 9001:2015" className="crm-girdi" /></label>
      <label>Akreditasyon<input name="akreditasyon" defaultValue={urun?.akreditasyon ?? ""} placeholder="UAF" maxLength={80} className="crm-girdi" /></label>
      <label>Fiyat (KDV hariç)<input name="fiyat" required inputMode="decimal" defaultValue={paraGirdi(urun?.fiyat)} placeholder="15.000" className="crm-girdi" /></label>
      <button type="submit" className="crm-btn">{urun ? "Güncelle" : "Ürün ekle"}</button>
    </form>
  );
}

export default async function CariSayfasi({ params }: { params: Promise<{ id: string }> }) {
  await oturumGerekli();
  const id = Number((await params).id);
  const cari = Number.isInteger(id) ? (await db.select().from(crmCariler).where(eq(crmCariler.id, id)))[0] : null;
  if (!cari) notFound();
  const musteri = cari.tip === "musteri";
  const [hareketler, isler, evraklar, urunler] = await Promise.all([
    db.select().from(crmCariHareketleri).where(eq(crmCariHareketleri.cariId, id)).orderBy(asc(crmCariHareketleri.tarih), asc(crmCariHareketleri.id)),
    isListesi(eq(musteri ? crmIsler.musteriId : crmIsler.tedarikciId, id)),
    evrakListesi(id),
    musteri ? [] : db.select().from(crmTedarikciUrunleri).where(eq(crmTedarikciUrunleri.tedarikciId, id)).orderBy(asc(crmTedarikciUrunleri.ad), asc(crmTedarikciUrunleri.akreditasyon)),
  ]);

  // Yürüyen bakiye eskiden yeniye hesaplanır, liste yeniden eskiye gösterilir.
  const ekstre: { h: (typeof hareketler)[number]; borc: boolean; tutar: number; bakiye: number }[] = [];
  for (const h of hareketler) {
    const borc = BORC_TURLERI.includes(h.tur as HareketTuru);
    const tutar = dbKurus(h.toplam);
    ekstre.push({ h, borc, tutar, bakiye: (ekstre.at(-1)?.bakiye ?? 0) + (borc ? tutar : -tutar) });
  }
  const bakiye = ekstre.at(-1)?.bakiye ?? 0;
  const toplam = (borc: boolean) => ekstre.filter((e) => e.borc === borc).reduce((t, e) => t + e.tutar, 0);

  return (
    <>
      <div className="crm-baslik">
        <div>
          <h1>{cari.unvan}</h1>
          <p>{[musteri ? "Müşteri" : "Tedarikçi", cari.yetkili, cari.telefon, cari.email].filter(Boolean).join(" · ")}</p>
        </div>
        {musteri && <Link href={`/crm/isler/yeni?musteri=${id}`} className="crm-btn crm-btn-ana">Yeni iş</Link>}
      </div>

      <div className="crm-rakamlar">
        <div className="crm-rakam"><span>Bakiye</span><strong><Bakiye kurus={bakiye} /></strong></div>
        <div className="crm-rakam"><span>Toplam borç</span><strong>{paraYaz(toplam(true))}</strong></div>
        <div className="crm-rakam"><span>Toplam alacak</span><strong>{paraYaz(toplam(false))}</strong></div>
      </div>

      {!musteri && (
        <section className="crm-kart">
          <h2 className="crm-alt">Ürünler ve alış fiyatları</h2>
          {urunler.length > 0 && (
            <div className="crm-tablo-kap" style={{ marginBottom: 16 }}>
              <table className="crm-tablo">
                <thead><tr><th>Ürün</th><th>Akreditasyon</th><th className="sayi">Faturasız</th><th className="sayi">Faturalı (+%{KDV_ORANI} KDV)</th><th>İşlem</th></tr></thead>
                <tbody>
                  {urunler.map((u) => (
                    <tr key={u.id}>
                      <td>{u.ad}</td>
                      <td>{u.akreditasyon || "—"}</td>
                      <td className="sayi">{paraYaz(dbKurus(u.fiyat))}</td>
                      <td className="sayi">{paraYaz(kdvHesapla(dbKurus(u.fiyat), KDV_ORANI).toplam)}</td>
                      <td>
                        <details>
                          <summary>Düzenle</summary>
                          <UrunFormu tedarikciId={id} urun={u} />
                          <div style={{ marginTop: 10 }}><SilButonu id={u.id} action={urunSil} etiket="Ürünü sil" /></div>
                        </details>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <UrunFormu tedarikciId={id} />
        </section>
      )}

      <section className="crm-kart">
        <h2 className="crm-alt">Cari hareketler</h2>
        <form action={hareketEkle} className="crm-satirici" style={{ marginBottom: 18 }}>
          <input type="hidden" name="cariId" value={id} />
          <label>
            İşlem
            <select name="tur" defaultValue={musteri ? "tahsilat" : "odeme"} className="crm-girdi">
              {(["tahsilat", "odeme", "borc", "alacak"] as const).map((t) => <option key={t} value={t}>{HAREKETLER[t].ad}</option>)}
            </select>
          </label>
          <label>Tarih<input type="date" name="tarih" required defaultValue={bugun()} className="crm-girdi" /></label>
          <label>Tutar (TL)<input name="tutar" required inputMode="decimal" placeholder="10.000" className="crm-girdi" /></label>
          <label style={{ flexBasis: 220 }}>Açıklama<input name="aciklama" placeholder="Havale, dekont no" className="crm-girdi" /></label>
          <button type="submit" className="crm-btn">Ekle</button>
        </form>
        {ekstre.length === 0 ? (
          <p className="crm-bos">Henüz hareket yok. Satış ve alış kayıtları, belge bilgisi girildiğinde otomatik oluşur.</p>
        ) : (
          <div className="crm-tablo-kap">
            <table className="crm-tablo">
              <thead><tr><th>Tarih</th><th>İşlem</th><th>Açıklama</th><th className="sayi">KDV</th><th className="sayi">Borç</th><th className="sayi">Alacak</th><th className="sayi">Bakiye</th><th /></tr></thead>
              <tbody>
                {ekstre.toReversed().map(({ h, borc, tutar, bakiye: b }) => (
                  <tr key={h.id}>
                    <td>{tarihYaz(h.tarih)}</td>
                    <td>{HAREKETLER[h.tur as HareketTuru]?.ad ?? h.tur}</td>
                    <td>{h.isId ? <Link href={`/crm/isler/${h.isId}`}>{h.aciklama}</Link> : h.aciklama}</td>
                    <td className="sayi">{dbKurus(h.kdv) ? paraYaz(dbKurus(h.kdv)) : "—"}</td>
                    <td className="sayi">{borc ? paraYaz(tutar) : ""}</td>
                    <td className="sayi">{borc ? "" : paraYaz(tutar)}</td>
                    <td className="sayi"><Bakiye kurus={b} /></td>
                    <td>{!h.kaynak && <SilButonu id={h.id} action={hareketSil} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Evraklar cariId={id} evraklar={evraklar} zorunlu={musteri} />

      <section className="crm-kart">
        <h2 className="crm-alt">İşler ve belgeler</h2>
        <IsTablosu satirlar={isler} bos="Bu cariye ait iş yok." />
      </section>

      <section className="crm-kart">
        <details>
          <summary>Kart bilgilerini düzenle</summary>
          <CariFormu cari={cari} tip={cari.tip} />
          <div style={{ marginTop: 16 }}><SilButonu id={id} action={cariSil} etiket="Kartı sil" /></div>
        </details>
      </section>
    </>
  );
}

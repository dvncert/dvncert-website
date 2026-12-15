import Image from "next/image";
import { paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { AKREDITESIZ, BIRIMLER, kalemTutari, SUREC, TEKLIF_TURLERI, teklifHesapla, type PlanAsamasi, type TeklifTuru } from "@/lib/crm/teklif";
import type { Cari, Teklif } from "@/lib/crm/teklif-veri";
import { gunEkle } from "@/lib/crm/veri";
import { siteConfig } from "@/lib/site-config";

const bedel = (k: number) => (k ? paraYaz(k) : "Ücretsiz");

function ProjePlani({ plan, baslangic }: { plan: PlanAsamasi[]; baslangic?: string }) {
  const hafta = Math.max(...plan.map((a) => a.bas + a.sure - 1));
  return (
    <>
      <p>Toplam süre {hafta} haftadır{baslangic ? `; planlanan başlangıç ${tarihYaz(baslangic)}` : ""}.</p>
      <table className="plan">
        <thead><tr><th>Aşama</th><th>Hafta</th><th className="cizelge"><span>1. hafta</span><span>{hafta}. hafta</span></th></tr></thead>
        <tbody>
          {plan.map((a, i) => (
            <tr key={i}>
              <td><b>{i + 1}. {a.asama}</b>{a.faaliyet && <small>{a.faaliyet}</small>}</td>
              <td className="tek">{a.sure > 1 ? `${a.bas}–${a.bas + a.sure - 1}` : a.bas}{baslangic && <small>{tarihYaz(gunEkle(baslangic, (a.bas - 1) * 7))}</small>}</td>
              <td className="cizelge"><i style={{ marginLeft: `${((a.bas - 1) / hafta) * 100}%`, width: `${(a.sure / hafta) * 100}%` }} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/** Teklifin müşteriye giden hali. Alış fiyatı ve tedarikçi burada hiçbir zaman yazılmaz. */
export default function TeklifBelgesi({ t, musteri }: { t: Teklif; musteri: Cari }) {
  const tur = t.tur as TeklifTuru;
  const h = teklifHesapla(t);
  const d = t.detay;
  const gozetim = t.kalemler.some((k) => k.gozetim);
  const sartlar = (t.sartlar ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
  return (
    <article className="crm-teklif">
      <header>
        <Image src="/logo.webp" alt="DVN Cert" width={180} height={99} priority style={{ height: 58, width: "auto" }} />
        <div>
          <h1>{TEKLIF_TURLERI[tur].ad} Teklifi</h1>
          <p>{t.no}{t.revizyon ? ` · Revizyon ${t.revizyon}` : ""}</p>
        </div>
      </header>

      <div className="taraflar">
        <div>
          <span>Müşteri</span>
          <b>{musteri.unvan}</b>
          {[musteri.yetkili, musteri.adres || musteri.belgeAdresleri?.split("\n")[0], [musteri.telefon, musteri.email].filter(Boolean).join(" · ")].filter(Boolean).map((x) => <p key={x}>{x}</p>)}
        </div>
        <div>
          <span>Teklifi veren</span>
          <b>{siteConfig.ticariUnvan}</b>
          <p>{siteConfig.adresTamMetin}</p>
          <p>{siteConfig.telefonGorunen} · {siteConfig.email}</p>
        </div>
        <dl>
          <div><dt>Teklif tarihi</dt><dd>{tarihYaz(t.tarih)}</dd></div>
          <div><dt>Geçerlilik</dt><dd>{tarihYaz(t.gecerlilik)}</dd></div>
          {t.hazirlayan && <div><dt>Hazırlayan</dt><dd>{t.hazirlayan}</dd></div>}
        </dl>
      </div>

      {tur === "sistem" && (d.kapsam || d.kapsamEn || d.adresler || d.calisan) && (
        <section>
          <h2>Belgelendirme kapsamı</h2>
          <dl className="bilgi">
            {d.kapsam && <div><dt>Kapsam</dt><dd>{d.kapsam}</dd></div>}
            {d.kapsamEn && <div><dt>Scope</dt><dd lang="en">{d.kapsamEn}</dd></div>}
            {d.adresler && <div><dt>{d.adresler.includes("\n") ? "Adresler" : "Adres"}</dt><dd>{d.adresler}</dd></div>}
            {d.calisan && <div><dt>Çalışan sayısı</dt><dd>{d.calisan}</dd></div>}
          </dl>
        </section>
      )}
      {tur === "egitim" && (
        <section>
          <h2>Eğitim düzeni</h2>
          <dl className="bilgi">
            <div><dt>Yöntem</dt><dd>{d.yontem}</dd></div>
            {d.yer && <div><dt>Yer</dt><dd>{d.yer}</dd></div>}
            {d.egitimTarihi && <div><dt>Planlanan tarih</dt><dd>{d.egitimTarihi}</dd></div>}
          </dl>
        </section>
      )}
      {tur === "danismanlik" && d.plan && <section><h2>Proje planı</h2><ProjePlani plan={d.plan} baslangic={d.baslangic} /></section>}

      <section>
        <h2>Hizmet ve bedel</h2>
        <table>
          <thead>
            {tur === "sistem" && <tr><th>Standart</th><th>Akreditasyon</th>{gozetim && <th className="sayi">Yıllık gözetim</th>}<th className="sayi">Bedel</th></tr>}
            {tur === "urun" && <tr><th>Yönetmelik</th><th>Ürün</th><th className="sayi">Bedel</th></tr>}
            {tur === "egitim" && <tr><th>Eğitim</th><th className="sayi">Miktar</th><th className="sayi">Birim fiyat</th><th className="sayi">Bedel</th></tr>}
            {tur === "danismanlik" && <tr><th>Hizmet</th><th className="sayi">Bedel</th></tr>}
          </thead>
          <tbody>
            {t.kalemler.map((k, i) => (
              <tr key={i}>
                <td><b>{k.ad}</b>{k.sure && <small>Süre: {k.sure}</small>}</td>
                {tur === "sistem" && <td>{k.akreditasyon || AKREDITESIZ}</td>}
                {tur === "sistem" && gozetim && <td className="sayi">{k.gozetim ? paraYaz(k.gozetim) : "—"}</td>}
                {tur === "urun" && <td>{k.urun}{(k.marka || k.tip) && <small>{[k.marka && `Marka: ${k.marka}`, k.tip && `Model / tip: ${k.tip}`].filter(Boolean).join(" · ")}</small>}</td>}
                {tur === "egitim" && <><td className="sayi">{k.miktar} {BIRIMLER[k.birim]}</td><td className="sayi">{bedel(k.fiyat)}</td></>}
                <td className="sayi">{bedel(kalemTutari(k))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="toplam">
          {h.iskonto > 0 && <><div><dt>Ara toplam</dt><dd>{paraYaz(h.ara)}</dd></div><div><dt>İndirim (%{Number(t.iskonto).toLocaleString("tr-TR")})</dt><dd>−{paraYaz(h.iskonto)}</dd></div></>}
          <div><dt>Toplam (KDV hariç)</dt><dd>{paraYaz(h.matrah)}</dd></div>
          <div><dt>KDV (%{t.kdvOrani})</dt><dd>{paraYaz(h.kdv)}</dd></div>
          <div className="genel"><dt>Genel toplam</dt><dd>{paraYaz(h.toplam)}</dd></div>
        </dl>
        {gozetim && <p>Yıllık gözetim bedelleri toplama dahil değildir, KDV hariçtir ve gözetimin yapıldığı yıl faturalandırılır.</p>}
      </section>

      {SUREC[tur] && <section><h2>Süreç</h2><ol className="surec">{SUREC[tur].map((x, i) => <li key={x}><i>{i + 1}</i>{x}</li>)}</ol></section>}
      {tur === "egitim" && t.kalemler.some((k) => k.konular?.length) && (
        <section>
          <h2>Eğitim programı</h2>
          {t.kalemler.filter((k) => k.konular?.length).map((k, i) => <div key={i} className="program"><b>{k.ad}</b><ul>{k.konular!.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
        </section>
      )}
      {t.odeme && <section><h2>Ödeme koşulu</h2><p className="satirli">{t.odeme}</p></section>}
      {sartlar.length > 0 && <section><h2>Şartlar</h2><ol className="sartlar">{sartlar.map((x, i) => <li key={i}>{x}</li>)}</ol></section>}

      <div className="imza">
        <div><span>Teklifi veren</span><b>{siteConfig.ticariUnvan}</b></div>
        <div>
          <span>Müşteri onayı</span>
          <b>{musteri.unvan}</b>
          {t.durum === "onaylandi" && t.yanitTarihi ? (
            <p>{t.yanitlayan ? `${[t.yanitlayan, t.yanitGorev].filter(Boolean).join(", ")} tarafından ` : ""}{new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(t.yanitTarihi)} tarihinde {t.yanitlayan ? "elektronik ortamda onaylandı." : "onaylandı."}</p>
          ) : (
            <p>Ad soyad, tarih, kaşe ve imza</p>
          )}
        </div>
      </div>
    </article>
  );
}

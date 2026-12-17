import DokumanCanvas from "../components/DokumanCanvas";
import Image from "next/image";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { BANKA_BASLIGI, bankaSatirlari } from "@/lib/crm/banka";
import { paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { kaseImza, kaseUrl } from "@/lib/crm/kase";
import { AKREDITESIZ, BIRIMLER, SUREC, teklifBasligi, teklifHesapla, type PlanAsamasi, type TeklifTuru } from "@/lib/crm/teklif";
import type { Cari, Teklif } from "@/lib/crm/teklif-veri";
import { gunEkle } from "@/lib/crm/veri";
import { siteConfig } from "@/lib/site-config";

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

/** Teklifin müşteriye giden hali. Alış fiyatı, tedarikçi ve kalem bazında fiyat burada hiçbir zaman yazılmaz; müşteri yalnızca toplamı görür. */
export default async function TeklifBelgesi({ t, musteri, dis = false }: { t: Teklif; musteri: Cari; dis?: boolean }) {
  const tur = t.tur as TeklifTuru;
  if (tur === "gozetim") {
    const yol = dis ? "/teklif-onay/pdf" : `/api/crm/teklif/${t.id}/pdf`;
    const src = `${yol}?belge=${t.id}&v=${t.guncellenme.getTime()}`;
    return <article aria-label={`Gözetim bildirimi ${t.no}`} className="crm-gozetim-pdf">
      <DokumanCanvas key={src} src={src} />
    </article>;
  }
  const h = teklifHesapla(t);
  const d = t.detay;
  const [kase, ayar] = await Promise.all([kaseImza(), crmAyarlari()]);
  const banka = bankaSatirlari(ayar);
  const sartlar = (t.sartlar ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
  return (
    <article className="crm-teklif">
      <header>
        <Image src="/logo.webp" alt="DVN Cert" width={180} height={99} priority style={{ height: 58, width: "auto" }} />
        <div>
          <h1>{teklifBasligi(tur)}</h1>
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
          <b>{ayar.unvan}</b>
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
      {tur === "denetim" && d.kapsam && <section><h2>Denetim kapsamı</h2><p style={{ whiteSpace: "pre-line" }}>{d.kapsam}</p></section>}
      {tur === "danismanlik" && d.plan && <section><h2>Proje planı</h2><ProjePlani plan={d.plan} baslangic={d.baslangic} /></section>}

      <section>
        <h2>Hizmet ve bedel</h2>
        <table>
          <thead>
            {tur === "sistem" && <tr><th>Standart</th><th>Akreditasyon</th></tr>}
            {tur === "urun" && <tr><th>Yönetmelik</th><th>Ürün</th></tr>}
            {tur === "egitim" && <tr><th>Eğitim</th><th className="sayi">Miktar</th></tr>}
            {(tur === "danismanlik" || tur === "denetim") && <tr><th>Hizmet</th></tr>}
          </thead>
          <tbody>
            {t.kalemler.map((k, i) => (
              <tr key={i}>
                <td><b>{k.ad}</b>{k.sure && <small>Süre: {k.sure}</small>}</td>
                {tur === "sistem" && <td>{k.akreditasyon || AKREDITESIZ}</td>}
                {tur === "urun" && <td>{k.urun}{(k.marka || k.tip) && <small>{[k.marka && `Marka: ${k.marka}`, k.tip && `Model / tip: ${k.tip}`].filter(Boolean).join(" · ")}</small>}</td>}
                {tur === "egitim" && <td className="sayi">{k.miktar} {BIRIMLER[k.birim]}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="toplam">
          <div><dt>Toplam (KDV hariç)</dt><dd>{paraYaz(h.matrah)}</dd></div>
          <div><dt>KDV (%{t.kdvOrani})</dt><dd>{paraYaz(h.kdv)}</dd></div>
          <div className="genel"><dt>Genel toplam</dt><dd>{paraYaz(h.toplam)}</dd></div>
        </dl>
        {d.gozetim ? <p>Yıllık gözetim bedeli {paraYaz(d.gozetim)} + KDV&apos;dir. Toplama dahil değildir, gözetimin yapıldığı yıl faturalandırılır.</p> : null}
      </section>

      {SUREC[tur] && <section><h2>Süreç</h2><ol className="surec">{SUREC[tur].map((x, i) => <li key={x}><i>{i + 1}</i>{x}</li>)}</ol></section>}
      {tur === "egitim" && t.kalemler.some((k) => k.konular?.length) && (
        <section>
          <h2>Eğitim programı</h2>
          {t.kalemler.filter((k) => k.konular?.length).map((k, i) => <div key={i} className="program"><b>{k.ad}</b><ul>{k.konular!.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
        </section>
      )}
      {t.odeme && <section><h2>Ödeme koşulu</h2><p className="satirli">{t.odeme}</p></section>}
      {banka.length > 0 && <section style={{ breakInside: "avoid" }}><h2>{BANKA_BASLIGI}</h2><dl className="bilgi">{banka.map(([ad, deger]) => <div key={ad}><dt>{ad}</dt><dd>{deger}</dd></div>)}</dl></section>}
      {sartlar.length > 0 && <section><h2>Şartlar</h2><ol className="sartlar">{sartlar.map((x, i) => <li key={i}>{x}</li>)}</ol></section>}

      <div className="imza">
        <div>
          <span>Teklifi veren</span>
          <b>{ayar.unvan}</b>
          {/* eslint-disable-next-line @next/next/no-img-element -- veritabanından gelen gömülü görsel */}
          {kase && <img src={kaseUrl(kase)} alt="DVN Cert kaşe ve imza" />}
        </div>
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

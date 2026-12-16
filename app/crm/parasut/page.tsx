import Link from "next/link";
import { Building2, CircleAlert, FileText, HandCoins, Link2, Link2Off, ReceiptText, RefreshCw, TriangleAlert, UserPlus } from "lucide-react";
import { dbKurus, KART_TURLERI, kartTuru, paraTam, paraYaz } from "@/lib/crm/hesap";
import { baglantiOku, DONUS_URL, parasutTanimli } from "@/lib/crm/parasut";
import { bagsizKartlar, esitlemeDurumu, eslesmeyenFirmalar, parasutOzeti } from "@/lib/crm/parasut-esitle";
import { benzerlik } from "@/lib/crm/parasut-esleme";
import { oturumGerekli } from "@/lib/crm/yetki";
import { baglantiyiKes, firmaBagla, firmalariMusteriYap, parasutaGit, parasutFirmaSec } from "../parasut-actions";
import Kopyala from "../_Kopyala";
import { Avatar, Bos, Ikon, Kpi } from "../_parcalar";
import Esitle from "./_Esitle";
import EslesmeKaldir from "./_EslesmeKaldir";

const saat = (iso: string) => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "long", timeStyle: "short" }).format(new Date(iso));

function Kurulum() {
  return (
    <section className="crm-kart crm-kart-ic" style={{ maxWidth: 820 }}>
      <h2 className="crm-alt-baslik"><Link2 size={17} /> Kurulum</h2>
      <ol className="crm-kurulum">
        <li><b>Paraşüt DevHub&apos;da API başvurusu yapın.</b> <a className="crm-bag" href="https://devhub.parasut.com/api-basvuru" target="_blank" rel="noreferrer">devhub.parasut.com/api-basvuru</a> sayfasında &quot;Paraşüt Kullanıcısıyım&quot; seçeneğiyle giriş yapın. Temel plan ücretsizdir.</li>
        <li><b>Geri dönüş adresini (redirect URI) aynen şöyle girin.</b> Başvurudan sonra değiştirilemez.<span className="crm-kurulum-adres"><code>{DONUS_URL}</code><Kopyala metin={DONUS_URL} /></span></li>
        <li><b>Paraşüt&apos;te yetkiyi açın.</b> Ayarlar &gt; Kullanıcılar bölümünde hesabı bağlayacak kullanıcının &quot;Uygulama Entegrasyonları&quot; yetkisi &quot;Yetki Var&quot; olmalıdır.</li>
        <li><b>Bilgileri Vercel&apos;e ekleyin.</b> DevHub&apos;daki API Bilgilerim sayfasındaki değerleri <code>PARASUT_CLIENT_ID</code> ve <code>PARASUT_CLIENT_SECRET</code> adıyla kaydedip siteyi yeniden yayınlayın.</li>
      </ol>
      <p className="crm-not">Bu adımlar bitince burada &quot;Paraşüt hesabını bağla&quot; düğmesi çıkar.</p>
    </section>
  );
}

export default async function Parasut() {
  await oturumGerekli();
  const baglanti = parasutTanimli() ? await baglantiOku() : null;
  const [durum, ozet, firmalar, musteriler] = await Promise.all([esitlemeDurumu(), parasutOzeti(), eslesmeyenFirmalar(), bagsizKartlar()]);
  const oneriler = firmalar.map((f) => {
    const aday = musteriler.map((m) => ({ m, b: f.vergiNo && f.vergiNo === m.vergiNo ? 2 : benzerlik(f.ad, m.unvan) })).filter((x) => x.b >= 0.5).sort((a, b) => b.b - a.b)[0];
    return { f, oneri: aday?.m ?? null };
  });
  const onerili = oneriler.filter((x) => x.oneri);
  const yeni = oneriler.filter((x) => !x.oneri);
  const secenekler = musteriler.map((m) => <option key={m.id} value={m.id}>{m.unvan}{m.tip !== "musteri" && ` (${KART_TURLERI[kartTuru(m.tip)].ad})`}</option>);
  const satir = ({ f, oneri }: (typeof oneriler)[number]) => (
    <tr key={f.parasutId}>
      <td>{f.ad}<small>{f.vergiNo ? `Vergi no ${f.vergiNo}` : "Vergi no yok"}</small></td>
      <td className="sayi">{f.adet}</td>
      <td className="sayi">{paraYaz(f.toplam)}<small>Kalan {paraYaz(f.kalan)}</small></td>
      <td>
        <form action={firmaBagla} className="crm-esleme">
          <input type="hidden" name="parasutId" value={f.parasutId} />
          <select name="cariId" required defaultValue={oneri?.id ?? ""} aria-label={`${f.ad} için CRM kartı`} className="crm-girdi"><option value="">Kart seçin</option>{secenekler}</select>
          <button type="submit" className={`crm-btn crm-btn-kucuk ${oneri ? "crm-btn-ana" : ""}`}><Link2 size={14} /> Eşleştir</button>
        </form>
      </td>
      <td>
        <form action={firmalariMusteriYap}>
          <input type="hidden" name="parasutId" value={f.parasutId} />
          <button type="submit" className="crm-btn crm-btn-kucuk"><UserPlus size={14} /> Yeni kart aç</button>
        </form>
      </td>
    </tr>
  );
  const baslik = <thead><tr><th>Paraşüt&apos;teki firma</th><th className="sayi">Fatura</th><th className="sayi">Toplam</th><th>CRM kartı</th><th /></tr></thead>;

  return (
    <>
      <div className="crm-baslik">
        <div><Ikon ikon={RefreshCw} /><div><h1>Paraşüt</h1><p>Kesilen faturalar, PDF&apos;leri ve tahsilatlar Paraşüt&apos;ten alınır. Yeni fatura <Link href="/crm/faturalar" className="crm-bag">Faturalar</Link> sayfasından kesilir.</p></div></div>
        {baglanti?.firma && <div className="crm-dugmeler"><Esitle ilk={!durum.son} /></div>}
      </div>

      {!parasutTanimli() && <Kurulum />}

      {parasutTanimli() && !baglanti && (
        <section className="crm-kart">
          <Bos ikon={Link2}>Paraşüt hesabınız henüz bağlı değil. Düğmeye basınca Paraşüt&apos;ün giriş sayfası açılır; şifrenizi yalnızca orada girersiniz.</Bos>
          <form action={parasutaGit} style={{ textAlign: "center", paddingBottom: 26 }}><button type="submit" className="crm-btn crm-btn-ana"><Link2 size={15} /> Paraşüt hesabını bağla</button></form>
        </section>
      )}

      {baglanti && !baglanti.firma && (
        <form action={parasutFirmaSec} className="crm-kart crm-kart-ic" style={{ maxWidth: 620 }}>
          <h2 className="crm-alt-baslik"><Building2 size={17} /> Faturaları alınacak firma</h2>
          <div className="crm-izgara">
            <label className="crm-tam">Bu kullanıcı birden çok firmaya erişebiliyor<select name="firmaId" required defaultValue="" className="crm-girdi"><option value="">Firma seçin</option>{baglanti.firmalar.map((f) => <option key={f.id} value={f.id}>{f.ad}</option>)}</select></label>
          </div>
          <button type="submit" className="crm-btn crm-btn-ana">Devam et</button>
        </form>
      )}

      {durum.hata && baglanti && <div role="alert" className="crm-mesaj crm-mesaj-hata" style={{ marginBottom: 14 }}><CircleAlert size={18} /><span>{durum.hata}</span></div>}

      {ozet.adet > 0 && (
        <div className="crm-kpi">
          <Kpi ad="Fatura" deger={ozet.adet} alt={paraTam(dbKurus(ozet.toplam))} ikon={ReceiptText} renk="teal" />
          <Kpi ad="Tahsil edilecek" deger={paraTam(dbKurus(ozet.kalan))} alt={`Vadesi geçen ${paraTam(dbKurus(ozet.geciken))}`} ikon={HandCoins} renk="turuncu" />
          <Kpi ad="Alınan fatura PDF'i" deger={ozet.pdf} alt={ozet.taslak ? `${ozet.taslak} fatura resmileşmemiş, PDF'i yok` : "Tüm faturalar resmileşmiş"} ikon={FileText} renk="mavi" />
        </div>
      )}
      {durum.iade > 0 && <p className="crm-talep-uyari"><TriangleAlert size={16} /> Paraşüt&apos;te {durum.iade} iade faturası var. İadeler cariye işlenmez; ilgili müşterinin bakiyesini kontrol edin.</p>}

      {onerili.length > 0 && (
        <section className="crm-kart">
          <div className="crm-kart-ust"><h2>Onayınızı bekleyen eşleşmeler<small>{onerili.length}</small></h2></div>
          <p className="crm-not" style={{ margin: "12px 18px" }}>Ünvanı CRM&apos;deki bir karta benziyor. Doğruysa eşleştirin, değilse yeni kart açın.</p>
          <div className="crm-tablo-kap"><table className="crm-tablo">{baslik}<tbody>{onerili.map(satir)}</tbody></table></div>
        </section>
      )}

      {yeni.length > 0 && (
        <section className="crm-kart">
          <div className="crm-kart-ust">
            <h2>CRM&apos;de kartı olmayan firmalar<small>{yeni.length}</small></h2>
            <form action={firmalariMusteriYap}>
              {yeni.map(({ f }) => <input key={f.parasutId} type="hidden" name="parasutId" value={f.parasutId} />)}
              <button type="submit" className="crm-btn crm-btn-kucuk crm-btn-ana"><UserPlus size={14} /> Tümünü müşteri olarak ekle</button>
            </form>
          </div>
          <div className="crm-tablo-kap"><table className="crm-tablo">{baslik}<tbody>{yeni.map(satir)}</tbody></table></div>
        </section>
      )}

      {ozet.bagli.length > 0 && (
        <section className="crm-kart">
          <div className="crm-kart-ust"><h2>Eşleşen kartlar<small>{ozet.bagli.length}</small></h2></div>
          <div className="crm-tablo-kap">
            <table className="crm-tablo">
              <thead><tr><th>Kart</th><th className="sayi">Fatura</th><th className="sayi">PDF</th><th className="sayi">Toplam</th><th className="sayi">Kalan</th><th /></tr></thead>
              <tbody>
                {ozet.bagli.map((m) => (
                  <tr key={m.id}>
                    <td><div className="crm-firma-ad"><Avatar ad={m.unvan} id={m.id} /><div><Link href={`/crm/cariler/${m.id}?sekme=faturalar`} className="crm-bag">{m.unvan}</Link>{m.tip !== "musteri" && <small>{KART_TURLERI[kartTuru(m.tip)].ad}</small>}{m.parasutAd !== m.unvan && <small>Paraşüt&apos;te: {m.parasutAd}</small>}</div></div></td>
                    <td className="sayi">{m.adet}</td>
                    <td className="sayi">{m.pdf}</td>
                    <td className="sayi">{paraYaz(dbKurus(m.toplam))}</td>
                    <td className="sayi">{paraYaz(dbKurus(m.kalan))}</td>
                    <td><EslesmeKaldir id={m.id} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {baglanti?.firma && (
        <section className="crm-kart crm-kart-ic crm-parasut-alt">
          <span><b>{baglanti.firma.ad}</b>{durum.son ? `Son eşitleme: ${saat(durum.son)}. Her sabah kendiliğinden yenilenir.` : "Henüz fatura alınmadı. \"Faturaları getir\" düğmesine basın."}</span>
          <form action={baglantiyiKes}><button type="submit" className="crm-btn crm-btn-kucuk"><Link2Off size={14} /> Bağlantıyı kaldır</button></form>
        </section>
      )}
    </>
  );
}

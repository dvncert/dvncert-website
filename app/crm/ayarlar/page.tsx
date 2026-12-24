import { AlarmClock, Award, CalendarClock, FilePenLine, Landmark, Pencil, Radar, ReceiptText, Settings2, SlidersHorizontal, Stamp, type LucideIcon, Users, Wallet } from "lucide-react";
import { adayAyarlari } from "@/lib/crm/aday";
import { crmAyarlari, waSablonu, yaziSablonu } from "@/lib/crm/ayarlar";
import { bankaSatirlari, ibanYaz } from "@/lib/crm/banka";
import { kaseImza, kaseUrl } from "@/lib/crm/kase";
import { WA_YAZILAR, type WaKodu } from "@/lib/crm/whatsapp";
import { type Kim, KIMLER, type YaziKodu, YAZILAR, yaziTanimi } from "@/lib/crm/yazilar";
import { oturumGerekli } from "@/lib/crm/yetki";
import { kullanicilar } from "@/lib/sifre";
import { adayAyarKaydet } from "../aday-actions";
import { ayarlariKaydet, kaseKaydet, kullaniciEkle, kullaniciSil } from "../actions";
import { Ikon } from "../_parcalar";
import Pencere, { FormKoru } from "../_Pencere";
import Sil from "../_Sil";
import { WhatsAppYazisi } from "../_WhatsApp";
import YaziFormu from "../_YaziFormu";

type Modul = { kod: string; ad: string; alt: string; ikon: LucideIcon; renk: React.ComponentProps<typeof Ikon>["renk"]; mailler: YaziKodu[]; whatsapp?: WaKodu[] };
/** Her kart bir modülün ayarlarını ve o modülden giden mailleri toplar. */
const MODULLER: Modul[] = [
  { kod: "genel", ad: "Genel ayarlar", alt: "Bildirim ve test adresleri", ikon: SlidersHorizontal, renk: "mavi", mailler: ["ulasmadi"] },
  { kod: "banka", ad: "Ödeme bilgileri", alt: "Teklif, fatura, ödeme hatırlatma ve gözetim maillerinde görünür", ikon: Landmark, renk: "yesil", mailler: [] },
  { kod: "aday", ad: "Firma araştırma ayarları", alt: "Günlük araştırma, rapor ve tanıtım yazısı", ikon: Radar, renk: "teal", mailler: ["aday", "adayRapor"] },
  { kod: "teklif", ad: "Teklif ayarları", alt: "Teklif gönderimi ve yanıtları", ikon: FilePenLine, renk: "turuncu", mailler: ["teklif", "teklifHatirlatma", "teklifYanit", "teklifEvrak", "teklifSure"], whatsapp: ["teklif", "teklifHatirlatma"] },
  { kod: "gozetim", ad: "Gözetim ayarları", alt: "Yıllık gözetim ve belge yenileme", ikon: CalendarClock, renk: "teal", mailler: ["gozetim", "yenileme", "sertifikaSure", "iptal", "gozetimOzet"], whatsapp: ["gozetim", "yenileme"] },
  { kod: "sertifika", ad: "Sertifika ve tedarikçi ayarları", alt: "Belge basımı ve sertifika gönderimi", ikon: Award, renk: "yesil", mailler: ["basim", "sertifika"] },
  { kod: "fatura", ad: "Fatura ayarları", alt: "Fatura gönderimi ve muhasebe", ikon: ReceiptText, renk: "mor", mailler: ["fatura", "faturaKes"], whatsapp: ["fatura"] },
  { kod: "odeme", ad: "Ödeme hatırlatma ayarları", alt: "Vadesi geçmiş faturalar için hatırlatma ve ihtar", ikon: AlarmClock, renk: "turuncu", mailler: ["odeme", "ihtar", "odemeOzet"], whatsapp: ["odeme"] },
  { kod: "cari", ad: "Cari hesap ayarları", alt: "Ekstre ve mutabakat", ikon: Wallet, renk: "teal", mailler: ["ekstre", "mutabakatYanit"] },
];

export default async function Ayarlar() {
  const ben = await oturumGerekli();
  const [a, aday, kase, kisiler, yazilar, mesajlar] = await Promise.all([
    crmAyarlari(),
    adayAyarlari(),
    kaseImza(),
    kullanicilar(),
    Promise.all((Object.keys(YAZILAR) as YaziKodu[]).map(async (kod) => [kod, await yaziSablonu(kod)] as const)).then((l) => new Map(l)),
    Promise.all((Object.keys(WA_YAZILAR) as WaKodu[]).map(async (kod) => [kod, await waSablonu(kod)] as const)).then((l) => new Map(l)),
  ]);
  const alici = (kim: Kim) => (kim === "ekip" ? a.ekipEposta : kim === "muhasebe" ? a.muhasebeEposta : KIMLER[kim][1]);
  const eposta = (ad: "ekipEposta" | "muhasebeEposta" | "denemeEposta", etiket: string) => (
    <label className="crm-tam">{etiket}<input type="email" name={ad} required defaultValue={a[ad]} className="crm-girdi" /></label>
  );
  const alanlar: Record<string, React.ReactNode> = {
    genel: <>{eposta("ekipEposta", "Bildirimlerin size geleceği e-posta")}{eposta("denemeEposta", "Test maillerinin gideceği e-posta")}</>,
    banka: (
      <>
        <label className="crm-tam">Ticari ünvan<input name="unvan" required maxLength={200} defaultValue={a.unvan} className="crm-girdi" /></label>
        <label className="crm-tam">Banka (isteğe bağlı)<input name="banka" maxLength={120} defaultValue={a.banka} className="crm-girdi" /></label>
        <label className="crm-tam">IBAN<input name="iban" maxLength={40} placeholder="TR" autoComplete="off" defaultValue={ibanYaz(a.iban)} className="crm-girdi" /></label>
        {!a.iban && <p className="crm-not crm-tam" style={{ margin: 0 }}>IBAN girilene kadar bu bölüm maillerde ve tekliflerde görünmez.</p>}
      </>
    ),
    aday: (
      <>
        <label className="crm-onay crm-tam"><input type="checkbox" name="acik" value="1" defaultChecked={aday.acik} /> Her gün araştırma yap ve rapor gönder</label>
        <label className="crm-tam">Araştırma yöntemi<select name="yontem" defaultValue={aday.yontem} className="crm-girdi"><option value="tarama">Ücretsiz tarama</option><option value="ajan">Claude ile araştırma (ücretli, bakiye bitince ücretsiz taramaya geçer)</option></select></label>
        <label>Günlük firma sayısı<input type="number" name="gunluk" required min={1} max={500} defaultValue={aday.gunluk} className="crm-girdi" /></label>
        <label>Claude için günlük maliyet sınırı ($)<input type="number" name="sinir" required min={1} max={100} defaultValue={aday.sinir} className="crm-girdi" /></label>
        <label className="crm-tam">Sektörler (her satıra bir tane, sırayla araştırılır)<textarea name="sektorler" required rows={6} defaultValue={aday.sektorler.join("\n")} className="crm-girdi" /></label>
        <label className="crm-tam">İller<textarea name="iller" required rows={3} defaultValue={aday.iller.join(", ")} className="crm-girdi" /></label>
        <p className="crm-not crm-tam" style={{ margin: 0 }}>Sınıra ulaşıldığında yeni araştırma başlatılmaz; başlamış olanlar tamamlandığı için tutar bir miktar aşılabilir.</p>
      </>
    ),
    fatura: eposta("muhasebeEposta", "Muhasebe e-postası"),
  };
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={Settings2} /><div><h1>Ayarlar</h1><p>Her modülün ayarları ve gönderdiği mailler kendi kartında</p></div></div></div>
      <div className="crm-ayarlar">
        {MODULLER.map((m) => (
          <section key={m.kod} id={m.kod} className="crm-kart" aria-label={m.ad}>
            <header className="crm-ayar-ust"><Ikon ikon={m.ikon} renk={m.renk} /><h2>{m.ad}<small>{m.alt}</small></h2></header>
            {alanlar[m.kod] && (
              <FormKoru anahtar={`ayar:${m.kod}`}><form action={m.kod === "aday" ? adayAyarKaydet : ayarlariKaydet} className="crm-ayar-form">
                <input type="hidden" name="kart" value={m.kod} />
                <div className="crm-izgara" style={{ marginTop: 0 }}>{alanlar[m.kod]}</div>
                <button type="submit" className="crm-btn crm-btn-ana">Kaydet</button>
              </form></FormKoru>
            )}
            {m.mailler.length > 0 && <h3 className="crm-mail-grup">Mailler</h3>}
            {m.mailler.map((kod) => {
              const t = yaziTanimi(kod), y = yazilar.get(kod)!;
              return (
                <div key={kod} className="crm-olay">
                  <div><b>{t.ad}{y.degisti && <em>Metni değiştirildi</em>}</b><small>{KIMLER[t.kime][0]} · {t.zaman}</small></div>
                  <Pencere baslik={t.ad} kimlik={kod} sinif="crm-btn crm-btn-kucuk" dugme={<><Pencil size={14} /> Gör ve düzenle</>}>
                    <YaziFormu key={`${y.konu}\n${y.metin}`} kod={kod} yazi={{ konu: y.konu, metin: y.metin }} degisti={y.degisti} kime={alici(t.kime)} denemeAdresi={a.denemeEposta} banka={bankaSatirlari(a)} />
                  </Pencere>
                </div>
              );
            })}
            {m.whatsapp && <h3 className="crm-mail-grup">WhatsApp mesajları</h3>}
            {m.whatsapp?.map((kod) => {
              const t = WA_YAZILAR[kod], y = mesajlar.get(kod)!;
              return (
                <div key={kod} className="crm-olay">
                  <div><b>{t.ad}{y.degisti && <em>Metni değiştirildi</em>}</b><small>{t.zaman}</small></div>
                  <Pencere baslik={`WhatsApp: ${t.ad}`} kimlik={kod} sinif="crm-btn crm-btn-kucuk" dugme={<><Pencil size={14} /> Mesajı düzenle</>}>
                    <WhatsAppYazisi key={y.metin} kod={kod} metin={y.metin} degisti={y.degisti} />
                  </Pencere>
                </div>
              );
            })}
          </section>
        ))}
        <section className="crm-kart" aria-label="Kullanıcılar">
          <header className="crm-ayar-ust"><Ikon ikon={Users} renk="mavi" /><h2>Kullanıcılar<small>CRM&apos;e ve site yönetim paneline giriş yapabilenler</small></h2></header>
          {kisiler.map((k) => (
            <div key={k.id} className="crm-olay">
              <div><b>{k.ad || k.email}{!k.sifreli && <em>Şifresini henüz belirlemedi</em>}</b><small>{k.ad ? k.email : ""}{k.email === ben.email && " · Siz"}</small></div>
              {k.email !== ben.email && <Sil id={k.id} action={kullaniciSil} />}
            </div>
          ))}
          <FormKoru anahtar="ayar:kullanici"><form action={kullaniciEkle} className="crm-ayar-form">
            <div className="crm-izgara" style={{ marginTop: 0 }}>
              <label>Ad soyad<input name="ad" required maxLength={120} autoComplete="off" className="crm-girdi" /></label>
              <label>E-posta<input type="email" name="email" required maxLength={255} autoComplete="off" className="crm-girdi" /></label>
              <p className="crm-not crm-tam" style={{ margin: 0 }}>Eklenen kişi, giriş sayfasındaki &quot;Şifremi unuttum&quot; bağlantısıyla şifresini kendisi belirler. Her kullanıcı tüm modüllere erişir.</p>
            </div>
            <button type="submit" className="crm-btn crm-btn-ana">Kullanıcı ekle</button>
          </form></FormKoru>
        </section>
        <section className="crm-kart" aria-label="Kaşe ve imza">
          <header className="crm-ayar-ust"><Ikon ikon={Stamp} renk="mavi" /><h2>Kaşe ve imza<small>Tekliflerde ve cari ekstre PDF&apos;inde görünür</small></h2></header>
          <form action={kaseKaydet} className="crm-ayar-form">
            {/* eslint-disable-next-line @next/next/no-img-element -- veritabanından gelen gömülü görsel */}
            {kase && <img src={kaseUrl(kase)} alt="Kayıtlı kaşe ve imza" className="crm-kase" />}
            <div className="crm-izgara" style={{ marginTop: kase ? 12 : 0 }}>
              <label className="crm-tam">{kase ? "Yeni görsel" : "Görsel"} (şeffaf arka planlı PNG)<input type="file" name="kase" accept="image/png" required className="crm-girdi" /></label>
            </div>
            <div className="crm-dugmeler">
              <button type="submit" className="crm-btn crm-btn-ana">Kaydet</button>
              {kase && <button type="submit" name="kaldir" value="1" formNoValidate className="crm-btn crm-btn-tehlike">Kaldır</button>}
            </div>
          </form>
        </section>
      </div>
    </>
  );
}

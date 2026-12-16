import { AlarmClock, Award, CalendarClock, FilePenLine, Landmark, Pencil, ReceiptText, Settings2, SlidersHorizontal, Stamp, type LucideIcon, Wallet } from "lucide-react";
import { crmAyarlari, yaziSablonu } from "@/lib/crm/ayarlar";
import { bankaSatirlari, ibanYaz } from "@/lib/crm/banka";
import { kaseImza, kaseUrl } from "@/lib/crm/kase";
import { type Kim, KIMLER, type YaziKodu, YAZILAR, yaziTanimi } from "@/lib/crm/yazilar";
import { oturumGerekli } from "@/lib/crm/yetki";
import { ayarlariKaydet, kaseKaydet } from "../actions";
import { Ikon } from "../_parcalar";
import Pencere, { FormKoru } from "../_Pencere";
import YaziFormu from "../_YaziFormu";

type Modul = { kod: string; ad: string; alt: string; ikon: LucideIcon; renk: React.ComponentProps<typeof Ikon>["renk"]; mailler: YaziKodu[] };
/** Her kart bir modülün ayarlarını ve o modülden giden mailleri toplar. */
const MODULLER: Modul[] = [
  { kod: "genel", ad: "Genel ayarlar", alt: "Bildirim ve test adresleri", ikon: SlidersHorizontal, renk: "mavi", mailler: ["ulasmadi"] },
  { kod: "banka", ad: "Ödeme bilgileri", alt: "Teklif, fatura, ödeme hatırlatma ve gözetim maillerinde görünür", ikon: Landmark, renk: "yesil", mailler: [] },
  { kod: "teklif", ad: "Teklif ayarları", alt: "Teklif gönderimi ve yanıtları", ikon: FilePenLine, renk: "turuncu", mailler: ["teklif", "teklifHatirlatma", "teklifYanit", "teklifEvrak", "teklifSure"] },
  { kod: "gozetim", ad: "Gözetim ayarları", alt: "Yıllık gözetim ve belge yenileme", ikon: CalendarClock, renk: "teal", mailler: ["gozetim", "yenileme", "gozetimOzet", "gozetimYanit"] },
  { kod: "sertifika", ad: "Sertifika ve tedarikçi ayarları", alt: "Belge basımı ve sertifika gönderimi", ikon: Award, renk: "yesil", mailler: ["basim", "sertifika"] },
  { kod: "fatura", ad: "Fatura ayarları", alt: "Fatura gönderimi ve muhasebe", ikon: ReceiptText, renk: "mor", mailler: ["fatura", "faturaKes"] },
  { kod: "odeme", ad: "Ödeme hatırlatma ayarları", alt: "Vadesi geçmiş faturalar", ikon: AlarmClock, renk: "turuncu", mailler: ["odeme", "odemeOzet"] },
  { kod: "cari", ad: "Cari hesap ayarları", alt: "Ekstre ve mutabakat", ikon: Wallet, renk: "teal", mailler: ["ekstre", "mutabakatYanit"] },
];

export default async function Ayarlar() {
  await oturumGerekli();
  const [a, kase, yazilar] = await Promise.all([
    crmAyarlari(),
    kaseImza(),
    Promise.all((Object.keys(YAZILAR) as YaziKodu[]).map(async (kod) => [kod, await yaziSablonu(kod)] as const)).then((l) => new Map(l)),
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
    fatura: eposta("muhasebeEposta", "Muhasebe e-postası"),
    gozetim: (
      <label className="crm-tam crm-onay">
        <input type="checkbox" className="crm-anahtar" name="otomatikGonderim" defaultChecked={a.otomatikGonderim} /> Gözetim bildirimini müşteriye ya da danışmanına otomatik gönder
      </label>
    ),
  };
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={Settings2} /><div><h1>Ayarlar</h1><p>Her modülün ayarları ve gönderdiği mailler kendi kartında</p></div></div></div>
      <div className="crm-ayarlar">
        {MODULLER.map((m) => (
          <section key={m.kod} className="crm-kart" aria-label={m.ad}>
            <header className="crm-ayar-ust"><Ikon ikon={m.ikon} renk={m.renk} /><h2>{m.ad}<small>{m.alt}</small></h2></header>
            {alanlar[m.kod] && (
              <FormKoru anahtar={`ayar:${m.kod}`}><form action={ayarlariKaydet} className="crm-ayar-form">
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
          </section>
        ))}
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

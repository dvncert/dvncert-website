import type { Metadata } from "next";
import { CalendarX, CircleCheck, Clock, Download, Send, ThumbsDown, TriangleAlert } from "lucide-react";
import { gerekenler, mevcutBilgi } from "@/lib/crm/kurulus";
import { tarihYaz } from "@/lib/crm/hesap";
import { teklifDurumu } from "@/lib/crm/teklif";
import { belgeGosterimi } from "@/lib/crm/gozetim-deneme";
import { evrakiHicYok, karttakiEvraklar, teklifEvraklari } from "@/lib/crm/teklif-veri";
import { siteConfig } from "@/lib/site-config";
import MusteriEvraklari from "../crm/_MusteriEvraklari";
import { Bos } from "../crm/_parcalar";
import TeklifBelgesi from "../crm/_TeklifBelgesi";
import Yazdir from "../crm/_Yazdir";
import { inter } from "../crm/_yazi";
import YanitFormu from "./YanitFormu";
import { evraklariIlet } from "./actions";
import "../crm/crm.css";

export async function generateMetadata(): Promise<Metadata> {
  const k = await belgeGosterimi();
  return { title: k?.t.tur === "gozetim" ? "Gözetim Bildirimi" : k && k.t.durum !== "taslak" ? `${k.t.no} DVN Cert teklifi` : "Teklif", robots: { index: false, follow: false } };
}

const HATA: Record<string, string> = {
  bilgi: "Değişen alanı güncelleyin veya değişiklik seçimini kaldırın.",
  eksik: "İşleme başlayabilmemiz için eksik evraklarınızı yükleyin.",
  ad: "Yanıtınızı kaydedebilmemiz için adınızı, soyadınızı ve görevinizi yazın.",
  degisti: "Yanıtınız kaydedilmedi: teklif bu sırada güncellenmiş ya da süresi dolmuş. Lütfen güncel halini inceleyin.",
};

export default async function TeklifOnay({ searchParams }: { searchParams: Promise<{ hata?: string; m?: string }> }) {
  const k = await belgeGosterimi();
  const iletisim = `${siteConfig.telefonGorunen} numarasından bize ulaşabilirsiniz.`;
  if (!k || (!k.deneme && k.t.durum === "taslak")) {
    return (
      <div className={`crm-kap ${inter.className}`}><main className="crm-dis"><section className="crm-kart">
        <Bos ikon={k ? Clock : TriangleAlert}>
          <h1 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 6px" }}>{k ? k.t.tur === "gozetim" ? "Gözetim bildiriminiz güncelleniyor" : "Teklifiniz güncelleniyor" : "Bağlantı açılamadı"}</h1>
          {k ? k.t.tur === "gozetim" ? "Güncel gözetim bildiriminiz hazır olduğunda size iletilecektir." : "Güncel teklif hazır olduğunda size yeniden iletilecektir." : `Lütfen size iletilen bağlantıya yeniden tıklayın. Sorun sürerse ${iletisim}`}
        </Bos>
      </section></main></div>
    );
  }
  const { t, musteri } = k;
  const durum = k.deneme ? "gonderildi" : teklifDurumu(t);
  const { hata: hataKodu, m } = await searchParams;
  const hata = t.tur === "gozetim" && hataKodu === "degisti" ? "Gözetim bildirimi güncellendi veya yanıt süresi doldu. Lütfen güncel bildirimi inceleyin." : HATA[hataKodu ?? ""];
  const bekliyor = t.durum === "evrak";
  const evraklar = bekliyor || t.durum === "onaylandi" ? await teklifEvraklari(t.id, musteri.id) : [];
  const yuklenen = evraklar.filter((e) => e.teklifId === t.id);
  const [evrakYok, kartta] = await Promise.all([evrakiHicYok(t), karttakiEvraklar(t)]);
  const kayitli = new Set([...kartta, ...evraklar.map((e) => e.tur)]);
  // Kartta güncel kaydı olan evrak istenmez; ekip güncel belge istediyse (kontrolNotu) hepsi yüklenebilir.
  const gerekli = gerekenler(t.tur === "gozetim", t.detay.teyit, evrakYok).filter(([tur]) => t.detay.kontrolNotu || !kartta.has(tur) || evraklar.some((e) => e.tur === tur));
  const eksik = gerekli.filter(([tur]) => !kayitli.has(tur));
  const iletilecek = yuklenen.some((e) => !t.evrakBildirimi || e.olusturulma > t.evrakBildirimi);
  return (
    <div className={`crm-kap ${inter.className}`}><main className="crm-dis">
      {k.deneme && <p className="crm-mesaj crm-yazdirma">Test önizlemesi · Onay ve ret işlemleri kaydedilmez. Bu bağlantı 24 saat geçerlidir.</p>}
      <div className="crm-yazdirma crm-dugmeler" style={{ justifyContent: "flex-end", marginBottom: 12 }}><a href="/teklif-onay/pdf" download className="crm-btn"><Download size={15} /> PDF indir</a><Yazdir /></div>
      {hata && <p role="alert" className="crm-mesaj crm-mesaj-hata crm-yazdirma" style={{ margin: "0 0 12px" }}><TriangleAlert size={18} /> {hata}</p>}
      {t.durum === "inceleme" && <p className="crm-mesaj">Evraklarınız bize ulaştı. Ekibimiz unvan ve adres bilgilerinizi kontrol ediyor.</p>}
      {t.durum === "onaylandi" && !gerekli.length && <p className="crm-mesaj">{t.tur === "gozetim" ? "Gözetim onayınız alındı." : "Onayınız alındı. Resmî evraklarınız kayıtlarımızda mevcut, yeniden yüklemeniz gerekmez."} Teşekkür ederiz.</p>}
      {bekliyor && !gerekli.length && <p className="crm-mesaj">Onayınız alındı. Resmî evraklarınız tamam, ekibimiz bilgilerinizi kontrol ediyor.</p>}
      {(bekliyor || t.durum === "onaylandi") && gerekli.length > 0 && (
        <div className="crm-yazdirma">
          <p className="crm-mesaj" style={{ margin: "0 0 12px" }}><CircleCheck size={20} /> {bekliyor ? "Yanıtınız kaydedildi. Lütfen aşağıdaki bilgileri doğrulayan güncel evrakları yükleyin." : m === "evrak" ? "Evraklarınız bize ulaştı. Teşekkür ederiz." : evrakYok && eksik.length ? "Gözetim onayınız alındı. Lütfen aşağıdaki resmî evraklarınızı yükleyip iletin." : "Onayınız alındı. Gerekirse ek evrak yükleyebilirsiniz."}</p>
          <section className="crm-kart">
            <div className="crm-kart-ust"><h2 style={{ fontSize: 16 }}>Resmî evraklarınız · {gerekli.length - eksik.length}/{gerekli.length}</h2></div>
            <div className="crm-kart-ic">
              {t.detay.kontrolNotu && bekliyor && <p className="crm-not">{t.detay.kontrolNotu}</p>}
              {t.detay.teyit && <p style={{ whiteSpace: "pre-line" }}>{t.detay.teyit.sonra.unvan}<br />Merkez — {t.detay.teyit.sonra.merkez || "—"}<br />Belgelendirilecek adresler — {t.detay.teyit.sonra.adresler || "—"}</p>}
              <MusteriEvraklari gerekli={gerekli} yuklenen={yuklenen} teklifId={t.id} />
              {(bekliyor || evrakYok) && eksik.length > 0 && <p className="crm-not">Beklenen evraklar — {eksik.map(([, ad]) => ad).join(", ")}</p>}
              {(bekliyor || iletilecek) && (
                <form action={evraklariIlet} className="crm-dugmeler" style={{ marginTop: 14 }}>
                  <input type="hidden" name="id" value={t.id} />
                  <button disabled={bekliyor && (eksik.length > 0 || (!!t.detay.kontrolNotu && !iletilecek))} className="crm-btn crm-btn-ana" style={{ padding: "12px 22px", fontSize: 14 }}><Send size={16} /> {bekliyor ? "Evraklarımı ilet ve süreci başlat" : evrakYok ? "Evraklarımı ilet" : "Ek evraklarımı ilet"}</button>
                </form>
              )}
              <p className="crm-not">Aynı bağlantıdan daha sonra devam edebilirsiniz.{kartta.size > 0 ? " Güncel hali kayıtlarımızda bulunan evraklar yeniden istenmez." : !evrakYok && " Önceki dönemlerde ilettiğiniz belgeler bu başvuruya aktarılmaz."}</p>
            </div>
          </section>
        </div>
      )}
      <TeklifBelgesi dis t={t} musteri={musteri} />
      <div className="crm-yazdirma" style={{ marginTop: 16 }}>
        {durum === "gonderildi" && (
          <YanitFormu deneme={k.deneme} bilgi={mevcutBilgi(musteri, t.detay)} id={t.id} revizyon={t.revizyon} gozetim={t.tur === "gozetim"} evrakTamam={t.tur === "gozetim" || !gerekli.length} istenen={evrakYok ? gerekli.map(([, ad]) => ad) : []} />
        )}
        {durum === "suredoldu" && <section className="crm-kart"><Bos ikon={CalendarX}>{t.tur === "gozetim" ? "Gözetim bildiriminin yanıt süresi" : "Teklifin yanıt süresi"} {tarihYaz(t.gecerlilik)} tarihinde doldu. Yeni bir bağlantı için {iletisim}</Bos></section>}
        {durum === "reddedildi" && <section className="crm-kart"><Bos ikon={ThumbsDown}>Yanıtınızı aldık. Zaman ayırdığınız için teşekkür ederiz. Kararınız değişirse {iletisim}</Bos></section>}
      </div>
    </main></div>
  );
}

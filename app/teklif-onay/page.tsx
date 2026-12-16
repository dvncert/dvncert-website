import type { Metadata } from "next";
import { CalendarX, CircleCheck, Clock, Download, Send, ThumbsDown, ThumbsUp, TriangleAlert } from "lucide-react";
import { tarihYaz } from "@/lib/crm/hesap";
import { teklifDurumu } from "@/lib/crm/teklif";
import { cerezTeklifi, teklifEvraklari } from "@/lib/crm/teklif-veri";
import { siteConfig } from "@/lib/site-config";
import MusteriEvraklari from "../crm/_MusteriEvraklari";
import { Bos } from "../crm/_parcalar";
import TeklifBelgesi from "../crm/_TeklifBelgesi";
import Yazdir from "../crm/_Yazdir";
import { inter } from "../crm/_yazi";
import { evraklariIlet, teklifYanitla } from "./actions";
import "../crm/crm.css";

export async function generateMetadata(): Promise<Metadata> {
  const k = await cerezTeklifi();
  return { title: k && k.t.durum !== "taslak" ? `${k.t.no} DVN Cert teklifi` : "Teklif", robots: { index: false, follow: false } };
}

const HATA: Record<string, string> = {
  ad: "Yanıtınızı kaydedebilmemiz için adınızı, soyadınızı ve görevinizi yazın.",
  degisti: "Yanıtınız kaydedilmedi: teklif bu sırada güncellenmiş ya da süresi dolmuş. Lütfen güncel halini inceleyin.",
};

export default async function TeklifOnay({ searchParams }: { searchParams: Promise<{ hata?: string; m?: string }> }) {
  const k = await cerezTeklifi();
  const iletisim = `${siteConfig.telefonGorunen} numarasından bize ulaşabilirsiniz.`;
  if (!k || k.t.durum === "taslak") {
    return (
      <div className={`crm-kap ${inter.className}`}><main className="crm-dis"><section className="crm-kart">
        <Bos ikon={k ? Clock : TriangleAlert}>
          <h1 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 6px" }}>{k ? "Teklifiniz güncelleniyor" : "Bağlantı açılamadı"}</h1>
          {k ? "Güncel teklif hazır olduğunda size yeniden iletilecektir." : `Lütfen size iletilen bağlantıya yeniden tıklayın. Sorun sürerse ${iletisim}`}
        </Bos>
      </section></main></div>
    );
  }
  const { t, musteri } = k;
  const durum = teklifDurumu(t);
  const { hata: hataKodu, m } = await searchParams;
  const hata = HATA[hataKodu ?? ""];
  // Müşteri yalnızca bu bağlantıdan yüklediği dosyaları görür; kartta bulunan türler "daha önce alındı" yazar.
  const evraklar = t.durum === "onaylandi" ? await teklifEvraklari(t.id, musteri.id) : [];
  const yuklenen = evraklar.filter((e) => e.teklifId === t.id);
  const kayitli = new Set(evraklar.map((e) => e.tur));
  const iletilecek = yuklenen.some((e) => !t.evrakBildirimi || e.olusturulma > t.evrakBildirimi);
  return (
    <div className={`crm-kap ${inter.className}`}><main className="crm-dis">
      <div className="crm-yazdirma crm-dugmeler" style={{ justifyContent: "flex-end", marginBottom: 12 }}><a href="/teklif-onay/pdf" download className="crm-btn"><Download size={15} /> PDF indir</a><Yazdir /></div>
      {hata && <p role="alert" className="crm-mesaj crm-mesaj-hata crm-yazdirma" style={{ margin: "0 0 12px" }}><TriangleAlert size={18} /> {hata}</p>}
      {t.durum === "onaylandi" && (
        <div className="crm-yazdirma">
          <p className="crm-mesaj" style={{ margin: "0 0 12px" }}><CircleCheck size={20} /> {m === "evrak" ? "Evraklarınız bize ulaştı. İnceleyip sizinle iletişime geçeceğiz." : "Onayınız alındı. Sürecinizi başlatabilmemiz için resmi evraklarınızı yükleyebilirsiniz."}</p>
          <section className="crm-kart">
            <div className="crm-kart-ust"><h2 style={{ fontSize: 16 }}>Resmi evraklarınız</h2></div>
            <div className="crm-kart-ic">
              <MusteriEvraklari yuklenen={yuklenen} kayitli={kayitli} />
              {iletilecek && (
                <form action={evraklariIlet} className="crm-dugmeler" style={{ marginTop: 14 }}>
                  <button className="crm-btn crm-btn-ana" style={{ padding: "12px 22px", fontSize: 14 }}><Send size={16} /> Evraklarımı ilet</button>
                </form>
              )}
              <p className="crm-not">Eksik evraklarınızı daha sonra, size gönderilen aynı bağlantıdan yükleyebilirsiniz.</p>
            </div>
          </section>
        </div>
      )}
      <TeklifBelgesi t={t} musteri={musteri} />
      <div className="crm-yazdirma" style={{ marginTop: 16 }}>
        {durum === "gonderildi" && (
          <form action={teklifYanitla} className="crm-kart">
            <input type="hidden" name="revizyon" value={t.revizyon} />
            <div className="crm-kart-ust"><h2 style={{ fontSize: 16 }}>{t.tur === "gozetim" ? "Gözetimin bu teklifle yapılmasını onaylıyor musunuz?" : "Teklifi onaylıyor musunuz?"}</h2></div>
            <div className="crm-kart-ic">
              <div className="crm-izgara">
                <label>Adınız soyadınız<input name="adSoyad" required maxLength={160} autoComplete="name" className="crm-girdi" /></label>
                <label>Göreviniz<input name="gorev" required maxLength={160} autoComplete="organization-title" className="crm-girdi" /></label>
                <label className="crm-tam">Notunuz (isteğe bağlı)<textarea name="not" rows={3} maxLength={1000} className="crm-girdi" /></label>
              </div>
              <div className="crm-dugmeler">
                <button name="yanit" value="onay" className="crm-btn crm-btn-ana" style={{ padding: "12px 22px", fontSize: 14 }}><ThumbsUp size={17} /> Teklifi onaylıyorum</button>
                <button name="yanit" value="red" className="crm-btn" style={{ padding: "12px 22px", fontSize: 14 }}><ThumbsDown size={17} /> Onaylamıyorum</button>
              </div>
            </div>
          </form>
        )}
        {durum === "suredoldu" && <section className="crm-kart"><Bos ikon={CalendarX}>Bu teklifin süresi {tarihYaz(t.gecerlilik)} tarihinde doldu. Güncel teklif için {iletisim}</Bos></section>}
        {durum === "reddedildi" && <section className="crm-kart"><Bos ikon={ThumbsDown}>Yanıtınız alındı: onaylanmadı. Kararınız değişirse {iletisim}</Bos></section>}
      </div>
    </main></div>
  );
}

import Link from "next/link";
import { Ban, Building2, CircleOff, Coins, ExternalLink, Hourglass, KeyRound, Lightbulb, Mail, MapPin, Package, Phone, Radar, Send, ThumbsUp, UserPlus, type LucideIcon } from "lucide-react";
import { type Aday, adayAyarlari, adaylar, adayOzeti, adaySablonu, adayYazisi, ajanHazir, belgeAdi, SAYFA_BOYU, type Sekme } from "@/lib/crm/aday";
import { tarihYaz } from "@/lib/crm/hesap";
import type { Yazi } from "@/lib/crm/yazilar";
import { oturumGerekli } from "@/lib/crm/yetki";
import { adayArastir, adayDurum, adayMusteri } from "../aday-actions";
import AdayYaz from "../_AdayYaz";
import Gonder from "../_Gonder";
import { Avatar, Bilgiler, Bos, Ikon, Kpi, Sekmeler } from "../_parcalar";
import Pencere from "../_Pencere";

/** "Şimdi araştır" düğmesinin arka plan çalışması bu sayfanın süresini kullanır. */
export const maxDuration = 300;

const SEKME: { kod: Sekme; ad: string; ikon: LucideIcon; bos: string }[] = [
  { kod: "yeni", ad: "Yeni firmalar", ikon: Building2, bos: "Yazılmayı bekleyen firma yok." },
  { kod: "yazildi", ad: "Yazılanlar", ikon: Send, bos: "Henüz bir firmaya yazılmadı." },
  { kod: "ilgilendi", ad: "İlgilenenler", ikon: ThumbsUp, bos: "Henüz olumlu yanıt kaydı yok." },
  { kod: "reddetti", ad: "Ret bildirenler", ikon: Ban, bos: "Ret bildiren firma yok." },
  { kod: "elendi", ad: "Elenenler", ikon: CircleOff, bos: "Elenen firma yok." },
];
const zaman = (t: Date) => t.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const site = (u: string) => (/^https?:\/\//i.test(u) ? u : undefined);

function Durum({ id, durum, children }: { id: number; durum: string; children: React.ReactNode }) {
  return <form action={adayDurum}><input type="hidden" name="id" value={id} /><input type="hidden" name="durum" value={durum} /><Gonder bekle="Kaydediliyor" sinif="crm-btn">{children}</Gonder></form>;
}

function Kart({ a, sablon }: { a: Aday; sablon: Yazi }) {
  const acik = ["yeni", "yazildi", "ilgilendi"].includes(a.durum);
  return (
    <section className="crm-kart" aria-label={a.unvan}>
      <div className="crm-kart-ust">
        <h2 className="crm-aday-ad"><Avatar ad={a.unvan} id={a.id} /><span>{a.unvan}<em>{a.sektor}{a.arastirmaGunu && ` · ${tarihYaz(a.arastirmaGunu)}`}{a.yazilmaTarihi && ` · ${zaman(a.yazilmaTarihi)} yazıldı`}</em></span></h2>
        <div className="crm-dugmeler">
          {["yeni", "yazildi"].includes(a.durum) && a.email && (
            <Pencere baslik={`${a.unvan}: tanıtım yazısı`} kimlik={a.id} sinif={a.durum === "yeni" ? "crm-btn crm-btn-ana" : "crm-btn"} dugme={<><Mail size={15} /> {a.durum === "yeni" ? "Yazı hazırla" : "Yeniden yaz"}</>}>
              <AdayYaz id={a.id} email={a.email} yazi={adayYazisi(sablon, a)} />
            </Pencere>
          )}
          {a.durum === "yazildi" && <Durum id={a.id} durum="ilgilendi"><ThumbsUp size={15} /> İlgilendi</Durum>}
          {a.cariId ? <Link href={`/crm/cariler/${a.cariId}`} className="crm-btn">Müşteri kartı</Link> : a.durum === "ilgilendi" && <form action={adayMusteri}><input type="hidden" name="id" value={a.id} /><Gonder bekle="Ekleniyor" sinif="crm-btn crm-btn-ana"><UserPlus size={15} /> Müşteri yap</Gonder></form>}
          {["yazildi", "ilgilendi"].includes(a.durum) && <Durum id={a.id} durum="reddetti"><Ban size={15} /> Ret bildirdi</Durum>}
          {a.durum === "yeni" && <Durum id={a.id} durum="gecildi">Listeden çıkar</Durum>}
        </div>
      </div>
      <div className="crm-kart-ic">
        <Bilgiler satirlar={[["Adres", a.adres, MapPin], ["E-posta", a.email, Mail], ["Telefon", a.telefon, Phone], ["Ürünler", a.urunler, Package]]} />
        <div className="crm-aday-iki">
          <div>
            <h3>Mevcut belgeler</h3>
            {a.belgeler.length ? <p className="crm-aday-etiketler">{a.belgeler.map((b, i) => <a key={i} href={site(b.kaynak)} target="_blank" rel="noopener noreferrer" className="crm-etiket crm-etiket-iyi">{b.ad}</a>)}</p> : <p className="crm-not">Sitesinde belge bilgisi görülmedi.</p>}
            <p className="crm-aday-kaynak"><a href={site(a.web)} target="_blank" rel="noopener noreferrer"><ExternalLink size={13} /> {a.alanAdi}</a>{a.iletisimKaynagi && <a href={site(a.iletisimKaynagi)} target="_blank" rel="noopener noreferrer"><ExternalLink size={13} /> İletişim kaynağı</a>}</p>
          </div>
          <div>
            <h3><Lightbulb size={14} aria-hidden /> Önerilen belgeler</h3>
            <ul>{a.oneriler.map((o) => <li key={o.slug}><b>{belgeAdi(o.slug)}</b>{o.neden}</li>)}</ul>
          </div>
        </div>
        {!acik && a.durum === "reddetti" && <p className="crm-not" style={{ margin: 0 }}>Bu firmaya yeniden yazılmaz.</p>}
      </div>
    </section>
  );
}

export default async function Adaylar({ searchParams }: { searchParams: Promise<{ sekme?: string; sayfa?: string }> }) {
  await oturumGerekli();
  const { sekme: q, sayfa: s } = await searchParams;
  const sayfa = Math.min(1000, Math.max(1, Math.trunc(Number(s)) || 1));
  const secili = SEKME.find((s) => s.kod === q) ?? SEKME[0];
  const [liste, ozet, ayar, sablon] = await Promise.all([adaylar(secili.kod, sayfa), adayOzeti(), adayAyarlari(), adaySablonu()]);
  const hazir = ajanHazir(ayar.yontem);
  const sayfaSayisi = Math.ceil(ozet.sayi(secili.kod) / SAYFA_BOYU);
  return (
    <>
      <div className="crm-baslik">
        <div><Ikon ikon={Radar} /><div><h1>Firma Araştırma</h1><p>{ayar.acik ? `Günlük hedef ${ayar.gunluk} firma, rapor 08.00'de e-postanıza gelir` : "Günlük araştırma kapalı"}</p></div></div>
        <div className="crm-dugmeler"><Link href="/crm/ayarlar#aday" className="crm-btn">Ayarlar</Link>{hazir && <form action={adayArastir}><Gonder bekle="Başlatılıyor"><Radar size={15} /> Şimdi araştır</Gonder></form>}</div>
      </div>
      {!hazir && (
        <section className="crm-kart"><div className="crm-kart-ic crm-aday-kurulum"><Ikon ikon={KeyRound} renk="turuncu" /><div><b>Araştırma için Claude API anahtarı gerekiyor</b><p>Claude Console&apos;da bir anahtar oluşturup Vercel&apos;de ANTHROPIC_API_KEY adıyla kaydedin ve siteyi yeniden yayınlayın. Araştırma ertesi sabah kendiliğinden başlar.</p></div></div></section>
      )}
      <div className="crm-kpi">
        <Kpi ad="Bugün eklenen" deger={ozet.bugunku} alt={`Hedef ${ayar.gunluk}`} ikon={Building2} />
        <Kpi ad="Yazı bekleyen" deger={ozet.sayi("yeni")} ikon={Mail} renk="turuncu" />
        <Kpi ad="Taranacak firma" deger={(ozet.sirada + ozet.havuz).toLocaleString("tr-TR")} alt={ayar.yontem === "tarama" ? "Ücretsiz tarama" : "Claude ile araştırma"} ikon={Hourglass} renk="mavi" />
        <Kpi ad="Bu ayın maliyeti" deger={`${ozet.ayMaliyet.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`} alt="Hesaplanan API kullanımı" ikon={Coins} renk="mor" />
      </div>
      <Sekmeler yol="/crm/adaylar" secili={secili.kod} sekmeler={SEKME.map((s) => ({ kod: s.kod, ad: s.ad, ikon: s.ikon, rozet: s.kod === "elendi" ? undefined : ozet.sayi(s.kod) }))} />
      {!liste.length && <section className="crm-kart crm-sekme-ic"><Bos ikon={secili.ikon}>{secili.bos}</Bos></section>}
      {secili.kod === "elendi"
        ? liste.length > 0 && (
          <section className="crm-kart crm-sekme-ic">
            {liste.map((a) => (
              <div key={a.id} className="crm-olay">
                <div><b>{a.unvan}</b><small><a href={site(a.web)} target="_blank" rel="noopener noreferrer">{a.alanAdi}</a> · {a.elemeNedeni}</small></div>
                {a.durum === "gecildi" && <Durum id={a.id} durum="yeni">Geri al</Durum>}
              </div>
            ))}
          </section>
        )
        : liste.map((a) => <Kart key={a.id} a={a} sablon={sablon} />)}
      {sayfaSayisi > 1 && (
        <nav className="crm-dugmeler" aria-label="Sayfalar" style={{ justifyContent: "center", marginBottom: 16 }}>
          {sayfa > 1 && <Link href={`/crm/adaylar?sekme=${secili.kod}&sayfa=${sayfa - 1}`} className="crm-btn">Önceki</Link>}
          <span className="crm-soluk">{sayfa} / {sayfaSayisi}</span>
          {sayfa < sayfaSayisi && <Link href={`/crm/adaylar?sekme=${secili.kod}&sayfa=${sayfa + 1}`} className="crm-btn">Sonraki</Link>}
        </nav>
      )}
      {ozet.sonlar.length > 0 && (
        <details className="crm-kart crm-aday-gunluk">
          <summary>Son çalışmalar</summary>
          {ozet.sonlar.map((s) => <div key={s.id} className="crm-olay"><div><b>{s.sonuc}</b><small>{zaman(s.olusturulma)} · {Number(s.maliyet).toLocaleString("tr-TR", { maximumFractionDigits: 3 })} $</small></div>{!s.basarili && <span className="crm-etiket crm-etiket-kotu">Tamamlanamadı</span>}</div>)}
        </details>
      )}
    </>
  );
}

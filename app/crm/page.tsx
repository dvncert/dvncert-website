import Link from "next/link";
import { ne } from "drizzle-orm";
import {
  AlarmClock, Award, BellRing, Building2, CalendarClock, ChevronRight, CircleCheckBig, FileClock, FilePlus2, FileSearch, FileSignature, FileWarning, FileX2, HandCoins, Handshake, Hourglass, MailCheck, Plus, ReceiptText,
  Scale, Send, ShieldCheck, ThumbsDown, ThumbsUp, TrendingUp, UserRoundSearch, Wallet, type LucideIcon,
} from "lucide-react";
import { crmGozetimler } from "@/lib/db/schema";
import { bugun, GOZETIM_BILDIRIM, GOZETIM_GORUNME, gozetimAdi, gunFarki, paraTam } from "@/lib/crm/hesap";
import { dogrudanTedarikci, gozetimTeklifleri } from "@/lib/crm/gozetim";
import { bekleyenIptal } from "@/lib/crm/iptal";
import { gozetimGorevleri } from "@/lib/crm/gozetim-gorev";
import { TEKLIF_TURLERI } from "@/lib/crm/teklif";
import { teklifSatirlari } from "@/lib/crm/teklif-veri";
import { faturaBekleyenler } from "@/lib/crm/fatura-kes";
import { bekleyenHatirlatma, gonderilecekFaturalar, itirazlar, sertifikaBekleyenler } from "@/lib/crm/gonderim";
import { aylikOzet, cariSatirlari, gozetimListesi, isSatirlari } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { AylikGrafik, Dagilim, Takvim } from "./_Grafikler";
import { Bos, Ikon, Kpi } from "./_parcalar";

type Gorev = { href: string; ad: string; alt: string; ikon: LucideIcon; renk: string };

const gorevSatiri = (g: Gorev, i: number) => (
  <Link key={i} href={g.href}><Ikon ikon={g.ikon} renk={g.renk} /><div><b>{g.ad}</b><small>{g.alt}</small></div><ChevronRight size={17} /></Link>
);

export default async function CrmPanel() {
  await oturumGerekli();
  const [cariler, isler, gozetimler, aylar, faturasiz, teklifler, sertifika, gidecekFatura, itiraz, hatirlatma, yaklasan, gozetimTeklifi, iptal] = await Promise.all([
    cariSatirlari(),
    isSatirlari(),
    gozetimListesi(ne(crmGozetimler.durum, "tamamlandi")),
    aylikOzet(),
    faturaBekleyenler(),
    teklifSatirlari(),
    sertifikaBekleyenler(),
    gonderilecekFaturalar(),
    itirazlar(),
    bekleyenHatirlatma(),
    gozetimGorevleri(),
    gozetimTeklifleri(),
    bekleyenIptal(),
  ]);
  const gun = bugun();
  const musteriler = cariler.filter((c) => c.tip === "musteri");
  const tedarikciler = cariler.filter((c) => c.tip === "tedarikci");
  const alacak = cariler.reduce((t, c) => t + Math.max(0, c.bakiye), 0);
  const borc = cariler.reduce((t, c) => t + Math.max(0, -c.bakiye), 0);
  const buAy = aylar[11];
  const satis = aylar.reduce((t, a) => t + a.satis, 0);
  const alis = aylar.reduce((t, a) => t + a.alis, 0);
  const acik = isler.filter((i) => i.durum === "acik");
  const belgeli = isler.filter((i) => i.durum === "belgelendi");
  const yakin = gozetimler.filter((x) => gunFarki(gun, x.g.planlananTarih) <= GOZETIM_GORUNME);
  // Yasal evrakı biz FQC gibi tedarikçilere başvururken isteriz; belgesi yalnızca DeviCert'ten olan müşteriden istenmez.
  const evrakGereken = new Set(isler.filter((i) => i.durum !== "iptal" && i.tedarikci !== "DeviCert").map((i) => i.musteriId));
  const evraksiz = musteriler.filter((m) => m.aktif && evrakGereken.has(m.id) && m.eksikEvrak > 0);

  // Telefonla yanıtlanan, bildirim teklifi olmayan gözetimler.
  const yanitli = gozetimler
    .filter(({ g }) => (g.durum === "reddedildi" || g.durum === "onaylandi") && !gozetimTeklifi.has(g.id))
    .map(({ g, is, musteri }): Gorev => {
      const ret = g.durum === "reddedildi";
      return {
        href: `/crm/isler/${is.id}?sekme=gozetim`, alt: `${musteri.unvan} · ${is.standart}`,
        ad: ret ? `Müşteri ${gozetimAdi(g).toLocaleLowerCase("tr-TR")} için onay vermedi` : g.isEmriTarihi ? `${gozetimAdi(g)} tedarikçide, yapılınca tamamlayın` : `${gozetimAdi(g)} onaylandı, iş emrini gönderin`, ikon: ret ? ThumbsDown : ThumbsUp, renk: ret ? "kirmizi" : "yesil",
      };
    });
  const gozetimGorevi = (x: (typeof yaklasan)[number]): Gorev => {
    const konu = x.standartlar.length === 1 ? "Gözetim" : `${x.standartlar.length} belgenin gözetimi`;
    const gonder = x.kalan <= GOZETIM_BILDIRIM;
    const yapilacak = x.dogrudan ? "tedarikçiyle takip edin"
      : x.teklif ? { taslak: "hazır bildirimi gönderin", suredoldu: "bildirimin süresi doldu, yenileyin" }[x.teklif.durum] ?? "müşteri yanıtı bekleniyor"
      : x.bildirildi ? "müşteri yanıtı bekleniyor" : gonder ? "fiyatlı bildirim gönderin" : "";
    const bekliyor = yapilacak === "müşteri yanıtı bekleniyor";
    return {
      href: x.teklif ? `/crm/teklifler/${x.teklif.id}` : x.dogrudan || x.bildirildi ? `/crm/isler/${x.isId}?sekme=gozetim` : gonder ? `/crm/teklifler/yeni?tur=gozetim&musteri=${x.musteriId}` : `/crm/cariler/${x.musteriId}?sekme=isler`,
      ad: `${konu}: ${x.sure}${yapilacak && `, ${yapilacak}`}`,
      alt: `${x.unvan} · ${x.standartlar.join(", ")}`, ikon: bekliyor ? Hourglass : gonder ? BellRing : CalendarClock, renk: bekliyor ? "sari" : !gonder ? "mavi" : x.kalan <= 30 ? "kirmizi" : "turuncu",
    };
  };
  const bekleyen = teklifler.filter((t) => t.tur !== "gozetim" && t.durum === "gonderildi");
  // Müşterinin onayladığı ama evrakı süren teklifler; gözetim satırında ikinci kez yazılmaz.
  const evrakta = teklifler.filter((t) => t.durum === "inceleme" || t.durum === "evrak").sort((a, b) => Number(b.durum === "inceleme") - Number(a.durum === "inceleme"));
  const evraktaki = new Set(evrakta.map((t) => t.id));
  const isEmriGiden = new Set(gozetimler.filter(({ g }) => g.isEmriTarihi).map(({ g }) => gozetimTeklifi.get(g.id)?.id));
  const isEmriBekleyen = new Set(gozetimler.filter(({ g, is }) => g.durum === "onaylandi" && !g.isEmriTarihi && !dogrudanTedarikci(is)).map(({ g }) => gozetimTeklifi.get(g.id)?.id));
  const onayGorevi = (t: (typeof teklifler)[number]): Gorev => {
    const bekler = t.tur === "gozetim" && isEmriBekleyen.has(t.id);
    const eksik = bekler ? musteriler.find((m) => m.id === t.musteriId)?.eksikEvrak ?? 0 : 0;
    return { href: bekler ? `/crm/is-emri?teklif=${t.id}` : `/crm/teklifler/${t.id}`, ad: t.tur !== "gozetim" ? "Teklif onaylandı, işleme alın" : bekler ? "Gözetim onaylandı, iş emrini tedarikçiye gönderin" : isEmriGiden.has(t.id) ? "Gözetim tedarikçide, yapılınca faturalandırın" : "Gözetim onaylandı, yapılınca faturalandırın", alt: `${t.musteri} · ${TEKLIF_TURLERI[t.tur].ad}${eksik ? ` · ${eksik} resmî evrak eksik` : ""}`, ikon: FileSignature, renk: "yesil" };
  };
  const gorevler: Gorev[] = [
    ...evrakta.map((t) => ({ href: `/crm/teklifler/${t.id}`, ad: t.durum === "inceleme" ? "Müşteri onayladı, evrakları tamam, inceleyin" : "Müşteri onayladı, evrakı bekleniyor", alt: `${t.musteri} · ${TEKLIF_TURLERI[t.tur].ad}`, ikon: t.durum === "inceleme" ? FileSearch : FileClock, renk: t.durum === "inceleme" ? "turuncu" : "sari" })),
    ...teklifler.filter((t) => t.durum === "onaylandi").map(onayGorevi),
    ...itiraz.map(({ m, cari }) => ({ href: `/crm/cariler/${cari.id}?sekme=cari`, ad: "Mutabık olunmadı, inceleyin", alt: `${cari.unvan} · ${m.yanitNotu ?? ""}`, ikon: Scale, renk: "kirmizi" })),
    ...sertifika.map((x) => ({ href: `/crm/gonder/sertifika/${x.id}`, ad: "Sertifikaları müşteriye gönderin", alt: `${x.unvan} · ${x.standartlar.join(", ")}${x.kalan ? ` · ${x.kalan} belge daha bekleniyor` : ""}`, ikon: MailCheck, renk: "teal" })),
    ...gidecekFatura.map((x) => ({ href: `/crm/faturalar/${x.id}`, ad: "Faturayı müşteriye gönderin", alt: [x.unvan, x.no].filter(Boolean).join(" · "), ikon: Send, renk: "mor" })),
    ...(hatirlatma ? [{ href: "/crm/odemeler", ad: "Cuma ödeme hatırlatmasını gönderin", alt: `${hatirlatma} firmanın vadesi geçmiş faturası var`, ikon: AlarmClock, renk: "turuncu" }] : []),
    ...(iptal ? [{ href: "/crm/iptaller", ad: "Sertifika iptal bildirimlerini inceleyin", alt: `${iptal} firmanın sertifika süresi doldu, işlemi tamamlanmadı`, ikon: FileX2, renk: "kirmizi" }] : []),
    ...yanitli,
    ...faturasiz.map((f) => ({ href: `/crm/faturalar/yeni?cari=${f.id}`, ad: "Faturayı kesin", alt: `${f.unvan} · ${f.konular.join(", ")}`, ikon: ReceiptText, renk: "mor" })),
    ...acik.map((i) => ({ href: `/crm/isler/${i.id}`, ad: i.tedarikci ? "Belge bekleniyor" : "Tedarikçi seçin", alt: `${i.musteri} · ${i.standart}`, ikon: i.tedarikci ? Hourglass : UserRoundSearch, renk: i.tedarikci ? "sari" : "mavi" })),
    ...yaklasan.filter((x) => !x.teklif || !evraktaki.has(x.teklif.id)).map(gozetimGorevi),
    ...evraksiz.map((m) => ({ href: `/crm/cariler/${m.id}?sekme=evraklar`, ad: `${m.eksikEvrak} yasal evrak eksik`, alt: m.unvan, ikon: FileWarning, renk: "sari" })),
  ];

  return (
    <>
      <section className="crm-vitrin">
        <ShieldCheck size={290} strokeWidth={1} aria-hidden />
        <div className="ana">
          <span>Son 12 ay brüt kâr (KDV hariç)</span>
          <strong>{paraTam(satis - alis)}</strong>
          <div className="crm-dugmeler">
            <Link href="/crm/teklifler/yeni" className="crm-btn crm-btn-turuncu"><Plus size={16} /> Yeni teklif</Link>
            <Link href="/crm/isler/yeni" className="crm-btn"><Award size={16} /> Yeni iş</Link>
          </div>
        </div>
        <div className="yan">
          <Link href="/crm/cari"><HandCoins size={22} strokeWidth={1.75} /><span>Alacağımız</span><strong>{paraTam(alacak)}</strong></Link>
          <Link href="/crm/cari"><Wallet size={22} strokeWidth={1.75} /><span>Borcumuz</span><strong>{paraTam(borc)}</strong></Link>
          <Link href="/crm/cari"><TrendingUp size={22} strokeWidth={1.75} /><span>Bu ay satış</span><strong>{paraTam(buAy.satis)}</strong></Link>
        </div>
      </section>

      <div className="crm-kpi">
        <Kpi ad="Yanıt bekleyen teklif" deger={bekleyen.length} alt={paraTam(bekleyen.reduce((t, x) => t + x.matrah, 0))} ikon={FileSignature} renk="teal" href="/crm/teklifler?durum=gonderildi" />
        <Kpi ad="Müşteri" deger={musteriler.filter((m) => m.aktif).length} alt={`${tedarikciler.filter((m) => m.aktif).length} tedarikçi`} ikon={Building2} renk="mavi" href="/crm/musteriler" />
        <Kpi ad="Geçerli belge" deger={belgeli.filter((i) => i.gecerlilikTarihi && i.gecerlilikTarihi >= gun).length} alt={`${belgeli.length} belgelenen iş`} ikon={Award} renk="yesil" href="/crm/isler?durum=belgelendi" />
        <Kpi ad="Belge bekleyen iş" deger={acik.length} alt={`${acik.filter((i) => !i.tedarikci).length} işte tedarikçi yok`} ikon={Hourglass} renk="sari" href="/crm/isler?durum=acik" />
        <Kpi ad="90 gün içinde gözetim" deger={yakin.length} alt={`${yakin.filter((x) => x.g.durum === "bekliyor" && gunFarki(gun, x.g.planlananTarih) <= GOZETIM_BILDIRIM).length} belge bildirim bekliyor (${GOZETIM_BILDIRIM} gün)`} ikon={BellRing} renk="turuncu" href="/crm/gozetimler" />
        <Kpi ad="Evrakı eksik müşteri" deger={evraksiz.length} alt="Yasal evraklar" ikon={FileWarning} renk="mor" href="/crm/musteriler" />
      </div>

      <div className="crm-sutun crm-esit">
        <AylikGrafik baslik="Aylık satış ve alış (KDV hariç)" seriler={["Satış", "Alış"]} fark="Kâr" veri={aylar.map((a) => ({ ay: a.ay, a: a.satis, b: a.alis }))} />
        <Dagilim
          baslik="İşlerin durumu"
          birim="iş"
          dilimler={[
            { ad: "Belgelendi", n: belgeli.length, renk: "#00879e", href: "/crm/isler?durum=belgelendi" },
            { ad: "Belge bekleniyor", n: acik.length, renk: "#e85d26", href: "/crm/isler?durum=acik" },
            { ad: "İptal", n: isler.length - belgeli.length - acik.length, renk: "#6d5bd0", href: "/crm/isler?durum=iptal" },
          ]}
        />
      </div>

      <div className="crm-sutun">
        <section className="crm-kart">
          <div className="crm-kart-ust"><h2>Yapılacaklar<small>{gorevler.length}</small></h2></div>
          {gorevler.length === 0 ? (
            <Bos ikon={CircleCheckBig}>Bekleyen iş yok.</Bos>
          ) : (
            <>
              <div className="crm-liste">{gorevler.slice(0, 12).map(gorevSatiri)}</div>
              {gorevler.length > 12 && (
                <details className="crm-devam">
                  <summary>Diğer {gorevler.length - 12} görevi göster</summary>
                  <div className="crm-liste">{gorevler.slice(12).map(gorevSatiri)}</div>
                </details>
              )}
            </>
          )}
        </section>
        <div>
          <Takvim
            bugun={gun}
            etkinlikler={gozetimler.map(({ g, is, musteri }) => ({ tarih: g.planlananTarih, ad: musteri.unvan, alt: `${is.standart} · ${gozetimAdi(g)}`, href: `/crm/isler/${is.id}?sekme=gozetim`, yenileme: g.tur === "yenileme" }))}
          />
          {isler.length === 0 && (
            <section className="crm-kart crm-liste">
              <Link href="/crm/tedarikciler"><Ikon ikon={Handshake} renk="mor" /><div><b>1. Tedarikçi ve fiyatlarını ekleyin</b><small>{tedarikciler.length} tedarikçi</small></div><ChevronRight size={17} /></Link>
              <Link href="/crm/musteriler"><Ikon ikon={Building2} renk="mavi" /><div><b>2. Müşteri kartını açın</b><small>{musteriler.length} müşteri</small></div><ChevronRight size={17} /></Link>
              <Link href="/crm/isler/yeni"><Ikon ikon={FilePlus2} renk="turuncu" /><div><b>3. İlk işi oluşturun</b><small>Belge tarihini sonra girersiniz</small></div><ChevronRight size={17} /></Link>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

"use client";

import { useState, useTransition } from "react";
import { Building2, CalendarClock, CircleAlert, FileText, Gift, LoaderCircle, Plus, Route, RotateCcw, Save, Trash2, TriangleAlert, Wallet } from "lucide-react";
import type { UygunGozetim } from "@/lib/crm/gozetim";
import { gozetimVadesi, gunFarki, bugun, kdvHesapla, kurusOku, paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { AKREDITASYONLAR, AKREDITESIZ, type Alis, BIRIMLER, EGITIM_YONTEMLERI, EN_DUSUK_KAR, karOrani, listeMaliyetleri, otomatikTutar, STANDARTLAR, type KalemGirdisi, type PlanGirdisi, type TeklifGirdisi, YONETMELIKLER } from "@/lib/crm/teklif";
import { Ikon, TeklifIkon } from "./_parcalar";
import { teklifKaydet } from "./teklif-actions";

type Musteri = { id: number; unvan: string; adresler: string };
type Egitim = { slug: string; baslik: string; sure: string; grup: string };

const BOS_KALEM: KalemGirdisi = { ad: "", akreditasyon: "", urun: "", marka: "", tip: "", slug: "", miktar: "1", birim: "kisi", maliyet: "" };
const PAKET = ["ISO 9001:2015", "ISO 14001:2015", "ISO 45001:2018", "ISO 10002:2018"];
const DIGER = "__diger";
const BASLIK = {
  sistem: ["Standartlar", "Standart ve akreditasyon seçin, maliyet fiyat listesinden gelir", "Standart ekle"],
  urun: ["Yönetmelikler ve ürünler", "Her satır bir yönetmelik ve bir üründür", "Yönetmelik ekle"],
  egitim: ["Eğitimler", "Süre ve eğitim programı web sitemizden gelir", "Eğitim ekle"],
  denetim: ["Denetim hizmetleri", "Denetim türü ve kapsamını kontrol edin", "Denetim ekle"],
  danismanlik: ["", "", ""],
  gozetim: ["", "", ""],
} as const;

/** Listeden seçim; listede olmayan değer "Diğer" ile yazılır. */
function Sec({ etiket, deger, secenekler, degis }: { etiket: string; deger: string; secenekler: string[]; degis: (v: string) => void }) {
  const [yaziyor, setYaziyor] = useState(false);
  const diger = yaziyor || (Boolean(deger) && !secenekler.includes(deger));
  return (
    <label>
      {etiket}
      <select className="crm-girdi" value={diger ? DIGER : deger} onChange={(e) => { const d = e.target.value === DIGER; setYaziyor(d); degis(d ? "" : e.target.value); }}>
        <option value="">Seçin</option>
        {secenekler.map((s) => <option key={s} value={s}>{s}</option>)}
        <option value={DIGER}>Diğer (yazın)</option>
      </select>
      {diger && <input className="crm-girdi" aria-label={`${etiket} (diğer)`} autoFocus={yaziyor} value={deger} onChange={(e) => { setYaziyor(true); degis(e.target.value); }} />}
    </label>
  );
}

export default function TeklifFormu({ ilk, musteriler, alislar, egitimler, gozetimler, kdvOrani }: { ilk: TeklifGirdisi; musteriler: Musteri[]; alislar: Alis[]; egitimler: Egitim[]; gozetimler: UygunGozetim[]; kdvOrani: number }) {
  const { tur } = ilk;
  const [g, setG] = useState(ilk);
  // Satır silinince React doğru satırı kaldırsın diye her satırın sabit bir anahtarı var.
  const [anahtar, setAnahtar] = useState({ kalem: ilk.kalemler.map((_, i) => i), plan: ilk.detay.plan.map((_, i) => i), son: 1000 });
  const [hata, setHata] = useState("");
  const [bekliyor, baslat] = useTransition();

  const yaz = (p: Partial<TeklifGirdisi>) => setG((o) => ({ ...o, ...p }));
  const detay = (p: Partial<TeklifGirdisi["detay"]>) => setG((o) => ({ ...o, detay: { ...o.detay, ...p } }));
  const kalem = (i: number, p: Partial<KalemGirdisi>) => setG((o) => ({ ...o, kalemler: o.kalemler.map((k, j) => (j === i ? { ...k, ...p } : k)) }));
  const plan = (i: number, p: Partial<PlanGirdisi>) => setG((o) => ({ ...o, detay: { ...o.detay, plan: o.detay.plan.map((k, j) => (j === i ? { ...k, ...p } : k)) } }));
  const kalemEkle = () => {
    yaz({ kalemler: [...g.kalemler, BOS_KALEM] });
    setAnahtar((a) => ({ ...a, kalem: [...a.kalem, a.son], son: a.son + 1 }));
  };
  const kalemSil = (i: number) => {
    yaz({ kalemler: g.kalemler.filter((_, j) => j !== i) });
    setAnahtar((a) => ({ ...a, kalem: a.kalem.filter((_, j) => j !== i) }));
  };
  const planEkle = () => {
    const bitis = Math.max(0, ...g.detay.plan.map((a) => Number(a.bas) + Number(a.sure) - 1 || 0));
    detay({ plan: [...g.detay.plan, { asama: "", faaliyet: "", bas: String(bitis + 1), sure: "1" }] });
    setAnahtar((a) => ({ ...a, plan: [...a.plan, a.son], son: a.son + 1 }));
  };
  const planSil = (i: number) => {
    detay({ plan: g.detay.plan.filter((_, j) => j !== i) });
    setAnahtar((a) => ({ ...a, plan: a.plan.filter((_, j) => j !== i) }));
  };

  const standartlar = [...new Set([...STANDARTLAR, ...alislar.map((a) => a.ad)])];
  const akreditasyonlar = [...new Set([...AKREDITASYONLAR, ...alislar.map((a) => a.akreditasyon).filter(Boolean), AKREDITESIZ])];
  /** Standart seçilince, fiyat listesinde tek akreditasyon varsa o gelir; hiç yoksa akreditesiz. */
  const standartSec = (ad: string): Partial<KalemGirdisi> => {
    const tum = [...new Set(alislar.filter((x) => x.ad === ad).map((x) => x.akreditasyon))];
    const a = tum.some(Boolean) ? tum.filter(Boolean) : tum.map(() => AKREDITESIZ);
    return { ad, maliyet: "", ...(a.length === 1 ? { akreditasyon: a[0] } : {}) };
  };
  const paketEkle = () => {
    const kalemler = [
      ...g.kalemler.filter((k) => k.ad && !PAKET.includes(k.ad)),
      ...PAKET.map((ad) => ({ ...BOS_KALEM, ...standartSec(ad), ...g.kalemler.find((k) => k.ad === ad), ...(ad.startsWith("ISO 10002") ? { akreditasyon: AKREDITESIZ, maliyet: "" } : {}) })),
    ];
    yaz({ kalemler });
    setAnahtar((a) => ({ ...a, kalem: kalemler.map((_, i) => a.son + i), son: a.son + kalemler.length }));
  };

  const sayi = (x: string) => Math.max(0, Math.trunc(Number(x)) || 0);
  // Akreditasyonu seçilmemiş satır listedeki akreditesiz fiyatla eşleşmesin diye boş değer "?" ile aranır.
  const liste = tur === "sistem" ? listeMaliyetleri(g.kalemler.map((k) => ({ ad: k.ad, akreditasyon: k.akreditasyon === AKREDITESIZ ? "" : k.akreditasyon || "?" })), alislar) : [];
  const maliyetler = g.kalemler.map((k, i) => liste[i]?.fiyat ?? kurusOku(k.maliyet));
  const secilen = g.kalemler.map((k, i) => ({ ad: k.ad, maliyet: maliyetler[i] })).filter((k) => k.ad);
  const eksik = secilen.filter((k) => k.maliyet === null);
  const maliyet = secilen.reduce((s, k) => s + (k.maliyet ?? 0), 0);
  const oneri = eksik.length ? 0 : otomatikTutar(maliyet);
  const elle = g.tutar.trim() !== "";
  const h = kdvHesapla(elle ? (kurusOku(g.tutar) ?? 0) : oneri, kdvOrani);
  const kar = h.matrah ? karOrani(h.matrah, maliyet) : null;
  const tutarMetni = elle ? g.tutar : oneri ? (oneri / 100).toLocaleString("tr-TR") : "";
  const maliyetGirdisi = (i: number) => (
    <label>{tur === "danismanlik" ? "Projenin bize maliyeti (KDV hariç)" : "Maliyetimiz (KDV hariç)"}<input inputMode="decimal" className="crm-girdi" value={g.kalemler[i].maliyet} onChange={(e) => kalem(i, { maliyet: e.target.value })} placeholder="1.500" /></label>
  );
  const haftalar = Math.max(1, ...g.detay.plan.map((a) => sayi(a.bas) + sayi(a.sure) - 1));
  const gruplar = [...new Set(egitimler.map((e) => e.grup))];
  const [baslik, altBaslik, ekle] = BASLIK[tur];

  function kaydet() {
    setHata("");
    baslat(async () => {
      const r = await teklifKaydet(g);
      if (r?.hata) setHata(r.hata);
    });
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); kaydet(); }}>
      <section className="crm-kart crm-talep">
        <header><Ikon ikon={Building2} renk="mavi" /><h2>Müşteri ve tarih</h2></header>
        <div className="crm-izgara" style={{ margin: 0 }}>
          {tur === "gozetim" ? <p className="crm-tam" style={{ margin: 0 }}><b>{musteriler.find((m) => m.id === g.musteriId)?.unvan}</b></p> : <label className="crm-tam">
            Müşteri
            <select
              name="musteriId" className="crm-girdi" value={g.musteriId}
              onChange={(e) => {
                const m = musteriler.find((x) => x.id === Number(e.target.value));
                yaz({ musteriId: m?.id ?? 0 });
                if (tur === "sistem") detay({ adresler: g.yeni.belgeAdresleri || m?.adresler || "" });
              }}
            >
              <option value={0}>{g.id ? "Seçin" : "Yeni müşteri (bilgilerini aşağıya yazın)"}</option>
              {musteriler.map((m) => <option key={m.id} value={m.id}>{m.unvan}</option>)}
            </select>
          </label>}
          {!g.musteriId && !g.id && (["unvan", "yetkili", "email", "telefon"] as const).map((a) => (
            <label key={a} className={a === "unvan" ? "crm-tam" : undefined}>
              {{ unvan: "Ticari ünvan", yetkili: "Yetkili", email: "E-posta", telefon: "Telefon" }[a]}
              <input name={a} type={a === "email" ? "email" : "text"} className="crm-girdi" value={g.yeni[a]} onChange={(e) => yaz({ yeni: { ...g.yeni, [a]: e.target.value } })} />
            </label>
          ))}
          {!g.musteriId && !g.id && <label className="crm-tam">Merkez adresi<input className="crm-girdi" maxLength={500} value={g.yeni.adres ?? ""} onChange={e => yaz({ yeni: { ...g.yeni, adres: e.target.value } })} /></label>}
          <label>{tur === "gozetim" ? "Bildirim tarihi" : "Teklif tarihi"}<input type="date" name="tarih" required className="crm-girdi" value={g.tarih} onChange={(e) => yaz({ tarih: e.target.value })} /></label>
          {tur === "gozetim" && <label>Son ödeme tarihi<input className="crm-girdi" readOnly value={g.tarih ? tarihYaz(gozetimVadesi(g.tarih)) : ""} /></label>}
          <label>{tur === "gozetim" ? "Yanıt için son tarih" : "Geçerlilik tarihi"}<input type="date" name="gecerlilik" required className="crm-girdi" value={g.gecerlilik} onChange={(e) => yaz({ gecerlilik: e.target.value })} /></label>
        </div>
      </section>

      {tur === "danismanlik" && (
        <section className="crm-kart crm-talep">
          <header><Ikon ikon={Route} renk="turuncu" /><h2>Proje planı<small>{haftalar} hafta · aşamalar aynı haftalarda yürüyebilir</small></h2></header>
          <div className="crm-izgara">
            <label>Danışmanlık konusu<input name="konu" className="crm-girdi" value={g.kalemler[0]?.ad ?? ""} onChange={(e) => kalem(0, { ad: e.target.value })} placeholder="ISO 9001 Yönetim Sistemi Danışmanlığı" /></label>
            <label>Planlanan başlangıç (isteğe bağlı)<input type="date" name="baslangic" className="crm-girdi" value={g.detay.baslangic ?? ""} onChange={(e) => detay({ baslangic: e.target.value })} /></label>
          </div>
          {g.detay.plan.map((a, i) => (
            <div key={anahtar.plan[i]} className="crm-plan-satir">
              <label>Aşama<input className="crm-girdi" value={a.asama} onChange={(e) => plan(i, { asama: e.target.value })} /></label>
              <label>Yapılacaklar<textarea rows={2} className="crm-girdi" value={a.faaliyet} onChange={(e) => plan(i, { faaliyet: e.target.value })} /></label>
              <label>Başlangıç haftası<input type="number" min={1} max={260} className="crm-girdi" value={a.bas} onChange={(e) => plan(i, { bas: e.target.value })} /></label>
              <label>Süre (hafta)<input type="number" min={1} max={260} className="crm-girdi" value={a.sure} onChange={(e) => plan(i, { sure: e.target.value })} /></label>
              <button type="button" className="crm-ikon-btn crm-btn-tehlike" aria-label={`${a.asama || "Aşama"} satırını sil`} onClick={() => planSil(i)}><Trash2 size={16} /></button>
            </div>
          ))}
          <button type="button" className="crm-btn" style={{ marginTop: 12 }} onClick={planEkle}><Plus size={15} /> Aşama ekle</button>
        </section>
      )}

      {tur === "gozetim" && (
        <section className="crm-kart crm-talep">
          <header><Ikon ikon={CalendarClock} renk="sari" /><h2>Belgeler<small>Tek bildirimde yer alacak belgeleri seçin; müşteri yalnızca toplam tutarı görür</small></h2></header>
          {gozetimler.map((x) => {
            const i = g.kalemler.findIndex((k) => k.gozetimId === x.id), kalan = gunFarki(bugun(), x.tarih);
            return (
              <div key={x.id} className="crm-talep-std crm-kalem">
                <div className="crm-izgara" style={{ margin: 0 }}>
                  <label className="crm-onay">
                    <input type="checkbox" checked={i >= 0} onChange={() => yaz({ kalemler: i >= 0 ? g.kalemler.filter((_, j) => j !== i) : [...g.kalemler, { ...BOS_KALEM, ad: x.standart, gozetimId: x.id }] })} />
                    <span><b>{[x.standart, x.akreditasyon].filter(Boolean).join(" · ")}</b><small>{x.islem}, {tarihYaz(x.tarih)} ({kalan < 0 ? `${-kalan} gün geçti` : kalan === 0 ? "bugün" : `${kalan} gün kaldı`})</small></span>
                  </label>
                  {i >= 0 && maliyetGirdisi(i)}
                </div>
                {(x.satis > 0 || x.alis > 0 || x.anlasilan) && <footer><small>{[x.satis > 0 && `Belgelendirme satışı ${paraYaz(x.satis)} + KDV`, x.alis > 0 && `belgelendirme maliyeti ${paraYaz(x.alis)}`, x.anlasilan && `İlk teklifteki toplam yıllık gözetim bedeli ${x.anlasilan}`].filter(Boolean).join(" · ")}</small></footer>}
              </div>
            );
          })}
        </section>
      )}

      {tur !== "danismanlik" && tur !== "gozetim" && <section className="crm-kart crm-talep">
        <header>
          <TeklifIkon tur={tur} />
          <h2 style={{ flex: 1 }}>{baslik}<small>{altBaslik}</small></h2>
          {tur === "sistem" && <button type="button" className="crm-btn crm-btn-kucuk" onClick={paketEkle}><Gift size={14} /> 9001 + 14001 + 45001, 10002 ücretsiz</button>}
        </header>
        {g.kalemler.map((k, i) => {
          const a = liste[i];
          const secildi = Boolean(k.ad && k.akreditasyon);
          return (
            <div key={anahtar.kalem[i]} className="crm-talep-std crm-kalem">
              <div className="crm-izgara" style={{ margin: 0 }}>
                {tur === "sistem" && (
                  <>
                    <Sec etiket="Standart" deger={k.ad} secenekler={standartlar} degis={(ad) => kalem(i, standartSec(ad))} />
                    <Sec etiket="Akreditasyon" deger={k.akreditasyon} secenekler={akreditasyonlar} degis={(akreditasyon) => kalem(i, { akreditasyon, maliyet: "" })} />
                    {secildi && !a && maliyetGirdisi(i)}
                  </>
                )}
                {tur === "denetim" && <>
                  <label>Denetim türü<input required maxLength={200} className="crm-girdi" value={k.ad} onChange={e => kalem(i, { ad: e.target.value })} /></label>
                  {i === 0 && <label className="crm-tam">Denetim kapsamı ve saha bilgileri<textarea className="crm-girdi" rows={5} maxLength={3000} value={g.detay.kapsam ?? ""} onChange={e => detay({ kapsam: e.target.value })} /></label>}
                </>}
                {tur === "urun" && (
                  <>
                    <div className="crm-tam"><Sec etiket="Yönetmelik" deger={k.ad} secenekler={YONETMELIKLER} degis={(ad) => kalem(i, { ad })} /></div>
                    <label>Ürün<input className="crm-girdi" value={k.urun} onChange={(e) => kalem(i, { urun: e.target.value })} /></label>
                    <label>Marka<input className="crm-girdi" value={k.marka} onChange={(e) => kalem(i, { marka: e.target.value })} /></label>
                    <label>Model / tip<input className="crm-girdi" value={k.tip} onChange={(e) => kalem(i, { tip: e.target.value })} /></label>
                  </>
                )}
                {tur === "egitim" && (
                  <>
                    <label className="crm-tam">
                      Eğitim
                      <select className="crm-girdi" value={k.slug} onChange={(e) => kalem(i, { slug: e.target.value, ad: egitimler.find((x) => x.slug === e.target.value)?.baslik ?? "" })}>
                        <option value="">Seçin</option>
                        {gruplar.map((gr) => <optgroup key={gr} label={gr}>{egitimler.filter((e) => e.grup === gr).map((e) => <option key={e.slug} value={e.slug}>{e.baslik} ({e.sure})</option>)}</optgroup>)}
                      </select>
                    </label>
                    <label>Miktar<input type="number" min={1} className="crm-girdi" value={k.miktar} onChange={(e) => kalem(i, { miktar: e.target.value })} /></label>
                    <label>Birim<select className="crm-girdi" value={k.birim} onChange={(e) => kalem(i, { birim: e.target.value })}>{["kisi", "gun", "grup"].map((b) => <option key={b} value={b}>{BIRIMLER[b]}</option>)}</select></label>
                  </>
                )}
                {tur !== "sistem" && maliyetGirdisi(i)}
              </div>
              <footer>
                <small>
                  {tur === "sistem" && secildi && (!a ? "Fiyat listesinde yok, maliyeti siz girin" : a.paket ? `Üçlü paketle ücretsiz · ${a.tedarikci}` : `Maliyet: ${paraYaz(a.fiyat)} · ${a.tedarikci}`)}
                </small>
                <button type="button" className="crm-ikon-btn crm-btn-tehlike" aria-label={`${k.ad || "Kalem"} satırını sil`} onClick={() => kalemSil(i)}><Trash2 size={16} /></button>
              </footer>
            </div>
          );
        })}
        <button type="button" className="crm-btn" style={{ marginTop: 12 }} onClick={kalemEkle}><Plus size={15} /> {ekle}</button>
      </section>}

      <section className="crm-kart crm-talep">
        <header><Ikon ikon={Wallet} renk="teal" /><h2>Maliyet ve teklif tutarı<small>Maliyet ve kârı yalnızca siz görürsünüz; müşteri yalnızca toplam tutarı görür</small></h2></header>
        {tur === "danismanlik" && <div className="crm-izgara">{maliyetGirdisi(0)}</div>}
        <div className="crm-maliyet">
          <TriangleAlert size={22} />
          <div>
            <span>Toplam maliyetimiz (KDV hariç)</span>
            <strong>{paraYaz(maliyet)}</strong>
            {eksik.length > 0 && <small>Maliyeti girilmeyenler dahil değil: {eksik.map((k) => k.ad).join(", ")}</small>}
          </div>
        </div>
        <div className="crm-izgara">
          <label>
            Teklif tutarı (KDV hariç)
            <input name="tutar" inputMode="decimal" className="crm-girdi" value={tutarMetni} onChange={(e) => yaz({ tutar: e.target.value })} placeholder="25.000" />
          </label>
          {tur === "sistem" && <label>Toplam yıllık gözetim bedeli (isteğe bağlı)<input name="gozetim" inputMode="decimal" className="crm-girdi" value={g.detay.gozetim} onChange={(e) => detay({ gozetim: e.target.value })} placeholder="15.000" /></label>}
        </div>
        <p className="crm-not">
          {elle ? "Tutarı siz belirlediniz. " : `Tutar, maliyetin üzerine %${EN_DUSUK_KAR} kâr eklenerek otomatik hesaplanır; isterseniz değiştirin. `}
          {elle && oneri > 0 && <button type="button" className="crm-btn crm-btn-kucuk" onClick={() => yaz({ tutar: "" })}><RotateCcw size={14} /> Otomatik tutara dön ({paraYaz(oneri)})</button>}
        </p>
        <dl className="crm-ozet">
          <div><dt>Müşterinin göreceği toplam</dt><dd>{paraYaz(h.toplam)}</dd><small>{paraYaz(h.matrah)} + {paraYaz(h.kdv)} KDV</small></div>
          {kar !== null && <div className={kar < EN_DUSUK_KAR ? "kotu" : "iyi"}><dt>Brüt kâr</dt><dd>{paraYaz(h.matrah - maliyet)}</dd><small>Maliyet üzerinden %{kar}</small></div>}
        </dl>
        {kar !== null && kar < EN_DUSUK_KAR && <div className="crm-mesaj crm-mesaj-hata"><CircleAlert size={18} /> Kâr %{kar}, en düşük %{EN_DUSUK_KAR} hedefinin altında. Hedef için tutar en az {paraYaz(otomatikTutar(maliyet))} olmalı. Teklifi yine de kaydedebilirsiniz.</div>}
      </section>

      {(tur === "sistem" || tur === "egitim") && (
        <section className="crm-kart crm-talep">
          <header><Ikon ikon={Building2} renk="yesil" /><h2>{tur === "sistem" ? "Kuruluş ve kapsam" : "Eğitim düzeni"}</h2></header>
          <div className="crm-izgara" style={{ margin: 0 }}>
            {tur === "sistem" ? (
              <>
                <label className="crm-tam">Sertifikada yazacak adresler (her satıra bir adres)<textarea name="adresler" rows={2} className="crm-girdi" value={g.detay.adresler} onChange={(e) => detay({ adresler: e.target.value })} /></label>
                <label>Çalışan sayısı<input name="calisan" type="number" min={1} className="crm-girdi" value={g.detay.calisan} onChange={(e) => detay({ calisan: e.target.value })} /></label>
                <label className="crm-tam">Kapsam (Türkçe)<textarea name="kapsam" rows={2} className="crm-girdi" value={g.detay.kapsam} onChange={(e) => detay({ kapsam: e.target.value })} /></label>
                <label className="crm-tam">Kapsam (İngilizce)<textarea name="kapsamEn" lang="en" rows={2} className="crm-girdi" value={g.detay.kapsamEn} onChange={(e) => detay({ kapsamEn: e.target.value })} /></label>
              </>
            ) : (
              <>
                <label>Yöntem<select name="yontem" className="crm-girdi" value={g.detay.yontem} onChange={(e) => detay({ yontem: e.target.value })}>{EGITIM_YONTEMLERI.map((y) => <option key={y}>{y}</option>)}</select></label>
                <label>Yer<input name="yer" className="crm-girdi" value={g.detay.yer} onChange={(e) => detay({ yer: e.target.value })} /></label>
                <label>Planlanan tarih<input name="egitimTarihi" className="crm-girdi" value={g.detay.egitimTarihi} onChange={(e) => detay({ egitimTarihi: e.target.value })} placeholder="12-13 Ocak 2027" /></label>
              </>
            )}
          </div>
        </section>
      )}

      <section className="crm-kart crm-talep">
        <header><Ikon ikon={FileText} renk="mor" /><h2>Ödeme ve şartlar</h2></header>
        <div className="crm-izgara" style={{ margin: 0 }}>
          <label className="crm-tam">Ödeme koşulu (boşsa teklifte yazmaz)<textarea name="odeme" rows={2} className="crm-girdi" value={g.odeme} onChange={(e) => yaz({ odeme: e.target.value })} /></label>
          <label className="crm-tam">Şartlar (her satır bir madde)<textarea name="sartlar" rows={6} className="crm-girdi" value={g.sartlar} onChange={(e) => yaz({ sartlar: e.target.value })} /></label>
        </div>
      </section>

      <section className="crm-kart crm-talep">
        {hata && <div role="alert" className="crm-mesaj crm-mesaj-hata" style={{ marginBottom: 14 }}><CircleAlert size={18} /> {hata}</div>}
        <button type="submit" className="crm-btn crm-btn-ana" disabled={bekliyor}>{bekliyor ? <><LoaderCircle size={15} className="crm-don" /> Kaydediliyor</> : <><Save size={15} /> Teklifi kaydet</>}</button>
      </section>
    </form>
  );
}

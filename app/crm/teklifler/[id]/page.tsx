import { evrakIste, evrakKontrol } from "../../teklif-actions";
import { EVRAK_ADLARI } from "@/lib/crm/hesap";
import { alanlar, alanAdlari, mevcutBilgi } from "@/lib/crm/kurulus";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { BellRing, Briefcase, Building2, CalendarClock, ChevronLeft, CircleCheck, CircleX, ClipboardList, Copy, Download, FileText, Link2, Mail, MessageCircle, Pencil, ReceiptText, Send, ThumbsDown, ThumbsUp, TrendingUp, Wallet } from "lucide-react";
import { db } from "@/lib/db";
import { crmBildirimler, crmEvraklar, crmIsler } from "@/lib/db/schema";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { bankaSatirlari } from "@/lib/crm/banka";
import { evrakIsteOzeti, evrakIsteYazilari, teklifUrl, teklifWaMetni, teklifYazisi } from "@/lib/crm/bildirim";
import { bugun, gozetimAdi, isKodu, paraYaz, tarihYaz, TESLIM_DURUMLARI, type TeslimDurumu } from "@/lib/crm/hesap";
import { dogrudanTedarikci, teklifGozetimleri } from "@/lib/crm/gozetim";
import { EN_DUSUK_KAR, isAcilir, karOrani, mevcutIsler, TEKLIF_TURLERI, teklifBasligi, teklifDurumu, teklifHesapla, teklifOzeti, type TeklifTuru } from "@/lib/crm/teklif";
import { teklifPdfAdi } from "@/lib/crm/teklif-pdf";
import { beklenenEvraklar, evrakiHicYok, karttakiEvraklar, teklifGetir } from "@/lib/crm/teklif-veri";
import { isSatirlari, muhatap } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import Gonder from "../../_Gonder";
import Kopyala from "../../_Kopyala";
import { Durum, Ikon, TeklifIkon } from "../../_parcalar";
import Pencere from "../../_Pencere";
import Sil from "../../_Sil";
import { TakipDugmesi } from "../../_TakipFormu";
import TeklifBelgesi from "../../_TeklifBelgesi";
import { takipPlani } from "@/lib/crm/gozetim-hatirlatma";
import { sertifikaPlanlari } from "@/lib/crm/sertifika-hatirlatma";
import { teslimleriYenile } from "@/lib/crm/teslim";
import { sadeceBilgi } from "@/lib/crm/gozetim-eposta";
import TeklifGonder from "../../_TeklifGonder";
import EpostaFormu from "../../_EpostaFormu";
import { EVRAK_DUGMESI, EVRAK_NOTU, YAZILAR } from "@/lib/crm/yazilar";
import WhatsAppFormu from "../../_WhatsApp";
import Yazdir from "../../_Yazdir";
import { gozetimHatirlatmaDurdur, sertifikaTakibiDurdur, teklifGonder, teklifGozetimleriniTamamla, teklifiCariyeIsle, teklifKopyala, tekliftenIsAc, teklifSil, teklifYanitiIsle } from "../../teklif-actions";
import { evrakWhatsApp, teklifWhatsApp } from "../../whatsapp-actions";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await oturumGerekli();
  const k = await teklifGetir(Number((await params).id));
  return { title: k ? `${k.t.no} ${k.musteri.unvan}` : "Teklif" };
}

const zaman = (d: Date | null) => d?.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });

export default async function TeklifSayfasi({ params }: Props) {
  await oturumGerekli();
  const k = await teklifGetir(Number((await params).id));
  if (!k) notFound();
  const { t, musteri } = k;
  const kime = await muhatap(musteri);
  const tur = t.tur as TeklifTuru;
  const h = teklifHesapla(t);
  const kar = karOrani(h.matrah, h.alis);
  const eksikMaliyet = t.kalemler.filter((k) => k.alis === undefined).length;
  const dusuk = kar !== null && kar < EN_DUSUK_KAR;
  const bilgi = sadeceBilgi(t);
  const [takip, sertifikalar] = await Promise.all([takipPlani(t, musteri), sertifikaPlanlari(t, musteri)]);
  const acik = t.durum === "taslak" || t.durum === "gonderildi";
  await teslimleriYenile();
  const epostalar = await db.select().from(crmBildirimler).where(eq(crmBildirimler.teklifId, t.id)).orderBy(desc(crmBildirimler.id));
  const mevcut = tur === "sistem" && t.durum === "onaylandi" && !t.islenme ? mevcutIsler(t.kalemler, await db.select().from(crmIsler).where(eq(crmIsler.musteriId, t.musteriId)).orderBy(crmIsler.id)).filter((i) => i !== null) : [];
  const yeniIs = t.kalemler.length - mevcut.length;
  const yuklenen = t.durum === "inceleme" || t.durum === "evrak" || t.durum === "onaylandi" ? await db.select({ id: crmEvraklar.id, ad: crmEvraklar.ad, tur: crmEvraklar.tur, dosyaAdi: crmEvraklar.dosyaAdi, olusturulma: crmEvraklar.olusturulma }).from(crmEvraklar).where(and(eq(crmEvraklar.teklifId, t.id), eq(crmEvraklar.tamam, true))).orderBy(desc(crmEvraklar.id)) : [];
  const evrakYok = t.durum === "onaylandi" && await evrakiHicYok(t);
  const eksikEvrak = await beklenenEvraklar(t);
  const kartta = [...(await karttakiEvraklar(t))].filter((x) => !yuklenen.some((e) => e.tur === x));
  const evrakYazisi = eksikEvrak.length ? await evrakIsteYazilari(t, musteri, kime, eksikEvrak) : null;
  const gozetimler = await teklifGozetimleri(t.kalemler);
  const isEmrilik = gozetimler.filter(({ g, is }) => g.durum === "onaylandi" && !dogrudanTedarikci(is));
  const isEmri = isEmrilik.length > 0, isEmriTam = isEmrilik.every(({ g }) => g.isEmriTarihi);
  const [ayar, yazi, hatirlatmaYazisi, waMetni, waHatirlatma] = await Promise.all([crmAyarlari(), teklifYazisi(t, musteri, kime), teklifYazisi(t, musteri, kime, true), teklifWaMetni(t, musteri, kime), teklifWaMetni(t, musteri, kime, true)]);
  const whatsapp = (hatirlatma: boolean) => (
    <WhatsAppFormu hemen action={teklifWhatsApp} gizli={{ id: t.id, ...(hatirlatma ? { hatirlatma: 1 } : {}) }} numara={kime.whatsapp} danisman={kime.danisman?.unvan ?? null} metin={hatirlatma ? waHatirlatma : waMetni} />
  );
  const gonderim = (hatirlatma: boolean) => (
    <TeklifGonder bilgi={bilgi} gozetim={tur === "gozetim"} id={t.id} alici={kime.email} danisman={kime.danisman?.unvan ?? null} yazi={hatirlatma ? hatirlatmaYazisi : yazi} baslik={teklifBasligi(tur)} ozet={teklifOzeti(t, musteri.unvan)} denemeAdresi={ayar.denemeEposta} banka={bankaSatirlari(ayar)} pdfAdi={teklifPdfAdi(t)} />
  );
  const kimlik = <input type="hidden" name="id" value={t.id} />;
  return (
    <>
      <div className="crm-yazdirma">
        <Link href={tur === "gozetim" ? "/crm/gozetimler" : "/crm/teklifler"} className="crm-geri"><ChevronLeft size={15} /> {tur === "gozetim" ? "Gözetim Takibi" : "Teklifler"}</Link>
        <section className="crm-kart">
          <div className="crm-kayit">
            <TeklifIkon tur={tur} buyuk />
            <div>
              <div className="crm-kayit-ust"><span className="crm-kod">{t.no}{t.revizyon ? ` Rev.${t.revizyon}` : ""}</span><Durum kod={teklifDurumu(t)} /></div>
              <h1>{tur === "gozetim" ? teklifBasligi(tur) : `${TEKLIF_TURLERI[tur].ad} teklifi`}</h1>
              <p><Link href={`/crm/cariler/${musteri.id}`} className="crm-bag"><Building2 size={14} /> {musteri.unvan}</Link></p>
            </div>
            <div className="crm-dugmeler">
              <Yazdir />
              <a href={`/api/crm/teklif/${t.id}/pdf?indir=1`} className="crm-btn"><Download size={15} /> PDF indir</a>
              {t.durum !== "onaylandi" && t.durum !== "evrak" && t.durum !== "inceleme" && <Link href={`/crm/teklifler/${t.id}/duzenle`} className="crm-btn"><Pencil size={15} /> Düzenle</Link>}
              {tur !== "gozetim" && <form action={teklifKopyala}>{kimlik}<button type="submit" className="crm-btn"><Copy size={15} /> Kopyala</button></form>}
              {acik && (
                <Pencere baslik={`${tur === "gozetim" ? "Gözetim bildirimini" : "Teklifi"} ${kime.danisman ? "danışmana" : "müşteriye"} gönder`} sinif="crm-btn crm-btn-ana" dugme={<><Send size={15} /> {t.durum === "taslak" ? "Gönder" : "Yeniden gönder"}</>}>
                  {gonderim(false)}
                  {!bilgi && <form action={teklifGonder} style={{ borderTop: "1px solid var(--cizgi)", marginTop: 18, paddingTop: 16 }}>
                    {kimlik}<input type="hidden" name="paylas" value="1" />
                    <p className="crm-not">E-posta göndermeden müşteri bağlantısını açabilir, istediğiniz kanaldan paylaşabilirsiniz.</p>
                    <button type="submit" className="crm-btn"><Link2 size={15} /> Yalnızca bağlantıyı aç</button>
                  </form>}
                </Pencere>
              )}
              {acik && !bilgi && teklifDurumu(t) !== "suredoldu" && <Pencere baslik={tur === "gozetim" ? "Gözetim bildirimini WhatsApp’tan gönder" : "Teklifi WhatsApp’tan gönder"} sinif="crm-btn crm-btn-wa" dugme={<><MessageCircle size={15} /> WhatsApp</>}>{whatsapp(false)}</Pencere>}
            </div>
          </div>
          <div className="crm-kayit-ozet">
            <div><Ikon ikon={Wallet} renk="teal" /><div><span>Toplam (KDV hariç)</span><strong>{paraYaz(h.matrah)}</strong></div></div>
            {kar !== null && <div><Ikon ikon={TrendingUp} renk={dusuk ? "kirmizi" : "yesil"} /><div><span>Brüt kâr (%{kar})</span><strong className={dusuk ? "crm-borclu" : ""}>{paraYaz(h.matrah - h.alis)}</strong><small>Maliyet {paraYaz(h.alis)}{eksikMaliyet > 0 && `, ${eksikMaliyet} kalemin maliyeti bilinmiyor`}</small></div></div>}
            <div><Ikon ikon={CalendarClock} renk="mor" /><div><span>Geçerlilik</span><strong>{tarihYaz(t.gecerlilik)}</strong></div></div>
          </div>
        </section>

        {tur === "gozetim" && t.durum === "gonderildi" && (
          <section className="crm-kart crm-kart-ic crm-teklif-serit">
            <div><b>Otomatik hatırlatma</b>
              <p className="crm-not">{takip?.tarih
                ? tarihYaz(takip.tarih) + " · 09.00 · " + takip.alici + " — Yanıt veya işlem olmazsa bir kez gönderilir. Telefonla ya da e-postayla yanıt aldıysanız durdurun."
                : takip?.durum === "gitti" ? "Hatırlatma e-postası gönderildi."
                : takip?.durum === "gonderiliyor" ? "Gönderim işleniyor."
                : takip?.durum === "hata" ? "Gönderim doğrulanamadı. Yeniden göndermeden önce bildirim geçmişini kontrol edin."
                : takip?.durum === "durdu" ? "Bu bildirim için durduruldu." : "Planlanmış bir hatırlatma yok."}</p>
            </div>
            {takip?.tarih && <form action={gozetimHatirlatmaDurdur}>{kimlik}
              <input type="hidden" name="revizyon" value={t.revizyon} />
              <button className="crm-btn crm-btn-kucuk">Hatırlatmayı durdur</button>
            </form>}
          </section>
        )}
        {sertifikalar.length > 0 && (
          <section className="crm-kart crm-kart-ic crm-teklif-serit">
            <div><b>Sertifika süresi hatırlatması</b>
              {sertifikalar.map((s) => <p key={s.bitis} className="crm-not">{`Geçerlilik sonu ${tarihYaz(s.bitis)}: `}{
                s.durum === "bekliyor" ? `${tarihYaz(s.tarih)} · 09.00 · ${s.alici}${t.gecerlilik < s.tarih! && t.durum === "gonderildi" ? " — bildirimin yanıt süresi o gün dolmuş olacağı için bağlantı yerine e-postayla yanıt istenir" : ""}`
                : s.durum === "gitti" ? "gönderildi"
                : s.durum === "durdu" ? "durduruldu"
                : s.durum === "hata" ? "gönderim doğrulanamadı, bildirim geçmişini kontrol edin" : "gönderim işleniyor"}</p>)}
            </div>
            {sertifikalar.some((s) => s.durum === "bekliyor") && <form action={sertifikaTakibiDurdur}>{kimlik}<button className="crm-btn crm-btn-kucuk">Hatırlatmayı durdur</button></form>}
          </section>
        )}
        {t.durum === "gonderildi" && (
          <section className="crm-kart crm-kart-ic crm-teklif-serit">
            <div><b>Müşteri bağlantısı</b><code>{teklifUrl(t.token)}</code><small style={{ display: "block", marginTop: 4 }}>{t.goruntulenme ? `Bağlantı ilk kez ${zaman(t.goruntulenme)} tarihinde açıldı` : "Bağlantı henüz açılmadı"}</small></div>
            <Kopyala metin={teklifUrl(t.token)} />
            {teklifDurumu(t) === "gonderildi" && <Pencere baslik="Müşteriye hatırlat" sinif="crm-btn crm-btn-kucuk" dugme={<><BellRing size={14} /> Hatırlat</>}>{gonderim(true)}</Pencere>}
            {!bilgi && teklifDurumu(t) === "gonderildi" && <Pencere baslik="Müşteriye WhatsApp'tan hatırlat" sinif="crm-btn crm-btn-kucuk crm-btn-wa" dugme={<><MessageCircle size={14} /> WhatsApp&apos;tan hatırlat</>}>{whatsapp(true)}</Pencere>}
            <form action={teklifYanitiIsle} className="crm-dugmeler">
              {kimlik}
              <button name="durum" value="onaylandi" className="crm-btn crm-btn-kucuk"><ThumbsUp size={14} /> {tur === "gozetim" ? "Değişiklik yok, onayı kaydet" : "Onayı kaydet ve evrak bekle"}</button>
              <button name="durum" value="reddedildi" className="crm-btn crm-btn-kucuk"><ThumbsDown size={14} /> Onaylanmadı</button>
            </form>
          </section>
        )}
        {t.durum === "taslak" && (
          <section className="crm-kart crm-kart-ic crm-teklif-serit">
            <div><b>Teklif taslak durumunda</b><small>Müşteriye gönderin ya da müşteriyle anlaştıysanız onayı kaydedip evrak yükleme bağlantısını paylaşın.</small></div>
            <form action={teklifYanitiIsle}>{kimlik}<button name="durum" value="onaylandi" className="crm-btn crm-btn-kucuk"><ThumbsUp size={14} /> {tur === "gozetim" ? "Değişiklik yok, onayı kaydet" : "Onayı kaydet ve evrak bekle"}</button></form>
          </section>
        )}
        {(t.durum === "onaylandi" || t.durum === "reddedildi") && (
          <section className="crm-kart crm-kart-ic crm-teklif-serit">
            <Ikon ikon={t.durum === "onaylandi" ? CircleCheck : CircleX} renk={t.durum === "onaylandi" ? "yesil" : "kirmizi"} />
            <div>
              <b>{t.durum === "onaylandi" ? "Teklif onaylandı" : "Teklif onaylanmadı"}</b>
              {mevcut.length > 0 && <small>Tutar, fiyatı girilmemiş mevcut işlere yazılır: {mevcut.map((i) => isKodu(i.id)).join(", ")}.{yeniIs > 0 && ` Ayrıca ${yeniIs} yeni iş açılır.`}</small>}
              <small>{[[t.yanitlayan, t.yanitGorev].filter(Boolean).join(", "), zaman(t.yanitTarihi), t.yanitNotu].filter(Boolean).join(" · ")}</small>
            </div>
            {t.durum === "onaylandi" && !t.islenme && (isAcilir(tur) ? (
              <form action={tekliftenIsAc}>{kimlik}<Gonder bekle="İşleniyor"><Briefcase size={15} /> {mevcut.length ? "İşlere işle" : `İşleri aç (${t.kalemler.length})`}</Gonder></form>
            ) : (<>
              {isEmri && <Link href={`/crm/is-emri?teklif=${t.id}`} className={`crm-btn ${isEmriTam ? "" : "crm-btn-ana"}`}><ClipboardList size={15} /> {isEmriTam ? "İş emrini tekrar gönder" : "İş emri oluştur"}</Link>}
              <Pencere baslik={tur === "gozetim" ? "Gözetimler tamamlandı" : "Hizmet tamamlandı"} sinif={`crm-btn ${isEmri && !isEmriTam ? "" : "crm-btn-ana"}`} dugme={<><ReceiptText size={15} /> Tamamlandı, faturalandır</>}>
                <form action={tur === "gozetim" ? teklifGozetimleriniTamamla : teklifiCariyeIsle}>
                  {kimlik}
                  {tur === "gozetim" ? <p className="crm-not">Bildirimdeki bütün belgelerin gözetimi tamamlandı olur, tutarlar anlaşılan fiyatla fatura bekleyenlere eklenir. Yenilemeler için yeni iş açılır. Yalnızca bir belge tamamlandıysa o işin Gözetim takvimi sekmesinden tamamlayın.</p> : <p className="crm-not">{paraYaz(h.toplam)} (KDV dahil) müşterinin cari hesabına satış olarak yazılır ve fatura bekleyenlere eklenir.</p>}
                  <div className="crm-izgara"><label>Tamamlanma tarihi<input type="date" name="tarih" required defaultValue={bugun()} className="crm-girdi" /></label></div>
                  <Gonder bekle="İşleniyor">{tur === "gozetim" ? "Gözetimleri tamamla" : "Cariye işle"}</Gonder>
                </form>
              </Pencere>
            </>))}
            {tur === "gozetim" && t.durum === "reddedildi" && <TakipDugmesi musteriId={musteri.id} isler={await isSatirlari(eq(crmIsler.musteriId, musteri.id))} geri={`/crm/teklifler/${t.id}`} />}
            {t.islenme && <Link href={`/crm/cariler/${musteri.id}?sekme=${isAcilir(tur) || tur === "gozetim" ? "isler" : "cari"}`} className="crm-btn">{tur === "gozetim" ? "Sertifikaları gör" : isAcilir(tur) ? "Açılan işleri gör" : "Cari hesabı gör"}</Link>}
          </section>
        )}
      </div>

      {(t.durum === "inceleme" || t.durum === "evrak" || t.durum === "onaylandi") && (
        <section className="crm-kart crm-yazdirma">
          <div className="crm-kart-ust"><h2>Müşterinin yüklediği evraklar<small>{yuklenen.length}</small></h2></div>
          <div className="crm-kart-ic crm-teklif-serit">
            <div>{t.durum === "evrak" && <p>{[t.yanitlayan, t.yanitGorev, t.yanitNotu].filter(Boolean).join(" · ")}</p>}<b>Evrak yükleme bağlantısı</b><code>{teklifUrl(t.token)}</code><small style={{ display: "block", marginTop: 4 }}>{t.durum === "evrak" ? "Onay yanıtı kaydedildi. Gerekli evraklar bekleniyor." : t.durum === "inceleme" ? "Evraklar incelenmeyi bekliyor." : evrakYok && eksikEvrak.length ? `Müşterinin kartında resmî evrak yoktu, bu bağlantıdan isteniyor. Eksik: ${eksikEvrak.join(", ")}.` : tur === "gozetim" && !yuklenen.length ? "Değişiklik bildirilmedi. Yeni evrak gerekmiyor." : kartta.length && !yuklenen.length ? "Evraklar müşteri kartında kayıtlı, müşteriden istenmedi." : "Müşteri aynı bağlantıdan ek evrak yükleyebilir."}{t.evrakBildirimi && ` Son iletim: ${zaman(t.evrakBildirimi)}`}</small></div>
            <Kopyala metin={teklifUrl(t.token)} />
            {evrakYazisi && <>
              <Pencere baslik="Evrak yükleme bağlantısını gönder" sinif="crm-btn crm-btn-ana" dugme={<><Mail size={15} /> Evrak bağlantısını gönder</>}>
                <EpostaFormu key={evrakYazisi.yazi.metin} action={evrakIste} gizli={{ id: t.id }} alici={kime.email} danisman={kime.danisman?.unvan ?? null} adresKaydedilir yazi={evrakYazisi.yazi} baslik={YAZILAR.evrakIste.baslik} ozet={evrakIsteOzeti(musteri, eksikEvrak)} dugme={EVRAK_DUGMESI} dipnot={EVRAK_NOTU} denemeAdresi={ayar.denemeEposta} />
              </Pencere>
              <Pencere baslik="Evrak bağlantısını WhatsApp’tan gönder" sinif="crm-btn crm-btn-wa" dugme={<><MessageCircle size={15} /> WhatsApp</>}>
                <WhatsAppFormu action={evrakWhatsApp} gizli={{ id: t.id }} numara={kime.whatsapp} danisman={kime.danisman?.unvan ?? null} metin={evrakYazisi.wa} />
              </Pencere>
            </>}
          </div>
          <div className="crm-kart-ic">
            <b>Unvan ve adres kontrolü</b>
            <p className="crm-not">Vergi levhasını merkez adresiyle, şube belgelerini ilgili faaliyet adresiyle karşılaştırın. Şube adresinin merkezden farklı olması tek başına değişiklik değildir.</p>
            {alanlar.map(alan => {
              const eski = (t.detay.teyit?.once ?? mevcutBilgi(musteri, t.detay))[alan];
              const yeni = t.detay.teyit?.sonra[alan];
              return <p key={alan} style={{ whiteSpace: "pre-line" }}><b>{alanAdlari[alan]}</b> · {eski || "—"}{yeni && yeni !== eski && <strong> → {yeni}</strong>}</p>;
            })}
            {t.detay.kontrolNotu && <p>{t.detay.kontrolNotu}</p>}
          </div>
          {yuklenen.map((e) => (
            <div key={e.id} className="crm-olay"><Ikon ikon={FileText} renk="teal" /><div><a href={`/api/crm/evrak/${e.id}`} target="_blank" className="crm-bag"><b>{e.ad}</b></a><small>{e.dosyaAdi} · {zaman(e.olusturulma)}</small></div></div>
          ))}
          {kartta.length > 0 && <p className="crm-not" style={{ margin: "0 18px 14px" }}>Kartta kayıtlı güncel evraklar, müşteriden istenmez: <Link href={`/crm/cariler/${t.musteriId}?sekme=evraklar`} className="crm-bag">{kartta.map((x) => EVRAK_ADLARI[x]).join(", ")}</Link></p>}
          {t.durum === "inceleme" && <div className="crm-kart-ic">
            <form action={evrakKontrol}>{kimlik}
              <label><input type="checkbox" name="dogrulandi" required /> Güncel belgeleri, unvanı ve her adresi doğruladım. Bildirilen değişiklikleri müşteri kartına uygula.</label>
              <button className="crm-btn crm-btn-ana" name="sonuc" value="uygun">Kontrolü tamamla</button>
            </form>
            <form action={evrakKontrol} style={{ marginTop: 14 }}>{kimlik}
              <label>Güncel belge talebi<input name="not" className="crm-girdi" maxLength={500} required placeholder="Örneğin şube adresini gösteren güncel faaliyet belgesi" /></label>
              <button className="crm-btn" name="sonuc" value="eksik">Yüklemeyi yeniden aç</button>
              <p className="crm-not">Not müşterinin mevcut bağlantısında görünür. Bağlantıyı müşteriye tekrar iletin.</p>
            </form>
          </div>}
        </section>
      )}

      {gozetimler.length > 0 && (
        <section className="crm-kart crm-yazdirma">
          <div className="crm-kart-ust"><h2>Bildirimdeki belgeler<small>{gozetimler.length}</small></h2></div>
          <div className="crm-liste">
            {gozetimler.map(({ g, is }) => (
              <Link key={g.id} href={`/crm/isler/${is.id}?sekme=gozetim`}><Ikon ikon={CalendarClock} renk="sari" /><div><b>{is.standart}</b><small>{gozetimAdi(g)} · {tarihYaz(g.planlananTarih)}{g.isEmriTarihi && ` · iş emri gönderildi: ${zaman(g.isEmriTarihi)}`}</small></div><Durum kod={g.durum} /></Link>
            ))}
          </div>
        </section>
      )}

      <TeklifBelgesi t={t} musteri={musteri} />

      <div className="crm-yazdirma">
        {epostalar.length > 0 && (
          <section className="crm-kart" style={{ marginTop: 16 }}>
            <div className="crm-kart-ust"><h2>Gönderimler<small>{epostalar.length}</small></h2></div>
            {epostalar.map((e) => (
              <div key={e.id} className="crm-olay"><Ikon ikon={e.kanal === "whatsapp" ? MessageCircle : Mail} renk={!e.basarili || e.teslim === "ulasmadi" || e.teslim === "spam" ? "kirmizi" : "teal"} /><div><b>{e.konu}</b><small>{e.alici} · {zaman(e.olusturulma)}{e.basarili ? "" : " · gönderilemedi"}{e.teslim && ` · ${TESLIM_DURUMLARI[e.teslim as TeslimDurumu]}${e.teslimTarihi ? ` (${zaman(e.teslimTarihi)})` : ""}`}</small></div></div>
            ))}
          </section>
        )}
        {!t.islenme && <div style={{ marginTop: 16 }}><Sil id={t.id} action={teklifSil} etiket="Teklifi sil" /></div>}
      </div>
    </>
  );
}

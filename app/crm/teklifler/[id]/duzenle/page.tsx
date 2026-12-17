import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft, TriangleAlert } from "lucide-react";
import { AKREDITESIZ, EGITIM_YONTEMLERI, otomatikTutar, TEKLIF_TURLERI, teklifHesapla, type TeklifTuru } from "@/lib/crm/teklif";
import { teklifGetir } from "@/lib/crm/teklif-veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import { TeklifIkon } from "../../../_parcalar";
import TeklifDuzenleyici from "../../../_TeklifDuzenleyici";

/** Kuruş → form metni; 0 da yazılır (maliyetsiz kalem). */
const girdi = (k: number) => (k / 100).toFixed(2).replace(".", ",").replace(/,00$/, "");

export default async function TeklifDuzenle({ params }: { params: Promise<{ id: string }> }) {
  await oturumGerekli();
  const k = await teklifGetir(Number((await params).id));
  if (!k) notFound();
  const { t } = k;
  if (t.durum === "onaylandi" || t.durum === "evrak" || t.durum === "inceleme") redirect(`/crm/teklifler/${t.id}`);
  const tur = t.tur as TeklifTuru;
  const d = t.detay;
  const h = teklifHesapla(t);
  // Taslakta elle değiştirilmemiş tutar, seçilen ürünlerle birlikte güncellenmeye devam eder.
  const otomatik = t.durum === "taslak" && t.kalemler.every((x) => x.alis !== undefined) && h.matrah === otomatikTutar(h.alis);
  return (
    <>
      <Link href={`/crm/teklifler/${t.id}`} className="crm-geri"><ChevronLeft size={15} /> {t.no}</Link>
      <div className="crm-baslik"><div><TeklifIkon tur={tur} /><div><h1>{TEKLIF_TURLERI[tur].ad} teklifini düzenle</h1><p>{k.musteri.unvan}</p></div></div></div>
      {t.durum !== "taslak" && <p className="crm-talep-uyari"><TriangleAlert size={16} /> Bu teklif müşteriye gitti. Kaydettiğinizde yeni revizyon olur ve yeniden göndermeniz gerekir.</p>}
      <TeklifDuzenleyici
        ilk={{
          id: t.id, tur, musteriId: t.musteriId, yeni: { unvan: "", yetkili: "", email: "", telefon: "" }, tarih: t.tarih, gecerlilik: t.gecerlilik,
          tutar: otomatik ? "" : girdi(h.matrah), odeme: t.odeme ?? "", sartlar: t.sartlar ?? "",
          detay: {
            adresler: d.adresler ?? "", calisan: d.calisan ?? "", kapsam: d.kapsam ?? "", kapsamEn: d.kapsamEn ?? "", yontem: d.yontem ?? EGITIM_YONTEMLERI[0], yer: d.yer ?? "", egitimTarihi: d.egitimTarihi ?? "", baslangic: d.baslangic ?? "", gozetim: d.gozetim ? girdi(d.gozetim) : "",
            plan: (d.plan ?? []).map((a) => ({ ...a, bas: String(a.bas), sure: String(a.sure) })),
          },
          kalemler: t.kalemler.map((x) => ({
            ad: x.ad, akreditasyon: tur === "sistem" ? x.akreditasyon || AKREDITESIZ : "", urun: x.urun ?? "", marka: x.marka ?? "", tip: x.tip ?? "", slug: x.slug ?? "",
            miktar: String(x.miktar), birim: x.birim, maliyet: x.alis === undefined ? "" : girdi(x.alis), gozetimId: x.gozetimId,
          })),
        }}
      />
    </>
  );
}

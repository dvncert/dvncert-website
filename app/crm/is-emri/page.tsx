import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { ChevronLeft, ClipboardList } from "lucide-react";
import { db } from "@/lib/db";
import { crmCariler, crmTedarikciUrunleri } from "@/lib/db/schema";
import { crmAyarlari, yaziSablonu } from "@/lib/crm/ayarlar";
import { gozetimAdi } from "@/lib/crm/hesap";
import { isEmriKaydi } from "@/lib/crm/is-emri";
import { evrakListesi } from "@/lib/crm/veri";
import { belgeBilgisi } from "@/lib/crm/yazilar";
import { oturumGerekli } from "@/lib/crm/yetki";
import IsEmriFormu from "../_IsEmriFormu";
import { Ikon } from "../_parcalar";
import { FormKoru } from "../_Pencere";

export const metadata = { title: "Gözetim iş emri" };

/** Müşterinin onayladığı gözetimi tedarikçiye iş emri olarak gönderme ekranı. */
export default async function IsEmriSayfasi({ searchParams }: { searchParams: Promise<{ teklif?: string; gozetim?: string }> }) {
  await oturumGerekli();
  const q = await searchParams;
  const k = await isEmriKaydi(q.teklif, q.gozetim);
  if (!k) notFound();
  const { musteri, satirlar } = k;
  const [tedarikciler, urunler, evraklar, sablon, { denemeEposta }] = await Promise.all([
    db.select({ id: crmCariler.id, unvan: crmCariler.unvan, email: crmCariler.email, yetkili: crmCariler.yetkili }).from(crmCariler).where(and(eq(crmCariler.tip, "tedarikci"), eq(crmCariler.aktif, true))).orderBy(asc(crmCariler.unvan)),
    db.select({ tedarikciId: crmTedarikciUrunleri.tedarikciId, ad: crmTedarikciUrunleri.ad, akreditasyon: crmTedarikciUrunleri.akreditasyon, fiyat: crmTedarikciUrunleri.fiyat }).from(crmTedarikciUrunleri).where(eq(crmTedarikciUrunleri.aktif, true)),
    evrakListesi(musteri.id),
    yaziSablonu("isEmri"),
    crmAyarlari(),
  ]);
  return (
    <>
      <Link href={k.geri} className="crm-geri"><ChevronLeft size={15} /> {musteri.unvan}</Link>
      <div className="crm-baslik">
        <div><Ikon ikon={ClipboardList} renk="teal" /><div><h1>Gözetim iş emri</h1><p>Her standardın akreditasyonunu ve tedarikçisini seçin; her tedarikçiye yalnızca kendi standartları gider</p></div></div>
      </div>
      <FormKoru anahtar="is-emri">
        <IsEmriFormu
          key={satirlar.map(({ g }) => g.isEmriTarihi?.getTime() ?? 0).join("-")}
          gizli={k.teklifId ? { ad: "teklif", deger: k.teklifId } : { ad: "gozetim", deger: satirlar[0].g.id }}
          musteri={{ id: musteri.id, unvan: musteri.unvan, adresler: musteri.belgeAdresleri ?? musteri.adres ?? "" }}
          satirlar={satirlar.map(({ g, is }) => ({
            id: is.id, standart: is.standart, akreditasyon: g.akreditasyon ?? is.akreditasyon, tedarikciId: g.tedarikciId ?? is.tedarikciId, alis: g.alisFiyati, alisFaturali: g.alisFaturali, onaylanan: is.akreditasyon,
            kapsam: is.kapsam ?? "", kapsamEn: is.kapsamEn ?? "", islem: gozetimAdi(g), bilgi: belgeBilgisi(g, is),
            gonderildi: g.isEmriTarihi?.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) ?? null,
          }))}
          tedarikciler={tedarikciler}
          urunler={urunler}
          evraklar={evraklar.filter((e) => e.tur !== "belge").map(({ id, tur, ad, dosyaAdi, boyut }) => ({ id, tur, ad, dosyaAdi, boyut }))}
          sablon={sablon}
          denemeAdresi={denemeEposta}
        />
      </FormKoru>
    </>
  );
}

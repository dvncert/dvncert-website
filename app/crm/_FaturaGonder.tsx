"use client";

import { MessageCircle } from "lucide-react";
import { odemeBilgisi, waDoldur } from "@/lib/crm/whatsapp";
import { faturaDegerleri, faturaOzeti, YAZILAR, type Yazi, yaziDoldur } from "@/lib/crm/yazilar";
import EpostaFormu from "./_EpostaFormu";
import { faturaGonder } from "./fatura-actions";
import Pencere from "./_Pencere";
import WhatsAppFormu from "./_WhatsApp";
import { faturaWhatsApp } from "./whatsapp-actions";

export type FaturaAlicisi = { unvan: string; yetkili: string; email: string | null; danisman: string | null; sablon: Yazi; whatsapp: string | null; waSablon: string; denemeAdresi: string; banka: [string, string][] };
type Fatura = Parameters<typeof faturaOzeti>[0] & { parasutId: string; evrakId: number | null; /** Faturanın oturumsuz açılan PDF bağlantısı; verilirse WhatsApp düğmesi de çıkar. */ baglanti?: string };

/** Fatura PDF'ini e-postayla ve WhatsApp'tan gönderme pencereleri. */
export default function FaturaGonder({ f, kime, geri, dugme, sinif }: { f: Fatura; kime: FaturaAlicisi; geri: string; dugme: React.ReactNode; sinif?: string }) {
  const degerler = faturaDegerleri(f, kime.unvan, kime.yetkili), kucuk = sinif?.includes("crm-btn-kucuk");
  return (
    <>
      <Pencere baslik={`${f.no ?? "Fatura"}: e-postayla gönder`} kimlik={f.parasutId} sinif={sinif} dugme={dugme}>
        <EpostaFormu
          action={faturaGonder}
          gizli={{ parasutId: f.parasutId, geri }}
          alici={kime.email}
          danisman={kime.danisman}
          yazi={yaziDoldur(kime.sablon, degerler, Boolean(kime.danisman))}
          baslik={YAZILAR.fatura.baslik}
          ozet={faturaOzeti(f, kime.unvan)}
          denemeAdresi={kime.denemeAdresi}
          banka={kime.banka}
          pdf={{ ad: `${f.no ?? "Fatura"}.pdf`, href: `/api/crm/evrak/${f.evrakId}` }}
        />
      </Pencere>
      {f.baglanti && (
        <Pencere baslik={`${f.no ?? "Fatura"}: WhatsApp'tan gönder`} kimlik={f.parasutId} sinif={`crm-btn crm-btn-wa ${kucuk ? "crm-btn-kucuk" : ""}`} dugme={<><MessageCircle size={kucuk ? 14 : 15} /> WhatsApp</>}>
          <WhatsAppFormu
            action={faturaWhatsApp}
            gizli={{ parasutId: f.parasutId, geri }}
            numara={kime.whatsapp}
            danisman={kime.danisman}
            metin={waDoldur(kime.waSablon, { ...degerler, ...(f.paraBirimi === "TRL" ? {} : { tutar: "faturada yazan tutar" }), baglanti: f.baglanti, odemeBilgisi: odemeBilgisi(kime.banka) }, Boolean(kime.danisman))}
          />
        </Pencere>
      )}
    </>
  );
}

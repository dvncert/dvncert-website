"use client";

import { TEKLIF_EPOSTA_DUGMESI, TEKLIF_EPOSTA_NOTU } from "@/lib/crm/teklif";
import EpostaFormu from "./_EpostaFormu";
import { teklifGonder } from "./teklif-actions";

export default function TeklifGonder({ id, alici, danisman, yazi, baslik, ozet, denemeAdresi, banka, pdfAdi }: { id: number; alici: string | null; danisman: string | null; yazi: { konu: string; metin: string }; baslik: string; ozet: [string, string][]; denemeAdresi: string; banka: [string, string][]; pdfAdi: string }) {
  return (
    <EpostaFormu
      key={yazi.metin}
      action={teklifGonder} gizli={{ id }} alici={alici} danisman={danisman} yazi={yazi} baslik={baslik} ozet={ozet} denemeAdresi={denemeAdresi} banka={banka}
      dugme={TEKLIF_EPOSTA_DUGMESI} dipnot={TEKLIF_EPOSTA_NOTU} pdf={{ ad: pdfAdi, href: `/api/crm/teklif/${id}/pdf` }}
    />
  );
}

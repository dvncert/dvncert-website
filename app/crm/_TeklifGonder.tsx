"use client";

import { TEKLIF_EPOSTA_DUGMESI, TEKLIF_EPOSTA_NOTU } from "@/lib/crm/teklif";
import { GOZETIM_DUGMESI, GOZETIM_NOTU } from "@/lib/crm/gozetim-eposta";
import EpostaFormu from "./_EpostaFormu";
import { teklifGonder } from "./teklif-actions";

export default function TeklifGonder({ bilgi, gozetim, id, alici, danisman, yazi, baslik, ozet, denemeAdresi, banka, pdfAdi }: { bilgi: boolean; gozetim: boolean; id: number; alici: string | null; danisman: string | null; yazi: { konu: string; metin: string }; baslik: string; ozet: [string, string][]; denemeAdresi: string; banka: [string, string][]; pdfAdi: string }) {
  return (
    <EpostaFormu
      key={yazi.metin}
      action={teklifGonder} gizli={{ id }} alici={alici} danisman={danisman} adresKaydedilir={gozetim} yazi={yazi} baslik={baslik} ozet={bilgi ? [] : ozet} denemeAdresi={denemeAdresi} banka={bilgi ? undefined : banka}
      dugme={bilgi ? undefined : gozetim ? GOZETIM_DUGMESI : TEKLIF_EPOSTA_DUGMESI} dipnot={bilgi ? undefined : gozetim ? GOZETIM_NOTU : TEKLIF_EPOSTA_NOTU} pdf={bilgi ? undefined : { ad: pdfAdi, href: `/api/crm/teklif/${id}/pdf` }}
    />
  );
}

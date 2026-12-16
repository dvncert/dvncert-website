"use client";

import { faturaDegerleri, faturaOzeti, YAZILAR, type Yazi, yaziDoldur } from "@/lib/crm/yazilar";
import EpostaFormu from "./_EpostaFormu";
import { faturaGonder } from "./fatura-actions";
import Pencere from "./_Pencere";

export type FaturaAlicisi = { unvan: string; yetkili: string; email: string | null; danisman: string | null; sablon: Yazi; denemeAdresi: string; banka: [string, string][] };
type Fatura = Parameters<typeof faturaOzeti>[0] & { parasutId: string; evrakId: number | null };

/** Fatura PDF'ini e-postayla gönderme penceresi. */
export default function FaturaGonder({ f, kime, geri, dugme, sinif }: { f: Fatura; kime: FaturaAlicisi; geri: string; dugme: React.ReactNode; sinif?: string }) {
  return (
    <Pencere baslik={`${f.no ?? "Fatura"}: e-postayla gönder`} kimlik={f.parasutId} sinif={sinif} dugme={dugme}>
      <EpostaFormu
        action={faturaGonder}
        gizli={{ parasutId: f.parasutId, geri }}
        alici={kime.email}
        danisman={kime.danisman}
        yazi={yaziDoldur(kime.sablon, faturaDegerleri(f, kime.unvan, kime.yetkili), Boolean(kime.danisman))}
        baslik={YAZILAR.fatura.baslik}
        ozet={faturaOzeti(f, kime.unvan)}
        denemeAdresi={kime.denemeAdresi}
        banka={kime.banka}
        pdf={{ ad: `${f.no ?? "Fatura"}.pdf`, href: `/api/crm/evrak/${f.evrakId}` }}
      />
    </Pencere>
  );
}

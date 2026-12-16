"use client";

import { Mail } from "lucide-react";
import { faturaGonder } from "./fatura-actions";
import Gonder from "./_Gonder";
import Pencere from "./_Pencere";

/** Fatura PDF'ini e-postayla gönderme penceresi. Alıcı önerilir, gönderimden önce değiştirilebilir. */
export default function FaturaGonder({ parasutId, no, alici, danisman, geri, dugme, sinif }: { parasutId: string; no: string | null; alici: string | null; danisman: string | null; geri: string; dugme: React.ReactNode; sinif?: string }) {
  return (
    <Pencere baslik={`${no ?? "Fatura"}: e-postayla gönder`} kimlik={parasutId} sinif={sinif} dugme={dugme}>
      <form action={faturaGonder}>
        <input type="hidden" name="parasutId" value={parasutId} />
        <input type="hidden" name="geri" value={geri} />
        <p className="crm-not">Faturanın PDF&apos;i e-postaya eklenir.{danisman && ` Bu müşterinin yazışmaları danışmana gider: ${danisman}.`}</p>
        <div className="crm-izgara">
          <label className="crm-tam">Alıcı<input type="email" name="alici" required defaultValue={alici ?? ""} maxLength={255} className="crm-girdi" /></label>
          <label className="crm-tam">E-postaya eklenecek not (isteğe bağlı)<textarea name="not" rows={3} maxLength={2000} className="crm-girdi" /></label>
        </div>
        <Gonder bekle="Gönderiliyor"><Mail size={15} /> Faturayı gönder</Gonder>
      </form>
    </Pencere>
  );
}

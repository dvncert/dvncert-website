"use client";

import { Link2Off } from "lucide-react";
import { eslesmeKaldir } from "../parasut-actions";

export default function EslesmeKaldir({ id }: { id: number }) {
  return (
    <form action={eslesmeKaldir} onSubmit={(e) => !confirm("Bu eşleşme kaldırılsın mı? Müşterinin Paraşüt'ten gelen faturaları ve tahsilatları carisinden çıkar.") && e.preventDefault()}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="crm-ikon-btn" aria-label="Eşleşmeyi kaldır" title="Eşleşmeyi kaldır"><Link2Off size={16} strokeWidth={1.75} /></button>
    </form>
  );
}

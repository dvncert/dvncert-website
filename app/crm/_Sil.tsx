"use client";

import { Trash2 } from "lucide-react";

/** Onaylı silme düğmesi. Etiket verilmezse yalnızca çöp kutusu ikonu görünür. */
export default function Sil({ id, action, etiket, uyari }: { id: number; action: (fd: FormData) => Promise<void>; etiket?: string; uyari?: string }) {
  return (
    <form action={action} onSubmit={(e) => !confirm(uyari ?? "Silmek istediğinize emin misiniz? Bu işlem geri alınamaz.") && e.preventDefault()}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className={etiket ? "crm-btn crm-btn-tehlike" : "crm-ikon-btn crm-btn-tehlike"} aria-label={etiket ?? "Sil"} title={etiket ?? "Sil"}>
        <Trash2 size={16} strokeWidth={1.75} />{etiket}
      </button>
    </form>
  );
}

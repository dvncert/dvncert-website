"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function Kopyala({ metin }: { metin: string }) {
  const [tamam, setTamam] = useState(false);
  return (
    <button type="button" className="crm-btn crm-btn-kucuk" onClick={async () => { await navigator.clipboard.writeText(metin); setTamam(true); setTimeout(() => setTamam(false), 2000); }}>
      {tamam ? <><Check size={14} /> Kopyalandı</> : <><Copy size={14} /> Bağlantıyı kopyala</>}
    </button>
  );
}

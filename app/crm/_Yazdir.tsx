"use client";

import { Printer } from "lucide-react";

/** Tarayıcının yazdırma penceresinde "PDF olarak kaydet" seçilir; dosya adı sayfa başlığından gelir. */
export default function Yazdir() {
  return <button type="button" className="crm-btn" onClick={() => window.print()}><Printer size={15} /> Yazdır / PDF</button>;
}

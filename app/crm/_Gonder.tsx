"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";

/** Gönderim sürerken kilitlenir; çift tıklamada ikinci e-posta çıkmaz. */
export default function Gonder({ children, bekle, sinif = "crm-btn crm-btn-ana" }: { children: React.ReactNode; bekle: string; sinif?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={sinif} disabled={pending}>{pending ? <><LoaderCircle size={15} className="crm-don" /> {bekle}</> : children}</button>;
}

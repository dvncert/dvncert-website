"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";

/** Gönderim sürerken kilitlenir; çift tıklamada ikinci e-posta çıkmaz. */
export default function Gonder({ children, bekle }: { children: React.ReactNode; bekle: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className="crm-btn crm-btn-ana" disabled={pending}>{pending ? <><LoaderCircle size={15} className="crm-don" /> {bekle}</> : children}</button>;
}

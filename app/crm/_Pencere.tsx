"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useSonuc } from "./_Bildirim";

/** Son gönderilen form. Sunucu hata dönünce sayfa yeniden kurulur; yazılanlar buradan geri gelir. */
let son: { anahtar: string; alanlar: [string, string][] } | null = null;

function sakla(anahtar: string, form: HTMLFormElement) {
  const alanlar = [...new FormData(form)].filter((x): x is [string, string] => typeof x[1] === "string" && !x[0].startsWith("$"));
  son = { anahtar, alanlar };
}

/** Alanları doldurur; React'in denetlediği alanlar da güncellensin diye olay tetiklenir. */
function geriYukle(form: HTMLFormElement, alanlar: [string, string][]) {
  for (const el of form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[name]")) {
    if (el.type === "hidden" || el.name.startsWith("$")) continue;
    const deger = alanlar.find(([ad]) => ad === el.name)?.[1];
    if (el.type === "checkbox") {
      if ((el as HTMLInputElement).checked !== (deger !== undefined)) el.click();
    } else if (deger !== undefined && el.value !== deger) {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")!.set!.call(el, deger);
      el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
    }
  }
}

/** Hatalı gönderimden ya da denemeden sonra formu yazılanlarla geri getirir; pencere kapandıysa yeniden açar. */
function useFormKoru<T extends HTMLElement>(anahtar: string, ac?: (el: T) => void) {
  const ref = useRef<T>(null);
  const { metin, hata, deneme, damga } = useSonuc();
  useEffect(() => {
    if (!(hata || deneme) || !ref.current || son?.anahtar !== anahtar) return;
    const { alanlar } = son;
    son = null;
    const kimlik = alanlar.find(([ad]) => ad === "id")?.[1];
    const form = [...ref.current.querySelectorAll("form")].find((f) => (f.querySelector<HTMLInputElement>("input[type=hidden][name=id]")?.value ?? undefined) === kimlik);
    if (!form) return;
    ac?.(ref.current);
    geriYukle(form, alanlar);
  }, [hata, deneme, damga, anahtar, ac]);
  return { ref, basarili: metin && !hata && !deneme ? damga : "", hataMetni: hata ? metin : "", denemeMetni: deneme ? metin : "", gonderildi: (e: React.FormEvent) => sakla(anahtar, e.target as HTMLFormElement) };
}

export function FormKoru({ anahtar, children }: { anahtar: string; children: React.ReactNode }) {
  const { ref, gonderildi } = useFormKoru<HTMLDivElement>(anahtar);
  return <div ref={ref} onSubmit={gonderildi}>{children}</div>;
}

const ac = (d: HTMLDialogElement) => { if (!d.open) d.showModal(); };

/** Düğme + açılır pencere. Düğme verilmezse hemen açılır ve kapanınca onKapat çağrılır. Kayıt başarılıysa kapanır; hata varsa ya da test maili gönderildiyse mesajla açık kalır. */
export default function Pencere({ dugme, baslik, sinif = "crm-btn", kimlik = "", onKapat, children }: { dugme?: React.ReactNode; onKapat?: () => void; baslik: string; sinif?: string; kimlik?: string | number; children: React.ReactNode }) {
  const { ref, basarili, hataMetni, denemeMetni, gonderildi } = useFormKoru<HTMLDialogElement>(`${baslik}:${kimlik}`, ac);
  // Yönlendirme sayfayı her zaman yeniden kurmaz; başarılı kayıtta pencere açıkça kapatılır.
  useEffect(() => {
    if (basarili) ref.current?.close();
  }, [basarili, ref]);
  const dugmesiz = !dugme;
  useEffect(() => {
    if (dugmesiz && ref.current) ac(ref.current);
  }, [dugmesiz, ref]);
  return (
    <>
      {dugme && <button type="button" className={sinif} onClick={() => ref.current?.showModal()}>{dugme}</button>}
      <dialog ref={ref} className="crm-pencere" aria-label={baslik} onSubmit={gonderildi} onClose={(e) => { if (!e.currentTarget.open) onKapat?.(); }}>
        <div className="crm-pencere-ust">
          <h2>{baslik}</h2>
          <button type="button" aria-label="Kapat" onClick={() => ref.current?.close()}><X size={18} /></button>
        </div>
        <div className="crm-pencere-ic">
          {hataMetni && <div role="alert" className="crm-mesaj crm-mesaj-hata">{hataMetni}</div>}
          {denemeMetni && <div role="status" className="crm-mesaj">{denemeMetni}</div>}
          {children}
        </div>
      </dialog>
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { epostaHtml, paragraflaraBol } from "@/lib/eposta-sablon";
import { basimMetni, basimOzeti, YAZILAR, type Yazi } from "@/lib/crm/yazilar";
import { EpostaOnizleme } from "./_EpostaFormu";

type Props = { yazi: Yazi; unvan: string; isler: { id: number; standart: string; akreditasyon: string }[]; evraklar: { id: number; ad: string }[] };

/** Basım talebinin konusu, metni ve önizlemesi. Önizleme, sayfadaki formun o anki halinden kurulur. */
export default function TalepYazisi({ yazi, unvan, isler, evraklar }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState("");
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const kur = () => {
      const fd = new FormData(form), oku = (ad: string) => String(fd.get(ad) ?? "").trim();
      const ekler = evraklar.filter((e) => fd.has(`evrak-${e.id}`)).map((e) => e.ad);
      setHtml(epostaHtml({
        baslik: YAZILAR.basim.baslik,
        paragraflar: paragraflaraBol(basimMetni(oku("metin"), ekler.length > 0, oku("not"))),
        satirlar: basimOzeti({
          unvan,
          adresler: oku("belgeAdresleri").split(/\r?\n/).map((a) => a.trim()).filter(Boolean),
          isler: isler.filter((i) => fd.has(`is-${i.id}`)).map((i) => ({ ...i, kapsam: oku(`kapsam-${i.id}`), kapsamEn: oku(`kapsamEn-${i.id}`) })),
          evraklar: ekler,
        }),
      }));
    };
    kur();
    form.addEventListener("input", kur);
    return () => form.removeEventListener("input", kur);
  }, [unvan, isler, evraklar]);
  return (
    <div ref={ref}>
      <div className="crm-izgara" style={{ marginTop: 0 }}>
        <label className="crm-tam">Konu<input name="konu" required maxLength={200} defaultValue={yazi.konu} className="crm-girdi" /></label>
        <label className="crm-tam">Metin<textarea name="metin" required rows={5} maxLength={4000} defaultValue={yazi.metin} className="crm-girdi" /></label>
        <label className="crm-tam">Tedarikçiye not (isteğe bağlı)<textarea name="not" rows={2} maxLength={2000} className="crm-girdi" /></label>
      </div>
      <EpostaOnizleme html={html} />
    </div>
  );
}

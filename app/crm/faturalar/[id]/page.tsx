import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, CalendarClock, ChevronLeft, CircleCheck, Download, Eye, Hash, Mail, MapPin, NotebookText, ReceiptText, Send, UserRound, Wallet } from "lucide-react";
import { crmAyarlari, waSablonu, yaziSablonu } from "@/lib/crm/ayarlar";
import { bankaSatirlari } from "@/lib/crm/banka";
import { faturaUrl } from "@/lib/crm/fatura-baglantisi";
import { kesimGetir } from "@/lib/crm/fatura-kes";
import { dbKurus, kdvHesapla, paraYaz, tarihYaz } from "@/lib/crm/hesap";
import { muhatap } from "@/lib/crm/veri";
import { oturumGerekli } from "@/lib/crm/yetki";
import FaturaGonder from "../../_FaturaGonder";
import { Bilgiler, Ikon } from "../../_parcalar";
import Kesim from "../_Kesim";

const zaman = (d: Date) => d.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });

export default async function FaturaSayfasi({ params }: { params: Promise<{ id: string }> }) {
  await oturumGerekli();
  const r = await kesimGetir(Number((await params).id));
  if (!r) notFound();
  const { k, cari, f } = r;
  const kesildi = k.durum === "kesildi";
  const t = kdvHesapla(dbKurus(k.matrah), k.kdvOrani);
  const [kime, sablon, ayar, wa] = await Promise.all([muhatap(cari), yaziSablonu("fatura"), crmAyarlari(), waSablonu("fatura")]);
  return (
    <>
      <Link href="/crm/faturalar" className="crm-geri"><ChevronLeft size={15} /> Faturalar</Link>
      <section className="crm-kart">
        <div className="crm-kayit">
          <Ikon ikon={kesildi ? CircleCheck : ReceiptText} renk={kesildi ? "yesil" : "mor"} />
          <div>
            <div className="crm-kayit-ust"><span className={`crm-etiket ${kesildi ? "crm-etiket-iyi" : "crm-etiket-uyari"}`}>{kesildi ? (f?.eBelge?.startsWith("e_invoices") ? "e-Fatura kesildi" : "e-Arşiv fatura kesildi") : "Henüz kesilmedi"}</span></div>
            <h1>{kesildi ? `Fatura ${f?.no ?? ""}` : "Fatura kesimi"}</h1>
            <p><Link href={`/crm/cariler/${cari.id}?sekme=${cari.parasutId ? "faturalar" : "genel"}`} className="crm-bag"><Building2 size={14} /> {cari.unvan}</Link></p>
          </div>
          {f?.evrakId && kesildi && (
            <div className="crm-dugmeler">
              <a className="crm-btn" href={`/api/crm/evrak/${f.evrakId}`} target="_blank" rel="noreferrer"><Eye size={15} /> PDF&apos;i aç</a>
              <a className="crm-btn" href={`/api/crm/evrak/${f.evrakId}?indir=1`}><Download size={15} /> İndir</a>
              <FaturaGonder f={{ ...f, baglanti: faturaUrl(f.parasutId) }} kime={{ whatsapp: kime.whatsapp, waSablon: wa.metin, unvan: cari.unvan, yetkili: kime.yetkili, email: kime.email, danisman: kime.danisman?.unvan ?? null, sablon, denemeAdresi: ayar.denemeEposta, banka: bankaSatirlari(ayar) }} geri={`/crm/faturalar/${k.id}`} sinif="crm-btn crm-btn-ana" dugme={<><Send size={15} /> {f.epostaTarihi ? "Yeniden gönder" : kime.danisman ? "Danışmana gönder" : "Müşteriye gönder"}</>} />
            </div>
          )}
        </div>
        <div className="crm-kayit-ozet">
          <div><Ikon ikon={Wallet} renk="teal" /><div><span>Genel toplam</span><strong>{paraYaz(t.toplam)}</strong><small>{paraYaz(t.matrah)} + {paraYaz(t.kdv)} KDV</small></div></div>
          <div><Ikon ikon={CalendarClock} renk="mor" /><div><span>Fatura tarihi</span><strong>{tarihYaz(k.tarih)}</strong><small>Vade {tarihYaz(k.vade)}</small></div></div>
          <div><Ikon ikon={Mail} renk={f?.epostaTarihi ? "yesil" : "sari"} /><div><span>Müşteriye gönderim</span><strong>{f?.epostaTarihi ? "Gönderildi" : "Gönderilmedi"}</strong>{f?.epostaTarihi && <small>{f.epostaAlici} · {zaman(f.epostaTarihi)}</small>}</div></div>
        </div>
      </section>
      {!(kesildi && (f?.evrakId || !f)) && <Kesim id={k.id} ilkHata={k.hata ?? ""} kesildi={kesildi} />}
      <section className="crm-kart crm-kart-ic">
        <Bilgiler
          satirlar={[
            ["Açıklama", k.aciklama, NotebookText],
            ["Vergi dairesi / no", [cari.vergiDairesi, cari.vergiNo].filter(Boolean).join(" / "), Hash],
            ["Fatura adresi", cari.adres, MapPin],
            ["İşlemi başlatan", k.olusturan, UserRound],
          ]}
        />
      </section>
    </>
  );
}

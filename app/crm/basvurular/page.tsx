import { TEKLIF_TURLERI } from "@/lib/crm/teklif";
import Sil from "../_Sil";
import { basvuruSil } from "../actions";
import TeknikBelgeler from "../_TeknikBelgeler";
import Link from "next/link";
import { oturumGerekli } from "@/lib/crm/yetki";
import { basvurular } from "@/lib/crm/basvuru";

export default async function Basvurular() {
  await oturumGerekli();
  const liste = await basvurular();
  return <>
    <div className="crm-baslik"><div><h1>Web başvuruları</h1></div><Link href="/basvuru" className="crm-btn">Başvuru formu</Link></div>
    {!liste.length && <p>Henüz bir başvuru yok.</p>}
    {liste.map(b => <section key={b.id} className="crm-kart" style={{ marginBottom: 18, overflowWrap: "anywhere" }}>
      <div className="crm-kart-ust"><h2>{b.unvan}<small>#{b.id} · {b.tarih.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</small></h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <Link href={`/crm/teklifler/yeni?tur=${encodeURIComponent(b.tur)}&basvuru=${b.id}`} className="crm-btn crm-btn-ana">Teklif hazırla</Link>
          <Sil id={b.id} action={basvuruSil} etiket="Sil" uyari={`${b.unvan} firmasının #${b.id} numaralı başvurusu ve varsa ekli teknik dosyalar kalıcı olarak silinecek. Hazırlanmış teklifler korunacak. Devam etmek istiyor musunuz?`} />
        </div>
      </div>
      <div className="crm-kart-ic" style={{ lineHeight: 1.7, whiteSpace: "pre-line" }}>
        <b>{TEKLIF_TURLERI[b.tur as keyof typeof TEKLIF_TURLERI]?.ad} · {b.konu} · {b.ayrinti} {b.akreditasyon} {b.calisan && b.calisan + (b.tur === "egitim" ? " katılımcı" : " çalışan")} · {b.yer}</b>
        {b.sektor && <div>{b.sektor} · {b.faaliyet}</div>}<div>{b.kapsam}</div>{b.faaliyet && <div><b>Kapsam önerisi</b> — {b.oneri}</div>}<div>Merkez — {b.merkez}</div>{b.sube && <div>Şube — {b.sube}</div>}
        <div>{b.ad} · {b.telefon} · {b.email}</div>
        <TeknikBelgeler belgeler={b.belgeler} />
        {b.mesaj && <p>{b.mesaj}</p>}
      </div>
    </section>)}
  </>;
}

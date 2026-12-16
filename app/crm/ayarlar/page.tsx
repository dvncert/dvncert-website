import { Settings2 } from "lucide-react";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { kaseImza, kaseUrl } from "@/lib/crm/kase";
import { oturumGerekli } from "@/lib/crm/yetki";
import { ayarlariKaydet, kaseKaydet } from "../actions";
import { Ikon } from "../_parcalar";

export default async function Ayarlar() {
  await oturumGerekli();
  const a = await crmAyarlari();
  const kase = await kaseImza();
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={Settings2} /><div><h1>Ayarlar</h1><p>Bildirim adresleri, otomatik gönderim, kaşe ve imza</p></div></div></div>
      <form action={ayarlariKaydet} className="crm-kart crm-kart-ic" style={{ maxWidth: 680 }}>
        <div className="crm-izgara">
          <label className="crm-tam">Gözetim uyarılarının gideceği e-posta<input type="email" name="ekipEposta" required defaultValue={a.ekipEposta} className="crm-girdi" /></label>
          <label className="crm-tam">Muhasebe e-postası (fatura bildirimi)<input type="email" name="muhasebeEposta" required defaultValue={a.muhasebeEposta} className="crm-girdi" /></label>
          <label className="crm-tam crm-onay">
            <input type="checkbox" className="crm-anahtar" name="otomatikGonderim" defaultChecked={a.otomatikGonderim} /> Gözetim bildirimini müşteriye ya da danışmanına otomatik gönder
          </label>
        </div>
        <p className="crm-not">
          Gözetime 90, 60 ve 30 gün kala ve tarihi geldiğinde size uyarı gider. Otomatik gönderim kapalıyken müşteriye e-posta yalnızca siz iş sayfasından gönderdiğinizde gider. Danışmanı olan müşterinin bildirimleri danışmana gider.
        </p>
        <button type="submit" className="crm-btn crm-btn-ana">Kaydet</button>
      </form>
      <form action={kaseKaydet} className="crm-kart crm-kart-ic" style={{ maxWidth: 680, marginTop: 16 }}>
        <h2 style={{ fontSize: 16, margin: "0 0 12px" }}>Kaşe ve imza</h2>
        {/* eslint-disable-next-line @next/next/no-img-element -- veritabanından gelen gömülü görsel */}
        {kase && <img src={kaseUrl(kase)} alt="Kayıtlı kaşe ve imza" className="crm-kase" />}
        <div className="crm-izgara" style={{ marginTop: 12 }}>
          <label className="crm-tam">{kase ? "Yeni görsel" : "Görsel"} (şeffaf arka planlı PNG)<input type="file" name="kase" accept="image/png" required className="crm-girdi" /></label>
        </div>
        <p className="crm-not">Tekliflerin &quot;Teklifi veren&quot; alanında, müşteri sayfasında ve PDF&apos;te görünür.</p>
        <div className="crm-dugmeler">
          <button type="submit" className="crm-btn crm-btn-ana">Kaydet</button>
          {kase && <button type="submit" name="kaldir" value="1" formNoValidate className="crm-btn crm-btn-tehlike">Kaldır</button>}
        </div>
      </form>
    </>
  );
}

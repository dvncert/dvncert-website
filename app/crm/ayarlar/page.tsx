import { Settings2 } from "lucide-react";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { oturumGerekli } from "@/lib/crm/yetki";
import { ayarlariKaydet } from "../actions";
import { Ikon } from "../_parcalar";

export default async function Ayarlar() {
  await oturumGerekli();
  const a = await crmAyarlari();
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={Settings2} /><div><h1>Ayarlar</h1><p>Bildirim adresleri ve otomatik gönderim</p></div></div></div>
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
    </>
  );
}

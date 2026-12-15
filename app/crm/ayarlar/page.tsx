import { crmAyarlari } from "@/lib/crm/ayarlar";
import { oturumGerekli } from "@/lib/crm/yetki";
import { ayarlariKaydet } from "../actions";

export default async function Ayarlar() {
  await oturumGerekli();
  const a = await crmAyarlari();
  return (
    <>
      <div className="crm-baslik"><h1>Ayarlar</h1></div>
      <form action={ayarlariKaydet} className="crm-kart" style={{ maxWidth: 640 }}>
        <div className="crm-izgara">
          <label className="crm-tam">Gözetim uyarılarının gideceği e-posta<input type="email" name="ekipEposta" required defaultValue={a.ekipEposta} className="crm-girdi" /></label>
          <label className="crm-tam">Muhasebe e-postası (fatura bildirimi)<input type="email" name="muhasebeEposta" required defaultValue={a.muhasebeEposta} className="crm-girdi" /></label>
          <label className="crm-tam" style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" name="otomatikGonderim" defaultChecked={a.otomatikGonderim} /> Gözetim bildirimini müşteriye otomatik gönder
          </label>
        </div>
        <p className="crm-not">
          Gözetime 90, 60 ve 30 gün kala ve tarihi geldiğinde size uyarı gider. Otomatik gönderim kapalıyken müşteriye e-posta yalnızca siz iş sayfasından gönderdiğinizde gider.
        </p>
        <button type="submit" className="crm-btn crm-btn-ana">Kaydet</button>
      </form>
    </>
  );
}

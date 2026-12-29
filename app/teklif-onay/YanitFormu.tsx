"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { teklifYanitla } from "./actions";
import { alanlar, alanAdlari, type Kurulus } from "@/lib/crm/kurulus";
import { RET_NEDENLERI } from "./nedenler";

export default function YanitFormu({ id, revizyon, gozetim, evrakTamam, bilgi, deneme, istenen }: { /** Değişiklik bildirilmezse evrak istenmeyecek. */ evrakTamam: boolean; /** Kartında hiç evrak olmayan gözetim müşterisinden onaydan sonra istenecekler; doluysa değişiklik sorulmaz. */ istenen: string[]; deneme?: boolean; bilgi: Kurulus; id: number; revizyon: number; gozetim: boolean }) {
  const [sonuc, sonucuYaz] = useState("");
  const [degisti, degistir] = useState(false);
  const [ret, setRet] = useState(false);
  const [nedenSecimi, sec] = useState("");
  return (
    <form action={deneme ? (fd) => sonucuYaz(fd.get("yanit") === "red" ? "Ret" : "Onay") : teklifYanitla} className="crm-kart">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="revizyon" value={revizyon} />
      <div className="crm-kart-ust"><h2>{gozetim ? "Gözetim bildiriminiz" : "Teklifiniz"} için yanıtınız</h2></div>
      <div className="crm-kart-ic">
        <div className="crm-izgara">
          <label>Adınız soyadınız<input name="adSoyad" required maxLength={160} autoComplete="name" className="crm-girdi" /></label>
          <label>Göreviniz<input name="gorev" required maxLength={160} autoComplete="organization-title" className="crm-girdi" /></label>
          {!ret && <div className="crm-tam" style={{ lineHeight: 1.7 }}>
            <strong>Kuruluş bilgileriniz</strong>
            {alanlar.map(key => <div key={key} style={{ whiteSpace: "pre-line" }}>{alanAdlari[key]} — {bilgi[key] || "Kayıt yok"}</div>)}
            <p className="crm-not">Merkeziniz ve şubeniz farklı adreslerde olabilir. Her adresi kendi kaydıyla karşılaştırın.</p>
            {istenen.length > 0 ? <>
              <strong>Onaydan sonra yükleyeceğiniz resmî evraklar</strong>
              <ul style={{ margin: "4px 0 0", paddingLeft: 20, listStyle: "disc" }}>{istenen.map(ad => <li key={ad}>{ad}</li>)}</ul>
            </> : <label style={{ display: "flex", flexDirection: "row", gap: 10 }}>
              <input type="checkbox" name="degisti" checked={degisti} onChange={e => degistir(e.target.checked)} /> Unvan veya adres bilgilerimi güncellemek istiyorum
            </label>}
            {degisti && <>
              {alanlar.map(key => <label key={key}>{alanAdlari[key]}
                <textarea className="crm-girdi" name={key} defaultValue={bilgi[key]} required={key === "unvan" || !!bilgi[key]} rows={key === "unvan" ? 1 : 2} maxLength={key === "unvan" ? 300 : 3000} />
              </label>)}
              <p className="crm-not">Her şubeyi ayrı satıra yazın. Onaydan sonra değişikliği gösteren güncel bir belge yükleyin.</p>
            </>}
          </div>}
          {ret && <fieldset className="crm-tam" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend><strong>Size daha iyi hizmet verebilmemiz için kararınızda en çok neyin etkili olduğunu paylaşır mısınız?</strong></legend>
            <p className="crm-not">Tek bir seçim bize yardımcı olur. Dilerseniz bu adımı boş bırakabilirsiniz.</p>
            {RET_NEDENLERI.map(neden => <label key={neden} style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 10, padding: "8px 0" }}>
              <input type="radio" name="neden" value={neden} checked={nedenSecimi === neden} onChange={() => sec(neden)} />{neden}
            </label>)}
            <button type="button" className="crm-btn crm-btn-kucuk" disabled={!nedenSecimi} onClick={() => sec("")}>Seçimi temizle</button>
          </fieldset>}
          <label className="crm-tam">{ret ? "Eklemek istediğiniz bir şey var mı?" : "Notunuz"} (isteğe bağlı)<textarea name="not" rows={2} maxLength={1000} className="crm-girdi" /></label>
        </div>
        {!ret && <p className="crm-not">{istenen.length ? "Onayladığınızda evrak yükleme alanı bu sayfada açılır. Evraklarınız hazır değilse aynı bağlantıdan daha sonra da yükleyebilirsiniz." : evrakTamam ? "Bilgileriniz değişmediyse yeniden evrak yüklemeniz gerekmez." : "Onayınızın ardından resmî evraklarınızı yükleyin. Ekibimiz unvan ve adres bilgilerinizi kontrol edecektir."}</p>}
        {sonuc && <p role="status" className="crm-mesaj">{sonuc} denemesi tamamlandı. Müşteri kaydı değişmedi.</p>}
        <div className="crm-dugmeler">
          {ret ? <>
            <button name="yanit" value="red" className="crm-btn crm-btn-ana"><ThumbsDown size={17} /> Ret yanıtımı gönder</button>
            <button type="button" className="crm-btn" onClick={() => setRet(false)}>Geri dön</button>
          </> : <>
            <button name="yanit" value="onay" className="crm-btn crm-btn-ana"><ThumbsUp size={17} /> {evrakTamam && !degisti && !istenen.length ? "Onayla" : "Onayla ve evrak yükle"}</button>
            <button type="button" className="crm-btn" onClick={() => setRet(true)}><ThumbsDown size={17} /> Reddet</button>
          </>}
        </div>
      </div>
    </form>
  );
}

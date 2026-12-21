import { UserRoundCheck, UserRoundX } from "lucide-react";
import { RET_NEDENLERI } from "@/app/teklif-onay/nedenler";
import { firmaDevamEtmiyor, firmaTakibeAl } from "./actions";
import Gonder from "./_Gonder";
import Pencere from "./_Pencere";

export type TakipBelgesi = { id: number; standart: string; akreditasyon: string };

export function DevamEtmiyorFormu({ musteriId, belgeler, geri }: { musteriId: number; belgeler: TakipBelgesi[]; geri: string }) {
  return (
    <form action={firmaDevamEtmiyor}>
      <input type="hidden" name="id" value={musteriId} />
      <input type="hidden" name="geri" value={geri} />
      <p className="crm-not">Seçilen belgeler gözetim takibinden, hatırlatmalardan ve ana sayfadan çıkar; müşteriye bir şey gönderilmez. Başka açık işi yoksa firma pasife alınır. Belge, fatura ve cari kayıtları silinmez.</p>
      <div className="crm-izgara">
        {belgeler.map((b) => (
          <label key={b.id} className="crm-tam crm-onay"><input type="checkbox" name="is" value={b.id} defaultChecked className="crm-anahtar" /> {[b.standart, b.akreditasyon].filter(Boolean).join(" · ")}</label>
        ))}
        <label className="crm-tam">
          Neden
          <select name="neden" defaultValue="" className="crm-girdi">
            <option value="">Belirtilmedi</option>
            {RET_NEDENLERI.map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label className="crm-tam">Not<input name="not" maxLength={500} placeholder="İsteğe bağlı" className="crm-girdi" /></label>
      </div>
      <Gonder bekle="İşleniyor">Takipten çıkar</Gonder>
    </form>
  );
}

export function TakibeAl({ musteriId, geri, sinif = "crm-btn" }: { musteriId: number; geri: string; sinif?: string }) {
  return (
    <form action={firmaTakibeAl}>
      <input type="hidden" name="id" value={musteriId} />
      <input type="hidden" name="geri" value={geri} />
      <button className={sinif}><UserRoundCheck size={15} /> Yeniden takibe al</button>
    </form>
  );
}

/** Kart, iş ve yazı sayfalarındaki düğme: açık gözetimi olan firma çıkarılır, çıkarılmış firma geri alınır. */
export function TakipDugmesi({ musteriId, isler, geri }: { musteriId: number; isler: (TakipBelgesi & { durum: string; sonrakiGozetim: string | null })[]; geri: string }) {
  const belgeler = isler.filter((i) => i.sonrakiGozetim);
  return (
    <>
      {belgeler.length > 0 && <Pencere baslik="Firma devam etmiyor" kimlik={musteriId} dugme={<><UserRoundX size={15} /> Devam etmiyor</>}><DevamEtmiyorFormu musteriId={musteriId} belgeler={belgeler} geri={geri} /></Pencere>}
      {isler.some((i) => i.durum === "birakildi") && <TakibeAl musteriId={musteriId} geri={geri} />}
    </>
  );
}

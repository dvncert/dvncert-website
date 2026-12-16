import type { crmCariler } from "@/lib/db/schema";
import { KART_TURLERI } from "@/lib/crm/hesap";
import { cariKaydet } from "./actions";

export default function CariFormu({ cari, tip, danismanlar = [] }: { cari?: typeof crmCariler.$inferSelect; tip: string; danismanlar?: { id: number; unvan: string }[] }) {
  return (
    <form action={cariKaydet}>
      {cari && <input type="hidden" name="id" value={cari.id} />}
      {!cari && <input type="hidden" name="tip" value={tip} />}
      <div className="crm-izgara">
        <label className="crm-tam">Ünvan<input name="unvan" required defaultValue={cari?.unvan ?? ""} className="crm-girdi" /></label>
        {cari && <label>Kart türü<select name="tip" defaultValue={cari.danismanlik ? "tedarikci_danisman" : tip} className="crm-girdi">{Object.entries(KART_TURLERI).map(([k, t]) => <option key={k} value={k}>{t.ad}</option>)}<option value="tedarikci_danisman">Tedarikçi ve danışman</option></select></label>}
        {tip === "musteri" && <label>Danışmanı (varsa)<select name="danismanId" defaultValue={cari?.danismanId ?? ""} className="crm-girdi"><option value="">Doğrudan müşterimiz</option>{danismanlar.map((x) => <option key={x.id} value={x.id}>{x.unvan}</option>)}</select></label>}
        <label>Yetkili<input name="yetkili" defaultValue={cari?.yetkili ?? ""} maxLength={160} className="crm-girdi" /></label>
        <label>Telefon<input name="telefon" type="tel" defaultValue={cari?.telefon ?? ""} maxLength={40} className="crm-girdi" /></label>
        <label>WhatsApp (boşsa telefondaki cep numarası)<input name="whatsapp" type="tel" defaultValue={cari?.whatsapp ?? ""} maxLength={40} className="crm-girdi" /></label>
        <label>E-posta<input name="email" type="email" defaultValue={cari?.email ?? ""} maxLength={255} className="crm-girdi" /></label>
        <label>Vergi dairesi<input name="vergiDairesi" defaultValue={cari?.vergiDairesi ?? ""} maxLength={120} className="crm-girdi" /></label>
        <label>Vergi no / T.C. kimlik no<input name="vergiNo" inputMode="numeric" defaultValue={cari?.vergiNo ?? ""} className="crm-girdi" /></label>
        {tip !== "musteri" && <label>IBAN<input name="iban" defaultValue={cari?.iban ?? ""} maxLength={40} className="crm-girdi" /></label>}
        <label className="crm-tam">{tip === "musteri" ? "Fatura adresi (vergi levhasındaki)" : "Adres"}<textarea name="adres" rows={2} defaultValue={cari?.adres ?? ""} className="crm-girdi" /></label>
        {tip === "musteri" && <label className="crm-tam">Sertifikada yazacak adresler (her satıra bir adres)<textarea name="belgeAdresleri" rows={2} defaultValue={cari?.belgeAdresleri ?? ""} className="crm-girdi" /></label>}
        <label className="crm-tam">Notlar<textarea name="notlar" rows={2} defaultValue={cari?.notlar ?? ""} className="crm-girdi" /></label>
        {cari && <label className="crm-tam crm-onay"><input type="checkbox" name="aktif" defaultChecked={cari.aktif} className="crm-anahtar" /> Aktif</label>}
      </div>
      <button type="submit" className="crm-btn crm-btn-ana">{cari ? "Kaydet" : "Oluştur"}</button>
    </form>
  );
}

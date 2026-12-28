import { gozetimOdemeMetni, ayEkle, bugun, tarihYaz } from "./hesap";
import type { TeklifKalemi } from "./teklif";

type Belge = Pick<TeklifKalemi, "ad" | "belgeBitis" | "islem">;
type Kayit = { tur: string; kalemler: Belge[] };

// Ay sonunda karşılık gelen gün yoksa hedef ayın son gününü kullan.
/** Süresi dolan belge için aynı yazının yanıtlanabildiği son gün; sonrasında yeniden başvuru gerekir. */
function basvuruSonu(bitis: string) {
  const ay = ayEkle(bitis.slice(0, 7), 3);
  const [y, m] = ay.split("-").map(Number);
  const gun = Math.min(Number(bitis.slice(8)), new Date(Date.UTC(y, m, 0)).getUTCDate());
  return ay + "-" + String(gun).padStart(2, "0");
}

export function sadeceBilgi(t: Kayit, gun = bugun()) {
  return t.tur === "gozetim" && t.kalemler.some(k => !k.belgeBitis || gun > basvuruSonu(k.belgeBitis));
}

export const GOZETIM_DUGMESI = "Gözetim bildirimini incele ve yanıtla";
export const GOZETIM_NOTU = "Resmî evraklarınız (vergi levhası, faaliyet belgesi, imza sirküsü, ticaret sicil kaydı) kayıtlarımızda yoksa onayınızın ardından size özel bağlantıdan yüklemeniz istenir. Unvan veya adresiniz değiştiyse değişikliği doğrulayan güncel belgeyi de aynı bağlantıdan iletebilirsiniz.";

export function gozetimMetni(t: Kayit & { tarih: string }, firma: string, danisman: boolean, gun = bugun()) {
  const gruplar = new Map<string, string[]>();
  for (const k of t.kalemler) {
    const bitis = k.belgeBitis || "";
    const adlar = gruplar.get(bitis) ?? [];
    adlar.push(k.ad);
    gruplar.set(bitis, adlar);
  }
  const kapali = t.kalemler.every(k => k.belgeBitis && gun > basvuruSonu(k.belgeBitis));
  const bilgi = sadeceBilgi(t, gun);
  const yenileme = t.kalemler.every(k => k.islem === "Belge yenileme");
  const islem = yenileme ? "belge yenileme" : t.kalemler.some(k => k.islem === "Belge yenileme") ? "gözetim ve yenileme" : "yıllık gözetim";
  const bildirimKonusu = kapali ? "Belgelendirme Sürecinin Sona Ermesi Hakkında" : yenileme ? "Belge Yenileme Bildirimi" : "Gözetim Bildirimi ve Belgelendirme Sürecinin Devamı";
  const bildirimGirisi = (danisman ? "Danışmanlığını yürüttüğünüz " + firma + " adına" : "Firmanız adına") + " düzenlenen sertifikaların güncel takvimini aşağıda bilgilerinize sunarız.";
  const bolumler = [];
  for (const [bitis, adlar] of [...gruplar].sort(([a],[b]) => a.localeCompare(b))) {
    const ad = adlar.join(", ");
    if (!bitis) {
      bolumler.push(ad + "\nGeçerlilik tarihini teyit etmek için lütfen bizimle iletişime geçin.");
      continue;
    }
    const giris = ad + "\nGeçerlilik sonu " + tarihYaz(bitis) + "\n\n";
    if (gun > basvuruSonu(bitis)) {
      bolumler.push(giris + "Geçerlilik süresi dolmuş ve belgelendirme süreci sona ermiştir. Belge sorgulama sisteminde ilgili kayıtlar “Geçerliliğini Yitirmiştir” olarak görünmektedir. Sürece yeniden başlamak için yeniden belgelendirme başvurusu yapılması gerekmektedir.");
    } else if (gun > bitis) {
      bolumler.push(giris + "Geçerlilik süresi dolmuştur. Belgelendirmeye devam etmek istiyorsanız bildirimi onaylamanız, ödemeyi yapmanız ve gerekli " + islem + " işlemlerini gecikmeden tamamlamanız gerekmektedir. İşlemleri tamamlanmayan belgeler iptal edilir.");
    } else {
      bolumler.push(giris + "Ödeme yapılıp gerekli " + islem + " işlemleri süresinde tamamlandığında belgelendirme kesintisiz devam edecektir. Bu tarihe kadar tamamlanmazsa belge iptal edilir.");
    }
  }
  const kapanis = [
    bilgi ? "" : gozetimOdemeMetni(t.tarih, gun),
    bilgi ? "" : "Hizmet bedeli ve ödeme bilgileri ekteki bildirim yazısında yer almaktadır. Ödeme yapıldıysa teşekkür ederiz.",
    danisman ? "İlgili kuruluşu bilgilendirmenizi rica eder, iş birliğiniz için teşekkür ederiz." : kapali ? "Yeniden belgelendirme talebinizi bu e-postayı yanıtlayarak iletebilirsiniz." : "Sürece ilişkin sorularınız için bu e-postayı yanıtlayabilirsiniz.",
  ].filter(Boolean).join("\n\n");
  return { bildirimKonusu, bildirimGirisi, belgeTakvimi: bolumler.join("\n\n"), odemeRicasi: kapanis };
}

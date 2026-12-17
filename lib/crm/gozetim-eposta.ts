import { ayEkle, bugun, gunFarki, tarihYaz } from "./hesap";
import type { TeklifKalemi } from "./teklif";

type Belge = Pick<TeklifKalemi, "ad" | "belgeBitis" | "islem">;
type Kayit = { tur: string; kalemler: Belge[] };

// Ay sonunda karşılık gelen gün yoksa hedef ayın son gününü kullan.
function askiSonu(bitis: string) {
  const ay = ayEkle(bitis.slice(0, 7), 3);
  const [y, m] = ay.split("-").map(Number);
  const gun = Math.min(Number(bitis.slice(8)), new Date(Date.UTC(y, m, 0)).getUTCDate());
  return ay + "-" + String(gun).padStart(2, "0");
}

export function sadeceBilgi(t: Kayit, gun = bugun()) {
  return t.tur === "gozetim" && t.kalemler.some(k => !k.belgeBitis || gun > askiSonu(k.belgeBitis));
}

export const GOZETIM_DUGMESI = "Gözetim bildirimini incele ve yanıtla";
export const GOZETIM_NOTU = "Bilgileriniz değişmediyse evrak yüklemeniz gerekmez. Unvan veya adres değişikliğini doğrulayan güncel belgeyi size özel bağlantıdan iletebilirsiniz.";

export function gozetimMetni(t: Kayit, firma: string, danisman: boolean, gun = bugun()) {
  const gruplar = new Map<string, string[]>();
  for (const k of t.kalemler) {
    const bitis = k.belgeBitis || "";
    const adlar = gruplar.get(bitis) ?? [];
    adlar.push(k.ad);
    gruplar.set(bitis, adlar);
  }
  const kapali = t.kalemler.every(k => k.belgeBitis && gun > askiSonu(k.belgeBitis));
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
    const son = askiSonu(bitis);
    const vade = new Date(bitis + "T00:00:00Z");
    vade.setUTCDate(vade.getUTCDate() - 30);
    const odeme = vade.toISOString().slice(0, 10);
    const giris = ad + "\nGeçerlilik sonu " + tarihYaz(bitis) + "\n\n";
    if (gun > son) {
      bolumler.push(giris + "Üç aylık askı süresi " + tarihYaz(son) + " tarihinde tamamlanmıştır. Belgelendirme süreci sona ermiş olup belge sorgulama sisteminde ilgili kayıtlar “Geçerliliğini Yitirmiştir” olarak görünmektedir. Sürece yeniden başlamak için yeniden belgelendirme başvurusu yapılması gerekmektedir.");
    } else if (gun > bitis) {
      const kalan = gunFarki(gun, son);
      bolumler.push(giris + "Üç aylık askı süresi " + tarihYaz(son) + " tarihinde sona erecektir. " + (kalan ? "Sürenin dolmasına " + kalan + " gün kaldı." : "Bugün son gündür.") +
        " En geç " + tarihYaz(son) + " tarihine kadar ödeme yapılır ve gerekli " + islem + " işlemleri tamamlanırsa belgelendirme süreci " + tarihYaz(bitis) + " tarihinden itibaren mevcut döngü korunarak devam edecektir.\n\nAskı süresince belge sorgulamalarında “Askıda” durumu görülebilir. Bu süre içinde işlemler tamamlanmazsa ilgili belgeler geçerliliğini yitirecektir.");
    } else {
      bolumler.push(giris + (gun <= odeme
        ? "Belgelendirmenin kesintisiz devamı için ödemenin en geç " + tarihYaz(odeme) + " tarihinde, geçerlilik süresinin bitiminden 30 gün önce yapılması gerekmektedir."
        : "Ödeme için belirlenen " + tarihYaz(odeme) + " tarihi geçmiştir. Ödeme henüz yapılmadıysa lütfen en kısa sürede bizimle iletişime geçin.") +
        " Ödeme yapılıp gerekli " + islem + " işlemleri süresinde tamamlandığında belgelendirme kesintisiz devam edecektir.");
    }
  }
  const kapanis = [
    bilgi ? "" : "Hizmet bedeli ve ödeme bilgileri ekteki bildirim yazısında yer almaktadır. Ödeme yapıldıysa teşekkür ederiz.",
    danisman ? "İlgili kuruluşu bilgilendirmenizi rica eder, iş birliğiniz için teşekkür ederiz." : kapali ? "Yeniden belgelendirme talebinizi bu e-postayı yanıtlayarak iletebilirsiniz." : "Sürece ilişkin sorularınız için bu e-postayı yanıtlayabilirsiniz.",
  ].filter(Boolean).join("\n\n");
  return { bildirimKonusu, bildirimGirisi, belgeTakvimi: bolumler.join("\n\n"), odemeRicasi: kapanis };
}

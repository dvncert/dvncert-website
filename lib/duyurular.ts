/**
 * DVN Cert - Duyurular (merkezi veri)
 *
 * Tüm duyuru içeriği BURADA tutulur. Hem ana sayfadaki "Duyurular" önizleme
 * bölümü, hem /duyurular liste sayfası, hem de /duyurular/[slug] detay sayfası
 * bu listeden beslenir. Liste, en yeni duyuru en üstte olacak şekilde tutulur.
 *
 * İlk kayıt canlı siteden alınan gerçek duyurudur; diğerleri örnek/yer
 * tutucudur ve gerçek içerikle değiştirilecektir.
 */

export type Duyuru = {
  slug: string;
  baslik: string;
  /** ISO formatı: "YYYY-MM-DD" */
  tarih: string;
  kategori: string;
  ozet: string;
  /** Detay sayfası gövdesi. Paragraflar boş satır (\n\n) ile ayrılır. */
  icerik: string;
  /** Kapak görseli yolu veya /api/gorsel/duyuru/{id}. Boşsa yer tutucu gösterilir. */
  gorsel?: string;
  /** Kapak görseli alt metni (SEO / erişilebilirlik). */
  gorselAlt?: string;
  /** İlgili hizmet slug'ları (opsiyonel) — detay sayfasında "İlgili Hizmetler" linkleri gösterilir */
  ilgiliHizmetler?: string[];
};

/**
 * Arama sonucu açıklamaları (slug bazlı). Özet sayfada ve DB'de olduğu gibi
 * kalır; Google ~160 karakterden sonrasını kestiği için uzun özetlerin yerine
 * meta açıklamada bu kısa metin kullanılır.
 */
export const duyuruSeoAciklamalari: Record<string, string> = {
  "iso-9001-2026-gecis-sureci":
    "ISO 9001:2026 geçişi için son tarih 30 Eylül 2029. Geçiş takvimi, değişen maddeler ve belgeli kuruluşların atması gereken adımlar.",
  "iso-14001-2026-gecis-takvimi":
    "ISO 14001:2026 geçişi için son tarih 30 Nisan 2029. Kesinleşen takvim, değişen maddeler ve ISO 9001 ile birlikte geçiş planı.",
  "akreditasyon-durumuna-iliskin-bilgilendirme":
    "TÜRKAK'ın 21.08.2026 tarihli kararıyla DVN CERT'in AB-0209-YS numaralı akreditasyonu geri çekilmiş; TÜRKAK markası ve akreditasyon atıfları durdurulmuştur.",
  "iso-14001-2026-yayimlandi":
    "ISO 14001:2026, 15 Nisan 2026'da yayımlanarak ISO 14001:2015'in yerini aldı. Belgeli kuruluşlar geçiş tetkikini üç yıl içinde tamamlamalı.",
};

export const duyurular: Duyuru[] = [
  {
    slug: "iso-9001-2026-gecis-sureci",
    baslik: "ISO 9001:2026 Yayımlandı: Geçiş İçin Son Tarih 30 Eylül 2029",
    tarih: "2026-12-23",
    kategori: "Standart Güncellemesi",
    ozet:
      "ISO 9001:2026, 16 Eylül 2026'da yayımlandı. ISO 9001:2015 belgeli kuruluşların geçişi 30 Eylül 2029'a kadar tamamlaması gerekiyor; 31 Mart 2028'den sonra ilk belgelendirme yalnızca yeni sürüme göre yapılacak.",
    icerik:
      "ISO 9001:2026, 16 Eylül 2026'da yayımlandı ve ISO 9001:2015'in yerini aldı. ISO 9001:2015 belgesi olan kuruluşların geçişi 30 Eylül 2029'a kadar tamamlaması gerekiyor. Aşağıdaki takvim, Global Accreditation Cooperation (Global ACI) tarafından yayımlanan ve akredite belgelendirme için bağlayıcı olan geçiş dokümanına dayanır.\n\n" +
      "## ISO 9001:2026 geçiş takvimi nasıl?\n\n" +
      "| Tarih | Ne oluyor? |\n|---|---|\n| 16 Eylül 2026 | ISO 9001:2026 yayımlandı, üç yıllık geçiş süreci başladı |\n| 30 Eylül 2027 | Akreditasyon kurumlarının, belgelendirme kuruluşlarının yeni sürüme geçişine ilişkin kararlarını tamamlayacağı son tarih |\n| 31 Mart 2028 | Bu tarihten sonra ilk belgelendirme yalnızca ISO 9001:2026'ya göre yapılır |\n| 30 Eylül 2029 | Geçiş süresinin sonu; ISO 9001:2015'e göre verilen akredite belgeler bu tarihten sonra geçerli değildir |\n\n" +
      "## Mevcut ISO 9001:2015 belgem geçerli mi?\n\n" +
      "Evet. Gözetim tetkikleri zamanında yapıldığı ve belge süresi dolmadığı sürece ISO 9001:2015 belgeleri geçiş süresi içinde geçerliliğini korur. Belgenin üzerinde daha ileri bir bitiş tarihi yazsa bile, 2015 sürümüne göre verilen akredite belgeler 30 Eylül 2029'dan sonra geçerli sayılmaz.\n\n" +
      "## ISO 9001:2026 ile hangi maddeler değişti?\n\n" +
      "Geçiş dokümanı, değişikliklerin genel olarak sınırlı olduğunu ve makul bir çabayla karşılanabileceğini belirtiyor. Öne çıkan değişiklikler şunlardır:\n\n" +
      "- Madde 5.1.1: Üst yönetimin kalite kültürünü ve etik davranışı teşvik etmesi şartı eklendi\n- Madde 6.1: Risk ve fırsatların belirlenmesi, risklere yönelik faaliyetler ve fırsatlara yönelik faaliyetler üç ayrı alt maddeye ayrıldı\n- Madde 6.3: Değişikliklerin etkinliğinin izlenmesi, duyurulması ve sonuçlarının gözden geçirilmesi değişiklik planlamasına eklendi\n- Madde 7.3: Çalışanların kalite kültürü ve etik davranış konusundaki farkındalığı eklendi\n- Madde 9.3.2: İlgili tarafların ihtiyaç ve beklentilerindeki değişiklikler, yönetimin gözden geçirmesinin girdileri arasına alındı\n- Ek A: Şartlara açıklık getirecek biçimde yeniden düzenlendi, Ek B kaldırıldı\n\n" +
      "## Geçiş tetkiki nasıl yapılır?\n\n" +
      "Geçiş tetkiki; gözetim tetkiki veya yeniden belgelendirme tetkikiyle birlikte ya da ayrı bir özel tetkik olarak yapılabilir. Tetkikte yeni sürümün değişen şartları, kuruluşun bağlamındaki değişiklikler ve yönetim sisteminde gereken diğer güncellemeler incelenir. Ek tetkik süresi gerekip gerekmediği, sistemdeki değişikliğin boyutuna ve tetkikin türüne göre belirlenir.\n\n" +
      "## Kuruluşlar şimdi ne yapmalı?\n\n" +
      "1. Mevcut sistemi yeni sürümle karşılaştıran bir fark analizi yapın.\n2. Risk ve fırsat, değişiklik planlama ve yönetimin gözden geçirmesi kayıtlarını yeni şartlara göre güncelleyin.\n3. İç tetkikçilerinize ve yönetim ekibinize yeni sürüm eğitimi verin.\n4. En az bir iç tetkiki ve yönetimin gözden geçirmesini yeni sürüme göre tamamlayın.\n5. Geçiş tetkikini takvime erken yerleştirin; yalnızca tetkikin değil, yeni belgenin düzenlenmesinin de 30 Eylül 2029'dan önce tamamlanması gerekir.\n\n" +
      "Fark analizi ve sistem güncellemesi için [ISO 9001 danışmanlığı](/hizmetler/iso-9001-danismanligi) sayfamızı, ekip yetkinliği için [ISO 9001:2026 iç tetkikçi eğitimini](/egitimler/iso-9001-ic-tetkikci-egitimi) inceleyebilir, sorularınız için [bizimle iletişime geçebilirsiniz](/iletisim). ISO 14001 belgesi de bulunan kuruluşlar için takvim farklıdır: [ISO 14001:2026 geçiş takvimi](/duyurular/iso-14001-2026-gecis-takvimi).\n\n" +
      "Kaynak: [Global ACI, ISO 9001:2026 geçiş şartları](https://global-aci.org/en/news/global-aci-publishes-transition-requirements-for-iso-90012026/)",
    ilgiliHizmetler: ["iso-9001-danismanligi", "iso-9001"],
  },
  {
    slug: "iso-14001-2026-gecis-takvimi",
    baslik: "ISO 14001:2026 Geçiş Takvimi Kesinleşti: Son Tarih 30 Nisan 2029",
    tarih: "2026-12-23",
    kategori: "Standart Güncellemesi",
    ozet:
      "ISO 14001:2015 belgeli kuruluşların ISO 14001:2026'ya geçişi 30 Nisan 2029'a kadar tamamlaması gerekiyor; 31 Ekim 2027'den sonra ilk belgelendirme yalnızca yeni sürüme göre yapılacak.",
    icerik:
      "ISO 14001:2026 için geçiş takvimi kesinleşti: ISO 14001:2015 belgesi olan kuruluşların geçişi 30 Nisan 2029'a kadar tamamlaması gerekiyor. Takvim, Global Accreditation Cooperation (Global ACI) tarafından Eylül 2026'da yayımlanan ve akredite belgelendirme için bağlayıcı olan geçiş dokümanıyla netleşti. Standardın yayımlanmasına ilişkin ilk bilgilendirmemizi [önceki duyurumuzda](/duyurular/iso-14001-2026-yayimlandi) bulabilirsiniz.\n\n" +
      "## ISO 14001:2026 geçiş takvimi nasıl?\n\n" +
      "| Tarih | Ne oluyor? |\n|---|---|\n| 15 Nisan 2026 | ISO 14001:2026 yayımlandı |\n| 30 Nisan 2027 | Akreditasyon kurumlarının, belgelendirme kuruluşlarının yeni sürüme geçişine ilişkin kararlarını tamamlayacağı son tarih |\n| 31 Ekim 2027 | Bu tarihten sonra ilk belgelendirme yalnızca ISO 14001:2026'ya göre yapılır |\n| 30 Nisan 2029 | Geçiş süresinin sonu; ISO 14001:2015'e göre verilen akredite belgeler bu tarihten sonra geçerli değildir |\n\n" +
      "## Mevcut ISO 14001:2015 belgem geçerli mi?\n\n" +
      "Evet. Gözetim tetkikleri zamanında yapıldığı ve belge süresi dolmadığı sürece ISO 14001:2015 belgeleri geçiş süresi içinde geçerliliğini korur. Belgenin üzerinde daha ileri bir bitiş tarihi yazsa bile, 2015 sürümüne göre verilen akredite belgeler 30 Nisan 2029'dan sonra geçerli sayılmaz.\n\n" +
      "## ISO 14001:2026 ile neler değişti?\n\n" +
      "Geçiş dokümanı, değişikliklerin genel olarak sınırlı olduğunu belirtiyor. Dokümanda öne çıkan başlıklar şunlardır:\n\n" +
      "- Madde 6.3: Değişikliklerin planlanması ayrı bir madde olarak eklendi\n- Madde 9.3: Yönetimin gözden geçirmesi alt maddelere ayrıldı\n- Terimler ve tanımlar, diğer yönetim sistemi standartlarıyla ortak yapıya uyumlu hâle getirildi\n- Dokümante edilmiş bilgiye ilişkin ifadeler netleştirildi\n- Ek A: Kuruluşun bağlamı, risk ve fırsatlar, yaşam döngüsü bakış açısı ve iş stratejisiyle uyum konularındaki açıklamalar geliştirildi\n\n" +
      "Değişikliklerin uygulamadaki karşılığı için [ISO 14001:2026 ile ne değişti](/blog/iso-14001-2026-degisiklikler-ve-gecis) yazımızı okuyabilirsiniz.\n\n" +
      "## Geçiş tetkiki nasıl yapılır?\n\n" +
      "Geçiş tetkiki; gözetim tetkiki veya yeniden belgelendirme tetkikiyle birlikte ya da ayrı bir özel tetkik olarak yapılabilir. Tetkik hedeflerinin karşılandığı gösterilebiliyorsa uzaktan yapılması da mümkündür. Ek tetkik süresi gerekip gerekmediği, sistemdeki değişikliğin boyutuna ve tetkikin türüne göre belirlenir.\n\n" +
      "## ISO 9001 ve ISO 14001 geçişi birlikte yapılabilir mi?\n\n" +
      "Evet, iki geçiş aynı hazırlık programında planlanabilir; ancak son tarihler farklıdır. ISO 14001 için süre 30 Nisan 2029'da, ISO 9001 için 30 Eylül 2029'da doluyor. Entegre yönetim sistemi olan kuruluşların planlamada erken olan tarihi, yani 30 Nisan 2029'u esas alması uygun olur. Ayrıntılar için [ISO 9001:2026 geçiş duyurumuza](/duyurular/iso-9001-2026-gecis-sureci) bakabilirsiniz.\n\n" +
      "## Kuruluşlar şimdi ne yapmalı?\n\n" +
      "1. Mevcut çevre yönetim sistemini yeni sürümle karşılaştıran bir fark analizi yapın.\n2. Değişiklik planlama ve yönetimin gözden geçirmesi süreçlerini yeni maddelere göre güncelleyin.\n3. İç tetkikçilerinize ve yönetim ekibinize yeni sürüm eğitimi verin.\n4. En az bir iç tetkiki yeni sürüme göre tamamlayın.\n5. Geçiş tetkikini takvime erken yerleştirin; yeni belgenin düzenlenmesi de 30 Nisan 2029'dan önce tamamlanmalıdır.\n\n" +
      "Fark analizi ve sistem güncellemesi için [ISO 14001 danışmanlığı](/hizmetler/iso-14001-danismanligi) sayfamızı, ekip yetkinliği için [ISO 14001:2026 iç tetkikçi eğitimini](/egitimler/iso-14001-ic-tetkikci-egitimi) inceleyebilir, sorularınız için [bizimle iletişime geçebilirsiniz](/iletisim).\n\n" +
      "Kaynak: [Global ACI, ISO 14001:2026 geçiş şartları](https://global-aci.org/en/news/global-aci-publishes-transition-requirements-for-iso-140012026/)",
    ilgiliHizmetler: ["iso-14001-danismanligi", "iso-14001"],
  },
  {
    slug: "akreditasyon-durumuna-iliskin-bilgilendirme",
    baslik: "Akreditasyon Durumuna İlişkin Bilgilendirme",
    tarih: "2026-08-25",
    kategori: "Duyuru",
    ozet:
      "TÜRKAK'ın 21.08.2026 tarihli kararı doğrultusunda DVN CERT'in AB-0209-YS dosya numaralı akreditasyonu geri çekilmiştir. Aynı tarih itibarıyla TÜRKAK markasının kullanımı ve akreditasyona yönelik atıflar durdurulmuştur.",
    icerik:
      "Değerli Müşterilerimiz,\n\n" +
      "Türk Akreditasyon Kurumu (TÜRKAK) tarafından alınan 21.08.2026 tarihli karar doğrultusunda, DVN CERT Belgelendirme Hizmetleri Ltd. Şti.'nin AB-0209-YS dosya numaralı akreditasyonu geri çekilmiştir.\n\n" +
      "Bu kapsamda, 21.08.2026 tarihi itibarıyla TÜRKAK markasının kullanımı ve TÜRKAK akreditasyonuna yönelik atıflar durdurulmuştur.\n\n" +
      "Mevcut belgelendirme süreçleri ve müşterilerimize ilişkin gerekli değerlendirmeler yürütülmekte olup, ihtiyaç olması halinde ilgili müşterilerimizle doğrudan iletişime geçilecektir.\n\n" +
      "Sürece ilişkin güncel bilgilendirmeler resmi iletişim kanallarımız üzerinden paylaşılacaktır.\n\n" +
      "DVN CERT Belgelendirme Hizmetleri Ltd. Şti.\n\n" +
      "25.08.2026",
  },
  {
    slug: "iso-14001-2026-yayimlandi",
    baslik: "ISO 14001:2026 Yayımlandı — Geçiş Süreci Başladı",
    tarih: "2026-07-31",
    kategori: "Standart Güncellemesi",
    ozet:
      "Çevre yönetim sistemi standardının yeni sürümü ISO 14001:2026, 15 Nisan 2026 tarihinde yayımlandı ve ISO 14001:2015'in yerini aldı. Geçiş süresi üç yıl olarak belirlendi; mevcut belgeli kuruluşların bu süre içinde geçiş tetkikini tamamlaması gerekiyor.",
    icerik:
      "Uluslararası Standardizasyon Örgütü (ISO), çevre yönetim sistemi standardının yeni sürümü olan **ISO 14001:2026**'yı **15 Nisan 2026** tarihinde yayımlamıştır. Yeni sürüm, 2015'ten bu yana yürürlükte olan ISO 14001:2015'in yerini almakta ve 2024 yılında yayımlanan iklim değişikliği tadilini de bünyesine dahil etmektedir.\n\n" +
      "**Geçiş süresi:** Yayım tarihinden itibaren **üç yıllık** bir geçiş süresi öngörülmüştür. Bu takvime göre ISO 14001:2015'e göre düzenlenmiş sertifikalar, geçiş süresinin sona ereceği **Nisan 2029** sonrasında geçerliliğini yitirecektir. Ayrıca geçiş sürecinin son 18 ayında ISO 14001:2015'e göre yeni ilk belgelendirme yapılmaması beklenmektedir; bu kapsamda 2015 sürümüne göre yeni belge düzenlenmesinin **2027 sonbaharında** sona ermesi öngörülmektedir.\n\n" +
      "Geçiş takviminin bağlayıcı kaynağı, ISO tarafından yayımlanan standart metni ve ilgili uluslararası geçiş dokümanlarıdır. Takvime ilişkin kesinleşen ayrıntıları bu sayfadan duyurmaya devam edeceğiz.\n\n" +
      "**Neler değişti?** Yeni sürüm; kuruluş bağlamında iklim değişikliğinin yanı sıra biyoçeşitlilik, kirlilik ve doğal kaynak erişilebilirliği gibi çevresel koşulların da değerlendirilmesini, çevresel risk ve fırsatların ayrı bir madde altında ele alınmasını, değişikliklerin planlı biçimde yönetilmesini, yaşam döngüsü bakış açısının değer zinciri boyunca güçlendirilmesini ve operasyonel kontrolün dışarıdan sağlanan proses, ürün ve hizmetleri kapsayacak biçimde genişletilmesini getirmektedir. Ayrıntılı karşılaştırma için [ISO 14001:2026 nedir, ne değişti ve geçiş süreci nasıl işler](/blog/iso-14001-2026-degisiklikler-ve-gecis) yazımızı inceleyebilirsiniz.\n\n" +
      "**Belgeli kuruluşlarımız için:** Geçiş tetkikleri, planlı gözetim veya yeniden belgelendirme tetkikleriyle birlikte ya da ayrı bir tetkik olarak gerçekleştirilebilir. Kuruluşumuz, belgelendirme kapsamının yeni sürümü içerecek biçimde güncellenmesinin ardından geçiş tetkiki planlamasına başlayacak ve belgeli kuruluşlarımızı ayrıca bilgilendirecektir.\n\n" +
      "Geçişe hazırlık, eğitim ihtiyacı veya belgelendirme başvurusu hakkındaki sorularınız için [ISO 14001 belgelendirme hizmetimizi](/hizmetler/iso-14001) inceleyebilir ya da [bizimle iletişime geçebilirsiniz](/iletisim).",
    ilgiliHizmetler: ["iso-14001", "sistem-belgelendirme"],
  },
  {
    slug: "iso-9001-ic-denetci-egitimi",
    baslik: "ISO 9001 İç Denetçi Eğitimi başvuruları açıldı",
    tarih: "2025-11-26",
    kategori: "Eğitim",
    ozet:
      "Uzman denetçi kadromuz tarafından verilecek ISO 9001 İç Denetçi Eğitimi için kontenjanlar açıldı. Sınırlı kontenjan için erken kayıt önerilir.",
    icerik:
      "Uzman denetçi kadromuz tarafından verilecek ISO 9001 İç Denetçi Eğitimi için kayıtlar başlamıştır.\n\n" +
      "Eğitim; kalite yönetim sistemi gerekliliklerini, denetim planlama ve raporlama tekniklerini ve uygulamalı örnek senaryoları kapsamaktadır. Kontenjan sınırlı olduğundan erken kayıt yaptırmanızı öneririz. Ayrıntılar için Eğitimler sayfamızı ziyaret edebilirsiniz.",
    ilgiliHizmetler: ["iso-9001"],
  },
  {
    slug: "sertifika-dogrulama-sistemi-yenilendi",
    baslik: "Çevrim içi sertifika doğrulama sistemimiz yenilendi",
    tarih: "2025-10-09",
    kategori: "Duyuru",
    ozet:
      "Belgelendirdiğimiz kuruluşların sertifika geçerliliğini anında doğrulayabileceğiniz çevrim içi sorgulama sistemimiz daha hızlı ve şeffaf bir hâle getirildi.",
    icerik:
      "Belgelendirdiğimiz kuruluşların sertifika geçerliliğini anında doğrulayabileceğiniz çevrim içi sorgulama sistemimiz yenilenmiştir.\n\n" +
      "Yeni sistem ile sertifika numarası üzerinden belgenin güncel durumuna (geçerli, askıda veya geri çekilmiş) hızlı ve şeffaf biçimde ulaşılabilmektedir. Doğrulama işlemini Sertifika Sorgula sayfamızdan gerçekleştirebilirsiniz.",
  },
];

/**
 * Tarihi Türkçe okunur biçime çevirir: "2026-01-30" -> "30 Ocak 2026"
 */
export function tarihiBicimle(tarih: string): string {
  return new Date(tarih).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Slug'a göre tek bir duyuru döndürür (yoksa undefined). */
export function duyuruGetir(slug: string): Duyuru | undefined {
  return duyurular.find((d) => d.slug === slug);
}

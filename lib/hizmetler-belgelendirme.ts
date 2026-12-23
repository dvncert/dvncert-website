/**
 * DVN Cert - belgelendirme ve doğrulama sayfaları (ISO 9001/14001/45001/50001 dışındakiler).
 * lib/hizmetler.ts bu listeyi `hizmetler` dizisine ekler.
 *
 * Tür ayrımı bilinçlidir:
 *  - "sistem":   şart içeren yönetim sistemi standardı, belge düzenlenir.
 *  - "kilavuz":  kılavuz standart (ISO/IEC 27017, 27018, ISO 10002).
 *  - "dogrulama": hesap/rapor doğrulaması (ISO 14064-1, 14067, 14046); sonuç beyandır, belge değildir.
 *
 * Sürümler 23.12.2026'da kontrol edildi: 27701:2025 (geçiş Ekim 2028), 27017:2026 (Temmuz 2026),
 * 27018:2025, 37001:2025 (2016 belgeleri 28.02.2027'ye kadar), 10002:2018, 14046:2014,
 * 14064-1:2018 ve 14067:2018 (revizyon taslakları sürüyor), 22301:2019 (revizyon taslağı sürüyor).
 */

import type { Hizmet, SurecAdimi } from "./hizmetler";

type Tur = "sistem" | "kilavuz" | "dogrulama";
type Sayfa = Omit<Hizmet, "kategori" | "guncellenme" | "surec"> & { tur: Tur };

const SUREC: Record<Tur, SurecAdimi[]> = {
  sistem: [
    { baslik: "Başvuru ve Kapsam", aciklama: "Faaliyetler, lokasyonlar ve çalışan sayısı incelenir, belgelendirme kapsamı belirlenir." },
    { baslik: "Aşama 1 Denetimi", aciklama: "Dokümanlar ve kuruluşun denetime hazır olup olmadığı değerlendirilir." },
    { baslik: "Aşama 2 Denetimi", aciklama: "Sistemin uygulanması yerinde incelenir, varsa uygunsuzluklar giderilir." },
    { baslik: "Karar ve Gözetim", aciklama: "Olumlu kararla belge düzenlenir, belge süresince yıllık gözetim denetimleri yapılır." },
  ],
  kilavuz: [
    { baslik: "Başvuru ve Kapsam", aciklama: "Kapsama alınacak hizmetler, süreçler ve mevcut yönetim sistemi belirlenir." },
    { baslik: "Doküman İncelemesi", aciklama: "Politikalar, sorumluluklar ve uygulanan kontroller kılavuza göre incelenir." },
    { baslik: "Yerinde Değerlendirme", aciklama: "Uygulamalar örnek kayıtlar ve görüşmelerle değerlendirilir, eksikler giderilir." },
    { baslik: "Sonuç ve İzleme", aciklama: "Değerlendirme sonucu belgelenir ve uygulamanın sürekliliği düzenli olarak izlenir." },
  ],
  dogrulama: [
    { baslik: "Başvuru ve Kapsam", aciklama: "Sınırlar, raporlama dönemi, ölçütler ve doğrulamanın amacı belirlenir." },
    { baslik: "Veri ve Risk İncelemesi", aciklama: "Hesaplama yöntemi, veri kaynakları ve hata riski yüksek konular incelenir." },
    { baslik: "Kanıt ve Hesap Kontrolü", aciklama: "Faturalar, ölçümler ve faktörler örneklenir, hesaplamalar yeniden kontrol edilir." },
    { baslik: "Rapor ve Beyan", aciklama: "Düzeltmeler tamamlanır, bulgular raporlanır ve sonuç beyanı düzenlenir." },
  ],
};

const UC_YIL = "Belge üç yıl geçerlidir. Bu süre içinde her yıl gözetim denetimi yapılır, sürenin sonunda yeniden belgelendirme denetimiyle belge yenilenir.";

const sayfalar: Sayfa[] = [
  // ---------- BİLGİ GÜVENLİĞİ VE BT ----------
  {
    tur: "sistem",
    slug: "iso-27001",
    kod: "ISO/IEC 27001:2022",
    baslik: "ISO 27001 Bilgi Güvenliği Yönetim Sistemi",
    seoTitle: "ISO 27001 Belgesi: Bilgi Güvenliği Sistemi Belgelendirmesi",
    seoAciklama:
      "ISO 27001 belgesi nedir, nasıl alınır? ISO/IEC 27001:2022 şartları, 93 kontrol, uygulanabilirlik bildirgesi, Aşama 1 ve Aşama 2 denetimi ve belge geçerliliği.",
    kisaAciklama:
      "Bilginin gizliliğini, bütünlüğünü ve erişilebilirliğini risk temelli yöneten kuruluşlar için bilgi güvenliği yönetim sistemi belgelendirmesi.",
    ikon: "bilgi",
    alternatifAdlar: ["ISO 27001 belgelendirme", "ISO 27001 sertifikası", "BGYS belgesi", "Bilgi güvenliği belgesi"],
    hedefKitle: ["Yazılım ve bilişim firmaları", "Finans, sağlık ve e-ticaret kuruluşları", "Veri merkezi ve bulut hizmeti sağlayıcıları", "Kurumsal müşterilere hizmet veren tedarikçiler"],
    giris:
      "ISO 27001 belgesi, bir kuruluşun bilgi güvenliği risklerini tanımladığını, uygun kontrollerle yönettiğini ve bu sistemi sürekli iyileştirdiğini gösterir. Güncel sürüm ISO/IEC 27001:2022'dir; 2013 sürümüne göre düzenlenen belgelerin geçiş süresi 31 Ekim 2025'te doldu.\n\n" +
      "Denetimin merkezinde risk değerlendirmesi ve uygulanabilirlik bildirgesi yer alır. Standardın Ek A bölümünde organizasyonel, insan, fiziksel ve teknolojik başlıklarda 93 kontrol bulunur. Kuruluş hangi kontrolü neden uyguladığını veya neden kapsam dışında bıraktığını gerekçelendirir.\n\n" +
      "ISO 27001, bilgi güvenliği ailesinin temel standardıdır. Kişisel veriler için [ISO 27701](/hizmetler/iso-27701), bulut güvenliği için [ISO 27017](/hizmetler/iso-27017) ve buluttaki kişisel veriler için [ISO 27018](/hizmetler/iso-27018) ile genişletilebilir. Sistemin kurulması için [ISO 27001 danışmanlığı](/hizmetler/iso-27001-danismanligi), ekip yetkinliği için [ISO 27001 temel eğitimi](/egitimler/iso-27001-temel-egitimi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Müşteri ve ihale şartlarında bilgi güvenliğinin kanıtlanması",
      "Siber saldırı ve veri kaybı risklerinin düzenli değerlendirilmesi",
      "Erişim, yedekleme ve olay yönetiminde net sorumluluklar",
      "Tedarikçi ve bulut hizmetlerinde güvenlik şartları",
      "KVKK'nın istediği teknik ve idari tedbirlere destek",
      "ISO 27701, 27017 ve 27018 için ortak temel",
    ],
    karsilastirma: {
      baslik: "ISO 27001 ailesindeki standartlar arasındaki fark nedir?",
      sutunlar: ["Standart", "Konu", "Niteliği"],
      satirlar: [
        ["ISO/IEC 27001", "Bilgi güvenliği yönetim sistemi", "Şart standardı, belgelendirilebilir"],
        ["ISO/IEC 27701", "Kişisel bilgi yönetim sistemi", "Şart standardı, belgelendirilebilir"],
        ["ISO/IEC 27002", "Bilgi güvenliği kontrollerinin uygulanması", "Kılavuz"],
        ["ISO/IEC 27017", "Bulut hizmetlerinde güvenlik kontrolleri", "Kılavuz, ISO 27001 ile birlikte değerlendirilir"],
        ["ISO/IEC 27018", "Genel bulutta kişisel verilerin korunması", "Kılavuz, ISO 27001 ile birlikte değerlendirilir"],
      ],
    },
    sss: [
      { soru: "ISO 27001 belgesi nedir?", cevap: "ISO 27001 belgesi, bir kuruluşun bilgi güvenliği yönetim sisteminin ISO/IEC 27001 şartlarını karşıladığını gösteren belgedir. Bilgi varlıklarının, risklerin ve güvenlik kontrollerinin sistematik olarak yönetildiğini ortaya koyar." },
      { soru: "ISO 27001 belgesi nasıl alınır?", cevap: "Kuruluş kapsamını belirler, risk değerlendirmesi yapar, kontrolleri uygular, iç tetkik ve yönetimin gözden geçirmesini tamamlar. Ardından Aşama 1 ve Aşama 2 denetimleri yapılır ve olumlu kararla belge düzenlenir." },
      { soru: "ISO 27001 belgesi zorunlu mu?", cevap: "Genel bir zorunluluk yoktur. Bazı düzenlenmiş sektörlerde, ihalelerde ve kurumsal müşteri sözleşmelerinde şart koşulabilir. Kuruluşun tabi olduğu düzenleme ve sözleşmeler ayrıca kontrol edilmelidir." },
      { soru: "ISO 27001 belgesi kaç yıl geçerlidir?", cevap: UC_YIL },
      { soru: "Yalnızca bir departman veya yazılım için ISO 27001 belgesi alınabilir mi?", cevap: "Evet, kapsam belirli bir hizmet, lokasyon veya birimle sınırlandırılabilir. Kapsam belgede açıkça yazılır ve kapsam dışındaki birimlerle olan arayüzler de değerlendirilir." },
    ],
  },
  {
    tur: "sistem",
    slug: "iso-27701",
    kod: "ISO/IEC 27701:2025",
    baslik: "ISO 27701 Kişisel Bilgi Yönetim Sistemi",
    seoTitle: "ISO 27701 Belgesi: Kişisel Veri Yönetimi ve 2025 Sürümü",
    seoAciklama:
      "ISO 27701 belgesi nedir, ISO 27001 olmadan alınabilir mi? ISO/IEC 27701:2025 değişiklikleri, Ekim 2028 geçiş süresi, KVKK ilişkisi ve belgelendirme süreci.",
    kisaAciklama:
      "Kişisel verileri veri sorumlusu veya veri işleyen olarak yöneten kuruluşlar için kişisel bilgi yönetim sistemi belgelendirmesi.",
    ikon: "bilgi",
    alternatifAdlar: ["ISO 27701 belgelendirme", "ISO 27701 sertifikası", "PIMS belgesi", "Kişisel veri yönetimi belgesi"],
    hedefKitle: ["Yoğun kişisel veri işleyen kuruluşlar", "Başkaları adına veri işleyen hizmet sağlayıcılar", "Sağlık, finans ve e-ticaret kuruluşları", "ISO 27001 belgesi olan firmalar"],
    giris:
      "ISO 27701 belgesi, bir kuruluşun kişisel verileri tanımlı roller, riskler ve kontroller çerçevesinde yönettiğini gösterir. Güncel sürüm Ekim 2025'te yayımlanan ISO/IEC 27701:2025'tir ve kendi başına uygulanıp belgelendirilebilen bir yönetim sistemi standardıdır.\n\n" +
      "Önceki 2019 sürümü ISO 27001'in uzantısı olarak hazırlanmıştı ve tek başına belgelendirilemiyordu. 2019 sürümüne göre belgesi olan kuruluşların yeni sürüme geçişi Ekim 2028 sonuna kadar tamamlaması gerekiyor.\n\n" +
      "Standart, veri sorumlusu ve veri işleyen için ayrı kontroller içerir. [ISO 27001](/hizmetler/iso-27001) ile birlikte uygulanması, bilgi güvenliği ve kişisel veri denetimlerinin ortak planlanmasını sağlar. Hazırlık için [ISO 27701 danışmanlığı](/hizmetler/iso-27701-danismanligi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Kişisel veri yönetiminin bağımsız olarak değerlendirilmesi",
      "Veri sorumlusu ve veri işleyen rollerinin netleşmesi",
      "Müşterilere ve iş ortaklarına güven veren kanıt",
      "Veri ihlali ve ilgili kişi başvurularında düzenli süreç",
      "KVKK ve GDPR yükümlülüklerinin sistemli takibi",
      "ISO 27001 ile ortak denetim imkânı",
    ],
    karsilastirma: {
      baslik: "ISO 27701'in 2019 ve 2025 sürümleri arasındaki fark nedir?",
      sutunlar: ["Konu", "2019 sürümü", "2025 sürümü"],
      satirlar: [
        ["Yapısı", "ISO 27001 ve ISO 27002'nin uzantısı", "Bağımsız yönetim sistemi standardı"],
        ["ISO 27001 şartı", "Birlikte uygulanması gerekir", "Zorunlu değil, birlikte uygulanabilir"],
        ["Belge durumu", "Geçiş süresi içinde geçerli", "Güncel sürüm"],
        ["Geçiş", "Ekim 2028 sonuna kadar tamamlanmalı", "Yeni başvurular için esas alınmalı"],
      ],
    },
    sss: [
      { soru: "ISO 27701 belgesi ISO 27001 olmadan alınabilir mi?", cevap: "2025 sürümüyle evet. ISO/IEC 27701:2025 bağımsız bir yönetim sistemi standardıdır. Kişisel verilerin korunması bilgi güvenliğine dayandığı için iki standardın birlikte uygulanması yine de avantaj sağlar." },
      { soru: "ISO 27701 belgesi KVKK uyumu anlamına gelir mi?", cevap: "Hayır. Belge, yönetim sisteminin standarda uygun olduğunu gösterir. KVKK kapsamındaki aydınlatma, hukuki sebep, VERBİS kaydı ve aktarım gibi yükümlülükler ayrıca yerine getirilmelidir." },
      { soru: "2019 sürümüne göre belgesi olanlar ne yapmalı?", cevap: "Yeni sürüme göre fark analizi yapmalı, kapsam ve uygulanabilirlik bildirgesini güncellemeli ve geçiş denetimini Ekim 2028'den önce tamamlamalıdır." },
      { soru: "ISO 27701 belgesi kaç yıl geçerlidir?", cevap: UC_YIL },
    ],
  },
  {
    tur: "kilavuz",
    slug: "iso-27017",
    kod: "ISO/IEC 27017:2026",
    baslik: "ISO 27017 Bulut Hizmetleri Bilgi Güvenliği",
    seoTitle: "ISO 27017 Belgesi: Bulut Güvenliği Kontrolleri ve 2026 Sürümü",
    seoAciklama:
      "ISO 27017 nedir, kimler için gerekir? 2026'da yenilenen bulut güvenliği kılavuzu, sağlayıcı ve müşteri sorumlulukları, ISO 27001 ile ilişkisi ve değerlendirme süreci.",
    kisaAciklama:
      "Bulut hizmeti sunan ve kullanan kuruluşlar için ISO 27001 sistemine eklenen bulut güvenliği kontrollerinin değerlendirilmesi.",
    ikon: "bilgi",
    alternatifAdlar: ["ISO 27017 belgelendirme", "ISO 27017 sertifikası", "Bulut güvenliği belgesi"],
    hedefKitle: ["Bulut hizmeti sağlayıcıları", "SaaS yazılım firmaları", "Veri merkezi ve barındırma firmaları", "Kritik sistemlerini buluta taşıyan kuruluşlar"],
    giris:
      "ISO 27017, bulut hizmetlerinde bilgi güvenliği kontrollerinin nasıl uygulanacağını açıklayan kılavuz standarttır. Hem bulut hizmeti sağlayıcılarına hem de bu hizmetleri kullanan kuruluşlara yöneliktir. Güncel ikinci sürümü ISO/IEC 27017:2026, Temmuz 2026'da yayımlandı ve 2015 sürümünün yerini aldı.\n\n" +
      "Kılavuz olduğu için tek başına bir yönetim sistemi belgesi sayılmaz. Uygulamada [ISO 27001](/hizmetler/iso-27001) belgelendirmesiyle birlikte ele alınır: bulut kontrolleri uygulanabilirlik bildirgesine eklenir ve aynı denetim programında değerlendirilir.\n\n" +
      "Standardın temel konusu paylaşılan sorumluluktur. Hangi güvenlik görevinin sağlayıcıda, hangisinin müşteride olduğu, müşteri ortamlarının birbirinden nasıl ayrıldığı ve hizmet sona erdiğinde verinin nasıl geri verildiği açıkça tanımlanır.",
    faydalar: [
      "Sağlayıcı ve müşteri sorumluluklarının yazılı olması",
      "Müşteri ortamlarının ayrılmasına ilişkin kanıt",
      "Bulut müşterilerinin güvenlik sorularına hazır yanıt",
      "Hizmet sonlandığında veri iadesi ve silme kuralları",
      "Mevcut ISO 27001 sistemine ekleme kolaylığı",
      "Yönetici erişimi ve izleme konularında net kurallar",
    ],
    karsilastirma: {
      baslik: "ISO 27017 ile ISO 27018 arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 27017", "ISO 27018"],
      satirlar: [
        ["Odak", "Bulut hizmetlerinde genel bilgi güvenliği", "Genel bulutta kişisel verilerin korunması"],
        ["Kimler için?", "Bulut sağlayıcıları ve bulut müşterileri", "Veri işleyen konumundaki genel bulut sağlayıcıları"],
        ["Güncel sürüm", "2026", "2025"],
        ["Temel aldığı kılavuz", "ISO/IEC 27002:2022", "ISO/IEC 27002:2022"],
      ],
    },
    sss: [
      { soru: "ISO 27017 belgesi tek başına alınabilir mi?", cevap: "ISO 27017 kılavuz standarttır ve yönetim sistemi şartı içermez. Bu nedenle ISO 27001 belgelendirmesiyle birlikte, bulut kontrollerinin kapsama eklenmesi yoluyla değerlendirilir." },
      { soru: "ISO 27017'nin 2015 sürümü hâlâ kullanılabilir mi?", cevap: "2015 sürümünün yerini Temmuz 2026'da yayımlanan ikinci sürüm aldı. Yeni çalışmalar ISO/IEC 27017:2026'ya göre yapılmalı, mevcut uygulamalar için geçiş takvimi değerlendirmeyi yapan kuruluşla netleştirilmelidir." },
      { soru: "Yalnızca bulut kullanan firma ISO 27017 uygulayabilir mi?", cevap: "Evet. Standart bulut müşterileri için de kılavuz içerir. Sağlayıcı seçimi, erişim yönetimi, kayıtların izlenmesi ve hizmetten çıkış planı müşterinin sorumlulukları arasındadır." },
      { soru: "AWS, Azure veya Google Cloud kullanmak yeterli mi?", cevap: "Hayır. Altyapı sağlayıcısının belgeleri yalnızca kendi sorumluluk alanını kapsar. Yapılandırma, kullanıcı erişimi, uygulama güvenliği ve veri yönetimi hizmeti kullanan kuruluşun sorumluluğundadır." },
    ],
  },
  {
    tur: "kilavuz",
    slug: "iso-27018",
    kod: "ISO/IEC 27018:2025",
    baslik: "ISO 27018 Bulutta Kişisel Verilerin Korunması",
    seoTitle: "ISO 27018 Belgesi: Bulutta Kişisel Verilerin Korunması",
    seoAciklama:
      "ISO 27018 nedir, ISO 27017 ve ISO 27701'den farkı ne? Genel bulutta kişisel veri işleyen sağlayıcılar için 2025 sürümü, kontroller ve değerlendirme süreci.",
    kisaAciklama:
      "Genel bulut ortamında müşterileri adına kişisel veri işleyen hizmet sağlayıcılar için kişisel veri koruma kontrollerinin değerlendirilmesi.",
    ikon: "bilgi",
    alternatifAdlar: ["ISO 27018 belgelendirme", "ISO 27018 sertifikası", "Bulut kişisel veri koruma belgesi"],
    hedefKitle: ["Genel bulut hizmeti sağlayıcıları", "SaaS uygulaması sunan yazılım firmaları", "Müşterisi adına veri barındıran firmalar", "İK, sağlık ve CRM yazılımı üreticileri"],
    giris:
      "ISO 27018, genel bulut ortamında müşterileri adına kişisel veri işleyen hizmet sağlayıcılar için kişisel verileri koruma kılavuzudur. Güncel üçüncü sürümü ISO/IEC 27018:2025, Ağustos 2025'te yayımlandı ve ISO/IEC 27002:2022 ile uyumlu hâle getirildi.\n\n" +
      "Standart, verinin yalnızca müşterinin talimatıyla işlenmesi, alt hizmet sağlayıcıların açıklanması, ihlallerin müşteriye bildirilmesi ve hizmet sonunda verinin iade edilmesi veya silinmesi gibi konuları ele alır.\n\n" +
      "Kılavuz niteliğinde olduğundan [ISO 27001](/hizmetler/iso-27001) belgelendirmesiyle birlikte değerlendirilir. Kişisel veri yönetimini tüm kuruluşta kapsayan bağımsız bir belge isteyenler için [ISO 27701](/hizmetler/iso-27701) daha uygundur.",
    faydalar: [
      "Müşteri verisinin talimat dışında kullanılmadığının gösterilmesi",
      "Alt hizmet sağlayıcıların şeffaf yönetimi",
      "Veri ihlali bildiriminde tanımlı süreç",
      "Veri iadesi ve silme işlemlerinde kanıt",
      "KVKK ve GDPR kapsamındaki veri işleyen sözleşmelerine destek",
      "ISO 27001 ve ISO 27017 ile ortak değerlendirme",
    ],
    karsilastirma: {
      baslik: "ISO 27018 ile ISO 27701 arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 27018", "ISO 27701"],
      satirlar: [
        ["Niteliği", "Kılavuz", "Yönetim sistemi standardı"],
        ["Kapsam", "Genel bulutta veri işleyen hizmet sağlayıcılar", "Her sektörde veri sorumlusu ve veri işleyenler"],
        ["Belgelendirme", "ISO 27001 ile birlikte değerlendirilir", "Tek başına belgelendirilebilir"],
        ["Ne zaman tercih edilir?", "Müşteri buluttaki veri işleme güvencesini istiyorsa", "Kişisel veri yönetimi kurum genelinde ele alınacaksa"],
      ],
    },
    sss: [
      { soru: "ISO 27018 kimler için uygundur?", cevap: "Genel bulut üzerinden hizmet verirken müşterileri adına kişisel veri işleyen kuruluşlar için uygundur. SaaS uygulamaları, barındırma ve yedekleme hizmetleri tipik örneklerdir." },
      { soru: "ISO 27018 belgesi tek başına alınabilir mi?", cevap: "ISO 27018 kılavuz standarttır. ISO 27001 yönetim sisteminin kapsamına eklenerek onunla birlikte değerlendirilir." },
      { soru: "ISO 27017 ve ISO 27018 birlikte değerlendirilebilir mi?", cevap: "Evet. İki kılavuz da ISO/IEC 27002 kontrollerine dayanır. Bulut güvenliği ve kişisel veri koruma kontrolleri aynı ISO 27001 denetim programında ele alınabilir." },
      { soru: "ISO 27018 veri yurt dışına aktarımını kapsar mı?", cevap: "Standart verinin hangi ülkelerde barındırılabileceği konusunda müşterinin bilgilendirilmesini ele alır. Yurt dışına aktarımın hukuki şartları ise KVKK veya ilgili ülke mevzuatına göre ayrıca sağlanmalıdır." },
    ],
  },
  {
    tur: "sistem",
    slug: "iso-20000-1",
    kod: "ISO/IEC 20000-1",
    baslik: "ISO 20000-1 BT Hizmet Yönetim Sistemi",
    seoTitle: "ISO 20000-1 Belgesi: BT Hizmet Yönetimi Belgelendirmesi",
    seoAciklama:
      "ISO 20000-1 belgesi nedir, kimler alır? BT hizmet yönetim sistemi şartları, ITIL ve ISO 27001 ile farkı, hizmet seviyesi, olay ve değişiklik yönetimi, denetim süreci.",
    kisaAciklama:
      "Bilişim hizmetlerini tanımlı seviyelerde, izlenebilir ve sürekli iyileşen süreçlerle sunan kuruluşlar için BT hizmet yönetim sistemi belgelendirmesi.",
    ikon: "sistem",
    alternatifAdlar: ["ISO 20000 belgesi", "ISO/IEC 20000-1 belgelendirme", "BT hizmet yönetimi belgesi", "ITSM belgesi"],
    hedefKitle: ["BT hizmet ve destek firmaları", "Yönetilen hizmet sağlayıcıları", "Yazılım bakım ve barındırma firmaları", "Kurum içi bilgi işlem birimleri"],
    giris:
      "ISO 20000-1 belgesi, bir kuruluşun bilişim hizmetlerini planladığını, müşteriyle anlaşılan seviyede sunduğunu ve sürekli iyileştirdiğini gösterir. Standart, BT hizmetleri için belgelendirilebilir bir hizmet yönetim sistemi tanımlar.\n\n" +
      "Hizmet kataloğu, hizmet seviyesi anlaşmaları, olay ve talep yönetimi, problem yönetimi, değişiklik yönetimi, kapasite ve süreklilik denetimin temel konularıdır. ITIL uygulayan kuruluşlar bu süreçlerin önemli bir bölümüne zaten sahiptir.\n\n" +
      "Standardın yapısı [ISO 27001](/hizmetler/iso-27001) ve [ISO 9001](/hizmetler/iso-9001) ile uyumludur. Bilgi güvenliği ve hizmet yönetimi, ortak politika, iç tetkik ve yönetimin gözden geçirmesiyle birlikte yürütülebilir.",
    faydalar: [
      "Hizmet seviyelerinin ölçülmesi ve raporlanması",
      "Tekrarlayan kesintilerin kök nedeniyle ele alınması",
      "Kontrolsüz değişikliklerden doğan arızaların azalması",
      "BT ihalelerinde ve sözleşmelerinde hizmet kalitesinin kanıtlanması",
      "Tedarikçi ve alt yüklenicilerin aynı sistemde izlenmesi",
      "ISO 27001 ile bütünleşik çalışma",
    ],
    karsilastirma: {
      baslik: "ISO 20000-1, ITIL ve ISO 27001 arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 20000-1", "ITIL", "ISO 27001"],
      satirlar: [
        ["Niteliği", "Yönetim sistemi standardı", "İyi uygulama rehberi", "Yönetim sistemi standardı"],
        ["Odak", "BT hizmetinin kalitesi ve sürekliliği", "BT hizmet yönetimi uygulamaları", "Bilgi güvenliği riskleri"],
        ["Belge", "Kuruluş belgelendirilir", "Kişiler sertifika alır", "Kuruluş belgelendirilir"],
      ],
    },
    sss: [
      { soru: "ISO 20000-1 belgesi nedir?", cevap: "ISO 20000-1 belgesi, bir kuruluşun BT hizmet yönetim sisteminin ISO/IEC 20000-1 şartlarını karşıladığını gösterir. Hizmetlerin planlanması, sunulması, izlenmesi ve iyileştirilmesi değerlendirilir." },
      { soru: "ITIL kullanan firma ISO 20000-1 belgesi alabilir mi?", cevap: "Evet. ITIL uygulamaları standardın birçok şartını destekler. Yine de kapsam, politika, iç tetkik ve yönetimin gözden geçirmesi gibi yönetim sistemi şartlarının ayrıca kurulması gerekir." },
      { soru: "ISO 20000-1 yalnızca büyük firmalar için mi?", cevap: "Hayır. Standart her büyüklükteki hizmet sağlayıcıya uygulanabilir. Süreçlerin ayrıntı düzeyi, hizmetlerin sayısına ve karmaşıklığına göre belirlenir." },
      { soru: "ISO 20000-1 belgesi kaç yıl geçerlidir?", cevap: UC_YIL },
    ],
  },
  {
    tur: "sistem",
    slug: "iso-42001",
    kod: "ISO/IEC 42001:2023",
    baslik: "ISO 42001 Yapay Zekâ Yönetim Sistemi",
    seoTitle: "ISO 42001 Belgesi: Yapay Zekâ Yönetim Sistemi Belgelendirmesi",
    seoAciklama:
      "ISO 42001 belgesi nedir, kimler alabilir? Yapay zekâ yönetim sistemi şartları, risk ve etki değerlendirmesi, AB Yapay Zekâ Tüzüğü ile ilişkisi ve denetim süreci.",
    kisaAciklama:
      "Yapay zekâ sistemi geliştiren, sunan veya kullanan kuruluşlar için sorumlu yapay zekâ yönetimine ilişkin sistem belgelendirmesi.",
    ikon: "yapayzeka",
    alternatifAdlar: ["ISO 42001 belgelendirme", "ISO 42001 sertifikası", "Yapay zekâ belgesi", "AIMS belgesi"],
    hedefKitle: ["Yapay zekâ ürünü geliştiren firmalar", "Yapay zekâyı karar süreçlerinde kullanan kuruluşlar", "Finans, sağlık ve insan kaynakları hizmetleri", "AB pazarına yazılım sunan firmalar"],
    giris:
      "ISO 42001 belgesi, bir kuruluşun yapay zekâ sistemlerini risklerini ve insanlar üzerindeki etkilerini değerlendirerek, tanımlı sorumluluklarla yönettiğini gösterir. ISO/IEC 42001:2023, yapay zekâ alanında yayımlanan ilk belgelendirilebilir yönetim sistemi standardıdır.\n\n" +
      "Belge bir yapay zekâ ürününün doğruluğunu veya güvenliğini onaylamaz; kuruluşun yönetim sistemini değerlendirir. Denetimde yapay zekâ sistemlerinin envanteri, risk ve etki değerlendirmeleri, veri kalitesi, insan gözetimi, şeffaflık ve tedarikçi yönetimi incelenir.\n\n" +
      "Standart [ISO 27001](/hizmetler/iso-27001) ile aynı üst yapıyı kullanır ve birlikte uygulanabilir. Hazırlık için [ISO 42001 danışmanlığı](/hizmetler/iso-42001-danismanligi), ekipler için [ISO 42001 eğitimi](/egitimler/iso-42001-yapay-zeka-yonetim-sistemi-egitimi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Kullanılan yapay zekâ sistemlerinin envanterle izlenmesi",
      "Hatalı veya ayrımcı sonuç riskinin değerlendirilmesi",
      "İnsan gözetimi ve sorumlulukların tanımlanması",
      "Müşterilere sorumlu yapay zekâ kullanımının gösterilmesi",
      "Yapay zekâ tedarikçilerinin kontrol altında olması",
      "ISO 27001 ve ISO 27701 ile bütünleşik yönetim",
    ],
    karsilastirma: {
      baslik: "ISO 42001 ile AB Yapay Zekâ Tüzüğü arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 42001", "AB Yapay Zekâ Tüzüğü"],
      satirlar: [
        ["Niteliği", "Gönüllü yönetim sistemi standardı", "Yasal düzenleme"],
        ["Değerlendirilen", "Kuruluşun yönetim sistemi", "Yapay zekâ sistemi ve ilgili tarafların yükümlülükleri"],
        ["Yaklaşım", "Kuruluşun belirlediği risk ve etkiler", "Tüzükte tanımlı risk sınıfları"],
        ["Sonuç", "Sistem belgesi", "Yasal uygunluk"],
      ],
    },
    sss: [
      { soru: "ISO 42001 belgesi nedir?", cevap: "ISO 42001 belgesi, bir kuruluşun yapay zekâ yönetim sisteminin ISO/IEC 42001 şartlarını karşıladığını gösterir. Yapay zekânın geliştirilmesi, sunulması veya kullanılmasına ilişkin risk, etki ve sorumlulukların yönetildiğini ortaya koyar." },
      { soru: "Yalnızca hazır yapay zekâ araçları kullanan firma ISO 42001 alabilir mi?", cevap: "Evet. Standart yalnızca geliştiricilere yönelik değildir. Hazır araçları iş süreçlerinde kullanan kuruluşlar da kullanım alanlarını, risklerini ve tedarikçilerini kapsama alarak sistem kurabilir." },
      { soru: "ISO 42001 AB Yapay Zekâ Tüzüğü'ne uyum sağlar mı?", cevap: "Tek başına sağlamaz. Risk yönetimi, kayıt ve insan gözetimi gibi konularda hazırlığa destek olur. Tüzükteki yükümlülükler sistemin risk sınıfına göre ayrıca değerlendirilmelidir." },
      { soru: "ISO 42001 belgesi kaç yıl geçerlidir?", cevap: UC_YIL },
    ],
  },

  // ---------- SÜREKLİLİK, GIDA, TIBBİ CİHAZ ----------
  {
    tur: "sistem",
    slug: "iso-22301",
    kod: "ISO 22301:2019",
    baslik: "ISO 22301 İş Sürekliliği Yönetim Sistemi",
    seoTitle: "ISO 22301 Belgesi: İş Sürekliliği Sistemi Belgelendirmesi",
    seoAciklama:
      "ISO 22301 belgesi nedir, nasıl alınır? İş etki analizi, kurtarma süreleri, tatbikat şartı, ISO 27001 ile ilişkisi, denetim aşamaları ve belge geçerliliği.",
    kisaAciklama:
      "Deprem, siber saldırı, yangın veya tedarik kesintisinde kritik faaliyetlerini sürdürmeye hazırlanan kuruluşlar için iş sürekliliği yönetim sistemi belgelendirmesi.",
    ikon: "sureklilik",
    alternatifAdlar: ["ISO 22301 belgelendirme", "ISO 22301 sertifikası", "İş sürekliliği belgesi"],
    hedefKitle: ["Finans ve ödeme kuruluşları", "Lojistik, enerji ve telekomünikasyon firmaları", "Veri merkezi ve BT hizmet sağlayıcıları", "Kritik tedarikçi konumundaki üreticiler"],
    giris:
      "ISO 22301 belgesi, bir kuruluşun kesinti durumunda kritik ürün ve hizmetlerini önceden belirlediği süre ve düzeyde sürdürmeye hazır olduğunu gösterir. Güncel sürüm ISO 22301:2019'dur; standardın revizyon çalışması sürüyor.\n\n" +
      "Denetimde yalnızca yazılı planlara bakılmaz. İş etki analizi, kurtarma süresi hedefleri, belirlenen çözümler, iletişim düzeni ve tatbikat sonuçları birlikte değerlendirilir. Denenmemiş bir plan standardın şartını karşılamaz.\n\n" +
      "ISO 22301, bilgi sistemlerinin sürekliliği için [ISO 27001](/hizmetler/iso-27001) ile sıkça birlikte uygulanır. Hazırlık için [ISO 22301 danışmanlığı](/hizmetler/iso-22301-danismanligi), ekipler için [iş sürekliliği eğitimi](/egitimler/iso-22301-is-surekliligi-egitimi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Kritik faaliyetlerin ve kurtarma önceliklerinin bilinmesi",
      "Kesinti anında görev ve iletişim karmaşasının azalması",
      "Planların tatbikatlarla sınanmış olması",
      "Müşteri sözleşmelerindeki süreklilik şartlarının karşılanması",
      "Tedarikçi bağımlılıklarının görünür olması",
      "Bilgi güvenliği ve acil durum planlarıyla uyum",
    ],
    karsilastirma: {
      baslik: "ISO 22301 ile ISO 27001 arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 22301", "ISO 27001"],
      satirlar: [
        ["Odak", "Kritik faaliyetlerin kesintide sürdürülmesi", "Bilginin gizliliği, bütünlüğü ve erişilebilirliği"],
        ["Temel analiz", "İş etki analizi ve risk değerlendirmesi", "Bilgi güvenliği risk değerlendirmesi"],
        ["Tipik senaryo", "Deprem, yangın, tedarik kesintisi, sistem arızası", "Siber saldırı, yetkisiz erişim, veri kaybı"],
        ["Kanıt", "Süreklilik planları ve tatbikat kayıtları", "Uygulanabilirlik bildirgesi ve kontrol kayıtları"],
      ],
    },
    sss: [
      { soru: "ISO 22301 belgesi nedir?", cevap: "ISO 22301 belgesi, bir kuruluşun iş sürekliliği yönetim sisteminin standardın şartlarını karşıladığını gösterir. Kritik faaliyetlerin belirlendiğini, süreklilik planlarının hazırlandığını ve denendiğini ortaya koyar." },
      { soru: "ISO 22301 için tatbikat yapmak zorunlu mu?", cevap: "Evet. Standart, planların tatbikat ve testlerle doğrulanmasını ister. Tatbikatın kapsamı riske göre belirlenir ve sonuçları iyileştirme için kayıt altına alınır." },
      { soru: "Acil durum planı ISO 22301 için yeterli mi?", cevap: "Hayır. Acil durum planı can güvenliği ve ilk müdahaleye odaklanır. ISO 22301 ise bunun yanında kritik faaliyetlerin ne kadar sürede ve hangi kaynaklarla yeniden başlatılacağını ele alır." },
      { soru: "ISO 22301 belgesi kaç yıl geçerlidir?", cevap: UC_YIL },
    ],
  },
  {
    tur: "sistem",
    slug: "iso-22000",
    kod: "ISO 22000:2018",
    baslik: "ISO 22000 Gıda Güvenliği Yönetim Sistemi",
    seoTitle: "ISO 22000 Belgesi: Gıda Güvenliği Sistemi Belgelendirmesi",
    seoAciklama:
      "ISO 22000 belgesi nedir, kimler almalı? Gıda güvenliği yönetim sistemi şartları, HACCP ve FSSC 22000 ile farkı, denetim aşamaları ve belge geçerlilik süresi.",
    kisaAciklama:
      "Üretimden depolamaya, ambalajdan toplu yemeğe kadar gıda zincirindeki kuruluşlar için gıda güvenliği yönetim sistemi belgelendirmesi.",
    ikon: "gida",
    alternatifAdlar: ["ISO 22000 belgelendirme", "ISO 22000 sertifikası", "Gıda güvenliği belgesi", "HACCP belgesi"],
    hedefKitle: ["Gıda ve içecek üreticileri", "Restoran, otel ve toplu yemek işletmeleri", "Gıda ambalajı üreticileri", "Gıda depolama ve taşıma firmaları"],
    giris:
      "ISO 22000 belgesi, gıda zincirindeki bir kuruluşun gıda güvenliği tehlikelerini belirlediğini ve kontrol altında tuttuğunu gösterir. Güncel sürüm ISO 22000:2018'dir. Standart; çiftlikten perakendeye, ambalaj üreticisinden temizlik kimyasalı tedarikçisine kadar zincirin her halkasına uygulanabilir.\n\n" +
      "Sistem HACCP ilkelerini, ön gereksinim programlarını ve yönetim sistemi şartlarını birleştirir. Denetimde hijyen koşulları, tehlike analizi, kritik kontrol noktaları, izlenebilirlik ve geri çağırma uygulamaları sahada incelenir.\n\n" +
      "Perakende zincirlerine üretim yapan firmalardan [BRCGS](/hizmetler/brcgs-danismanligi) veya [IFS Food](/hizmetler/ifs-food-danismanligi) gibi programlar da istenebilir. Sistemin kurulması için [ISO 22000 danışmanlığı](/hizmetler/iso-22000-danismanligi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Gıda güvenliği tehlikelerinin sistemli kontrolü",
      "Müşteri ve ihale şartlarında gıda güvenliği kanıtı",
      "Hammaddeden sevkiyata izlenebilirlik",
      "Geri çağırma durumunda hazırlıklı olma",
      "Hijyen uygulamalarının kayıtla izlenmesi",
      "ISO 9001 ve ISO 14001 ile ortak yönetim",
    ],
    karsilastirma: {
      baslik: "HACCP, ISO 22000 ve FSSC 22000 arasındaki fark nedir?",
      sutunlar: ["Konu", "HACCP", "ISO 22000", "FSSC 22000"],
      satirlar: [
        ["Niteliği", "Tehlike kontrol yöntemi", "Yönetim sistemi standardı", "ISO 22000 temelli belgelendirme şeması"],
        ["Kapsam", "Tehlike analizi ve kritik kontrol noktaları", "HACCP ve yönetim sistemi şartları", "ISO 22000, sektörel ön gereksinimler ve ek şartlar"],
        ["GFSI tarafından tanınma", "Yok", "Yok", "Var"],
      ],
    },
    sss: [
      { soru: "ISO 22000 belgesi nedir?", cevap: "ISO 22000 belgesi, bir kuruluşun gıda güvenliği yönetim sisteminin standardın şartlarını karşıladığını gösterir. Gıda zincirinde yer alan her büyüklükteki kuruluş bu belge için başvurabilir." },
      { soru: "ISO 22000 belgesi zorunlu mu?", cevap: "ISO 22000 gönüllü bir standarttır. Gıda mevzuatı ise işletmelerin gıda güvenliğini sağlamasını ve kapsamındaki işletmelerin HACCP ilkelerine dayalı sistem kurmasını ister. Belge, müşteri sözleşmesi veya ihaleyle şart hâline gelebilir." },
      { soru: "Restoran ve kafeler ISO 22000 belgesi alabilir mi?", cevap: "Evet. Standart restoran, kafe, otel mutfağı ve toplu yemek işletmelerine uygulanabilir. Kapsam; mal kabul, depolama, hazırlama, pişirme, servis ve temizlik süreçlerini içerir." },
      { soru: "ISO 22000 belgesi kaç yıl geçerlidir?", cevap: UC_YIL },
    ],
  },
  {
    tur: "sistem",
    slug: "iso-13485",
    kod: "ISO 13485:2016",
    baslik: "ISO 13485 Tıbbi Cihaz Kalite Yönetim Sistemi",
    seoTitle: "ISO 13485 Belgesi: Tıbbi Cihaz Kalite Sistemi Belgelendirmesi",
    seoAciklama:
      "ISO 13485 belgesi nedir, kimler almalı? Tıbbi cihaz üreticileri için kalite yönetim sistemi, CE işareti ve MDR ile ilişkisi, ISO 9001 farkı ve denetim süreci.",
    kisaAciklama:
      "Tıbbi cihaz tasarlayan, üreten, dağıtan veya servis veren kuruluşlar için kalite yönetim sistemi belgelendirmesi.",
    ikon: "lab",
    alternatifAdlar: ["ISO 13485 belgelendirme", "ISO 13485 sertifikası", "Tıbbi cihaz kalite belgesi"],
    hedefKitle: ["Tıbbi cihaz üreticileri", "Fason üretim ve sterilizasyon firmaları", "Tıbbi cihaz ithalatçı ve dağıtıcıları", "Teknik servis ve bakım firmaları"],
    giris:
      "ISO 13485 belgesi, bir kuruluşun tıbbi cihazlara ilişkin faaliyetlerini müşteri ve mevzuat şartlarına uygun bir kalite yönetim sistemiyle yürüttüğünü gösterir. Güncel sürüm ISO 13485:2016'dır. Tasarım, üretim, depolama, dağıtım, kurulum ve servis aşamalarına uygulanabilir.\n\n" +
      "Denetimde tıbbi cihaz dosyası, risk yönetimi, tasarım kontrolleri, proses ve sterilizasyon validasyonu, izlenebilirlik, şikâyet ve olumsuz olay bildirimi süreçleri incelenir. Standart, ISO 9001'e göre daha fazla yazılı prosedür ve kayıt ister.\n\n" +
      "ISO 13485 belgesi CE işaretinin yerine geçmez. Cihazın AB pazarına sunulması için [tıbbi cihaz mevzuatına (MDR)](/hizmetler/tibbi-cihaz-ce-belgesi) uygunluğu ayrıca sağlanır. Sistemin kurulması için [ISO 13485 danışmanlığı](/hizmetler/iso-13485-danismanligi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Tıbbi cihaz müşterilerinin tedarikçi şartlarına uyum",
      "MDR kapsamındaki kalite yönetim sistemi hazırlığına destek",
      "Ürün ve parti düzeyinde izlenebilirlik",
      "Validasyon ve temizlik süreçlerinde kayıtlı kontrol",
      "Şikâyet ve olumsuz olayların düzenli yönetimi",
      "Tasarım değişikliklerinin izlenmesi",
    ],
    karsilastirma: {
      baslik: "ISO 13485 belgesi ile CE işareti arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 13485 belgesi", "Tıbbi cihazda CE işareti"],
      satirlar: [
        ["Neyi gösterir?", "Kalite yönetim sisteminin standarda uygunluğunu", "Cihazın AB mevzuatına uygunluğunu"],
        ["Kapsam", "Kuruluş ve süreçleri", "Belirli cihaz veya cihaz grubu"],
        ["Zorunluluk", "Gönüllü standart", "AB pazarı için yasal şart"],
        ["İlişki", "CE sürecindeki sistem şartlarını destekler", "Teknik dosya ve klinik değerlendirme gibi ek şartlar içerir"],
      ],
    },
    sss: [
      { soru: "ISO 13485 belgesi nedir?", cevap: "ISO 13485 belgesi, tıbbi cihaz alanındaki bir kuruluşun kalite yönetim sisteminin standardın şartlarını karşıladığını gösterir. Üreticiler yanında fason üreticiler, dağıtıcılar ve servis firmaları da alabilir." },
      { soru: "ISO 13485 ile CE belgesi aynı mı?", cevap: "Hayır. ISO 13485 kuruluşun kalite sistemini, CE işareti ise cihazın mevzuata uygunluğunu gösterir. Kalite sistemi CE sürecini destekler ancak tek başına yeterli olmaz." },
      { soru: "ISO 9001 belgesi olan firma ISO 13485 almalı mı?", cevap: "Tıbbi cihaz alanında çalışıyorsa çoğu müşteri ISO 13485 ister. ISO 9001 altyapısı kullanılabilir, ancak risk yönetimi, validasyon, izlenebilirlik ve mevzuat şartlarının eklenmesi gerekir." },
      { soru: "ISO 13485 belgesi kaç yıl geçerlidir?", cevap: UC_YIL },
    ],
  },

  // ---------- ETİK, UYUM, MÜŞTERİ ----------
  {
    tur: "sistem",
    slug: "iso-37001",
    kod: "ISO 37001:2025",
    baslik: "ISO 37001 Rüşvetle Mücadele Yönetim Sistemi",
    seoTitle: "ISO 37001 Belgesi: Rüşvetle Mücadele ve 2025 Sürümü",
    seoAciklama:
      "ISO 37001 belgesi nedir, nasıl alınır? ISO 37001:2025'e geçiş için son tarih 28 Şubat 2027. Rüşvet riski, durum tespiti, ihbar kanalı ve denetim süreci.",
    kisaAciklama:
      "Rüşvet riskini önlemek, tespit etmek ve yönetmek isteyen kuruluşlar için rüşvetle mücadele yönetim sistemi belgelendirmesi.",
    ikon: "uyum",
    alternatifAdlar: ["ISO 37001 belgelendirme", "ISO 37001 sertifikası", "Rüşvetle mücadele belgesi", "Yolsuzlukla mücadele belgesi"],
    hedefKitle: ["Kamu ihalelerine katılan firmalar", "İnşaat, enerji ve savunma şirketleri", "Aracı ve bayi ağıyla çalışan kuruluşlar", "Uluslararası şirketlerin tedarikçileri"],
    giris:
      "ISO 37001 belgesi, bir kuruluşun rüşvet riskini değerlendirdiğini ve önleyici kontrolleri uyguladığını gösterir. Güncel sürüm ISO 37001:2025'tir. 2016 sürümüne göre düzenlenen belgeler en geç 28 Şubat 2027'ye kadar geçerlidir; bu tarihten önce geçişin tamamlanması gerekir. Takvim ve yapılacaklar için [ISO 37001:2025 geçiş duyurumuza](/duyurular/iso-37001-2025-gecis-son-tarih) bakabilirsiniz.\n\n" +
      "Denetimde rüşvet riski değerlendirmesi, üst yönetimin tutumu, rüşvetle mücadele fonksiyonunun bağımsızlığı, iş ortaklarına yönelik durum tespiti, hediye ve ağırlama kuralları, mali kontroller ve ihbar kanalı incelenir.\n\n" +
      "Belge, kuruluşta hiçbir zaman rüşvet yaşanmayacağı anlamına gelmez; riske uygun önlemlerin alındığını gösterir. Tüm yasal ve etik yükümlülükler için [ISO 37301](/hizmetler/iso-37301) ile birlikte uygulanabilir. Hazırlık için [ISO 37001 danışmanlığı](/hizmetler/iso-37001-danismanligi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Rüşvet riski yüksek süreç ve iş ortaklarının bilinmesi",
      "Uluslararası iş ortaklarına etik yönetim kanıtı",
      "Hediye, ağırlama ve bağışta açık kurallar",
      "Güvenli ihbar ve tarafsız inceleme süreci",
      "Yöneticiler için kayıtlı karar düzeni",
      "ISO 37301 ile bütünleşik uyum yönetimi",
    ],
    karsilastirma: {
      baslik: "ISO 37001 ile ISO 37301 arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 37001", "ISO 37301"],
      satirlar: [
        ["Kapsam", "Yalnızca rüşvet riski", "Tüm uyum yükümlülükleri"],
        ["Güncel sürüm", "2025", "2021"],
        ["Öne çıkan şart", "İş ortaklarına durum tespiti", "Uyum yükümlülüklerinin belirlenmesi"],
        ["Ne zaman seçilir?", "Rüşvet riski veya ihale şartı öne çıkıyorsa", "Çok sayıda düzenlemeye uyum gerekiyorsa"],
      ],
    },
    sss: [
      { soru: "ISO 37001:2016 belgesi ne zamana kadar geçerli?", cevap: "2016 sürümüne göre düzenlenen belgeler en geç 28 Şubat 2027'ye kadar geçerlidir. Geçiş denetiminin ve karar sürecinin bu tarihten önce tamamlanması gerekir." },
      { soru: "ISO 37001 belgesi rüşvet olmadığını kanıtlar mı?", cevap: "Hayır. Belge, kuruluşun rüşvet riskine uygun bir yönetim sistemi kurduğunu ve uyguladığını gösterir. Tekil olayların yaşanmayacağına ilişkin bir güvence değildir." },
      { soru: "ISO 37001 belgesini kimler alabilir?", cevap: "Kamu kurumları, özel şirketler ve sivil toplum kuruluşları dahil her büyüklükteki kuruluş alabilir. Kontrollerin ayrıntısı rüşvet riskinin düzeyine göre belirlenir." },
      { soru: "ISO 37001 belgesi kaç yıl geçerlidir?", cevap: UC_YIL },
    ],
  },
  {
    tur: "sistem",
    slug: "iso-37301",
    kod: "ISO 37301:2021",
    baslik: "ISO 37301 Uyum Yönetim Sistemi",
    seoTitle: "ISO 37301 Belgesi: Uyum Yönetim Sistemi Belgelendirmesi",
    seoAciklama:
      "ISO 37301 belgesi nedir, kimler için uygundur? Uyum yükümlülükleri, uyum riski, uyum fonksiyonu, ihbar kanalı, ISO 19600'den farkı ve belgelendirme süreci.",
    kisaAciklama:
      "Yasal, sözleşmesel ve etik yükümlülüklerini tek sistemde yöneten kuruluşlar için uyum yönetim sistemi belgelendirmesi.",
    ikon: "uyum",
    alternatifAdlar: ["ISO 37301 belgelendirme", "ISO 37301 sertifikası", "Uyum yönetimi belgesi", "Compliance belgesi"],
    hedefKitle: ["Düzenlemeye tabi sektörlerdeki şirketler", "Holding ve grup şirketleri", "Halka açık şirketler", "Uluslararası şirketlerin tedarikçileri"],
    giris:
      "ISO 37301 belgesi, bir kuruluşun yasal, sözleşmesel ve gönüllü yükümlülüklerini belirlediğini, uyum risklerini yönettiğini ve uyumu izlediğini gösterir. ISO 37301:2021, yalnızca kılavuz olan ISO 19600'ün yerini almıştır ve belgelendirilebilir.\n\n" +
      "Denetimde uyum yükümlülükleri listesi, uyum riski değerlendirmesi, uyum fonksiyonunun yetkisi ve bağımsızlığı, eğitimler, ihbar kanalı ve inceleme süreçleri ele alınır. Belge, kuruluşun her düzenlemeye uyduğuna ilişkin hukuki bir onay değildir.\n\n" +
      "Rüşvet riski için [ISO 37001](/hizmetler/iso-37001), kişisel veriler için [ISO 27701](/hizmetler/iso-27701) aynı uyum çatısı altında yürütülebilir. Hazırlık için [ISO 37301 danışmanlığı](/hizmetler/iso-37301-danismanligi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Yükümlülüklerin tek listede ve sorumlusuyla izlenmesi",
      "Mevzuat değişikliklerinin düzenli takibi",
      "Ceza ve itibar kaybı risklerinin azalması",
      "Uyum fonksiyonunun yetki ve bağımsızlığının tanımlanması",
      "Yönetim kuruluna düzenli uyum raporu",
      "Farklı uyum programlarının tek sistemde birleşmesi",
    ],
    karsilastirma: {
      baslik: "ISO 37301 ile ISO 19600 arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 37301", "ISO 19600"],
      satirlar: [
        ["Durumu", "Güncel standart", "Yürürlükten kaldırıldı"],
        ["Niteliği", "Şart standardı", "Kılavuz"],
        ["Belgelendirme", "Yapılabilir", "Yapılamaz"],
      ],
    },
    sss: [
      { soru: "ISO 37301 belgesi nedir?", cevap: "ISO 37301 belgesi, bir kuruluşun uyum yönetim sisteminin standardın şartlarını karşıladığını gösterir. Yükümlülüklerin belirlenmesi, risklerin değerlendirilmesi ve uyumun izlenmesi denetlenir." },
      { soru: "ISO 37301 belgesi yasal uyumu garanti eder mi?", cevap: "Hayır. Belge, uyumu yöneten sistemin varlığını ve etkinliğini gösterir. Yasalara uyma sorumluluğu kuruluşta kalır." },
      { soru: "Küçük şirketler ISO 37301 uygulayabilir mi?", cevap: "Evet. Uyum fonksiyonu küçük kuruluşlarda mevcut bir yöneticiye verilebilir. Yetki, erişim ve çıkar çatışması konularının açıkça tanımlanması gerekir." },
      { soru: "ISO 37301 belgesi kaç yıl geçerlidir?", cevap: UC_YIL },
    ],
  },
  {
    tur: "kilavuz",
    slug: "iso-10002",
    kod: "ISO 10002:2018",
    baslik: "ISO 10002 Müşteri Memnuniyeti ve Şikâyet Yönetimi",
    seoTitle: "ISO 10002 Belgesi: Müşteri Memnuniyeti ve Şikâyet Yönetimi",
    seoAciklama:
      "ISO 10002 belgesi nedir, nasıl alınır? Müşteri şikâyetlerinin yönetimi için kılavuz ilkeler, ISO 9001 ile ilişkisi, değerlendirme süreci ve gereken kayıtlar.",
    kisaAciklama:
      "Müşteri şikâyetlerini erişilebilir, adil ve izlenebilir biçimde yöneten kuruluşlar için şikâyet yönetimi sürecinin değerlendirilmesi.",
    ikon: "musteri",
    alternatifAdlar: ["ISO 10002 belgelendirme", "Müşteri memnuniyeti belgesi", "Şikâyet yönetimi belgesi"],
    hedefKitle: ["Perakende ve e-ticaret firmaları", "Turizm, sağlık ve eğitim kuruluşları", "Belediyeler ve kamu hizmeti sunanlar", "Çağrı merkezi ve servis firmaları"],
    giris:
      "ISO 10002, müşteri şikâyetlerinin alınması, değerlendirilmesi, çözülmesi ve iyileştirmeye dönüştürülmesi için hazırlanmış uluslararası kılavuz standarttır. Piyasada ISO 10002 belgesi olarak anılan belge, kuruluşun şikâyet yönetimi sürecinin bu kılavuza göre değerlendirildiğini gösterir.\n\n" +
      "Güncel sürüm ISO 10002:2018'dir. Standart şart değil öneri içerdiği için ISO 9001 gibi bir yönetim sistemi standardıyla aynı nitelikte değildir. Belge isteyen müşterinin veya ihale makamının beklentisi başvurudan önce netleştirilmelidir.\n\n" +
      "Şikâyet yönetimi, [ISO 9001](/hizmetler/iso-9001) kalite yönetim sistemine eklenerek birlikte yürütülebilir. Ekipler için [müşteri memnuniyeti ve şikâyet yönetimi eğitimi](/egitimler/iso-10002-musteri-memnuniyeti-egitimi) sayfamıza bakabilirsiniz.",
    faydalar: [
      "Şikâyetlerin tek kayıt düzeninde toplanması",
      "Müşteriye tanımlı sürede geri bildirim",
      "Tekrarlayan sorunların nedeninin bulunması",
      "Şikâyetlerin tarafsız değerlendirilmesi",
      "Memnuniyet verisinin karar süreçlerine girmesi",
      "ISO 9001 sistemiyle ortak yürütme",
    ],
    karsilastirma: {
      baslik: "ISO 10002 ile ISO 9001 arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 10002", "ISO 9001"],
      satirlar: [
        ["Niteliği", "Kılavuz", "Şart standardı"],
        ["Kapsam", "Şikâyet yönetimi süreci", "Kalite yönetim sisteminin tamamı"],
        ["Kullanım", "ISO 9001'i destekler", "Tek başına uygulanır ve belgelendirilir"],
      ],
    },
    sss: [
      { soru: "ISO 10002 belgesi nedir?", cevap: "ISO 10002 belgesi, bir kuruluşun şikâyet yönetimi sürecinin ISO 10002 kılavuzuna göre değerlendirildiğini gösterir. Şikâyetlerin alınması, takibi, çözümü ve iyileştirmeye dönüştürülmesi incelenir." },
      { soru: "ISO 10002 için ISO 9001 belgesi gerekir mi?", cevap: "Zorunlu değildir. ISO 10002 tek başına da uygulanabilir. ISO 9001 belgesi olan kuruluşlarda doküman yönetimi, iç tetkik ve iyileştirme süreçleri ortak kullanılır." },
      { soru: "ISO 10002 değerlendirmesinde hangi kayıtlar incelenir?", cevap: "Şikâyet politikası, başvuru kanalları, şikâyet kayıtları, yanıt süreleri, çözüm kararları, memnuniyet ölçümleri ve şikâyet analizleri incelenir." },
      { soru: "İhalede ISO 10002 isteniyorsa ne yapılmalı?", cevap: "Şartnamede istenen belgenin türü, kapsamı ve belgeyi düzenleyen kuruluşta aranan şartlar kontrol edilmelidir. Belirsizlik varsa ihale makamından yazılı açıklama istenmelidir." },
    ],
  },

  // ---------- KARBON VE SU AYAK İZİ ----------
  {
    tur: "dogrulama",
    slug: "iso-14064-1-kurumsal-karbon-ayak-izi",
    kod: "ISO 14064-1:2018",
    baslik: "ISO 14064-1 Kurumsal Karbon Ayak İzi Doğrulama",
    seoTitle: "ISO 14064-1 Belgesi: Kurumsal Karbon Ayak İzi Doğrulama",
    seoAciklama:
      "ISO 14064-1 belgesi nedir, karbon ayak izi nasıl doğrulanır? ISO 14064-3 doğrulama süreci, makul ve sınırlı güvence, gereken veriler ve doğrulama beyanı.",
    kisaAciklama:
      "Kuruluşların ISO 14064-1'e göre hazırladığı sera gazı envanterinin ve raporunun ISO 14064-3 esaslarıyla doğrulanması.",
    ikon: "karbon",
    alternatifAdlar: ["ISO 14064 belgesi", "Karbon ayak izi belgesi", "Sera gazı doğrulama", "Kurumsal karbon ayak izi doğrulama"],
    hedefKitle: ["İhracat yapan üreticiler", "Sürdürülebilirlik raporu yayımlayan şirketler", "Müşterisi emisyon verisi isteyen tedarikçiler", "Karbon azaltım hedefi olan kuruluşlar"],
    giris:
      "ISO 14064-1 belgesi olarak bilinen belge, bir kuruluşun sera gazı envanterinin bağımsız olarak incelendiğini gösteren doğrulama beyanıdır. ISO 9001 gibi bir yönetim sistemi belgesi değildir; belirli bir yılın emisyon raporuna ilişkindir.\n\n" +
      "Kuruluş emisyonlarını ISO 14064-1:2018'e göre hesaplar ve raporlar. Doğrulama ise ISO 14064-3 esaslarına göre yapılır: sınırlar, veri kaynakları, emisyon faktörleri ve hesaplamalar kanıtlarıyla incelenir. Standardın yeni sürümü için çalışma sürüyor; güncel sürüm hâlen 2018 sürümüdür.\n\n" +
      "Tek bir ürünün emisyonu için [ISO 14067 ürün karbon ayak izi](/hizmetler/iso-14067-urun-karbon-ayak-izi) kullanılır. Envanterin hazırlanması için [karbon ayak izi danışmanlığı](/hizmetler/karbon-ayak-izi-danismanligi), AB'ye ihracatta gömülü emisyon için [SKDM danışmanlığı](/hizmetler/skdm-cbam-danismanligi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Emisyon verilerinin bağımsız olarak incelenmiş olması",
      "Müşteri ve finans kuruluşlarının veri taleplerine yanıt",
      "Hesaplama hatalarının yayımdan önce bulunması",
      "Yıllar arasında karşılaştırılabilir veri",
      "Azaltım hedefleri için güvenilir başlangıç yılı",
      "Sürdürülebilirlik raporlarında tutarlı bilgi",
    ],
    karsilastirma: {
      baslik: "Makul güvence ile sınırlı güvence arasındaki fark nedir?",
      sutunlar: ["Konu", "Makul güvence", "Sınırlı güvence"],
      satirlar: [
        ["Güven düzeyi", "Daha yüksek", "Daha düşük"],
        ["İnceleme", "Daha ayrıntılı kanıt ve örnekleme", "Daha sınırlı inceleme"],
        ["Sonuç ifadesi", "Raporun doğru olduğuna ilişkin olumlu görüş", "Aksini gösteren bir bulguya rastlanmadığı ifadesi"],
        ["Seçim", "Müşteri, program veya mevzuat istediğinde", "İlk yıllarda veya beklenti buna uygunsa"],
      ],
    },
    sss: [
      { soru: "ISO 14064-1 belgesi nasıl alınır?", cevap: "Kuruluş sera gazı envanterini ve raporunu hazırlar, ardından bağımsız doğrulamaya başvurur. Veriler ve hesaplamalar incelenir, gerekli düzeltmeler yapılır ve doğrulama beyanı düzenlenir." },
      { soru: "Karbon ayak izi doğrulaması kaç yıl geçerlidir?", cevap: "Doğrulama beyanı raporlanan döneme aittir, üç yıllık bir belge değildir. Her yeni raporlama yılı için envanterin güncellenmesi ve istenen durumlarda yeniden doğrulanması gerekir." },
      { soru: "Doğrulama için hangi belgeler gerekir?", cevap: "Sera gazı raporu, elektrik ve yakıt faturaları, sayaç kayıtları, soğutucu gaz kayıtları, araç ve lojistik verileri, kullanılan emisyon faktörleri ve hesaplama dosyaları gerekir." },
      { soru: "ISO 14064-1 ile SKDM aynı mı?", cevap: "Hayır. ISO 14064-1 kuruluşun toplam emisyonunu ele alır. SKDM ise AB'ye ihraç edilen belirli ürünlerin gömülü emisyonunu kendi yöntemine göre hesaplatan bir düzenlemedir." },
      { soru: "Hesaplamayı yapan firma aynı raporu doğrulayabilir mi?", cevap: "Doğrulamanın tarafsız olması gerekir. Bu nedenle envanteri hazırlayan ekip ile doğrulamayı yapan tarafın birbirinden bağımsız olması beklenir." },
    ],
  },
  {
    tur: "dogrulama",
    slug: "iso-14067-urun-karbon-ayak-izi",
    kod: "ISO 14067:2018",
    baslik: "ISO 14067 Ürün Karbon Ayak İzi Doğrulama",
    seoTitle: "ISO 14067 Belgesi: Ürün Karbon Ayak İzi Hesabı ve Doğrulama",
    seoAciklama:
      "ISO 14067 belgesi nedir, ürün karbon ayak izi nasıl doğrulanır? Fonksiyonel birim, sistem sınırları, ISO 14064-1 ve EPD ile farkı, gereken veriler ve süreç.",
    kisaAciklama:
      "Bir ürünün yaşam döngüsü boyunca oluşan sera gazı emisyonlarına ilişkin ISO 14067 çalışmasının doğrulanması.",
    ikon: "karbon",
    alternatifAdlar: ["ISO 14067 sertifikası", "Ürün karbon ayak izi belgesi", "PCF doğrulama", "Ürün bazlı karbon ayak izi"],
    hedefKitle: ["Çimento, metal, plastik ve cam üreticileri", "Tekstil ve ambalaj üreticileri", "Otomotiv tedarikçileri", "Ürün bazlı emisyon verisi istenen ihracatçılar"],
    giris:
      "ISO 14067 belgesi olarak bilinen belge, belirli bir ürünün karbon ayak izi hesabının bağımsız olarak incelendiğini gösteren doğrulama beyanıdır. Hesap; hammadde, üretim, taşıma, kullanım ve kullanım sonrası aşamalarını veya bunların tanımlanan bölümünü kapsar.\n\n" +
      "Güncel sürüm ISO 14067:2018'dir ve revizyon çalışması sürüyor. İncelemede fonksiyonel birim, sistem sınırları, birincil ve ikincil veriler, paylaştırma yöntemi ve emisyon faktörleri değerlendirilir. İki ürünün sonucu, ancak aynı kural ve sınırlarla hesaplanmışsa karşılaştırılabilir.\n\n" +
      "Kuruluşun toplam emisyonu için [ISO 14064-1 doğrulaması](/hizmetler/iso-14064-1-kurumsal-karbon-ayak-izi) uygundur. Hesabın hazırlanması için [karbon ayak izi danışmanlığı](/hizmetler/karbon-ayak-izi-danismanligi), ekipler için [ISO 14067 eğitimi](/egitimler/iso-14067-urun-karbon-ayak-izi-egitimi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Müşterinin istediği ürün emisyon verisinin doğrulanması",
      "Yüksek emisyonlu hammadde ve proseslerin görülmesi",
      "Ürün iddialarının kanıta dayanması",
      "Tedarikçi verilerinin düzenli toplanması",
      "Ürün tasarımında azaltım seçeneklerinin karşılaştırılması",
      "EPD çalışmaları için kullanılabilir veri",
    ],
    karsilastirma: {
      baslik: "ISO 14067, ISO 14064-1 ve EPD arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 14067", "ISO 14064-1", "EPD (çevresel ürün beyanı)"],
      satirlar: [
        ["Konu", "Tek bir ürün", "Kuruluşun tamamı", "Tek bir ürün"],
        ["Etki", "Yalnızca iklim değişikliği", "Yalnızca sera gazı emisyonları", "Birden fazla çevresel etki"],
        ["Dönem", "Ürünün yaşam döngüsü", "Genellikle bir yıl", "Ürünün yaşam döngüsü"],
        ["Sonuç", "Doğrulanmış karbon ayak izi", "Doğrulanmış sera gazı raporu", "Program işletmecisinde yayımlanan beyan"],
      ],
    },
    sss: [
      { soru: "ISO 14067 belgesi nedir?", cevap: "ISO 14067 belgesi, bir ürünün karbon ayak izi hesabının standarda göre yapıldığını ve bağımsız olarak incelendiğini gösteren beyandır. Ürüne ve tanımlanan sınırlara özeldir, kuruluşun tamamını kapsamaz." },
      { soru: "Beşikten kapıya ile beşikten mezara arasındaki fark nedir?", cevap: "Beşikten kapıya hesap, hammaddeden ürünün fabrikadan çıkışına kadar olan aşamaları kapsar. Beşikten mezara hesapta dağıtım, kullanım ve kullanım ömrü sonu da yer alır." },
      { soru: "Her ürün için ayrı hesap gerekir mi?", cevap: "Genellikle evet. Aynı prosesle üretilen benzer ürünler, gerekçesi açıklanarak ürün grubu olarak ele alınabilir. Uygulanan ürün kategori kuralları bu konuda belirleyicidir." },
      { soru: "ISO 14067 sonucu karbon nötr anlamına gelir mi?", cevap: "Hayır. ISO 14067 emisyonun hesaplanmasını ele alır, denkleştirmeyi kapsamaz. Karbon nötrlük iddiası ayrı kurallara ve kanıtlara dayanmalıdır." },
    ],
  },
  {
    tur: "dogrulama",
    slug: "iso-14046-su-ayak-izi",
    kod: "ISO 14046:2014",
    baslik: "ISO 14046 Su Ayak İzi Doğrulama",
    seoTitle: "ISO 14046 Su Ayak İzi Belgesi: Hesaplama ve Doğrulama",
    seoAciklama:
      "ISO 14046 su ayak izi belgesi nedir, nasıl alınır? Su kıtlığı ve su kirliliği etkileri, ISO 46001 ile farkı, gereken veriler, hesaplama ve doğrulama süreci.",
    kisaAciklama:
      "Ürün, süreç veya kuruluşların su kullanımına bağlı çevresel etkilerini gösteren ISO 14046 su ayak izi çalışmasının doğrulanması.",
    ikon: "su",
    alternatifAdlar: ["ISO 14046 belgesi", "Su ayak izi belgesi", "Su ayak izi sertifikası", "Su ayak izi doğrulama"],
    hedefKitle: ["Tekstil, boya ve terbiye tesisleri", "Gıda ve içecek üreticileri", "Tarımsal üretim yapan kuruluşlar", "Kimya, kâğıt ve metal üreticileri"],
    giris:
      "ISO 14046 su ayak izi belgesi, bir ürünün, sürecin veya kuruluşun suyla ilgili çevresel etkilerine ilişkin hesabın bağımsız olarak incelendiğini gösteren beyandır. Yönetim sistemi belgesi değildir ve belirli bir çalışmaya, döneme ve sınıra aittir.\n\n" +
      "Su ayak izi yalnızca tüketilen metreküp değildir. ISO 14046:2014, yaşam döngüsü değerlendirmesine dayanır; suyun alındığı bölgedeki kıtlık durumunu ve deşarjın su kalitesine etkisini de dikkate alır. Bu nedenle aynı miktarda su, farklı havzalarda farklı sonuç verebilir.\n\n" +
      "Su tüketimini sürekli azaltmayı hedefleyen bir yönetim sistemi için ISO 46001 su verimliliği standardı değerlendirilebilir. Ekipler için [ISO 14046 su ayak izi eğitimi](/egitimler/iso-14046-su-ayak-izi-egitimi) ve [ISO 46001 su verimliliği eğitimi](/egitimler/iso-46001-su-verimliligi-egitimi), emisyonlar için [ISO 14064-1 doğrulaması](/hizmetler/iso-14064-1-kurumsal-karbon-ayak-izi) sayfalarımıza bakabilirsiniz.",
    faydalar: [
      "Su kullanımının ve deşarj etkisinin birlikte görülmesi",
      "Su kıtlığı riski olan tesislerin belirlenmesi",
      "Müşterilerin su verisi taleplerine doğrulanmış yanıt",
      "Su tasarrufu yatırımlarının önceliklendirilmesi",
      "Tedarik zincirindeki su kullanımının izlenmesi",
      "Sürdürülebilirlik raporları için güvenilir veri",
    ],
    karsilastirma: {
      baslik: "ISO 14046 ile ISO 46001 arasındaki fark nedir?",
      sutunlar: ["Konu", "ISO 14046", "ISO 46001"],
      satirlar: [
        ["Amaç", "Suyla ilgili çevresel etkiyi hesaplamak", "Su verimliliğini yönetmek ve iyileştirmek"],
        ["Niteliği", "Hesaplama ve raporlama standardı", "Yönetim sistemi standardı"],
        ["Kapsam", "Ürün, süreç veya kuruluş", "Kuruluş"],
        ["Sonuç", "Doğrulanmış su ayak izi çalışması", "Yönetim sistemi belgesi"],
      ],
    },
    sss: [
      { soru: "Su ayak izi belgesi nedir?", cevap: "Su ayak izi belgesi, ISO 14046'ya göre yapılan su ayak izi hesabının bağımsız olarak incelendiğini gösteren beyandır. Hesabın kapsamı, dönemi ve yöntemi beyanda belirtilir." },
      { soru: "Su ayak izi nasıl hesaplanır?", cevap: "Amaç ve sınırlar belirlenir; alınan, tüketilen ve deşarj edilen su miktarı ile su kalitesi verileri toplanır. Bu veriler bölgesel etki faktörleriyle değerlendirilir, sonuçlar yorumlanır ve raporlanır." },
      { soru: "Su ayak izi için hangi veriler gerekir?", cevap: "Şebeke, kuyu ve yüzey suyu tüketimi, sayaç kayıtları, atık su miktarı ve analizleri, geri kazanılan su, üretim miktarı ve hammadde verileri gerekir. Suyun hangi havzadan alındığı da bilinmelidir." },
      { soru: "Mavi, yeşil ve gri su ayak izi ISO 14046'da var mı?", cevap: "Bu sınıflandırma Water Footprint Network yaklaşımına aittir. ISO 14046 etkiye dayalı farklı bir yöntem kullanır. Müşterinin hangi yöntemi istediği çalışmadan önce netleştirilmelidir." },
      { soru: "Su ayak izi belgesi zorunlu mu?", cevap: "Genel bir zorunluluk yoktur, çoğunlukla müşteri talebi veya sürdürülebilirlik hedefi nedeniyle hazırlanır. Su verimliliğine ilişkin yasal yükümlülükler tesisin kapsamına göre ayrıca kontrol edilmelidir." },
    ],
  },
];

/** `hizmetler` dizisine eklenen kayıtlar. */
export const belgelendirmeHizmetleri: Hizmet[] = sayfalar.map(({ tur, ...h }) => ({
  ...h,
  kategori: "Sistem Belgelendirme",
  guncellenme: "2026-12-23",
  surec: SUREC[tur],
}));

export const belgelendirmeSluglari = sayfalar.map((h) => h.slug);

/** Sonucu belge değil doğrulama beyanı olan sayfalar. */
export const dogrulamaSluglari = sayfalar.filter((h) => h.tur === "dogrulama").map((h) => h.slug);

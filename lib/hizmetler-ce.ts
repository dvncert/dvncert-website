/**
 * DVN Cert - CE mevzuatı sayfaları (her direktif/yönetmelik için ayrı sayfa).
 *
 * lib/hizmetler.ts bu listeyi `hizmetler` dizisine ekler; merkez sayfa
 * /hizmetler/ce-belgesi-danismanligi. Kapsam, uygunluk değerlendirme yolları ve
 * tarihler AB resmî metinlerinden (2014/35/AB, 2014/30/AB, 2014/53/AB, 2016/425,
 * 2014/68/AB, 2016/426, 2017/745, 2009/48/AT, 2025/2509, 2014/33/AB, 2014/34/AB,
 * 305/2011, 2024/3110) ve 16.10.2026 tarihli Resmî Gazete'den doğrulanmıştır
 * (23.12.2026). Mevzuat değişirse ilgili kayıt ve `guncellenme` güncellenmelidir.
 */

import type { Hizmet } from "./hizmetler";

type CeSayfasi = Omit<Hizmet, "kategori" | "ikon" | "guncellenme"> & {
  /** Merkez sayfadaki kart ve menü için kısa ad */
  kisaAd: string;
  kartAciklama: string;
  ikon?: string;
};

const MERKEZ = "/hizmetler/ce-belgesi-danismanligi";

export const ceSayfalari: CeSayfasi[] = [
  // ---------- MAKİNE ----------
  {
    slug: "makine-ce-belgesi",
    kisaAd: "Makine",
    kartAciklama: "Makine Emniyeti Yönetmeliği (2023/1230/AB): risk değerlendirmesi, EK-1 listesi ve teknik dosya.",
    kod: "2023/1230/AB",
    baslik: "Makine CE Belgesi",
    seoTitle: "Makine CE Belgesi: 2023/1230/AB Makine Emniyeti Yönetmeliği",
    seoAciklama:
      "Makine CE belgesi nasıl alınır? 20 Ocak 2027'de uygulanacak 2023/1230/AB yönetmeliği, onaylanmış kuruluş gereken makineler, risk değerlendirmesi ve teknik dosya.",
    kisaAciklama:
      "Makinenizin risk değerlendirmesi, teknik dosyası, kullanım kılavuzu ve AB uygunluk beyanının Makine Emniyeti Yönetmeliği'ne (2023/1230/AB) göre hazırlanması için uzman danışmanlık.",
    alternatifAdlar: ["Makine CE danışmanlığı", "Makine Emniyeti Yönetmeliği danışmanlığı", "Makine direktifi CE belgesi", "Makine risk değerlendirmesi"],
    hedefKitle: ["Makine imalatçıları", "Üretim hattı kuran ve birleştiren firmalar", "Makine ithalatçıları", "Mevcut makinede önemli değişiklik yapan işletmeler"],
    giris:
      "Makine CE belgesi, bir makinenin temel sağlık ve güvenlik gereklerini karşıladığını gösteren teknik dosya ve AB uygunluk beyanı için kullanılan yaygın addır. Makinelerin çoğunda uygunluk değerlendirmesini imalatçı kendisi yapar; yönetmeliğin EK-1 listesindeki makinelerde ise onaylanmış kuruluş devreye girebilir.\n\n" +
      "[Makine Emniyeti Yönetmeliği (2023/1230/AB)](https://www.resmigazete.gov.tr/eskiler/2026/10/20261016-12.htm) 16 Ekim 2026'da Resmî Gazete'de yayımlandı ve temel hükümleri 20 Ocak 2027'de yürürlüğe giriyor. Bu tarihten önce 2006/42/AT sayılı yönetmeliğe uygun olarak piyasaya arz edilen makineler piyasada bulundurulabilir; eski yönetmeliğe göre düzenlenmiş AT tip inceleme belgeleri de süreleri dolana kadar geçerlidir. Sonraki arzlarda yeni yönetmelik esas alınır.\n\n" +
      "Yeni yönetmelik, güvenlik işlevi gören yazılımları ve makine öğrenmesiyle kendi davranışını geliştiren güvenlik sistemlerini de ele alır, kullanım kılavuzunun belirli koşullarla dijital verilmesine izin verir. DVN Cert çalışmalarında makinenin sınıfı belirlenir, tehlikeler analiz edilir, koruyucu önlemler ve artık riskler belgelenir, teknik dosya ile kılavuz hazırlanır. Elektrik donanımı için [EMC](/hizmetler/emc-ce-belgesi) gibi diğer mevzuatın gerekleri de aynı çalışmada değerlendirilir.",
    faydalar: [
      "20 Ocak 2027'de uygulanacak yönetmeliğe hazır teknik dosya",
      "Makinenin EK-1 kapsamında olup olmadığının baştan netleşmesi",
      "Tasarım aşamasında belirlenen riskler ve koruyucu önlemler",
      "Türkçe ve ihracat dillerinde kullanılabilecek, mevzuata uygun kılavuz içeriği",
      "Hat ve kısmen tamamlanmış makinelerde sorumlulukların belgelenmesi",
      "Seri üretimde uygunluğu koruyacak iç kontrol düzeni",
    ],
    surec: [
      { baslik: "Sınıflandırma", aciklama: "Ürünün makine, emniyet aksamı veya kısmen tamamlanmış makine olup olmadığı ve EK-1 listesinde yer alıp almadığı belirlenir." },
      { baslik: "Risk Değerlendirmesi", aciklama: "Kullanım sınırları ve tehlikeler tanımlanır, koruyucu önlemler ile artık riskler belgelenir." },
      { baslik: "Teknik Dosya ve Kılavuz", aciklama: "Çizimler, hesaplar, test sonuçları, standart listesi ve kullanım kılavuzu hazırlanır." },
      { baslik: "Uygunluk Beyanı", aciklama: "Gerekiyorsa onaylanmış kuruluş süreci tamamlanır; AB uygunluk beyanı düzenlenir ve CE işareti iliştirilir." },
    ],
    karsilastirma: {
      baslik: "Hangi makinelerde onaylanmış kuruluş gerekir?",
      aciklama: "Uygunluk değerlendirme yolu, makinenin yönetmeliğin EK-1 listesindeki yerine göre değişir (Madde 26).",
      sutunlar: ["Makine grubu", "Örnekler", "Onaylanmış kuruluş"],
      satirlar: [
        ["EK-1 Kısım A", "Araç kaldırma liftleri, sökülebilir mekanik aktarma tertibatları ve mahfazaları, makine öğrenmesiyle davranışı gelişen güvenlik aksamları", "Zorunlu (Modül B+C, G veya H)"],
        ["EK-1 Kısım B", "Ağaç işleme testereleri, elle beslemeli metal presler, plastik enjeksiyon makineleri, 3 metreden fazla düşme tehlikesi olan insan kaldırma tertibatları", "İlgili standartlar tüm gerekleri kapsıyor ve tam uygulanıyorsa zorunlu değil, aksi hâlde zorunlu"],
        ["EK-1 dışındaki makineler", "Listede sayılmayan diğer makineler", "Gerekmez, imalatçı iç üretim kontrolü uygular (Modül A)"],
      ],
    },
    sss: [
      { soru: "Makine CE belgesi nasıl alınır?", cevap: "Önce makinenin EK-1 listesinde olup olmadığı belirlenir. Ardından risk değerlendirmesi yapılır, teknik dosya ve kullanım kılavuzu hazırlanır. Liste dışındaki makinelerde imalatçı AB uygunluk beyanını düzenleyip CE işaretini kendisi iliştirir. Onaylanmış kuruluş gereken makinelerde önce bu kuruluşun değerlendirmesi tamamlanır." },
      { soru: "Yeni makine yönetmeliği ne zaman uygulanacak?", cevap: "Makine Emniyeti Yönetmeliği'nin (2023/1230/AB) temel hükümleri 20 Ocak 2027'de yürürlüğe girer. Bu tarihten önce 2006/42/AT sayılı yönetmeliğe uygun olarak piyasaya arz edilen makineler piyasada bulundurulabilir." },
      { soru: "Makine teknik dosyasında neler bulunur?", cevap: "Makinenin tanımı ve kullanım amacı, risk değerlendirmesi, koruyucu önlemler ve artık riskler, çizimler ve şemalar, uygulanan standartların listesi, hesap ve test sonuçları, kullanım kılavuzu ve seri üretimde uygunluğu koruyan iç önlemler bulunur. Dosya, piyasaya arzdan sonra en az 10 yıl saklanır." },
      { soru: "Kullanım kılavuzu dijital verilebilir mi?", cevap: "Evet. 2023/1230/AB yönetmeliği kılavuzun dijital sunulmasına izin verir. Kılavuza nasıl erişileceği belirtilmeli, dosya indirilebilir ve yazdırılabilir olmalı ve erişim en az 10 yıl açık kalmalıdır. Satın alma sırasında istenirse basılı kopya bir ay içinde ücretsiz verilir. Profesyonel olmayan kullanıcıların kullanabileceği makinelerde temel güvenlik bilgisi her durumda kâğıt üzerinde sağlanır." },
      { soru: "Kısmen tamamlanmış makineye CE işareti konur mu?", cevap: "Kısmen tamamlanmış makine için AB uygunluk beyanı yerine AB bütünleştirme beyanı ve montaj talimatı hazırlanır. CE işareti, bu ürünün dahil edildiği nihai makine için uygunluk değerlendirmesi tamamlandıktan sonra konulur." },
      { soru: "Kullanılan makinede değişiklik yapılırsa CE yenilenir mi?", cevap: "Güvenliği etkileyen ve yönetmelikteki önemli değişiklik tanımına giren müdahalelerde uygunluk değerlendirmesinin yeniden yapılması gerekebilir. Bakım, onarım ve güvenliği etkilemeyen küçük değişiklikler farklı değerlendirilir. Karar, yapılan değişikliğin risk analizine göre verilir." },
    ],
  },

  // ---------- LVD ----------
  {
    slug: "alcak-gerilim-lvd-ce-belgesi",
    kisaAd: "Alçak Gerilim (LVD)",
    kartAciklama: "2014/35/AB: 50-1000 V AC ve 75-1500 V DC elektrikli ekipman.",
    kod: "2014/35/AB",
    ikon: "enerji",
    baslik: "Alçak Gerilim (LVD) CE Belgesi",
    seoTitle: "LVD CE Belgesi: 2014/35/AB Alçak Gerilim Yönetmeliği",
    seoAciklama:
      "LVD CE belgesi hangi ürünler için gerekir? 2014/35/AB gerilim sınırları, kapsam dışı ekipmanlar, teknik dosya, testler ve AB uygunluk beyanı.",
    kisaAciklama:
      "50-1000 V alternatif ve 75-1500 V doğru gerilimle çalışan elektrikli ürünlerinizin 2014/35/AB kapsamında güvenlik değerlendirmesi, teknik dosyası ve AB uygunluk beyanı için uzman danışmanlık.",
    alternatifAdlar: ["LVD belgesi", "Alçak gerilim direktifi danışmanlığı", "2014/35/AB CE belgesi", "Elektrikli ürün CE belgesi"],
    hedefKitle: ["Elektrikli ev aleti üreticileri", "Aydınlatma ürünü üreticileri", "Elektrik panosu ve güç kaynağı üreticileri", "Elektrikli ürün ithalatçıları"],
    giris:
      "LVD CE belgesi, 50-1000 V alternatif veya 75-1500 V doğru gerilimle kullanılmak üzere tasarlanan elektrikli ekipmanın güvenlik şartlarını karşıladığını gösteren teknik dosya ve AB uygunluk beyanıdır. Bu mevzuatta onaylanmış kuruluş yoktur; uygunluk değerlendirmesinin tamamı üreticinin sorumluluğundadır.\n\n" +
      "Türkiye'deki karşılığı, Belirli Gerilim Sınırları İçin Tasarlanan Elektrikli Ekipman ile İlgili Yönetmelik'tir (2014/35/AB). Üretici elektrik çarpması, aşırı ısınma, yangın ve mekanik tehlikeler gibi riskleri değerlendirir, ilgili ürün standartlarına göre testleri yaptırır veya yapar, sonuçları teknik dosyada toplar.\n\n" +
      "Elektrikli ürünler çoğu zaman birden fazla mevzuata girer. Elektronik devre içeren ürünlerde [EMC](/hizmetler/emc-ce-belgesi), kablosuz haberleşme içerenlerde ise LVD yerine güvenlik şartlarını da kapsayan [RED](/hizmetler/radyo-ekipmanlari-red-ce-belgesi) uygulanır. Tehlikeli maddelerin kısıtlanmasına ilişkin RoHS mevzuatı da elektrikli ve elektronik ürünlerde CE işareti ister. DVN Cert bu şartları tek teknik dosyada birleştirir.",
    faydalar: [
      "Ürüne uygun güvenlik standartlarının doğru seçilmesi",
      "LVD, EMC ve RoHS gereklerinin tek dosyada toplanması",
      "Gereksiz testlerden kaçınan bir test planı",
      "Risk analizini de içeren eksiksiz teknik dosya",
      "Etiket, uyarı ve kılavuz bilgilerinin mevzuata uygun hâle gelmesi",
      "Seri üretimde değişen bileşenlerin uygunluğa etkisinin izlenmesi",
    ],
    surec: [
      { baslik: "Kapsam Kontrolü", aciklama: "Ürünün anma gerilimi, kullanım yeri ve diğer mevzuatla ilişkisi incelenir." },
      { baslik: "Risk Analizi ve Standartlar", aciklama: "Elektriksel, ısıl ve mekanik riskler değerlendirilir; uygulanacak standartlar belirlenir." },
      { baslik: "Test ve Teknik Dosya", aciklama: "Test raporları, çizimler, devre şemaları ve bileşen bilgileri dosyada toplanır." },
      { baslik: "Uygunluk Beyanı", aciklama: "AB uygunluk beyanı düzenlenir, CE işareti ve etiket bilgileri ürüne uygulanır." },
    ],
    karsilastirma: {
      baslik: "Hangi ürünler LVD kapsamına girer?",
      sutunlar: ["Ürün", "LVD kapsamında mı?", "Açıklama"],
      satirlar: [
        ["50-1000 V AC veya 75-1500 V DC ekipman", "Evet", "Ev aletleri, aydınlatma ürünleri, panolar ve güç kaynakları gibi"],
        ["Telsiz ve kablosuz ürünler", "Hayır", "Güvenlik şartları gerilim sınırı olmadan RED (2014/53/AB) içinde aranır"],
        ["Patlayıcı ortamda kullanılan ekipman", "Hayır", "ATEX (2014/34/AB) uygulanır"],
        ["Radyoloji ve tıbbi amaçlı elektrikli ekipman", "Hayır", "Tıbbi cihaz mevzuatına göre değerlendirilir"],
        ["Ev tipi fiş ve prizler, elektrik sayaçları, elektrikli çit kontrol cihazları", "Hayır", "Mevzuatın kapsam dışı listesinde yer alır"],
      ],
    },
    sss: [
      { soru: "LVD belgesi nedir?", cevap: "LVD belgesi, 2014/35/AB alçak gerilim mevzuatına uygunluğu gösteren AB uygunluk beyanı için kullanılan addır. Beyanı üretici düzenler ve teknik dosyaya dayandırır." },
      { soru: "LVD için onaylanmış kuruluş gerekir mi?", cevap: "Hayır. 2014/35/AB yalnızca iç üretim kontrolü (Modül A) yolunu öngörür. Üretici uygunluk değerlendirmesini kendisi yapar. Bağımsız bir laboratuvardan alınan test raporu teknik dosyayı güçlendirir, ancak onaylanmış kuruluş belgesi yerine geçmez." },
      { soru: "12 V veya 24 V ile çalışan ürün LVD kapsamında mı?", cevap: "Anma gerilimi 50 V AC ve 75 V DC sınırlarının altında olan ürün LVD kapsamında değildir. Ürün yine de EMC, RoHS veya genel ürün güvenliği mevzuatına girebilir. Şebekeye bağlanan adaptörü ise ayrıca değerlendirilir." },
      { soru: "LVD teknik dosyasında neler olmalı?", cevap: "Ürün tanımı, tasarım çizimleri ve devre şemaları, bunların açıklamaları, uygulanan standartların listesi, risk analizi, hesap ve inceleme sonuçları ile test raporları bulunmalıdır. Dosya ve AB uygunluk beyanı, ürünün piyasaya arzından sonra 10 yıl saklanır." },
      { soru: "LVD ve EMC birlikte mi yapılır?", cevap: "Çoğu elektrikli ve elektronik üründe evet. LVD ürün güvenliğini, EMC ise elektromanyetik etkileşimi ele alır. İki mevzuatın gerekleri tek teknik dosyada toplanabilir ve tek bir AB uygunluk beyanında birlikte belirtilir." },
    ],
  },

  // ---------- EMC ----------
  {
    slug: "emc-ce-belgesi",
    kisaAd: "Elektromanyetik Uyumluluk (EMC)",
    kartAciklama: "2014/30/AB: cihazlar ve sabit tesisatlar için EMC değerlendirmesi.",
    kod: "2014/30/AB",
    ikon: "analiz",
    baslik: "EMC CE Belgesi",
    seoTitle: "EMC CE Belgesi: 2014/30/AB Elektromanyetik Uyumluluk Yönetmeliği",
    seoAciklama:
      "EMC CE belgesi nedir, hangi ürünler için gerekir? 2014/30/AB kapsamı, EMC testleri, sabit tesisatlar, teknik dosya ve onaylanmış kuruluş durumu.",
    kisaAciklama:
      "Elektrikli ve elektronik ürünlerinizin 2014/30/AB Elektromanyetik Uyumluluk Yönetmeliği'ne göre değerlendirilmesi, test planı, teknik dosyası ve AB uygunluk beyanı için uzman danışmanlık.",
    alternatifAdlar: ["EMC belgesi", "Elektromanyetik uyumluluk danışmanlığı", "2014/30/AB CE belgesi", "EMC test danışmanlığı"],
    hedefKitle: ["Elektronik cihaz üreticileri", "Makine ve otomasyon üreticileri", "Aydınlatma ve güç elektroniği üreticileri", "Sabit tesisat kuran firmalar"],
    giris:
      "EMC CE belgesi, elektrikli veya elektronik bir cihazın çevresindeki cihazları bozacak düzeyde elektromanyetik yayın yapmadığını ve kendisinin de normal elektromanyetik ortamda çalışmaya devam ettiğini gösteren teknik dosya ve AB uygunluk beyanıdır. Uygunluk değerlendirmesini üretici kendisi yapabilir; onaylanmış kuruluşa başvurmak isteğe bağlıdır.\n\n" +
      "Türkiye'de Elektromanyetik Uyumluluk Yönetmeliği (2014/30/AB) uygulanır. Üretici, cihazın öngörülen tüm çalışma koşullarını ve farklı yapılandırmalarını kapsayan bir elektromanyetik uyumluluk değerlendirmesi yapar. Bu değerlendirme çoğu zaman ilgili standartlara göre yapılan yayınım ve bağışıklık testleriyle desteklenir.\n\n" +
      "EMC testlerinde çıkan sorunlar, tasarım tamamlandıktan sonra pahalıya mal olur. Bu nedenle topraklama, ekranlama, filtreleme ve kablo yerleşimi tasarım aşamasında gözden geçirilir. DVN Cert çalışmalarında test kapsamı belirlenir, ürün ailesinde testi temsil edecek model seçilir ve teknik dosya [LVD](/hizmetler/alcak-gerilim-lvd-ce-belgesi) veya [makine](/hizmetler/makine-ce-belgesi) dosyasıyla birlikte hazırlanır.",
    faydalar: [
      "Ürüne uygun EMC standartlarının ve test kapsamının belirlenmesi",
      "Tasarım aşamasında yapılan kontrollerle test tekrarlarının azalması",
      "Ürün ailesi için temsilî model seçimiyle gereksiz testten kaçınma",
      "Risk analizini içeren eksiksiz teknik dosya",
      "Sabit tesisatlarda iyi mühendislik uygulamalarının belgelenmesi",
      "LVD, RoHS veya makine dosyasıyla tutarlı tek uygunluk beyanı",
    ],
    surec: [
      { baslik: "Kapsam ve Ortam", aciklama: "Ürünün cihaz mı sabit tesisat mı olduğu, konut veya sanayi ortamında kullanılıp kullanılmayacağı belirlenir." },
      { baslik: "EMC Değerlendirmesi", aciklama: "Yayınım ve bağışıklık açısından ilgili olaylar ile temsilî yapılandırmalar seçilir." },
      { baslik: "Test ve İyileştirme", aciklama: "Testler planlanır, sonuçlar değerlendirilir, gerekiyorsa tasarım önlemleri önerilir." },
      { baslik: "Dosya ve Beyan", aciklama: "Teknik dosya tamamlanır, AB uygunluk beyanı düzenlenir ve CE işareti iliştirilir." },
    ],
    karsilastirma: {
      baslik: "Cihaz ve sabit tesisat için EMC şartları nasıl ayrılır?",
      sutunlar: ["Konu", "Cihaz", "Sabit tesisat"],
      satirlar: [
        ["Temel şartlar", "Yayınım ve bağışıklık şartlarını karşılar", "Aynı şartlara ek olarak iyi mühendislik uygulamalarıyla kurulur"],
        ["CE işareti ve uygunluk beyanı", "Gerekir", "Tesisatın kendisi için istenmez"],
        ["Dokümantasyon", "Teknik dosya ve AB uygunluk beyanı", "Uygulanan mühendislik yöntemlerinin kaydı"],
        ["Saklama", "Piyasaya arzdan sonra 10 yıl", "Tesisat çalıştığı sürece"],
      ],
    },
    sss: [
      { soru: "EMC belgesi nedir?", cevap: "EMC belgesi, elektrikli veya elektronik bir cihazın 2014/30/AB elektromanyetik uyumluluk şartlarını karşıladığını gösteren AB uygunluk beyanı için kullanılan addır. Beyan, üreticinin hazırladığı teknik dosyaya dayanır." },
      { soru: "EMC testi zorunlu mu?", cevap: "Mevzuat, üreticiden elektromanyetik uyumluluk değerlendirmesi yapmasını ister. Uyumlaştırılmış standartların uygulandığı durumlarda bu değerlendirme uygulamada testlerle kanıtlanır. Testin kapsamı ürüne ve kullanım ortamına göre belirlenir." },
      { soru: "EMC için onaylanmış kuruluş gerekir mi?", cevap: "Zorunlu değildir. Üretici iç üretim kontrolü yolunu kullanabilir. İsterse şartların tamamı veya bir bölümü için onaylanmış kuruluştan AB tip incelemesi de alabilir." },
      { soru: "Hangi ürünler EMC kapsamı dışındadır?", cevap: "RED kapsamındaki telsiz ekipmanları, havacılık ürünleri ve yapısı gereği elektromanyetik yayın yapmayan ve bu yayından etkilenmeyen ekipmanlar kapsam dışındadır. Basit bir rezistans veya mekanik anahtar bu son gruba örnek olabilir." },
      { soru: "Makinelerde EMC gerekir mi?", cevap: "Sürücü, kontrol kartı veya elektronik kumanda içeren makinelerin çoğu EMC kapsamına girer. Bu durumda makine ve EMC gerekleri aynı teknik dosyada ele alınır, AB uygunluk beyanında iki mevzuat birlikte yazılır." },
    ],
  },

  // ---------- RED ----------
  {
    slug: "radyo-ekipmanlari-red-ce-belgesi",
    kisaAd: "Telsiz Ekipmanları (RED)",
    kartAciklama: "2014/53/AB: Wi-Fi, Bluetooth, GSM ve diğer kablosuz ürünler, siber güvenlik şartları.",
    kod: "2014/53/AB",
    ikon: "bilgi",
    baslik: "Telsiz Ekipmanları (RED) CE Belgesi",
    seoTitle: "RED CE Belgesi: 2014/53/AB Telsiz Ekipmanları ve Siber Güvenlik",
    seoAciklama:
      "RED CE belgesi hangi kablosuz ürünler için gerekir? 2014/53/AB güvenlik, EMC, spektrum ve siber güvenlik şartları, onaylanmış kuruluş ve teknik dosya.",
    kisaAciklama:
      "Wi-Fi, Bluetooth, GSM veya başka bir kablosuz teknoloji içeren ürünlerinizin 2014/53/AB kapsamında güvenlik, EMC, spektrum ve siber güvenlik açısından değerlendirilmesi için uzman danışmanlık.",
    alternatifAdlar: ["RED belgesi", "Telsiz ekipmanları CE danışmanlığı", "Kablosuz ürün CE belgesi", "2014/53/AB CE belgesi"],
    hedefKitle: ["IoT ve akıllı cihaz üreticileri", "Kablosuz modül kullanan makine ve ev aleti üreticileri", "Haberleşme ekipmanı üreticileri", "Kablosuz ürün ithalatçıları"],
    giris:
      "RED CE belgesi, haberleşme veya konum belirleme amacıyla radyo dalgası yayan ya da alan ekipmanların 2014/53/AB şartlarını karşıladığını gösteren teknik dosya ve AB uygunluk beyanıdır. Wi-Fi, Bluetooth, GSM, RFID veya GNSS içeren ürünler bu mevzuata girer.\n\n" +
      "RED tek başına birden fazla alanı kapsar: ürün güvenliği, elektromanyetik uyumluluk ve radyo spektrumunun etkin kullanımı. Bu nedenle telsiz ekipmanına ayrıca LVD ve EMC beyanı düzenlenmez, aynı güvenlik ve EMC hedefleri RED içinde aranır. Türkiye'deki karşılığı Telsiz Ekipmanları Yönetmeliği'dir (2014/53/AB).\n\n" +
      "AB'de internete bağlanabilen telsiz ekipmanları gibi belirli ürünler için ağ güvenliği, kişisel verilerin korunması ve dolandırıcılığa karşı koruma şartları Ağustos 2025'ten beri uygulanıyor. Bu şartların yerini 11 Aralık 2027'den itibaren AB'nin Siber Dayanıklılık Yasası alacak. DVN Cert, bu geçişi dikkate alan bir değerlendirme planı hazırlar; siber güvenlik süreçleri gerektiğinde [ISO 27001 danışmanlığı](/hizmetler/iso-27001-danismanligi) ile desteklenir.",
    faydalar: [
      "Güvenlik, EMC ve spektrum şartlarının tek dosyada toplanması",
      "Onaylanmış kuruluş gerekip gerekmediğinin baştan netleşmesi",
      "Hazır kablosuz modül kullanılan ürünlerde hangi testlerin tekrar gerektiğinin belirlenmesi",
      "Siber güvenlik şartlarının tasarım aşamasında ele alınması",
      "Yazılım sürümlerini de kapsayan teknik dosya",
      "Frekans bandı ve çıkış gücü gibi zorunlu bilgilerin kılavuza eklenmesi",
    ],
    surec: [
      { baslik: "Kapsam ve Teknoloji", aciklama: "Kullanılan radyo teknolojileri, frekans bantları, modüller ve hedef pazarlar belirlenir." },
      { baslik: "Şartlar ve Standartlar", aciklama: "Güvenlik, EMC, spektrum ve gerekiyorsa siber güvenlik standartları seçilir." },
      { baslik: "Test ve Değerlendirme", aciklama: "Testler planlanır; uyumlaştırılmış standart eksikse onaylanmış kuruluş süreci hazırlanır." },
      { baslik: "Dosya ve Beyan", aciklama: "Teknik dosya, kullanıcı bilgileri ve AB uygunluk beyanı tamamlanır, CE işareti iliştirilir." },
    ],
    karsilastirma: {
      baslik: "RED şartları neler, onaylanmış kuruluş ne zaman gerekir?",
      sutunlar: ["Şart", "Konu", "Onaylanmış kuruluş"],
      satirlar: [
        ["Madde 3.1", "Sağlık, güvenlik ve elektromanyetik uyumluluk", "Zorunlu değil, üretici isterse başvurabilir"],
        ["Madde 3.2", "Radyo spektrumunun etkin kullanımı", "Uyumlaştırılmış standartlar tam uygulanırsa zorunlu değil, aksi hâlde zorunlu"],
        ["Madde 3.3", "Belirli ürün grupları için ek şartlar: ağ güvenliği, kişisel veriler, dolandırıcılığa karşı koruma, acil servis erişimi", "Uyumlaştırılmış standartlar tam uygulanırsa zorunlu değil, aksi hâlde zorunlu"],
      ],
    },
    sss: [
      { soru: "RED belgesi hangi ürünler için gerekir?", cevap: "Haberleşme veya konum belirleme için radyo dalgası kullanan ürünler için gerekir. Wi-Fi ve Bluetooth içeren ev aletleri, akıllı saatler, uzaktan kumandalar, GSM modüllü takip cihazları ve RFID okuyucular bu gruba örnektir." },
      { soru: "RED varsa LVD ve EMC de gerekir mi?", cevap: "Telsiz ekipmanı için ayrıca LVD ve EMC beyanı düzenlenmez. RED, düşük gerilimli ürünler dahil güvenlik hedeflerini ve EMC şartlarını kendi içinde kapsar. RoHS gibi diğer mevzuat ise ayrıca uygulanır." },
      { soru: "CE işaretli hazır modül kullanmak yeterli mi?", cevap: "Tek başına yeterli değildir. Modülün test raporları değerlendirmeyi kolaylaştırır, ancak nihai ürünün üreticisi ürünün bütününden sorumludur. Anten, muhafaza ve diğer devrelerle birlikte hangi şartların yeniden değerlendirileceği belirlenmelidir." },
      { soru: "RED siber güvenlik şartları kimleri ilgilendirir?", cevap: "AB pazarına internete bağlanabilen telsiz ekipmanı, çocuklara yönelik ya da giyilebilir kablosuz ürün veya ödeme işlemi yapan kablosuz cihaz sunan üreticileri ilgilendirir. Bu şartlar Ağustos 2025'ten beri uygulanır; 11 Aralık 2027'den sonra Siber Dayanıklılık Yasası esas alınacaktır." },
      { soru: "RED teknik dosyasında neler bulunur?", cevap: "Ürünün iç ve dış görünüşünü gösteren fotoğraflar, uygunluğu etkileyen yazılım sürümleri, kullanıcı ve kurulum bilgileri, çizimler ve şemalar, standart listesi, test raporları, AB uygunluk beyanı ve varsa tip inceleme belgesi bulunur. Dosya 10 yıl saklanır." },
    ],
  },

  // ---------- KKD ----------
  {
    slug: "kkd-ce-belgesi",
    kisaAd: "Kişisel Koruyucu Donanım (KKD)",
    kartAciklama: "(AB) 2016/425: Kategori I, II ve III ürünler, AB tip incelemesi.",
    kod: "(AB) 2016/425",
    ikon: "isg",
    baslik: "KKD CE Belgesi",
    seoTitle: "KKD CE Belgesi: (AB) 2016/425 Kategori I, II ve III Ürünler",
    seoAciklama:
      "KKD CE belgesi nasıl alınır? Eldiven, maske, baret, iş ayakkabısı gibi ürünlerde kategori tespiti, AB tip incelemesi, onaylanmış kuruluş ve teknik dosya.",
    kisaAciklama:
      "Eldiven, baret, maske, iş ayakkabısı ve emniyet kemeri gibi kişisel koruyucu donanımların kategori tespiti, teknik dosyası ve onaylanmış kuruluş başvurusu için uzman danışmanlık.",
    alternatifAdlar: ["KKD belgesi", "Kişisel koruyucu donanım CE belgesi", "PPE CE belgesi", "KKD CE danışmanlığı"],
    hedefKitle: ["İş eldiveni ve iş ayakkabısı üreticileri", "Baret, gözlük ve maske üreticileri", "Koruyucu giysi üreticileri", "KKD ithalatçıları"],
    giris:
      "KKD CE belgesi, kullanıcıyı sağlık veya güvenlik riskine karşı koruyan donanımın (AB) 2016/425 şartlarını karşıladığını gösterir. Düşük riskli Kategori I ürünlerde üretici değerlendirmeyi kendisi yapar; Kategori II ve III ürünlerde onaylanmış kuruluşun AB tip incelemesi zorunludur.\n\n" +
      "Türkiye'de Kişisel Koruyucu Donanım Yönetmeliği uygulanır. İlk ve en kritik adım kategori tespitidir, çünkü ürünün koruduğu risk hangi belgelerin gerektiğini belirler. Aynı ürün tipi, iddia edilen korumaya göre farklı kategoriye girebilir: bahçe eldiveni Kategori I, kimyasallara karşı koruyan eldiven ise Kategori III olabilir.\n\n" +
      "DVN Cert çalışmalarında koruma iddiası ve kategori belirlenir, uygulanacak standartlar ile testler planlanır, teknik dosya ve kullanıcı talimatı hazırlanır, onaylanmış kuruluş başvurusu için gereken belgeler tamamlanır. Kategori III ürünlerde aranan üretim kontrolü, mevcut [ISO 9001 sistemi](/hizmetler/iso-9001-danismanligi) ile birlikte kurulabilir.",
    faydalar: [
      "Kategorinin ve koruma iddiasının doğru belirlenmesi",
      "Doğru standart ve koruma sınıfına göre test planı",
      "Onaylanmış kuruluş başvurusuna hazır teknik dosya",
      "Piktogram, işaretleme ve kullanıcı talimatının eksiksiz olması",
      "Kategori III ürünlerde üretim kontrolüne hazırlık",
      "Belge geçerlilik süresi dolmadan yenileme planı",
    ],
    surec: [
      { baslik: "Kategori Tespiti", aciklama: "Ürünün koruduğu riskler belirlenir ve Kategori I, II veya III olarak sınıflandırılır." },
      { baslik: "Standart ve Test Planı", aciklama: "Koruma sınıfı, uygulanacak standartlar ve gerekli testler belirlenir." },
      { baslik: "Teknik Dosya", aciklama: "Ürün tanımı, risk değerlendirmesi, test raporları ve kullanıcı talimatı hazırlanır." },
      { baslik: "AB Tip İncelemesi ve Beyan", aciklama: "Kategori II ve III ürünlerde onaylanmış kuruluş süreci izlenir, ardından AB uygunluk beyanı düzenlenir." },
    ],
    karsilastirma: {
      baslik: "KKD kategorileri nelerdir?",
      sutunlar: ["Kategori", "Kapsadığı riskler", "Değerlendirme yolu"],
      satirlar: [
        ["Kategori I", "Yüzeysel mekanik yaralanma, zayıf etkili temizlik maddeleri, 50 °C'yi aşmayan sıcak yüzeyler, güneş ışığı, olağan hava koşulları", "Üretici kendi değerlendirmesini yapar (Modül A)"],
        ["Kategori II", "Kategori I ve III dışında kalan riskler", "Onaylanmış kuruluştan AB tip incelemesi, ardından iç üretim kontrolü (Modül B+C)"],
        ["Kategori III", "Yüksekten düşme, elektrik çarpması, zararlı kimyasallar ve biyolojik etkenler, oksijen yetersizliği, zararlı gürültü, boğulma gibi ağır sonuçlu riskler", "AB tip incelemesi ve onaylanmış kuruluşun üretim gözetimi (Modül B+C2 veya B+D)"],
      ],
    },
    sss: [
      { soru: "KKD CE belgesi nasıl alınır?", cevap: "Önce ürünün kategorisi belirlenir. Kategori I ürünlerde üretici teknik dosyayı hazırlayıp AB uygunluk beyanını düzenler. Kategori II ve III ürünlerde onaylanmış kuruluşa başvurulur ve AB tip inceleme belgesi alınır. Kategori III ürünlerde üretim de onaylanmış kuruluşun gözetiminde olur." },
      { soru: "KKD AB tip inceleme belgesi kaç yıl geçerlidir?", cevap: "Yeni düzenlenen ve yenilenen AB tip inceleme belgelerinin geçerliliği en fazla beş yıldır. Ürünün tasarımı, malzemesi veya uygulanan standart değişirse belge süresi dolmadan da yeniden değerlendirme gerekebilir." },
      { soru: "Kulaklık ve kulak tıkacı hangi kategoridedir?", cevap: "Zararlı gürültüye karşı koruma (AB) 2016/425 ile Kategori III riskleri arasında sayılır. Bu nedenle kulaklık ve kulak tıkaçlarında AB tip incelemesi ve onaylanmış kuruluşun üretim gözetimi gerekir." },
      { soru: "Hangi ürünler KKD sayılmaz?", cevap: "Silahlı kuvvetler ve kolluk için özel tasarlanan ürünler, spor dışındaki kendini savunma ürünleri, olağan hava koşullarına karşı özel kullanım giysileri ve bulaşık eldivenleri kapsam dışındadır. Motosiklet kaskları da ayrı bir mevzuata tabidir." },
      { soru: "KKD teknik dosyasında neler bulunur?", cevap: "Ürün ve kullanım amacı tanımı, korunulan risklerin değerlendirmesi, karşılanan temel gerekler, çizimler, standart listesi, hesap ve test raporları, üretimde uygunluğu sağlama yöntemi ve kullanıcı talimatı bulunur. Dosya 10 yıl saklanır." },
    ],
  },

  // ---------- BASINÇLI EKİPMAN ----------
  {
    slug: "basincli-ekipman-ce-belgesi",
    kisaAd: "Basınçlı Ekipman (PED)",
    kartAciklama: "2014/68/AB: 0,5 bar üzeri kaplar, boru sistemleri ve basınç aksesuarları.",
    kod: "2014/68/AB",
    ikon: "risk",
    baslik: "Basınçlı Ekipman (PED) CE Belgesi",
    seoTitle: "PED CE Belgesi: 2014/68/AB Basınçlı Ekipmanlar Yönetmeliği",
    seoAciklama:
      "Basınçlı ekipman CE belgesi ne zaman gerekir? 0,5 bar sınırı, Kategori I-IV tespiti, modüller, onaylanmış kuruluş ve CE işareti konulmayan ekipmanlar.",
    kisaAciklama:
      "0,5 bar üzerinde çalışan kap, boru, emniyet ve basınç aksesuarlarının 2014/68/AB kapsamında kategori tespiti, teknik dosyası ve onaylanmış kuruluş süreci için uzman danışmanlık.",
    alternatifAdlar: ["PED belgesi", "Basınçlı kap CE belgesi", "2014/68/AB CE belgesi", "Basınçlı ekipmanlar danışmanlığı"],
    hedefKitle: ["Basınçlı kap ve tank üreticileri", "Kazan ve buhar jeneratörü üreticileri", "Vana, emniyet ventili ve boru sistemi üreticileri", "Kızak ve paket ünite üreticileri"],
    giris:
      "Basınçlı ekipman CE belgesi, izin verilen azami basıncı 0,5 bar'ın üzerinde olan kap, boru sistemi, emniyet aksesuarı ve basınç aksesuarlarının 2014/68/AB şartlarını karşıladığını gösterir. Kategori I ekipmanda üretici değerlendirmeyi kendisi yapar; Kategori II, III ve IV'te onaylanmış kuruluş zorunludur.\n\n" +
      "Kategori; ekipmanın türüne, akışkanın gaz mı sıvı mı olduğuna, tehlike grubuna ve basınç ile hacim veya anma çapı değerlerine göre belirlenir. Grup 1 patlayıcı, alevlenir, zehirli ve oksitleyici gibi tehlikeli akışkanları, Grup 2 ise diğerlerini kapsar. Belirli sınırların altında kalan ekipman iyi mühendislik uygulamasına göre üretilir ve bu mevzuat kapsamında CE işareti taşımaz.\n\n" +
      "Türkiye'de Basınçlı Ekipmanlar Yönetmeliği (2014/68/AB) uygulanır. DVN Cert çalışmalarında kategori hesabı yapılır, uygun modül seçilir, tasarım hesapları, malzeme belgeleri, kaynak ve tahribatsız muayene kayıtları ile basınç testi sonuçları teknik dosyada toplanır ve onaylanmış kuruluş başvurusuna hazırlanır.",
    faydalar: [
      "Kategori ve modülün hesaplanarak doğru seçilmesi",
      "Malzeme, kaynak ve muayene kayıtlarının tek dosyada toplanması",
      "CE işareti konulmaması gereken ekipmanın baştan ayrılması",
      "Onaylanmış kuruluş incelemesinde eksik belge riskinin azalması",
      "Paket ünitelerde ekipman ve montaj sorumluluklarının netleşmesi",
      "Üretim kalite sisteminin seçilen modüle uyarlanması",
    ],
    surec: [
      { baslik: "Kategori Hesabı", aciklama: "Akışkan grubu, basınç, hacim veya çap değerleriyle ekipmanın kategorisi belirlenir." },
      { baslik: "Modül Seçimi", aciklama: "Tek veya seri üretim durumuna göre uygunluk değerlendirme modülü seçilir." },
      { baslik: "Teknik Dosya", aciklama: "Risk analizi, tasarım hesapları, malzeme, kaynak ve muayene kayıtları hazırlanır." },
      { baslik: "Değerlendirme ve Beyan", aciklama: "Onaylanmış kuruluş süreci ve son muayeneler izlenir, AB uygunluk beyanı düzenlenir." },
    ],
    karsilastirma: {
      baslik: "PED kategorilerine göre hangi modüller kullanılır?",
      aciklama: "Üretici, daha yüksek kategori için öngörülen bir modülü de seçebilir.",
      sutunlar: ["Kategori", "Kullanılabilecek modüller", "Onaylanmış kuruluş"],
      satirlar: [
        ["Sınır değerlerin altı", "İyi mühendislik uygulaması ve kullanım talimatı", "Yok, bu mevzuata göre CE işareti konulmaz"],
        ["Kategori I", "A", "Gerekmez"],
        ["Kategori II", "A2, D1 veya E1", "Zorunlu"],
        ["Kategori III", "B (tasarım tipi) + D veya F, B (üretim tipi) + E veya C2, ya da H", "Zorunlu"],
        ["Kategori IV", "B (üretim tipi) + D veya F, G ya da H1", "Zorunlu"],
      ],
    },
    sss: [
      { soru: "PED belgesi nedir?", cevap: "PED belgesi, basınçlı ekipmanın 2014/68/AB mevzuatına uygunluğunu gösteren belgeler için kullanılan addır. Kategori I'de üreticinin AB uygunluk beyanı yeterlidir. Üst kategorilerde onaylanmış kuruluşun düzenlediği belge de gerekir." },
      { soru: "Hangi ekipmanlar basınçlı ekipman sayılır?", cevap: "İzin verilen azami basıncı 0,5 bar'ın üzerinde olan kaplar, borular, emniyet aksesuarları ve basınç aksesuarları ile bunlardan oluşan gruplar basınçlı ekipmandır. Kazanlar, hava tankları, eşanjörler, emniyet ventilleri ve yangın söndürme tüpleri buna örnektir." },
      { soru: "Düşük basınçlı kaba CE işareti konur mu?", cevap: "2014/68/AB'de belirtilen sınırların altında veya bu sınırlarda kalan ekipmana bu mevzuata dayanarak CE işareti konulmaz. Ekipman iyi mühendislik uygulamasına göre üretilir ve kullanım talimatıyla birlikte verilir. Başka bir mevzuat gerektiriyorsa CE işareti o mevzuata göre konulur." },
      { soru: "Basit basınçlı kap ile basınçlı ekipman farkı nedir?", cevap: "Hava veya azot için seri üretilen, kaynaklı ve belirli tasarım özelliklerine sahip kaplar 2014/29/AB sayılı basit basınçlı kaplar mevzuatına girer ve PED kapsamı dışındadır. Diğer kaplar 2014/68/AB'ye göre değerlendirilir." },
      { soru: "PED teknik dosyası ne kadar saklanır?", cevap: "Teknik dosya ve AB uygunluk beyanı, ekipmanın piyasaya arzından sonra 10 yıl saklanır." },
    ],
  },

  // ---------- GAZ YAKAN CİHAZLAR ----------
  {
    slug: "gaz-yakan-cihaz-ce-belgesi",
    kisaAd: "Gaz Yakan Cihazlar (GAR)",
    kartAciklama: "(AB) 2016/426: ocak, kombi, şofben, brülör ve gaz bağlantı parçaları.",
    kod: "(AB) 2016/426",
    ikon: "enerji",
    baslik: "Gaz Yakan Cihaz CE Belgesi",
    seoTitle: "Gaz Yakan Cihaz CE Belgesi: (AB) 2016/426 GAR",
    seoAciklama:
      "Gaz yakan cihazlarda CE belgesi nasıl alınır? (AB) 2016/426 kapsamı, zorunlu AB tip incelemesi, üretim kontrolü modülleri, bağlantı parçaları ve teknik dosya.",
    kisaAciklama:
      "Ocak, kombi, şofben, ısıtıcı ve brülör gibi gaz yakan cihazlar ile gaz bağlantı parçalarının (AB) 2016/426 kapsamında tip incelemesine ve üretim kontrolüne hazırlanması için uzman danışmanlık.",
    alternatifAdlar: ["GAR belgesi", "Gazlı cihaz CE belgesi", "(AB) 2016/426 CE belgesi", "Gaz yakan cihazlar danışmanlığı"],
    hedefKitle: ["Ocak ve fırın üreticileri", "Kombi, kazan ve şofben üreticileri", "Brülör ve ısıtıcı üreticileri", "Gaz ventili, regülatör ve bağlantı parçası üreticileri"],
    giris:
      "Gaz yakan cihaz CE belgesi, pişirme, ısıtma, sıcak su, soğutma, aydınlatma veya yıkama amacıyla gaz yakan cihazların ve bunların bağlantı parçalarının (AB) 2016/426 şartlarını karşıladığını gösterir. Bu mevzuatta üreticinin tek başına beyanı yeterli değildir; onaylanmış kuruluş her durumda sürece dahil olur.\n\n" +
      "Seri üretilen ürünlerde önce AB tip incelemesi (Modül B) yapılır, ardından üretimin tipe uygunluğu seçilen bir modülle izlenir. Tek veya az sayıda üretilen cihazlarda birim doğrulaması da kullanılabilir. Türkiye'de aynı kurallar Gaz Yakan Cihazlara Dair Yönetmelik ile uygulanır.\n\n" +
      "Gaz türü ve besleme basıncı ülkeden ülkeye değişir. Bu nedenle ihraç edilecek cihazın kategorisi, etiket bilgileri ve kılavuz dili hedef ülkeye göre hazırlanır. DVN Cert, teknik dosyayı, risk analizini ve test planını oluşturur; elektrikli bileşen içeren cihazlarda [EMC](/hizmetler/emc-ce-belgesi) ve elektriksel güvenlik gereklerini de aynı dosyada ele alır.",
    faydalar: [
      "Cihaz ve bağlantı parçası ayrımının doğru yapılması",
      "Tip incelemesine hazır teknik dosya ve risk analizi",
      "Üretim yapısına uygun kontrol modülünün seçilmesi",
      "Hedef ülkelerin gaz türü ve basınçlarına göre etiket ve kılavuz",
      "Elektrik ve EMC gereklerinin aynı dosyada toplanması",
      "Onaylanmış kuruluş gözetimlerine düzenli hazırlık",
    ],
    surec: [
      { baslik: "Kapsam ve Gaz Kategorisi", aciklama: "Cihazın kullanım amacı, gaz türleri, basınçlar ve hedef ülkeler belirlenir." },
      { baslik: "Risk Analizi ve Testler", aciklama: "Yanma, gaz kaçağı ve sıcaklık riskleri değerlendirilir, test planı hazırlanır." },
      { baslik: "Teknik Dosya", aciklama: "Çizimler, hesaplar, test raporları, kılavuzlar ve etiket bilgileri toplanır." },
      { baslik: "Tip İncelemesi ve Üretim Kontrolü", aciklama: "Onaylanmış kuruluş süreci izlenir, üretim modülü kurulur ve AB uygunluk beyanı düzenlenir." },
    ],
    karsilastirma: {
      baslik: "Gaz yakan cihazlarda hangi değerlendirme yolları var?",
      sutunlar: ["Üretim şekli", "Yol", "Onaylanmış kuruluşun rolü"],
      satirlar: [
        ["Seri üretim", "AB tip incelemesi (B) + C2", "Tipi inceler, rastgele aralıklarla ürün kontrolü yapar"],
        ["Seri üretim", "AB tip incelemesi (B) + D veya E", "Tipi inceler, üretim veya ürün kalite sistemini onaylayıp gözetler"],
        ["Seri üretim", "AB tip incelemesi (B) + F", "Tipi inceler, ürünleri doğrular"],
        ["Tek veya az sayıda üretim", "Yukarıdaki yollar ya da birim doğrulaması (G)", "Her ürünü ayrı ayrı doğrular"],
      ],
    },
    sss: [
      { soru: "Gaz yakan cihazlarda onaylanmış kuruluş zorunlu mu?", cevap: "Evet. (AB) 2016/426 kapsamındaki bütün cihazlarda ve bağlantı parçalarında onaylanmış kuruluş sürece dahil olur. CE işaretinin yanında, üretim kontrolü aşamasında görev alan onaylanmış kuruluşun kimlik numarası ve işaretin konulduğu yılın son iki rakamı yer alır." },
      { soru: "Sanayi tipi brülörler bu kapsamda mı?", cevap: "Sanayi tesislerindeki endüstriyel proseslerde kullanılmak üzere özel olarak tasarlanan cihazlar kapsam dışındadır. Genel kullanıma yönelik brülörler ise kapsama girebilir. Ayrım, cihazın tasarım amacına göre yapılır." },
      { soru: "Gaz bağlantı parçasına CE işareti konur mu?", cevap: "Evet. Emniyet, kontrol ve ayar tertibatları gibi, cihaza eklenmek üzere tasarlanan bağlantı parçaları da uygunluk değerlendirmesinden geçer ve CE işareti taşır." },
      { soru: "Teknik dosya ne kadar saklanır?", cevap: "Teknik dosya ve AB uygunluk beyanı, cihazın veya bağlantı parçasının piyasaya arzından sonra 10 yıl saklanır." },
      { soru: "Elektrikli parçası olan gazlı cihaz için başka mevzuat gerekir mi?", cevap: "Evet, gerekebilir. Elektronik kart veya fan içeren cihazlarda elektromanyetik uyumluluk ve elektriksel güvenlik gerekleri de değerlendirilir. Kablosuz bağlantı varsa telsiz ekipmanları mevzuatı da uygulanır." },
    ],
  },

  // ---------- TIBBİ CİHAZ ----------
  {
    slug: "tibbi-cihaz-ce-belgesi",
    kisaAd: "Tıbbi Cihaz (MDR)",
    kartAciklama: "(AB) 2017/745: sınıflandırma, teknik dokümantasyon ve onaylanmış kuruluş süreci.",
    kod: "(AB) 2017/745",
    ikon: "lab",
    baslik: "Tıbbi Cihaz (MDR) CE Belgesi",
    seoTitle: "Tıbbi Cihaz CE Belgesi: (AB) 2017/745 MDR Sınıfları ve Süreç",
    seoAciklama:
      "Tıbbi cihaz CE belgesi nasıl alınır? MDR'ye göre Sınıf I, IIa, IIb ve III, onaylanmış kuruluş, teknik dokümantasyon, geçiş tarihleri ve ISO 13485 ilişkisi.",
    kisaAciklama:
      "Tıbbi cihazınızın (AB) 2017/745 (MDR) kapsamında sınıflandırılması, teknik dokümantasyonunun hazırlanması ve onaylanmış kuruluş değerlendirmesine hazırlanması için uzman danışmanlık.",
    alternatifAdlar: ["MDR danışmanlığı", "Tıbbi cihaz CE danışmanlığı", "MDR CE belgesi", "Medikal cihaz CE belgesi"],
    hedefKitle: ["Tıbbi cihaz üreticileri", "Sınıf I ürün üreticileri", "Tıbbi yazılım geliştiren firmalar", "Eski direktife göre belgeli cihaz üreticileri"],
    giris:
      "Tıbbi cihaz CE belgesi, cihazın (AB) 2017/745 (MDR) kapsamındaki güvenlilik ve performans gereklerini karşıladığını gösterir. Sınıf I cihazların çoğunda üretici AB uygunluk beyanını kendisi düzenler; Sınıf IIa, IIb ve III cihazlarda ise onaylanmış kuruluşun değerlendirmesi zorunludur.\n\n" +
      "Steril olarak sunulan, ölçüm fonksiyonu olan veya yeniden kullanılabilir cerrahi alet niteliğindeki Sınıf I cihazlarda da onaylanmış kuruluş gerekir, ancak rolü bu özelliklerle sınırlıdır. Türkiye'de aynı kurallar Tıbbi Cihaz Yönetmeliği ile uygulanır.\n\n" +
      "Eski direktiflere göre belgelendirilmiş cihazlar, MDR'deki koşulları sağlıyorsa sınırlı bir süre daha piyasaya arz edilebilir: Sınıf III ve belirli Sınıf IIb implante edilebilir cihazlarda 31 Aralık 2027'ye, diğer Sınıf IIb, Sınıf IIa ve steril veya ölçüm fonksiyonlu Sınıf I cihazlarda 31 Aralık 2028'e kadar. Bu haktan yararlanmak için onaylanmış kuruluş başvurusunun ve sözleşmesinin 2024'teki son tarihlere kadar yapılmış olması gerekir.\n\n" +
      "DVN Cert; sınıflandırma, teknik dokümantasyon, risk yönetimi ve klinik değerlendirme planı konularında üreticiye destek verir. Kalite yönetim sistemi, [ISO 13485 danışmanlığı](/hizmetler/iso-13485-danismanligi) kapsamında birlikte kurulur.",
    faydalar: [
      "Cihaz sınıfının gerekçesiyle birlikte belirlenmesi",
      "MDR Ek II ve Ek III'e uygun teknik dokümantasyon yapısı",
      "Risk yönetimi ve klinik değerlendirmenin birbiriyle tutarlı olması",
      "ISO 13485 sistemi ile teknik dosyanın birlikte yürütülmesi",
      "Geçiş süresinden yararlanan cihazlar için net bir takvim",
      "Piyasaya arz sonrası gözetim planının hazır olması",
    ],
    surec: [
      { baslik: "Sınıflandırma", aciklama: "Cihazın kullanım amacı tanımlanır ve MDR kurallarına göre sınıfı belirlenir." },
      { baslik: "Kalite Sistemi ve Risk Yönetimi", aciklama: "ISO 13485 yapısı, risk yönetimi ve tasarım kayıtları oluşturulur." },
      { baslik: "Teknik Dokümantasyon", aciklama: "Güvenlilik ve performans gerekleri, testler, klinik değerlendirme ve piyasa sonrası gözetim belgeleri hazırlanır." },
      { baslik: "Değerlendirme ve Beyan", aciklama: "Gerekiyorsa onaylanmış kuruluş süreci izlenir, AB uygunluk beyanı düzenlenir." },
    ],
    karsilastirma: {
      baslik: "Tıbbi cihaz sınıflarına göre onaylanmış kuruluş gerekir mi?",
      sutunlar: ["Sınıf", "Onaylanmış kuruluş", "Değerlendirme"],
      satirlar: [
        ["Sınıf I", "Gerekmez", "Üretici teknik dokümantasyonu hazırlar ve AB uygunluk beyanını düzenler"],
        ["Sınıf I steril, ölçüm fonksiyonlu veya yeniden kullanılabilir cerrahi alet", "Gerekir", "Yalnızca sterillik, metroloji veya yeniden kullanım yönleri incelenir"],
        ["Sınıf IIa", "Gerekir", "Kalite sistemi ve her cihaz kategorisinden en az bir temsilî cihazın teknik dokümantasyonu"],
        ["Sınıf IIb", "Gerekir", "Kalite sistemi ve her jenerik cihaz grubundan en az bir temsilî cihaz; implantların çoğunda her cihaz"],
        ["Sınıf III", "Gerekir", "Kalite sistemi ve her cihazın teknik dokümantasyonu ya da tip incelemesi ve ürün uygunluk doğrulaması"],
      ],
    },
    sss: [
      { soru: "Tıbbi cihaz CE belgesi nasıl alınır?", cevap: "Önce cihazın kullanım amacı ve sınıfı belirlenir. Kalite yönetim sistemi kurulur, risk yönetimi ve klinik değerlendirme dahil teknik dokümantasyon hazırlanır. Sınıf I cihazların çoğunda üretici beyanı yeterlidir. Diğer sınıflarda onaylanmış kuruluş değerlendirmesinden sonra AB uygunluk beyanı düzenlenir." },
      { soru: "MDR sertifikası kaç yıl geçerlidir?", cevap: "Onaylanmış kuruluşun düzenlediği MDR sertifikası üzerinde belirtilen süre boyunca, en fazla beş yıl geçerlidir. Üreticinin başvurusu ve yeniden değerlendirme sonucunda her seferinde en fazla beş yıl uzatılabilir." },
      { soru: "Eski MDD belgem ne zamana kadar geçerli?", cevap: "Koşulları sağlayan cihazlar Sınıf III ve belirli Sınıf IIb implantlarda 31 Aralık 2027'ye, diğer kapsamdaki cihazlarda 31 Aralık 2028'e kadar piyasaya arz edilebilir. Tasarımda veya kullanım amacında önemli değişiklik yapılmamış olması ve 2024'teki başvuru ile sözleşme tarihlerine uyulmuş olması gerekir." },
      { soru: "ISO 13485 belgesi CE için yeterli mi?", cevap: "Hayır. ISO 13485, MDR'nin istediği kalite yönetim sisteminin kurulmasını kolaylaştırır. CE işareti için ayrıca teknik dokümantasyon ve cihaz sınıfına göre uygunluk değerlendirmesi gerekir." },
      { soru: "Tıbbi yazılım CE belgesi gerektirir mi?", cevap: "Tanı, izleme veya tedavi gibi tıbbi amaçla kullanılmak üzere geliştirilen yazılım tıbbi cihaz sayılabilir. Bu durumda MDR'nin sınıflandırma kurallarına göre değerlendirilir. Yalnızca idari amaçlı yazılımlar genellikle bu kapsamda değildir." },
      { soru: "Tıbbi cihaz belgeleri ne kadar saklanır?", cevap: "Teknik dokümantasyon ve AB uygunluk beyanı, beyanın kapsadığı son cihazın piyasaya arzından sonra en az 10 yıl saklanır. İmplante edilebilir cihazlarda bu süre en az 15 yıldır." },
    ],
  },

  // ---------- OYUNCAK ----------
  {
    slug: "oyuncak-ce-belgesi",
    kisaAd: "Oyuncak",
    kartAciklama: "2009/48/AT ve 2030'da uygulanacak yeni tüzük: güvenlik değerlendirmesi ve testler.",
    kod: "2009/48/AT",
    ikon: "kalite",
    baslik: "Oyuncak CE Belgesi",
    seoTitle: "Oyuncak CE Belgesi: 2009/48/AT ve Yeni Oyuncak Güvenliği Tüzüğü",
    seoAciklama:
      "Oyuncak CE belgesi nasıl alınır? 14 yaş sınırı, güvenlik değerlendirmesi, testler, onaylanmış kuruluş ve 1 Ağustos 2030'da uygulanacak (AB) 2025/2509.",
    kisaAciklama:
      "14 yaşından küçük çocuklara yönelik oyuncakların güvenlik değerlendirmesi, test planı, teknik dosyası ve uygunluk beyanı için uzman danışmanlık.",
    alternatifAdlar: ["Oyuncak CE danışmanlığı", "Oyuncak güvenliği danışmanlığı", "2009/48/AT CE belgesi", "Oyuncak test danışmanlığı"],
    hedefKitle: ["Oyuncak üreticileri", "Ahşap ve tekstil oyuncak atölyeleri", "Oyuncak ithalatçıları", "Eğitici materyal üreticileri"],
    giris:
      "Oyuncak CE belgesi, 14 yaşından küçük çocukların oyun oynaması için tasarlanan ürünlerin güvenlik şartlarını karşıladığını gösteren teknik dosya ve uygunluk beyanıdır. İlgili uyumlaştırılmış standartlar tüm güvenlik gereklerini kapsıyor ve tam uygulanıyorsa üretici değerlendirmeyi kendisi yapar; aksi hâlde onaylanmış kuruluştan tip incelemesi alınır.\n\n" +
      "Türkiye'de Oyuncak Güvenliği Yönetmeliği (2009/48/AT) uygulanır. Üretici; mekanik ve fiziksel, alevlenirlik, kimyasal, elektriksel, hijyen ve radyoaktivite tehlikelerini kapsayan bir güvenlik değerlendirmesi yapar ve yaş grubuna uygun uyarıları belirler.\n\n" +
      "AB'de 2009/48/AT'nin yerini alacak [(AB) 2025/2509 sayılı Oyuncak Güvenliği Tüzüğü](https://eur-lex.europa.eu/eli/reg/2025/2509/oj) 1 Ağustos 2030'dan itibaren uygulanacak ve dijital ürün pasaportu getirecek. Bu tarihten önce mevcut kurallara uygun olarak piyasaya arz edilen oyuncaklar piyasada kalabilecek. AB'ye ihracat yapan üreticilerin malzeme ve kimyasal bilgilerini şimdiden düzenli tutması geçişi kolaylaştırır.",
    faydalar: [
      "Ürünün oyuncak sayılıp sayılmadığının netleşmesi",
      "Tüm tehlikeleri kapsayan güvenlik değerlendirmesi",
      "Yaş grubuna ve malzemeye uygun test planı",
      "Uyarı, etiket ve izlenebilirlik bilgilerinin eksiksiz olması",
      "Kimyasal ve malzeme bilgilerinin düzenli arşivlenmesi",
      "AB'nin 2030'da uygulanacak yeni tüzüğüne hazırlık",
    ],
    surec: [
      { baslik: "Kapsam ve Yaş Grubu", aciklama: "Ürünün oyuncak sayılıp sayılmadığı ve hedef yaş grubu belirlenir." },
      { baslik: "Güvenlik Değerlendirmesi", aciklama: "Mekanik, kimyasal, alevlenirlik, elektrik ve hijyen tehlikeleri incelenir." },
      { baslik: "Test ve Teknik Dosya", aciklama: "Testler planlanır; malzeme listesi, güvenlik bilgi formları ve raporlar toplanır." },
      { baslik: "Beyan ve İşaretleme", aciklama: "Uygunluk beyanı düzenlenir, CE işareti, uyarılar ve üretici bilgileri ürüne eklenir." },
    ],
    karsilastirma: {
      baslik: "Mevcut mevzuat ile yeni AB tüzüğü arasındaki fark nedir?",
      sutunlar: ["Konu", "2009/48/AT", "(AB) 2025/2509"],
      satirlar: [
        ["Uygulama", "Hâlen uygulanıyor", "1 Ağustos 2030'dan itibaren"],
        ["Üretici değerlendirmesi", "Uyumlaştırılmış standartlar tam uygulanırsa", "Uyumlaştırılmış standartlar veya ortak şartnameler tam uygulanırsa"],
        ["Onaylanmış kuruluş", "Standart yoksa, kısıtlıysa veya tam uygulanmıyorsa", "Aynı durumlarda"],
        ["Tip inceleme belgesi", "Tüzükteki geçiş kuralına göre en geç 1 Şubat 2031'e kadar geçerli", "En az beş yılda bir gözden geçirilir"],
        ["Ürün bilgisi", "Uygunluk beyanı ve teknik dosya", "Teknik dosyaya ek olarak dijital ürün pasaportu"],
      ],
    },
    sss: [
      { soru: "Oyuncak CE belgesi zorunlu mu?", cevap: "Evet. 14 yaşından küçük çocukların oyun oynaması için tasarlanan veya bu amaca yönelik ürünler, piyasaya arz edilmeden önce uygunluk değerlendirmesinden geçmeli ve CE işareti taşımalıdır." },
      { soru: "El yapımı oyuncak için CE gerekir mi?", cevap: "Evet. Mevzuat üretim miktarına göre ayrım yapmaz. Satışa sunulan el yapımı ahşap, örgü veya kumaş oyuncaklar da güvenlik değerlendirmesi, teknik dosya, uygunluk beyanı ve CE işareti gerektirir." },
      { soru: "Hangi ürünler oyuncak sayılmaz?", cevap: "Umuma açık oyun alanı ekipmanları, umuma açık otomatik oyun makineleri, içten yanmalı motorlu oyuncak taşıtlar, oyuncak buhar makineleri ve sapanlar kapsam dışındadır. Mevzuatın ekinde oyuncak sayılmayan başka ürünler de listelenir." },
      { soru: "Oyuncakta onaylanmış kuruluş ne zaman gerekir?", cevap: "Tüm güvenlik gereklerini kapsayan uyumlaştırılmış standart yoksa, standart kısıtlamayla yayımlanmışsa, üretici standardı uygulamamış veya kısmen uygulamışsa ya da ürünün yapısı üçüncü taraf doğrulaması gerektiriyorsa tip incelemesi yapılır." },
      { soru: "Oyuncak teknik dosyasında neler bulunur?", cevap: "Tasarım ve imalat tanımı, bileşen ve malzeme listesi, kimyasalların güvenlik bilgi formları, güvenlik değerlendirmesi, izlenen uygunluk yolu, uygunluk beyanı, üretim ve depolama adresleri ile test raporları bulunur. Dosya 10 yıl saklanır." },
    ],
  },

  // ---------- ASANSÖR ----------
  {
    slug: "asansor-ce-belgesi",
    kisaAd: "Asansör",
    kartAciklama: "2014/33/AB: asansörler ve asansör güvenlik aksamları.",
    kod: "2014/33/AB",
    ikon: "denetim",
    baslik: "Asansör CE Belgesi",
    seoTitle: "Asansör CE Belgesi: 2014/33/AB Asansör Yönetmeliği",
    seoAciklama:
      "Asansör CE belgesi nasıl alınır? 2014/33/AB kapsamı, 0,15 m/s sınırı, asansör monte edenin sorumluluğu, güvenlik aksamları, modüller ve teknik dosya.",
    kisaAciklama:
      "Asansör ve asansör güvenlik aksamlarının 2014/33/AB kapsamında modül seçimi, teknik dosyası, kalite sistemi ve onaylanmış kuruluş değerlendirmesine hazırlanması için uzman danışmanlık.",
    alternatifAdlar: ["Asansör CE danışmanlığı", "2014/33/AB CE belgesi", "Asansör güvenlik aksamı CE belgesi", "Asansör yönetmeliği danışmanlığı"],
    hedefKitle: ["Asansör monte eden firmalar", "Asansör tasarlayan ve imal eden firmalar", "Güvenlik aksamı üreticileri", "Ev ve platform asansörü üreticileri"],
    giris:
      "Asansör CE belgesi, binalara ve yapılara kalıcı olarak hizmet veren, insan veya insan ve yük taşıyan asansörlerin 2014/33/AB şartlarını karşıladığını gösterir. Bütün uygunluk değerlendirme yollarında onaylanmış kuruluş görev alır ve AB uygunluk beyanını asansörü monte eden düzenler.\n\n" +
      "Hızı 0,15 m/s'yi aşmayan kaldırma tertibatları, inşaat asansörleri, teleferikler, yürüyen merdivenler ve yürüyen bantlar bu mevzuatın dışındadır. Düşük hızlı platform ve ev asansörleri genellikle [makine mevzuatına](/hizmetler/makine-ce-belgesi) göre değerlendirilir. Paraşüt düzeni, hız regülatörü ve durak kapısı kilidi gibi güvenlik aksamları ise ayrıca uygunluk değerlendirmesinden geçer.\n\n" +
      "Türkiye'de Asansör Yönetmeliği (2014/33/AB) uygulanır. DVN Cert çalışmalarında firmanın yapısına uygun modül seçilir, model asansör veya tam kalite güvencesi yolu değerlendirilir, teknik dosya ve kalite sistemi hazırlanır. Periyodik kontrol, CE sürecinden ayrı bir yükümlülüktür ve işletme döneminde yürütülür.",
    faydalar: [
      "Firmanın iş hacmine uygun modülün seçilmesi",
      "Monte eden ile tasarlayan arasındaki sorumlulukların belgelenmesi",
      "Model asansörde izin verilen değişikliklerin doğru tanımlanması",
      "Onaylanmış kuruluş incelemesine hazır teknik dosya",
      "Güvenlik aksamlarının belge ve izlenebilirlik kontrolü",
      "Tam kalite güvencesi yolunda ISO 9001 sistemiyle uyum",
    ],
    surec: [
      { baslik: "Kapsam ve Modül", aciklama: "Asansörün hızı, kullanımı ve firmanın üretim yapısına göre uygunluk yolu seçilir." },
      { baslik: "Risk Analizi ve Tasarım", aciklama: "Temel sağlık ve güvenlik gerekleri, hesaplar ve standart uygulamaları gözden geçirilir." },
      { baslik: "Teknik Dosya ve Kalite Sistemi", aciklama: "Çizimler, aksam belgeleri, test kayıtları ve seçilen modülün istediği kalite dokümanları hazırlanır." },
      { baslik: "Son Muayene ve Beyan", aciklama: "Onaylanmış kuruluş süreci izlenir, AB uygunluk beyanı ve CE işareti tamamlanır." },
    ],
    karsilastirma: {
      baslik: "Asansörde hangi uygunluk değerlendirme yolları var?",
      sutunlar: ["Yol", "Nasıl işler?", "Kimler için uygun?"],
      satirlar: [
        ["Model asansörün AB tip incelemesi", "Tip belgesinden sonra son muayene, ürün kalite güvencesi veya üretim kalite güvencesi uygulanır", "Benzer asansörleri tekrar eden firmalar"],
        ["Onaylı tam kalite güvencesi", "Tasarım ve montaj onaylı kalite sistemiyle yürütülür, gerektiğinde tasarım incelemesi yapılır", "Farklı projeler yürüten, kurumsal kalite sistemi olan firmalar"],
        ["Birim doğrulaması", "Her asansör onaylanmış kuruluşça ayrı ayrı doğrulanır", "Az sayıda veya özel asansör monte eden firmalar"],
        ["Güvenlik aksamları", "AB tip incelemesi ile rastgele kontrol veya ürün kalite güvencesi ya da tam kalite güvencesi", "Aksam üreticileri"],
      ],
    },
    sss: [
      { soru: "Asansör CE belgesini kim alır?", cevap: "Asansörün tasarımından, imalatından, montajından ve piyasaya arzından sorumlu olan, asansörü monte eden kişi veya firmadır. AB uygunluk beyanını bu firma düzenler ve CE işaretini iliştirir. Güvenlik aksamlarında sorumluluk aksamın imalatçısındadır." },
      { soru: "Asansörde onaylanmış kuruluş zorunlu mu?", cevap: "Evet. 2014/33/AB'deki uygunluk değerlendirme yollarının tümünde onaylanmış kuruluş görev alır. Üreticinin yalnızca kendi beyanıyla ilerleyebileceği bir yol yoktur." },
      { soru: "Ev asansörü hangi mevzuata girer?", cevap: "Hızı 0,15 m/s'yi aşmayan kaldırma tertibatları Asansör Yönetmeliği dışındadır ve genellikle makine mevzuatına göre değerlendirilir. Hızı bu sınırı aşan ev asansörleri 2014/33/AB kapsamındadır." },
      { soru: "CE belgesi ile periyodik kontrol aynı şey mi?", cevap: "Hayır. CE süreci asansörün piyasaya arzından önce tamamlanır. Periyodik kontrol ise asansör hizmete girdikten sonra düzenli olarak yapılır ve bina sorumlusunun yükümlülüğüdür." },
      { soru: "Asansör teknik dosyası ne kadar saklanır?", cevap: "Teknik dosya, AB uygunluk beyanı ve varsa onay kararları asansörün piyasaya arzından sonra 10 yıl saklanır. Güvenlik aksamlarında da süre 10 yıldır." },
    ],
  },

  // ---------- ATEX ----------
  {
    slug: "atex-ce-belgesi",
    kisaAd: "ATEX",
    kartAciklama: "2014/34/AB: patlayıcı ortamda kullanılan ekipman ve koruyucu sistemler.",
    kod: "2014/34/AB",
    ikon: "risk",
    baslik: "ATEX CE Belgesi",
    seoTitle: "ATEX Belgesi: 2014/34/AB Ekipman Grupları ve Kategorileri",
    seoAciklama:
      "ATEX belgesi nedir, hangi ekipmanlar için gerekir? 2014/34/AB grup ve kategorileri, onaylanmış kuruluş, elektriksiz ekipman, teknik dosya ve işaretleme.",
    kisaAciklama:
      "Patlayıcı ortamda kullanılan elektrikli ve elektriksiz ekipmanların 2014/34/AB kapsamında kategori tespiti, tutuşturma kaynağı değerlendirmesi ve teknik dosyası için uzman danışmanlık.",
    alternatifAdlar: ["ATEX belgesi", "Ex-proof belgesi", "ATEX danışmanlığı", "2014/34/AB CE belgesi"],
    hedefKitle: ["Exproof motor, pano ve aydınlatma üreticileri", "Pompa, fan ve redüktör üreticileri", "Silo, filtre ve toz toplama sistemi üreticileri", "Kimya ve gıda sektörü için makine üreticileri"],
    giris:
      "ATEX belgesi, gaz, buhar, sis veya toz nedeniyle patlayıcı ortam oluşabilecek yerlerde kullanılan ekipmanın 2014/34/AB şartlarını karşıladığını gösteren teknik dosya, AB uygunluk beyanı ve gerektiğinde onaylanmış kuruluş belgesidir. Onaylanmış kuruluş gerekip gerekmediği ekipman kategorisine göre değişir.\n\n" +
      "Grup I maden ocaklarında, Grup II diğer patlayıcı ortamlarda kullanılan ekipmanı kapsar. Kategori 1 en yüksek, Kategori 3 ise normal koruma düzeyini ifade eder. Mevzuat yalnızca elektrikli ürünlere uygulanmaz: kendi tutuşturma kaynağı olabilen pompa, fan ve redüktör gibi elektriksiz ekipmanlar da kapsamdadır.\n\n" +
      "Türkiye'deki karşılığı, Muhtemel Patlayıcı Ortamda Kullanılan Teçhizat ve Koruyucu Sistemler ile İlgili Yönetmelik'tir (2014/34/AB). DVN Cert çalışmalarında kullanım bölgesi ve kategori belirlenir, tutuşturma kaynakları değerlendirilir, uygun koruma tipi ve standartlar seçilir, teknik dosya ile işaretleme bilgileri hazırlanır. Ekipman aynı zamanda makine ise [makine mevzuatı](/hizmetler/makine-ce-belgesi) da birlikte uygulanır.",
    faydalar: [
      "Grup, kategori ve sıcaklık sınıfının doğru belirlenmesi",
      "Elektriksiz ekipmanda tutuşturma kaynağı değerlendirmesi",
      "Koruma tipine uygun standart ve test planı",
      "Onaylanmış kuruluşa sunulacak teknik dosyanın hazırlanması",
      "Ex işaretlemesinin ve güvenli kullanım bilgilerinin eksiksiz olması",
      "Makine ve ATEX gereklerinin tek dosyada birleştirilmesi",
    ],
    surec: [
      { baslik: "Bölge ve Kategori", aciklama: "Ekipmanın kullanılacağı ortam, grup, kategori ve sıcaklık sınıfı belirlenir." },
      { baslik: "Tutuşturma Değerlendirmesi", aciklama: "Kıvılcım, sıcak yüzey, statik elektrik gibi kaynaklar ve koruma yöntemleri incelenir." },
      { baslik: "Test ve Teknik Dosya", aciklama: "Çizimler, hesaplar, test raporları ve kullanım talimatı hazırlanır." },
      { baslik: "Değerlendirme ve İşaretleme", aciklama: "Gereken onaylanmış kuruluş adımı tamamlanır, beyan ve Ex işaretlemesi düzenlenir." },
    ],
    karsilastirma: {
      baslik: "ATEX kategorilerinde onaylanmış kuruluş gerekir mi?",
      aciklama: "Tüm kategorilerde birim doğrulaması yolu da seçilebilir.",
      sutunlar: ["Kategori", "Ekipman", "Onaylanmış kuruluş"],
      satirlar: [
        ["M1 ve 1", "Elektrikli ve elektriksiz tüm ekipman", "Zorunlu: AB tip incelemesi ve üretim kalite güvencesi veya ürün doğrulaması"],
        ["M2 ve 2", "Elektrikli ekipman ve içten yanmalı motorlar", "Zorunlu: AB tip incelemesi ve ürün kalite güvencesi veya gözetimli ürün testi"],
        ["M2 ve 2", "Diğer (elektriksiz) ekipman", "Üretici değerlendirmesini yapar, teknik dosyayı onaylanmış kuruluşa teslim eder"],
        ["3", "Elektrikli ve elektriksiz ekipman", "Gerekmez, iç üretim kontrolü uygulanır"],
        ["Koruyucu sistemler", "Patlama bastırma ve alev durdurma sistemleri gibi", "Zorunlu"],
      ],
    },
    sss: [
      { soru: "ATEX belgesi nedir?", cevap: "ATEX belgesi, patlayıcı ortamda kullanılacak ekipmanın 2014/34/AB mevzuatına uygunluğunu gösteren belgeler için kullanılan addır. Kategoriye göre onaylanmış kuruluş belgesi, teknik dosyanın onaylanmış kuruluşa teslimi veya yalnızca üretici değerlendirmesi gerekir." },
      { soru: "Elektriksiz ekipman için ATEX gerekir mi?", cevap: "Kendi tutuşturma kaynağı olabilen elektriksiz ekipman için gerekir. Sürtünme, darbe, sıcak yüzey veya statik elektrik oluşturabilen pompa, fan, redüktör ve konveyörler buna örnektir." },
      { soru: "ATEX kategorisi nasıl belirlenir?", cevap: "Kategori, ekipmanın kullanılacağı ortamda patlayıcı karışımın ne sıklıkla ve ne kadar süreyle bulunduğuna göre belirlenir. Genel olarak Kategori 1 sürekli veya uzun süreli, Kategori 2 ara sıra, Kategori 3 ise nadiren patlayıcı ortam oluşan yerler içindir." },
      { soru: "İşyerindeki patlamadan korunma dokümanı ATEX belgesi midir?", cevap: "Hayır. Patlamadan korunma dokümanını işveren, çalışanların korunması için hazırlar. ATEX belgesi ise ekipmanın üreticisine ait ürün uygunluğudur. Doküman, bölgeleri tanımladığı için doğru kategoride ekipman seçilmesinde kullanılır." },
      { soru: "ATEX bileşenlerine CE işareti konur mu?", cevap: "Hayır. Tek başına işlevi olmayan bileşenlere bu mevzuat kapsamında CE işareti konulmaz. Üretici, bileşenin özelliklerini ve ekipmana nasıl dahil edileceğini belirten yazılı bir uygunluk teyidi düzenler." },
    ],
  },

  // ---------- YAPI MALZEMELERİ ----------
  {
    slug: "yapi-malzemeleri-ce-belgesi",
    kisaAd: "Yapı Malzemeleri (CPR)",
    kartAciklama: "305/2011 ve (AB) 2024/3110: performans beyanı, fabrika üretim kontrolü ve sistemler.",
    kod: "305/2011/AB",
    ikon: "sistem",
    baslik: "Yapı Malzemeleri (CPR) CE Belgesi",
    seoTitle: "Yapı Malzemeleri CE Belgesi: Performans Beyanı ve (AB) 2024/3110",
    seoAciklama:
      "Yapı malzemelerinde CE belgesi nasıl alınır? Performans beyanı, sistem 1+, 1, 2+, 3 ve 4, fabrika üretim kontrolü, G işareti ve yeni (AB) 2024/3110 tüzüğü.",
    kisaAciklama:
      "Uyumlaştırılmış standart kapsamındaki yapı malzemelerinde performans beyanı, fabrika üretim kontrolü ve CE işaretlemesi için gereken sistemin kurulması ve onaylanmış kuruluş denetimine hazırlık.",
    alternatifAdlar: ["CPR belgesi", "Yapı malzemeleri CE danışmanlığı", "Performans beyanı danışmanlığı", "Fabrika üretim kontrolü danışmanlığı"],
    hedefKitle: ["Çimento, beton ve agrega üreticileri", "Kapı, pencere ve cephe üreticileri", "Yapısal çelik üreticileri", "Yalıtım, seramik ve boru üreticileri"],
    giris:
      "Yapı malzemelerinde CE işareti, üreticinin ürünün beyan ettiği performansı üstlendiğini gösterir. Diğer CE mevzuatından farkı, temel belgenin uygunluk beyanı yerine performans beyanı olmasıdır. Onaylanmış kuruluşun rolü, ürün için belirlenen değerlendirme sistemine göre değişir.\n\n" +
      "CE işareti, uyumlaştırılmış standart kapsamındaki veya Avrupa Teknik Değerlendirmesi alınmış ürünlere konulur. Türkiye'de Yapı Malzemeleri Yönetmeliği (305/2011/AB) uygulanır; uyumlaştırılmış standart kapsamında olmayan ürünler için ulusal mevzuatta G işareti öngörülür. Hangi işaretin gerektiği, ürünün standardına bakılarak belirlenir.\n\n" +
      "AB'de yeni [(AB) 2024/3110 sayılı tüzük](https://eur-lex.europa.eu/eli/reg/2024/3110/oj) 8 Ocak 2026'dan itibaren uygulanıyor. Geçiş aşamalıdır: yürürlükteki uyumlaştırılmış standartlar geri çekilene kadar 305/2011 kapsamında geçerli kalır. Yeni tüzüğe göre çıkarılan standartlarda performans beyanının yerini performans ve uygunluk beyanı alır ve çevresel bilgiler aşamalı olarak eklenir.\n\n" +
      "DVN Cert; ürün standardının ve sistemin belirlenmesi, fabrika üretim kontrolünün kurulması, performans beyanı ile etiketin hazırlanması konularında destek verir. Çevresel performans verileri [karbon ayak izi danışmanlığı](/hizmetler/karbon-ayak-izi-danismanligi) ile birlikte ele alınabilir.",
    faydalar: [
      "Ürün standardının ve değerlendirme sisteminin doğru belirlenmesi",
      "CE işareti ile G işareti ayrımının netleşmesi",
      "Standarda uygun, sahada işleyen fabrika üretim kontrolü",
      "Doğru düzenlenmiş performans beyanı ve etiket",
      "Onaylanmış kuruluş denetimlerine hazırlık",
      "AB'nin yeni tüzüğündeki çevresel bilgi şartlarına hazırlık",
    ],
    surec: [
      { baslik: "Standart ve Sistem", aciklama: "Ürünün uyumlaştırılmış standardı, kullanım amacı ve değerlendirme sistemi belirlenir." },
      { baslik: "Fabrika Üretim Kontrolü", aciklama: "Hammadde, üretim, ürün deneyleri ve kayıtlar için kontrol sistemi kurulur." },
      { baslik: "Tip Deneyleri", aciklama: "Ürün tipinin performansı deney, hesap veya tablo değerleriyle belirlenir." },
      { baslik: "Performans Beyanı", aciklama: "Gereken onaylanmış kuruluş adımı tamamlanır, performans beyanı ve CE etiketi hazırlanır." },
    ],
    karsilastirma: {
      baslik: "Yapı malzemelerinde değerlendirme sistemleri nelerdir?",
      aciklama: "Bütün sistemlerde fabrika üretim kontrolünü üretici yürütür. Tablo 305/2011 Ek V'teki sistemleri özetler.",
      sutunlar: ["Sistem", "Onaylanmış kuruluşun görevi", "Düzenlenen belge"],
      satirlar: [
        ["1+", "Ürün tipini belirler, fabrikayı inceler, sürekli gözetim yapar ve piyasaya arzdan önce alınan numuneleri dener", "Performans değişmezlik belgesi"],
        ["1", "Ürün tipini belirler, fabrikayı inceler ve sürekli gözetim yapar", "Performans değişmezlik belgesi"],
        ["2+", "Fabrikayı ve üretim kontrolünü inceler, sürekli gözetim yapar", "Fabrika üretim kontrolü uygunluk belgesi"],
        ["3", "Laboratuvar ürün tipini belirler", "Deney raporu"],
        ["4", "Görevi yoktur", "Yalnızca üreticinin performans beyanı"],
      ],
    },
    sss: [
      { soru: "Yapı malzemelerinde CE belgesi nasıl alınır?", cevap: "Önce ürünün uyumlaştırılmış standardı ve değerlendirme sistemi belirlenir. Fabrika üretim kontrolü kurulur, ürün tipinin performansı belirlenir, sistem gerektiriyorsa onaylanmış kuruluş denetimi tamamlanır. Ardından üretici performans beyanını düzenler ve CE işaretini koyar." },
      { soru: "Performans beyanı nedir?", cevap: "Performans beyanı, üreticinin yapı malzemesinin temel özelliklerine ilişkin performansını açıkladığı ve sorumluluğunu üstlendiği belgedir. Uyumlaştırılmış standart kapsamındaki ürünlerde kural olarak zorunludur ve 10 yıl saklanır." },
      { soru: "CE işareti ile G işareti arasındaki fark nedir?", cevap: "CE işareti, uyumlaştırılmış standart veya Avrupa Teknik Değerlendirmesi kapsamındaki yapı malzemelerine konulur ve AB pazarında da kullanılır. G işareti ise bu kapsamda olmayan ürünler için Türkiye'deki ulusal mevzuata dayanır." },
      { soru: "Yeni (AB) 2024/3110 tüzüğü ne zaman uygulanıyor?", cevap: "AB'de 8 Ocak 2026'dan itibaren uygulanıyor. Ancak 305/2011 kapsamındaki uyumlaştırılmış standartlar geri çekilene kadar geçerliliğini korur. Bu nedenle ürünün hangi kurala tabi olduğu, standardının güncel durumuna göre belirlenir." },
      { soru: "Fabrika üretim kontrolü nedir?", cevap: "Fabrika üretim kontrolü, üreticinin beyan ettiği performansı sürekli sağlamak için yürüttüğü belgeli iç kontrol sistemidir. Hammadde girişini, üretim parametrelerini, ürün deneylerini, cihaz kalibrasyonunu ve uygun olmayan ürünün yönetimini kapsar." },
    ],
  },
];

/**
 * AB dışı pazar işaretleri. Kaynaklar (23.12.2026): gov.uk "Placing UKCA or CE marked
 * products on the market in Great Britain", "Product regulations by sector", "Fast-Track
 * UKCA", MHRA tıbbi cihaz rehberi; AEB Antlaşması Ek 9, AEK Konseyi Kararı 44 (2018),
 * TR CU 004/2011, 010/2011, 020/2011 ve EAC işareti yönetmeliği (Karar 711).
 */
export const digerPazarSayfalari: CeSayfasi[] = [
  {
    slug: "ukca-isareti-danismanligi",
    kisaAd: "UKCA (Birleşik Krallık)",
    kartAciklama: "Büyük Britanya pazarı: UKCA veya CE seçimi, teknik dosya ve İngiltere'ye ihracat şartları.",
    kod: "UKCA",
    baslik: "UKCA İşareti Danışmanlığı",
    seoTitle: "UKCA Belgesi: CE ile İngiltere'ye Satış ve UKCA İşareti",
    seoAciklama:
      "UKCA belgesi zorunlu mu? Birleşik Krallık'ta CE işareti hangi ürünlerde geçerli, UKCA ne zaman gerekir, Kuzey İrlanda kuralları, teknik dosya ve ithalatçı bilgileri.",
    kisaAciklama:
      "Birleşik Krallık'a satacağınız ürünlerde CE işaretinin yeterli olup olmadığının belirlenmesi, UKCA teknik dosyası, uygunluk beyanı ve etiket bilgilerinin hazırlanması için uzman danışmanlık.",
    alternatifAdlar: ["UKCA belgesi", "UKCA danışmanlığı", "İngiltere CE belgesi", "UK Conformity Assessed"],
    hedefKitle: ["Birleşik Krallık'a ihracat yapan üreticiler", "İngiltere pazarına ilk kez girecek firmalar", "Tıbbi cihaz ve yapı malzemesi ihracatçıları", "İngiliz alıcısı UKCA isteyen tedarikçiler"],
    giris:
      "UKCA işareti, bir ürünün İngiltere, İskoçya ve Galler'den oluşan Büyük Britanya pazarındaki ürün mevzuatını karşıladığını gösterir. CE işareti de çoğu ürün grubunda kabul edildiği için, geçerli CE işareti olan bir ürün için ayrıca UKCA almak çoğu zaman zorunlu değildir.\n\n" +
      "Birleşik Krallık, makine, elektrikli ekipman, EMC, telsiz ekipmanı, KKD, basınçlı ekipman, gaz yakan cihaz, asansör, ATEX ve oyuncak gibi ürünlerde CE işaretini tanımaya devam ediyor. Hangi ürün için hangi işaretin geçerli olduğu, Birleşik Krallık hükümetinin [ürün gruplarına göre işaret listesinde](https://www.gov.uk/government/publications/product-regulations-by-sector-and-current-approaches-to-product-marking-ukca-and-ce-regimes) yer alır. Tanıma ürün mevzuatına göre belirlendiği için sevkiyattan önce güncel durum kontrol edilmelidir.\n\n" +
      "Kuzey İrlanda'da kurallar farklıdır: ürünlerde CE işareti aranır ve UKCA tek başına kullanılmaz. Zorunlu değerlendirmeyi Birleşik Krallık'ta yerleşik bir kuruluş yaptıysa CE işaretinin yanına UKNI işareti eklenir.\n\n" +
      "DVN Cert, ürününüz için CE ve UKCA seçeneklerini karşılaştırır, gereksiz ikinci değerlendirmeden kaçınan yolu belirler, teknik dosya ile Birleşik Krallık uygunluk beyanını hazırlar.",
    faydalar: [
      "CE işaretinin yeterli olup olmadığının baştan netleşmesi",
      "Mevcut CE dosyasının Birleşik Krallık için kullanılması",
      "İngilizce kılavuz ve etiket bilgilerinin tamamlanması",
      "İthalatçının sorumluluk ve bilgilerinin belirlenmesi",
      "Büyük Britanya ve Kuzey İrlanda kurallarının ayrılması",
      "Mevzuat değişikliklerine hazır belge düzeni",
    ],
    surec: [
      { baslik: "Pazar ve Mevzuat", aciklama: "Ürünün gideceği bölge, girdiği Birleşik Krallık mevzuatı ve kabul edilen işaretler belirlenir." },
      { baslik: "Yol Seçimi", aciklama: "CE işaretiyle devam etme, Fast-Track UKCA veya UKCA değerlendirmesi karşılaştırılır." },
      { baslik: "Dosya ve Beyan", aciklama: "Teknik dosya, risk değerlendirmesi, test raporları ve uygunluk beyanı tamamlanır." },
      { baslik: "Etiket ve Sevkiyat", aciklama: "İşaret, üretici ve ithalatçı bilgileri ile İngilizce kılavuz kontrol edilir." },
    ],
    karsilastirma: {
      baslik: "Birleşik Krallık'ta hangi ürün için hangi işaret geçerli?",
      aciklama: "Birleşik Krallık hükümetinin güncel listesinden seçilen ürün grupları.",
      sutunlar: ["Ürün grubu", "Büyük Britanya", "Kuzey İrlanda"],
      satirlar: [
        ["Makine, elektrikli ekipman, EMC, telsiz, KKD, basınçlı ekipman, gaz yakan cihaz, asansör, ATEX, oyuncak", "UKCA veya CE", "CE ya da CE ve UKNI"],
        ["Yapı malzemeleri", "UKCA veya CE", "CE ya da CE ve UKNI"],
        ["Tıbbi cihazlar", "UKCA veya süreyle sınırlı olarak CE; ayrıca MHRA kaydı", "CE ya da CE ve UKNI"],
        ["Aerosoller", "UKCA veya ters epsilon", "Ters epsilon ya da UKNI ile ters epsilon"],
        ["Taşınabilir basınçlı ekipman", "Rho işareti", "Pi işareti"],
        ["Piller", "Ürün işareti istenmez", "CE ya da CE ve UKNI"],
      ],
    },
    sss: [
      { soru: "UKCA belgesi zorunlu mu?", cevap: "Çoğu ürün grubunda zorunlu değildir. Büyük Britanya'da makine, elektrikli ekipman, KKD ve oyuncak gibi ürünler UKCA veya CE işaretiyle piyasaya arz edilebilir. Bazı ürünlerde ise farklı işaretler veya süre sınırları geçerlidir, bu nedenle ürün grubuna göre kontrol yapılmalıdır." },
      { soru: "CE belgesi İngiltere'de geçerli mi?", cevap: "Evet, birçok ürün grubunda geçerlidir. Ürünün AB şartlarını karşılaması, gereken durumlarda AB onaylanmış kuruluşunca değerlendirilmiş olması ve ürün mevzuatının CE işaretini tanıması gerekir." },
      { soru: "Fast-Track UKCA nedir?", cevap: "Fast-Track UKCA, Birleşik Krallık'ın tanıdığı AB şartlarını karşılayan ürüne UKCA işareti konulmasını sağlayan isteğe bağlı yoldur. Üretici, ürüne uygulanan her mevzuat için AB veya Birleşik Krallık değerlendirmesini kullanabilir." },
      { soru: "UKCA için hangi kuruluşa başvurulur?", cevap: "Bağımsız değerlendirme gereken ürünlerde UKCA için Birleşik Krallık onaylı kuruluşuna (Approved Body) başvurulur. Fast-Track UKCA yolunda AB onaylanmış kuruluşunun değerlendirmesi de kullanılabilir. Düşük riskli birçok üründe üretici beyanı yeterlidir." },
      { soru: "UKCA işareti ürünün üzerine mi konur?", cevap: "UKCA işareti en az 5 mm yüksekliğinde, görünür ve okunaklı olmalıdır. Çoğu sektörde 31 Aralık 2027'ye kadar etikete veya ürüne eşlik eden belgeye konulabilir. Yapı malzemesi ve tıbbi cihaz gibi bazı gruplarda ayrı kurallar vardır." },
      { soru: "Tıbbi cihazlar İngiltere'ye CE ile satılabilir mi?", cevap: "Evet, süreyle sınırlı olarak. MDR'ye uygun CE işaretli cihazlar Büyük Britanya'da 30 Haziran 2030'a kadar piyasaya arz edilebilir. Eski direktife göre belgeli genel tıbbi cihazlarda sınır, sertifika süresinin sonu veya 30 Haziran 2028'den önce olanıdır. Türkiye'deki üretici, Birleşik Krallık sorumlu kişisi atamalı ve cihazını MHRA'ya kaydettirmelidir." },
      { soru: "UKCA belgeleri ne kadar saklanır?", cevap: "Süre ürün mevzuatına göre belirlenir ve genellikle her ürünün piyasaya arzından sonra 10 yıldır. Teknik dosya ve uygunluk beyanı, denetim makamı istediğinde sunulabilir durumda tutulur." },
    ],
  },
  {
    slug: "eac-belgesi-danismanligi",
    kisaAd: "EAC (Avrasya Ekonomik Birliği)",
    kartAciklama: "Rusya, Kazakistan, Belarus, Ermenistan ve Kırgızistan: EAC sertifikası ve uygunluk beyanı.",
    kod: "EAC",
    baslik: "EAC Belgesi Danışmanlığı",
    seoTitle: "EAC Belgesi: Rusya ve Kazakistan'a İhracatta TR CU Uygunluğu",
    seoAciklama:
      "EAC belgesi nedir, nasıl alınır? Rusya, Kazakistan, Belarus, Ermenistan ve Kırgızistan için EAC sertifikası ile beyanı arasındaki fark, yetkili temsilci ve belgeler.",
    kisaAciklama:
      "Rusya, Kazakistan, Belarus, Ermenistan ve Kırgızistan'a ihraç edeceğiniz ürünler için teknik düzenlemenin belirlenmesi, teknik dosya ve EAC sertifikası veya beyanı sürecine hazırlık danışmanlığı.",
    alternatifAdlar: ["EAC sertifikası", "TR CU belgesi", "EAC uygunluk beyanı", "Gümrük Birliği uygunluk belgesi", "Avrasya uygunluk belgesi"],
    hedefKitle: ["Rusya ve Kazakistan'a ihracat yapan üreticiler", "Makine ve elektrikli ekipman ihracatçıları", "Tekstil, oyuncak ve kozmetik ihracatçıları", "Gıda ve ambalaj ihracatçıları"],
    giris:
      "EAC belgesi, bir ürünün Avrasya Ekonomik Birliği teknik düzenlemelerini karşıladığını gösteren uygunluk sertifikası veya uygunluk beyanıdır. Birliğin üyeleri Rusya, Kazakistan, Belarus, Ermenistan ve Kırgızistan'dır; ortak teknik düzenlemeye göre alınan belge beş ülkede de geçerlidir.\n\n" +
      "Hangi belgenin gerektiğini, ürünün girdiği teknik düzenleme (TR CU veya TR EAEU) belirler. Sertifikada değerlendirmeyi Birlik içinde akredite bir belgelendirme kuruluşu yapar. Beyanda ise başvuru sahibi uygunluğu kendi kanıtlarına ve gerektiğinde akredite laboratuvar testlerine dayanarak beyan eder ve beyanı kaydettirir.\n\n" +
      "Türkiye'deki üretici doğrudan başvuru sahibi olamaz. [Avrasya Ekonomik Birliği Antlaşması'nın 9 numaralı ekine](https://www.translation-centre.am/pdf/Trans_ru/EVRAZES/Annex_9_ru.pdf) göre başvuru sahibinin üye ülkelerden birinde kayıtlı olması gerekir. Bu nedenle üretici, Birlik içinde kayıtlı bir yetkili temsilciyle sözleşme yapar; belirli bir parti için başvuruyu ithalatçı da yapabilir.\n\n" +
      "DVN Cert; teknik düzenlemenin belirlenmesi, teknik dosya ve güvenlik gerekçesinin hazırlanması, yetkili temsilciyle paylaşılacak belgelerin düzenlenmesi ve üretim yeri incelemesine hazırlık konularında destek verir. İhracat kontrolü ve yaptırım kuralları EAC'den ayrı bir konudur ve sevkiyattan önce ayrıca incelenmelidir.",
    faydalar: [
      "Ürünün girdiği teknik düzenlemenin doğru belirlenmesi",
      "Sertifika mı beyan mı gerektiğinin baştan netleşmesi",
      "CE teknik dosyasındaki bilgilerin EAC dosyasında kullanılması",
      "Rusça çeviriye hazır, tutarlı teknik belgeler",
      "Yetkili temsilciyle sorumlulukların yazılı hâle gelmesi",
      "Üretim yeri incelemesine ve yıllık kontrollere hazırlık",
    ],
    surec: [
      { baslik: "Düzenleme Tespiti", aciklama: "Ürün, kullanım amacı ve gümrük koduna göre ilgili teknik düzenlemeler belirlenir." },
      { baslik: "Şema ve Temsilci", aciklama: "Sertifika veya beyan şeması seçilir, Birlik içindeki başvuru sahibi netleştirilir." },
      { baslik: "Teknik Dosya", aciklama: "Güvenlik gerekçesi, kullanım belgeleri, standart listesi ve test raporları hazırlanır." },
      { baslik: "Değerlendirme ve İşaret", aciklama: "Testler ve gerekiyorsa üretim yeri incelemesi tamamlanır, belge kaydedilir ve EAC işareti konulur." },
    ],
    karsilastirma: {
      baslik: "EAC sertifikası ile EAC beyanı arasındaki fark nedir?",
      sutunlar: ["Konu", "EAC uygunluk sertifikası", "EAC uygunluk beyanı"],
      satirlar: [
        ["Kim düzenler?", "Birlik içinde akredite belgelendirme kuruluşu", "Birlik içinde kayıtlı başvuru sahibi, beyan kaydettirilir"],
        ["Test", "Akredite laboratuvarda", "Şemaya göre akredite laboratuvarda veya başvuru sahibinin kanıtlarıyla"],
        ["Üretim yeri incelemesi", "Seri üretimde şemaya göre yapılır (örneğin 1c)", "Çoğu şemada yapılmaz"],
        ["Makinelerde örnek ürünler (TR CU 010/2011)", "Tarım makineleri, elektrikli el aletleri, garaj ekipmanı", "Metal işleme tezgâhları, pompalar, konveyörler, gıda işleme makineleri"],
        ["Seri üretimde geçerlilik", "Makine, alçak gerilim ve EMC düzenlemelerinde en fazla 5 yıl", "Makine, alçak gerilim ve EMC düzenlemelerinde en fazla 5 yıl"],
      ],
    },
    sss: [
      { soru: "EAC belgesi nedir?", cevap: "EAC belgesi, ürünün Avrasya Ekonomik Birliği teknik düzenlemelerine uygun olduğunu gösteren sertifika veya beyandır. EAC, Avrasya Uygunluğu anlamına gelen Eurasian Conformity ifadesinin kısaltmasıdır. Uygunluğu kanıtlanan ürüne EAC işareti konulur." },
      { soru: "EAC belgesi hangi ülkelerde geçerlidir?", cevap: "Rusya, Kazakistan, Belarus, Ermenistan ve Kırgızistan'da geçerlidir. Ortak teknik düzenlemeye göre alınan sertifika veya beyan Birliğin gümrük bölgesinin tamamında kullanılır. Ortak düzenlemesi olmayan ürünlerde ülkelerin ulusal kuralları uygulanabilir." },
      { soru: "CE belgesi EAC yerine geçer mi?", cevap: "Hayır. CE işareti Avrasya Ekonomik Birliği'nde uygunluk belgesi olarak kabul edilmez. CE teknik dosyasındaki çizimler, risk değerlendirmesi ve test raporları ise EAC dosyasını hazırlarken destekleyici belge olarak kullanılabilir." },
      { soru: "Türkiye'deki üretici EAC belgesini kendi adına alabilir mi?", cevap: "Üretici belgede üretici olarak yer alır, ancak başvuruyu Birlik üyesi bir ülkede kayıtlı başvuru sahibi yapar. Seri üretimde bu, üreticiyle sözleşmesi olan yetkili temsilcidir. Belirli bir parti için ithalatçı da başvurabilir." },
      { soru: "Hangi ürünler EAC belgesi gerektirir?", cevap: "Makineler (TR CU 010/2011), alçak gerilimli ekipman (004/2011), EMC kapsamındaki cihazlar (020/2011), basınçlı ekipman (032/2013), KKD (019/2011), oyuncak (008/2011), tekstil ve hafif sanayi ürünleri (017/2011), kozmetik (009/2011), ambalaj (005/2011) ve gıda (021/2011) başlıca gruplardır." },
      { soru: "EAC belgesi kaç yıl geçerlidir?", cevap: "Süre teknik düzenlemeye göre değişir. Makine, alçak gerilim ve EMC düzenlemelerinde seri üretim için en fazla 5 yıldır. 1c şemasıyla verilen sertifikalarda, düzenleme farklı bir süre öngörmedikçe yılda bir periyodik değerlendirme yapılır." },
      { soru: "EAC için hangi belgeler hazırlanır?", cevap: "Teknik belgeler, kullanım kılavuzu, uygulanan standartların listesi, test raporları, varsa kalite yönetim sistemi sertifikası ve yetkili temsilciyle yapılan sözleşme hazırlanır. Makinelerde ayrıca güvenlik gerekçesi istenir. Yabancı dildeki belgelere Rusça çeviri eklenir." },
    ],
  },
];

/** `hizmetler` dizisine eklenen tam kayıtlar. */
export const ceHizmetleri: Hizmet[] = [...ceSayfalari, ...digerPazarSayfalari].map((h) => ({
  ...h,
  ikon: h.ikon ?? "uyum",
  kategori: "Ürün Belgelendirme",
  guncellenme: "2026-12-23",
  giris: h.giris + `\n\nDiğer ürün grupları ve CE sürecinin genel adımları için [CE belgesi danışmanlığı](${MERKEZ}) sayfamıza bakabilirsiniz.`,
}));

/** Merkez sayfadaki direktif kartları. */
export const ceKartlari = ceSayfalari.map((h) => ({
  baslik: h.kisaAd,
  aciklama: h.kartAciklama,
  href: `/hizmetler/${h.slug}`,
  ikon: h.ikon ?? "uyum",
}));

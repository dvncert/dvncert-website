/**
 * DVN Cert - uluslararası belge ve denetim programları (gıda, sosyal uygunluk,
 * orman ürünleri, tekstil). lib/hizmetler.ts bu listeyi `hizmetler` dizisine ekler.
 *
 * Kaynaklar (23.12.2026): IFS Food v8 standardı ve ifs-certification.com, globalgap.org
 * teknik haberleri, hak.gov.tr, sedex.com, amfori.org, fsc.org, global-standard.org ve
 * GOTS 8.0 uygulama kılavuzu, OEKO-TEX STANDARD 100 (Baskı 01.2026), Textile Exchange
 * geçiş politikasına ilişkin belgelendirme kuruluşu duyuruları. BRCGS derece ve süreleri
 * ile OCS/GRS oranları ikincil kaynaklardan karşılaştırılarak alınmıştır.
 *
 * Sürüm takibi gerekenler: GRS/RCS (31.12.2026 ve 31.12.2027), GOTS 8.0 (01.03.2027),
 * BRCGS Issue 10, GLOBALG.A.P. IFA v6.1, FSC-STD-40-004 V4-0.
 */

import type { Hizmet } from "./hizmetler";

type Sayfa = Omit<Hizmet, "kategori" | "guncellenme"> & {
  kisaAd: string;
  kartAciklama: string;
  grup: "Gıda" | "Sosyal uygunluk" | "Orman ürünleri" | "Tekstil";
};

const sayfalar: Sayfa[] = [
  // ---------- GIDA ----------
  {
    slug: "brcgs-danismanligi",
    grup: "Gıda",
    kisaAd: "BRCGS",
    kartAciklama: "Gıda üreticileri için BRCGS Food Safety Issue 9 hazırlığı, dereceler ve habersiz denetim.",
    kod: "BRCGS",
    ikon: "gida",
    baslik: "BRCGS Danışmanlığı",
    seoTitle: "BRCGS Danışmanlığı: Food Safety Issue 9 Belgesi ve Dereceler",
    seoAciklama:
      "BRCGS belgesi nedir, nasıl alınır? Food Safety Issue 9 şartları, AA'dan D'ye dereceler, habersiz denetim, HACCP ve gıda güvenliği kültürü için danışmanlık.",
    kisaAciklama:
      "BRCGS Food Safety denetimine hazırlanmanız, HACCP planınızı, saha koşullarınızı ve kayıtlarınızı standardın şartlarına göre düzenlemeniz için uzman danışmanlık.",
    alternatifAdlar: ["BRC belgesi", "BRC danışmanlığı", "BRCGS Food Safety", "BRC gıda belgesi"],
    hedefKitle: ["Perakende zincirlerine üretim yapan gıda firmaları", "Birleşik Krallık'a ihracat yapan üreticiler", "Özel markalı ürün üreticileri", "Gıda ambalajı üreticileri"],
    giris:
      "BRCGS belgesi, bir üretim tesisinin gıda güvenliği, yasal uygunluk ve ürün kalitesi şartlarını karşıladığını gösteren uluslararası bir ürün güvenliği belgesidir. Özellikle Birleşik Krallık ve Avrupa'daki perakende zincirleri, özel markalı ürün aldıkları üreticilerden bu belgeyi ister.\n\n" +
      "Gıda üreticilerine uygulanan güncel sürüm BRCGS Food Safety Issue 9'dur. Issue 10 için revizyon çalışması sürüyor; yayım tarihi kesinleşene kadar hazırlık Issue 9'a göre yapılır. Ambalaj, depolama ve dağıtım gibi alanlar için ayrı BRCGS standartları vardır.\n\n" +
      "Standart; üst yönetim taahhüdü, HACCP temelli gıda güvenliği planı, kalite yönetim sistemi, saha standartları, ürün ve proses kontrolü ile personel başlıklarını kapsar. DVN Cert mevcut durumunuzu bu başlıklara göre inceler, eksikleri önceliklendirir ve denetim öncesinde sahada deneme denetimi yapar. [ISO 22000 sistemi](/hizmetler/iso-22000-danismanligi) olan işletmelerde mevcut dokümanlar temel alınır.",
    faydalar: [
      "Perakende zincirlerinin tedarikçi şartlarına hazırlık",
      "Temel şartlarda belgeyi engelleyecek eksiklerin önceden görülmesi",
      "Sahada uygulanan, güncel bir HACCP planı",
      "Habersiz denetime her gün hazır bir işletme düzeni",
      "Alerjen, yabancı madde ve gıda hilesi risklerinin kontrolü",
      "Ölçülebilir bir gıda güvenliği kültürü planı",
    ],
    surec: [
      { baslik: "Mevcut Durum Analizi", aciklama: "Tesis, ürünler ve kayıtlar Issue 9 şartlarına göre incelenir." },
      { baslik: "HACCP ve Dokümanlar", aciklama: "Tehlike analizi, prosedürler, spesifikasyonlar ve izlenebilirlik düzenlenir." },
      { baslik: "Saha ve Eğitim", aciklama: "Hijyen, bakım, alerjen ve yabancı madde kontrolleri uygulanır, ekip eğitilir." },
      { baslik: "Deneme Denetimi", aciklama: "İç denetim ve deneme denetimi yapılır, bulgular kapatılarak denetime hazırlanılır." },
    ],
    karsilastirma: {
      baslik: "BRCGS dereceleri ne anlama gelir?",
      aciklama: "Derece, denetimdeki uygunsuzlukların sayısına ve önemine göre belirlenir.",
      sutunlar: ["Derece", "Anlamı", "Denetim sıklığı"],
      satirlar: [
        ["AA, A ve B", "Az sayıda veya düşük önemde uygunsuzluk", "12 ayda bir"],
        ["C ve D", "Daha fazla veya daha önemli uygunsuzluk", "6 ayda bir"],
        ["Derecenin yanında + işareti", "Denetim habersiz yapılmıştır", "Dereceye göre"],
        ["Belge verilmez", "Kritik uygunsuzluk veya temel bir şartta majör uygunsuzluk", "Eksikler giderildikten sonra yeni denetim"],
      ],
    },
    sss: [
      { soru: "BRCGS belgesi nedir?", cevap: "BRCGS, gıda, ambalaj, depolama ve benzeri alanlarda ürün güvenliği standartları yayımlayan uluslararası bir programdır. BRCGS belgesi, işletmenin ilgili standarda göre bağımsız bir kuruluş tarafından denetlendiğini ve şartları karşıladığını gösterir." },
      { soru: "BRC ile BRCGS aynı mı?", cevap: "Evet. BRC, programın eski adıdır ve piyasada hâlâ kullanılır. Güncel adı BRCGS'dir." },
      { soru: "BRCGS habersiz denetim zorunlu mu?", cevap: "Issue 9'a göre her tesiste üç yıllık dönemde en az bir denetim habersiz yapılır. İşletme tüm denetimlerinin habersiz yapılmasını da seçebilir." },
      { soru: "BRCGS ile ISO 22000 arasındaki fark nedir?", cevap: "ISO 22000 gıda zincirindeki her kuruluşa uygulanabilen bir yönetim sistemi standardıdır. BRCGS Food Safety ise üretim tesisine yönelik ayrıntılı saha ve ürün kontrolü şartları içerir, sonucu dereceyle ifade eder. BRCGS, GFSI tarafından tanınan programlar arasındadır; tek başına ISO 22000 bu kapsamda değildir." },
      { soru: "BRCGS Issue 10 ne zaman yayımlanacak?", cevap: "Aralık 2026 itibarıyla kesinleşmiş bir yayım tarihi bulunmuyor. Revizyon çalışması sürüyor. Yeni sürüm duyurulana ve geçiş süresi başlayana kadar denetimler Issue 9'a göre yapılır." },
    ],
  },
  {
    slug: "ifs-food-danismanligi",
    grup: "Gıda",
    kisaAd: "IFS Food",
    kartAciklama: "IFS Food sürüm 8: puanlama, KO şartları ve ürün ile proses değerlendirmesine hazırlık.",
    kod: "IFS Food",
    ikon: "gida",
    baslik: "IFS Food Danışmanlığı",
    seoTitle: "IFS Food Danışmanlığı: Sürüm 8 Belgesi, Puanlama ve KO Şartları",
    seoAciklama:
      "IFS Food belgesi nasıl alınır? Sürüm 8 şartları, %75 ve %95 puan sınırları, KO maddeleri, habersiz denetim ve BRCGS ile farkları için danışmanlık.",
    kisaAciklama:
      "IFS Food sürüm 8 denetimine hazırlık, KO şartlarının kontrolü, ürün ve proses değerlendirmesi ile deneme denetimi için uzman danışmanlık.",
    alternatifAdlar: ["IFS belgesi", "IFS danışmanlığı", "International Featured Standards", "IFS Food sertifikası"],
    hedefKitle: ["Almanya ve Fransa'ya ihracat yapan gıda üreticileri", "Perakende zincirlerinin özel marka üreticileri", "Et, süt ve hazır gıda üreticileri", "Meyve sebze işleyen tesisler"],
    giris:
      "IFS Food belgesi, gıda işleyen bir tesisin güvenli, yasal şartlara ve müşteri isteklerine uygun ürün üretebildiğini gösteren uluslararası bir belgedir. Özellikle Almanya, Fransa ve diğer Avrupa ülkelerindeki perakende zincirlerinin tedarikçilerinden istenir.\n\n" +
      "Güncel sürüm IFS Food 8'dir. Denetim her yıl yapılır ve en az üç denetimden biri habersiz olur. Denetçi yalnızca dokümanlara değil, üretim hattındaki ürüne ve prosese de bakar; seçilen ürünler üzerinden spesifikasyon, izlenebilirlik ve kontrol kayıtları takip edilir.\n\n" +
      "Sonuç puanla belirlenir. KO olarak adlandırılan kritik şartlardan birinin karşılanmaması belgeyi engeller. DVN Cert çalışmalarında önce KO şartları kontrol edilir, ardından puan kaybına yol açacak eksikler önceliklendirilir ve ekip saha görüşmelerine hazırlanır.",
    faydalar: [
      "KO şartlarının denetimden önce tek tek doğrulanması",
      "Puanı düşüren eksiklerin önceliklendirilmesi",
      "Müşteri spesifikasyonları ile üretim kayıtlarının uyumu",
      "Habersiz denetime hazır günlük kontrol düzeni",
      "Ürün üzerinden izlenebilirlik testlerinin yapılması",
      "ISO 22000 veya BRCGS dokümanlarının ortak kullanılması",
    ],
    surec: [
      { baslik: "Fark Analizi", aciklama: "Tesis ve kayıtlar IFS Food 8 kontrol listesine göre incelenir." },
      { baslik: "KO ve Risk Kontrolü", aciklama: "KO şartları, HACCP planı, alerjen ve gıda savunması konuları tamamlanır." },
      { baslik: "Ürün ve Proses Uygulaması", aciklama: "Seçilen ürünlerde spesifikasyon, üretim ve izlenebilirlik kayıtları doğrulanır." },
      { baslik: "Deneme Denetimi", aciklama: "Puanlamalı iç denetim yapılır, düzeltici faaliyetler tamamlanır." },
    ],
    karsilastirma: {
      baslik: "IFS Food denetiminde puanlar nasıl değerlendirilir?",
      sutunlar: ["Sonuç", "Düzey", "Belge"],
      satirlar: [
        ["%95 ve üzeri", "Üst düzey (Higher Level)", "12 ay geçerli"],
        ["%75 ve üzeri, %95'in altı", "Temel düzey (Foundation Level)", "12 ay geçerli"],
        ["%75'in altı", "Başarısız", "Belge verilmez, yeni denetim gerekir"],
        ["Bir KO şartının karşılanmaması", "Başarısız", "Belge verilmez"],
      ],
    },
    sss: [
      { soru: "IFS Food belgesi nedir?", cevap: "IFS Food, gıda işleyen tesislerin ürünlerini ve üretim proseslerini değerlendiren uluslararası bir standarttır. Denetimi, yetkilendirilmiş belgelendirme kuruluşlarının denetçileri yapar ve sonuç puanla ifade edilir." },
      { soru: "IFS KO maddesi nedir?", cevap: "KO, karşılanmadığında belge verilmesini engelleyen kritik şarttır. IFS Food 8'de on KO şartı vardır. İzlenebilirlik, kritik kontrol noktalarının izlenmesi ve düzeltici faaliyetler bu gruba örnektir." },
      { soru: "IFS mi BRCGS mi alınmalı?", cevap: "Karar müşterinin isteğine göre verilir. Alman ve Fransız perakendeciler çoğunlukla IFS'yi, Birleşik Krallık perakendecileri ise BRCGS'yi tercih eder. İki standart da GFSI tarafından tanınan programlar arasındadır ve birçok alıcı ikisini de kabul eder." },
      { soru: "IFS Food belgesi kaç yıl geçerlidir?", cevap: "IFS Food belgesi 12 ay geçerlidir ve her yıl yenileme denetimi yapılır. En az üç denetimden biri habersiz gerçekleştirilir." },
      { soru: "IFS Food 9 yayımlandı mı?", cevap: "Aralık 2026 itibarıyla duyurulmuş bir sürüm 9 bulunmuyor. Güncel sürüm IFS Food 8'dir ve yorum kuralları IFS'nin yayımladığı doktrin belgesiyle güncellenir." },
    ],
  },
  {
    slug: "globalgap-danismanligi",
    grup: "Gıda",
    kisaAd: "GLOBALG.A.P.",
    kartAciklama: "Meyve, sebze ve diğer tarım ürünlerinde IFA v6 hazırlığı, bireysel ve grup belgesi.",
    kod: "GLOBALG.A.P.",
    ikon: "cevre",
    baslik: "GLOBALG.A.P. Danışmanlığı",
    seoTitle: "GLOBALG.A.P. Belgesi: IFA v6 Smart, GFS ve Üretici Grubu",
    seoAciklama:
      "GLOBALG.A.P. belgesi nasıl alınır? IFA v6 Smart ve GFS farkı, üretici grubu belgesi, ilaç ve gübre kayıtları, denetim ve bir yıllık geçerlilik için danışmanlık.",
    kisaAciklama:
      "Tarımsal üretimde GLOBALG.A.P. IFA v6 şartlarının uygulanması, bahçe ve tarla kayıtlarının düzenlenmesi ve üretici gruplarının denetime hazırlanması için uzman danışmanlık.",
    alternatifAdlar: ["GlobalGAP belgesi", "GlobalGAP danışmanlığı", "IFA belgesi", "Entegre Çiftlik Güvencesi"],
    hedefKitle: ["Yaş meyve sebze üreticileri", "Üretici birlikleri ve kooperatifler", "Sözleşmeli üretim yaptıran ihracatçılar", "Süs bitkisi ve su ürünleri üreticileri"],
    giris:
      "GLOBALG.A.P. belgesi, tarımsal üretimin gıda güvenliği, çevre, izlenebilirlik ve çalışan sağlığı şartlarına uygun yapıldığını gösterir. Avrupa'daki perakende zincirleri, yaş meyve sebze aldıkları üreticilerden bu belgeyi ister. Belge bir yıl geçerlidir ve denetim her yıl yenilenir.\n\n" +
      "Programın temel standardı Entegre Çiftlik Güvencesi'dir (IFA). Sürüm 6'nın Smart ve GFS olmak üzere iki seçeneği vardır; GFS seçeneği, alıcısı GFSI tarafından tanınan bir belge isteyen üreticiler içindir. Smart seçeneğinin 6.1 sürümü 1 Eylül 2026'da yayımlandı, geçiş tarihleri program sahibi tarafından ayrıca duyurulacak.\n\n" +
      "Belge tek bir üretici adına veya üretici grubu olarak alınabilir. Grup belgesinde ortak bir kalite yönetim sistemi ve üyeler için iç denetimler gerekir. DVN Cert, risk değerlendirmelerini, ilaçlama ve gübreleme kayıtlarını, hasat hijyenini ve grup sistemini saha koşullarına uygun biçimde kurar.",
    faydalar: [
      "Alıcının istediği seçeneğin (Smart veya GFS) doğru belirlenmesi",
      "Bitki koruma ve gübre kayıtlarının düzenli tutulması",
      "Parselden sevkiyata izlenebilirlik",
      "Üretici grupları için çalışan bir iç denetim sistemi",
      "Su, atık ve biyoçeşitlilik konularında uygulanabilir planlar",
      "Mevsimlik çalışanlar için sade hijyen ve güvenlik eğitimi",
    ],
    surec: [
      { baslik: "Kapsam Belirleme", aciklama: "Ürünler, parseller, hasat sonrası işlemler ve bireysel ya da grup seçeneği belirlenir." },
      { baslik: "Risk Değerlendirmesi", aciklama: "Arazi, su, hijyen, ilaç ve çalışan güvenliği riskleri incelenir." },
      { baslik: "Kayıt ve Uygulama", aciklama: "Üretim kayıtları, depolar, tesisler ve eğitimler şartlara uygun hâle getirilir." },
      { baslik: "Öz Değerlendirme", aciklama: "Kontrol listesiyle öz değerlendirme veya grup iç denetimi yapılır, eksikler giderilir." },
    ],
    karsilastirma: {
      baslik: "Bireysel belge ile üretici grubu belgesi arasındaki fark nedir?",
      sutunlar: ["Konu", "Bireysel üretici", "Üretici grubu"],
      satirlar: [
        ["Belge sahibi", "Üreticinin kendisi", "Grubun tüzel kişiliği"],
        ["Yönetim sistemi", "Üretici kayıtları ve öz değerlendirme", "Merkezî kalite yönetim sistemi"],
        ["İç kontrol", "Yıllık öz değerlendirme", "Üyelere iç denetim ve sisteme iç tetkik"],
        ["Kimler için uygun?", "Tek işletmeyle ihracat yapanlar", "Kooperatifler ve sözleşmeli üretim yaptıranlar"],
      ],
    },
    sss: [
      { soru: "GLOBALG.A.P. belgesi nedir?", cevap: "GLOBALG.A.P. belgesi, tarımsal üretimin iyi tarım uygulamalarına uygun yapıldığını gösteren uluslararası bir belgedir. Gıda güvenliği, izlenebilirlik, çevre ve çalışan sağlığı konularını kapsar." },
      { soru: "İyi Tarım Uygulamaları belgesi ile aynı mı?", cevap: "Hayır. İyi Tarım Uygulamaları (İTU), Türkiye'de Tarım ve Orman Bakanlığı mevzuatına göre yürütülür. GLOBALG.A.P. ise uluslararası alıcıların kabul ettiği özel bir programdır. Kayıt ve uygulamaların önemli bir bölümü ortaktır." },
      { soru: "IFA v6 Smart ile GFS arasındaki fark nedir?", cevap: "İki seçenek de aynı temel konuları kapsar. GFS, GFSI tarafından tanınan bir belge isteyen alıcılar için hazırlanmıştır. Böyle bir istek yoksa üreticiler genellikle Smart seçeneğini kullanır." },
      { soru: "GLOBALG.A.P. belgesi kaç yıl geçerlidir?", cevap: "Belge bir yıl geçerlidir. Uygunluk, onaylı bir belgelendirme kuruluşu tarafından her yıl denetlenir." },
      { soru: "Paketleme tesisi için de GLOBALG.A.P. gerekir mi?", cevap: "Hasat sonrası işlemler üreticinin kapsamındaysa denetime dahil edilir. Ayrı bir paketleme tesisi BRCGS veya IFS belgesine sahipse bu belgeler program kuralları çerçevesinde kabul edilebilir." },
    ],
  },
  {
    slug: "helal-belgesi-danismanligi",
    grup: "Gıda",
    kisaAd: "Helal Belgesi",
    kartAciklama: "OIC/SMIIC standartlarına göre helal üretim, HAK akreditasyonu ve ihracat şartları.",
    kod: "Helal",
    ikon: "uyum",
    baslik: "Helal Belgesi Danışmanlığı",
    seoTitle: "Helal Belgesi Danışmanlığı: OIC/SMIIC ve HAK Akreditasyonu",
    seoAciklama:
      "Helal belgesi nasıl alınır, zorunlu mu? OIC/SMIIC 1 şartları, HAK akreditasyonu, ihracat ülkesi kuralları, hammadde ve çapraz bulaşma kontrolü için danışmanlık.",
    kisaAciklama:
      "Gıda, kozmetik ve hizmet işletmelerinde helal üretim şartlarının kurulması, hammadde ve proses incelemesi ile helal belgelendirme denetimine hazırlık için uzman danışmanlık.",
    alternatifAdlar: ["Helal sertifikası", "Helal gıda belgesi", "OIC/SMIIC 1 danışmanlığı", "Helal belgelendirme danışmanlığı"],
    hedefKitle: ["Körfez ve Güneydoğu Asya'ya ihracat yapan üreticiler", "Et, süt ve hazır gıda üreticileri", "Kozmetik ve gıda katkısı üreticileri", "Otel ve yemek hizmeti işletmeleri"],
    giris:
      "Helal belgesi, bir ürünün veya hizmetin hammaddeden sevkiyata kadar helal şartlarına uygun olduğunu gösterir. Türkiye'de belge almak gönüllüdür; ancak iç piyasaya sunulan ürünler için helal belgesi düzenleyen kuruluşların Helal Akreditasyon Kurumu (HAK) tarafından akredite edilmiş olması [zorunludur](https://www.hak.gov.tr/haberler/haktan-ozel-sektore-helal-akreditasyon-zorunlulugu-bilgilendirmesi).\n\n" +
      "Helal gıdada temel kaynak, İslam Ülkeleri Standartlar ve Metroloji Enstitüsü'nün OIC/SMIIC 1 standardıdır. Kozmetik, turizm ve lojistik gibi alanlar için ayrı OIC/SMIIC standartları bulunur. İhracatta ise hedef ülkenin tanıdığı standart ve belgelendirme kuruluşu esas alınır; belge seçimi bu nedenle pazara göre yapılmalıdır.\n\n" +
      "DVN Cert; hammadde ve katkıların kaynağını inceler, helal kritik kontrol noktalarını belirler, temizlik ve çapraz bulaşma önlemlerini kurar, belge ve kayıtları denetime hazırlar. Çalışma, [ISO 22000](/hizmetler/iso-22000-danismanligi) veya HACCP sistemi üzerine eklenerek yürütülebilir.",
    faydalar: [
      "Hedef ülkenin kabul ettiği standart ve belgenin belirlenmesi",
      "Şüpheli hammadde ve katkıların denetimden önce ayıklanması",
      "Çapraz bulaşmaya karşı temizlik ve ayırma planı",
      "Tedarikçi belgelerinin düzenli takibi",
      "Gıda güvenliği sistemiyle ortak dokümantasyon",
      "Helal sorumlusu ve üretim ekibi için eğitim",
    ],
    surec: [
      { baslik: "Pazar ve Kapsam", aciklama: "Hedef ülkeler, ürünler ve uygulanacak standart belirlenir." },
      { baslik: "Hammadde İncelemesi", aciklama: "İçerik, katkı, enzim, aroma ve ambalajların kaynağı ile belgeleri kontrol edilir." },
      { baslik: "Proses Uygulaması", aciklama: "Helal kritik noktalar, temizlik, depolama ve ayırma kuralları uygulanır." },
      { baslik: "Denetime Hazırlık", aciklama: "Eğitim ve iç denetim yapılır, başvuru belgeleri tamamlanır." },
    ],
    karsilastirma: {
      baslik: "Helal belgesinde iç piyasa ile ihracat arasındaki fark nedir?",
      sutunlar: ["Konu", "Türkiye iç piyasası", "İhracat"],
      satirlar: [
        ["Belge zorunluluğu", "Gönüllü", "Hedef ülke veya alıcı isteyebilir"],
        ["Belge veren kuruluş", "HAK akreditasyonu zorunlu (ya da HAK'ın taraf olduğu tanıma anlaşması)", "Hedef ülkenin tanıdığı kuruluş"],
        ["Standart", "OIC/SMIIC standartları", "Hedef ülkenin kabul ettiği standart"],
        ["Aynı ürün iç piyasaya da sunulursa", "HAK akreditasyonu şartı uygulanır", "İhracat muafiyeti kullanılamaz"],
      ],
    },
    sss: [
      { soru: "Helal belgesi zorunlu mu?", cevap: "Türkiye'de ürün veya hizmetin helal belgesi alması gönüllüdür. İhracatta ise hedef ülke veya alıcı bu belgeyi şart koşabilir. İç piyasa için helal belgesi düzenleyen kuruluşların HAK akreditasyonu alması 4 Haziran 2023'ten beri zorunludur." },
      { soru: "Helal belgesi nasıl alınır?", cevap: "Hedef pazar ve standart belirlenir, hammaddeler ile üretim prosesi incelenir, helal şartları uygulanır ve kayıt altına alınır. Ardından yetkili bir helal belgelendirme kuruluşuna başvurulur ve saha denetimi yapılır." },
      { soru: "OIC/SMIIC 1 nedir?", cevap: "OIC/SMIIC 1, helal gıdanın genel şartlarını tanımlayan standarttır. İslam Ülkeleri Standartlar ve Metroloji Enstitüsü (SMIIC) tarafından yayımlanır; hammadde, kesim, üretim, temizlik, depolama ve etiketleme konularını kapsar." },
      { soru: "Kozmetik ürün için helal belgesi alınabilir mi?", cevap: "Evet. Kozmetik ürünler için ayrı OIC/SMIIC standardı bulunur. Hayvansal kaynaklı bileşenler, alkol içeriği ve üretim hattındaki bulaşma riski özellikle incelenir." },
      { soru: "Helal belgesi her ülkede geçerli mi?", cevap: "Hayır. Ülkeler farklı standartları ve belgelendirme kuruluşlarını tanıyabilir. Belgeye başvurmadan önce hedef ülkenin güncel listesi ve ithalatçının isteği kontrol edilmelidir." },
    ],
  },

  // ---------- SOSYAL UYGUNLUK ----------
  {
    slug: "smeta-sedex-danismanligi",
    grup: "Sosyal uygunluk",
    kisaAd: "SMETA (Sedex)",
    kartAciklama: "2 ve 4 sütunlu SMETA denetimine hazırlık, düzeltici faaliyet planı ve Sedex platformu.",
    kod: "SMETA",
    ikon: "denetim",
    baslik: "SMETA (Sedex) Danışmanlığı",
    seoTitle: "SMETA Denetimi: Sedex Üyeliği, 2 ve 4 Sütunlu Denetim",
    seoAciklama:
      "SMETA denetimi nedir, Sedex belgesi var mı? 2 ve 4 sütunlu denetim farkı, SMETA 7, istenen kayıtlar, düzeltici faaliyet planı ve hazırlık danışmanlığı.",
    kisaAciklama:
      "SMETA sosyal uygunluk denetimine hazırlık, çalışma saatleri ve ücret kayıtlarının düzenlenmesi, iş sağlığı güvenliği ve düzeltici faaliyet planı için uzman danışmanlık.",
    alternatifAdlar: ["Sedex belgesi", "Sedex danışmanlığı", "SMETA danışmanlığı", "Sosyal uygunluk denetimi"],
    hedefKitle: ["Avrupa markalarına üretim yapan fabrikalar", "Tekstil ve hazır giyim üreticileri", "Gıda ve ev ürünleri üreticileri", "Müşterisi Sedex kaydı isteyen tedarikçiler"],
    giris:
      "SMETA, bir iş yerindeki çalışma koşullarını, iş sağlığı ve güvenliğini, çevre performansını ve iş etiğini inceleyen sosyal uygunluk denetimidir. Yöntemin sahibi Sedex'tir. SMETA bir belge değildir; denetim sonunda rapor ve düzeltici faaliyet planı hazırlanır ve bunlar müşterilerle Sedex platformunda paylaşılır.\n\n" +
      "Denetim iki kapsamda yapılabilir. İki sütunlu denetim çalışma koşulları ile iş sağlığı ve güvenliğini, dört sütunlu denetim bunlara ek olarak çevre ve iş etiğini kapsar. Hangi kapsamın gerektiğini müşteri belirler. Güncel yöntem SMETA 7'dir ve işletmenin kurallarını sürekli uygulayıp uygulamadığını gösteren yönetim sistemi değerlendirmesini de içerir.\n\n" +
      "DVN Cert; bordro, puantaj ve fazla mesai kayıtlarını, yaş kontrolünü, acil durum düzenini ve alt yüklenici yönetimini denetim öncesinde inceler. Amaç kayıtları denetim için düzeltmek değil, eksik uygulamayı gerçekten gidermektir.",
    faydalar: [
      "Müşterinin istediği denetim kapsamının netleşmesi",
      "Çalışma süresi ve ücret uygulamalarındaki eksiklerin önceden görülmesi",
      "Yangın, acil durum ve makine güvenliği eksiklerinin giderilmesi",
      "Çalışan görüşmelerine açık ve güvenli bir ortam",
      "Uygulanabilir bir düzeltici faaliyet planı",
      "Birden fazla müşteriyle paylaşılabilen tek denetim raporu",
    ],
    surec: [
      { baslik: "Kapsam ve Üyelik", aciklama: "İstenen denetim kapsamı, Sedex kaydı ve öz değerlendirme anketi gözden geçirilir." },
      { baslik: "Ön İnceleme", aciklama: "Kayıtlar, saha koşulları ve uygulamalar yerel mevzuat ile SMETA ölçütlerine göre incelenir." },
      { baslik: "İyileştirme", aciklama: "Eksikler sorumlu ve tarihle planlanır, politikalar ve eğitimler uygulanır." },
      { baslik: "Denetim Sonrası", aciklama: "Düzeltici faaliyet planı tamamlanır, kanıtlar platforma yüklenmek üzere hazırlanır." },
    ],
    karsilastirma: {
      baslik: "2 sütunlu ve 4 sütunlu SMETA arasındaki fark nedir?",
      sutunlar: ["Konu", "2 sütunlu", "4 sütunlu"],
      satirlar: [
        ["Çalışma standartları", "Var", "Var"],
        ["İş sağlığı ve güvenliği", "Var", "Var"],
        ["Çevre", "Yok", "Var"],
        ["İş etiği", "Yok", "Var"],
        ["Ne zaman seçilir?", "Müşteri yalnızca temel kapsamı istiyorsa", "Müşteri çevre ve etik konularını da istiyorsa"],
      ],
    },
    sss: [
      { soru: "Sedex belgesi var mı?", cevap: "Hayır. Sedex bir üyelik ve veri paylaşım platformudur, SMETA ise platformun denetim yöntemidir. Denetim sonunda belge yerine rapor ve düzeltici faaliyet planı düzenlenir." },
      { soru: "SMETA denetimini kim yapar?", cevap: "SMETA denetimini yalnızca Sedex'in onayladığı bağımsız denetim firmaları yapabilir. Danışmanlık, işletmenin bu denetime hazırlanmasını kapsar." },
      { soru: "SMETA denetiminde hangi kayıtlar istenir?", cevap: "Bordrolar, puantaj ve fazla mesai kayıtları, iş sözleşmeleri, yaş kontrolüne ilişkin belgeler, iş sağlığı ve güvenliği kayıtları, izinler ve ruhsatlar, eğitim ve kaza kayıtları istenir. Denetçi ayrıca çalışanlarla görüşür." },
      { soru: "SMETA ile BSCI arasındaki fark nedir?", cevap: "SMETA, Sedex'in yöntemidir ve puan veya derece vermeden bulguları raporlar. BSCI, amfori üyelerinin kullandığı programdır ve sonucu A'dan E'ye dereceyle gösterir. Hangisinin gerektiğini müşteri belirler." },
      { soru: "SMETA'dan kalınır mı?", cevap: "SMETA geçti veya kaldı sonucu vermez. Bulgular önem derecesine göre raporlanır ve düzeltici faaliyet istenir. Raporun yeterli olup olmadığına müşteri kendi kurallarına göre karar verir." },
    ],
  },
  {
    slug: "bsci-danismanligi",
    grup: "Sosyal uygunluk",
    kisaAd: "BSCI (amfori)",
    kartAciklama: "amfori BSCI denetimine hazırlık, 13 performans alanı ve A'dan E'ye dereceler.",
    kod: "amfori BSCI",
    ikon: "denetim",
    baslik: "BSCI Danışmanlığı",
    seoTitle: "BSCI Belgesi ve Denetimi: amfori BSCI Dereceleri ve Hazırlık",
    seoAciklama:
      "BSCI belgesi nedir, nasıl alınır? amfori BSCI denetiminde 13 performans alanı, A-E dereceleri, takip denetimi, üye müşteri şartı ve hazırlık danışmanlığı.",
    kisaAciklama:
      "amfori BSCI sosyal uygunluk denetimine hazırlık, 13 performans alanında ön inceleme, düzeltici faaliyetler ve takip denetimi için uzman danışmanlık.",
    alternatifAdlar: ["BSCI belgesi", "amfori BSCI danışmanlığı", "BSCI denetimi", "Business Social Compliance Initiative"],
    hedefKitle: ["Avrupa perakendecilerine üretim yapan fabrikalar", "Hazır giyim ve ev tekstili üreticileri", "Oyuncak, ayakkabı ve mobilya üreticileri", "amfori üyesi müşterisi olan tedarikçiler"],
    giris:
      "BSCI, amfori üyesi firmaların tedarikçilerindeki çalışma koşullarını değerlendirdiği sosyal uygunluk programıdır. Piyasada BSCI belgesi denilse de program bir belgelendirme değildir; denetim sonunda A'dan E'ye derece içeren bir rapor hazırlanır.\n\n" +
      "Denetim, amfori BSCI Davranış Kuralları'na dayanan 13 performans alanını ve 81 soruyu kapsar. Sosyal yönetim sistemi, çalışan katılımı, ücret, çalışma süresi, iş sağlığı ve güvenliği, çocuk işçiliğin önlenmesi, çevre ve etik iş davranışı bu alanlar arasındadır. Sürece girmek için genellikle amfori üyesi bir müşterinin tedarikçisi olmak ve platforma davet edilmek gerekir.\n\n" +
      "DVN Cert denetim sorularına göre ön inceleme yapar, dereceyi düşüren konuları önceliklendirir, kayıt ve uygulamaların birbiriyle tutarlı olmasını sağlar. C, D veya E derecesi alan işletmelerde takip denetimi için iyileştirme planı hazırlanır.",
    faydalar: [
      "13 performans alanında gerçekçi bir ön değerlendirme",
      "Dereceyi düşüren konuların önceliklendirilmesi",
      "Çalışan temsilcisi ve şikâyet mekanizmasının kurulması",
      "Ücret ve çalışma süresi kayıtlarının tutarlı olması",
      "Takip denetimi için kanıta dayalı iyileştirme planı",
      "SMETA hazırlığıyla ortak kullanılabilen dokümanlar",
    ],
    surec: [
      { baslik: "Müşteri ve Platform", aciklama: "amfori üyesi müşterinin isteği, platform kaydı ve denetim türü netleştirilir." },
      { baslik: "Ön İnceleme", aciklama: "13 performans alanı, kayıtlar ve saha koşulları üzerinden değerlendirilir." },
      { baslik: "İyileştirme", aciklama: "Eksikler giderilir, sorumlular ve çalışan temsilcileri eğitilir." },
      { baslik: "Denetim ve Takip", aciklama: "Denetime hazırlık tamamlanır, gerekiyorsa takip denetimi için kanıtlar toplanır." },
    ],
    karsilastirma: {
      baslik: "BSCI dereceleri ne anlama gelir?",
      sutunlar: ["Derece", "Sonraki adım"],
      satirlar: [
        ["A ve B", "En geç iki yıl içinde yeni tam denetim"],
        ["C, D ve E", "Tam denetimden sonra 2 ile 12 ay arasında takip denetimi; amfori 2-3 ay içinde yapılmasını önerir"],
      ],
    },
    sss: [
      { soru: "BSCI belgesi nasıl alınır?", cevap: "BSCI belgelendirme değil, denetim programıdır. amfori üyesi müşteri tedarikçiyi platforma ekler, bağımsız denetim firması denetimi yapar ve sonuç A ile E arasında bir dereceyle raporlanır." },
      { soru: "BSCI denetimi kaç yılda bir yapılır?", cevap: "A veya B derecesinde en geç iki yıl içinde yeni tam denetim yapılır. C, D veya E derecesinde tam denetimden sonra 2 ile 12 ay arasında takip denetimi gerekir." },
      { soru: "BSCI denetimini müşteri olmadan yaptırabilir miyim?", cevap: "BSCI denetimi amfori üyelerinin tedarik zinciri için yürütülür. Bu nedenle genellikle amfori üyesi bir müşteriyle bağlantı gerekir. Böyle bir müşteriniz yoksa Sedex üzerinden SMETA denetimi değerlendirilebilir." },
      { soru: "SMETA raporu BSCI yerine geçer mi?", cevap: "Programlar birbirinin yerine otomatik olarak geçmez. amfori üyesi müşteri BSCI denetimi istiyorsa SMETA raporu yeterli olmayabilir. Kararı müşteri verir." },
      { soru: "BSCI'da en sık hangi konular incelenir?", cevap: "Çalışma süresi, fazla mesai ücreti, sosyal güvenlik kayıtları, yangın ve acil durum hazırlığı, makine koruyucuları, çalışan temsilciliği ve şikâyet mekanizması denetimin temel konuları arasındadır." },
    ],
  },

  // ---------- ORMAN ÜRÜNLERİ ----------
  {
    slug: "fsc-belgesi-danismanligi",
    grup: "Orman ürünleri",
    kisaAd: "FSC",
    kartAciklama: "Kâğıt, ambalaj, mobilya ve ahşap ürünlerde FSC gözetim zinciri (CoC) hazırlığı.",
    kod: "FSC CoC",
    ikon: "cevre",
    baslik: "FSC Belgesi Danışmanlığı",
    seoTitle: "FSC Belgesi Danışmanlığı: Gözetim Zinciri (CoC) ve Etiketler",
    seoAciklama:
      "FSC belgesi nasıl alınır? Gözetim zinciri (CoC) standardı FSC-STD-40-004, FSC 100%, Mix ve Recycled etiketleri, kredi sistemi ve denetim hazırlığı.",
    kisaAciklama:
      "Kâğıt, ambalaj, matbaa, mobilya ve ahşap ürün işletmelerinde FSC gözetim zinciri sisteminin kurulması, malzeme takibi ve etiket kullanımı için uzman danışmanlık.",
    alternatifAdlar: ["FSC CoC belgesi", "FSC danışmanlığı", "FSC sertifikası", "Forest Stewardship Council gözetim zinciri"],
    hedefKitle: ["Matbaa ve ambalaj üreticileri", "Mobilya ve ahşap ürün üreticileri", "Kâğıt ve karton toptancıları", "Etiket ve karton kutu üreticileri"],
    giris:
      "FSC gözetim zinciri belgesi, bir ürünün içindeki ahşap veya kâğıt esaslı malzemenin sorumlu yönetilen ormanlardan ya da geri dönüştürülmüş kaynaklardan geldiğinin üretim boyunca takip edildiğini gösterir. Ürününü FSC beyanıyla satmak veya etiketlemek isteyen ve malzemenin mülkiyetini alan işletmeler bu belgeye ihtiyaç duyar.\n\n" +
      "Gözetim zincirinin temel standardı FSC-STD-40-004'tür ve güncel sürümü V3-1'dir. V4-0 sürümü için revizyon sürüyor; yayım ve yürürlük tarihleri kesinleşmediği için hazırlık mevcut sürüme göre yapılır.\n\n" +
      "Zincirde tek bir belgesiz halka bile FSC beyanını keser. Bu nedenle tedarikçi belgeleri, fatura beyanları, stok ve üretim kayıtları birbirini doğrulamalıdır. DVN Cert ürün gruplarını belirler, uygun takip yöntemini seçer, kütle dengesi ve etiket onay süreçlerini kurar.",
    faydalar: [
      "FSC beyanı isteyen müşterilere satış yapabilme",
      "Ürün grubuna uygun takip yönteminin seçilmesi",
      "Fatura ve irsaliyelerde doğru beyan kullanımı",
      "Stok ve üretim miktarlarının doğrulanabilir olması",
      "Logo ve etiketin kurallara uygun kullanılması",
      "Küçük işletmeler için grup belgesi seçeneğinin değerlendirilmesi",
    ],
    surec: [
      { baslik: "Kapsam ve Ürün Grubu", aciklama: "FSC beyanıyla satılacak ürünler, tesisler ve fason işler belirlenir." },
      { baslik: "Takip Yöntemi", aciklama: "Transfer, yüzde veya kredi yönteminden uygun olanı seçilir." },
      { baslik: "Sistem ve Eğitim", aciklama: "Satın alma, stok, üretim, satış ve etiket prosedürleri kurulur, sorumlular eğitilir." },
      { baslik: "Denetime Hazırlık", aciklama: "Deneme takibi ve miktar mutabakatı yapılır, belgelendirme denetimine hazırlanılır." },
    ],
    karsilastirma: {
      baslik: "FSC etiketleri arasındaki fark nedir?",
      sutunlar: ["Etiket", "Anlamı", "Örnek kullanım"],
      satirlar: [
        ["FSC 100%", "Malzemenin tamamı FSC belgeli ormanlardan gelir", "Masif ahşap ürünler"],
        ["FSC Mix", "FSC belgeli, geri dönüştürülmüş veya kontrollü kaynaklı malzemenin karışımıdır", "Karton kutu ve baskılı ürünler"],
        ["FSC Recycled", "Malzeme geri dönüştürülmüş kaynaklardan gelir", "Geri dönüştürülmüş kâğıt ve ambalaj"],
      ],
    },
    sss: [
      { soru: "FSC belgesi kimler için gerekir?", cevap: "Orman kaynaklı malzemenin mülkiyetini alan ve ürünü FSC beyanıyla satmak ya da etiketlemek isteyen üretici, işleyici ve tüccarlar için gerekir. Yalnızca alıcı ile satıcıyı buluşturan ve malzemeyi satın almayan aracılar için gerekmez." },
      { soru: "FSC belgeli kâğıt almak logo kullanmak için yeterli mi?", cevap: "Hayır. Ürüne FSC etiketi koyan işletmenin de gözetim zinciri belgesi olmalıdır. Belgeli kâğıt kullanan ancak belgesi olmayan bir matbaa kendi ürününe FSC etiketi uygulayamaz." },
      { soru: "FSC denetimi ne sıklıkla yapılır?", cevap: "Belgelendirme kuruluşu gözetim zinciri şartlarına uygunluğu yıllık denetimlerle değerlendirir. Denetimde ürün grupları, miktar kayıtları, faturalar ve logo kullanımı incelenir." },
      { soru: "Küçük işletmeler FSC belgesini nasıl alabilir?", cevap: "Belirli çalışan sayısı ve ciro sınırlarının altındaki işletmeler grup belgesine katılabilir. Ölçütler ülkeye göre değiştiği için başvurudan önce doğrulanmalıdır." },
      { soru: "FSC, AB ormansızlaşma tüzüğü (EUDR) için yeterli mi?", cevap: "Tek başına yeterli değildir. FSC belgesi risk değerlendirmesinde destekleyici bilgi sağlayabilir, ancak tüzükteki özen yükümlülüğünün yerine geçmez." },
    ],
  },

  // ---------- TEKSTİL ----------
  {
    slug: "gots-danismanligi",
    grup: "Tekstil",
    kisaAd: "GOTS",
    kartAciklama: "Organik tekstilde GOTS 8.0 geçişi, %70 ve %95 etiket sınıfları, kimyasal ve sosyal şartlar.",
    kod: "GOTS",
    ikon: "cevre",
    baslik: "GOTS Belgesi Danışmanlığı",
    seoTitle: "GOTS Belgesi: Organik Tekstil Şartları ve GOTS 8.0 Geçişi",
    seoAciklama:
      "GOTS belgesi nasıl alınır? 1 Mart 2027'de zorunlu olacak GOTS 8.0, %70 ve %95 organik lif oranları, kimyasal girdi onayı, sosyal şartlar ve hazırlık danışmanlığı.",
    kisaAciklama:
      "Organik tekstil üretiminde GOTS şartlarının kurulması, GOTS 8.0 geçişi, kimyasal envanteri, atık su, sosyal uygunluk ve izlenebilirlik için uzman danışmanlık.",
    alternatifAdlar: ["GOTS sertifikası", "GOTS danışmanlığı", "Global Organic Textile Standard", "Organik tekstil belgesi"],
    hedefKitle: ["İplik, örme ve dokuma işletmeleri", "Boyahane, baskı ve terbiye tesisleri", "Konfeksiyon üreticileri", "Organik ürün ihraç eden firmalar"],
    giris:
      "GOTS belgesi, organik liflerden üretilen tekstilin lif işlemeden bitmiş ürüne kadar çevresel, kimyasal ve sosyal şartlara uygun işlendiğini gösterir. Ürünün GOTS olarak satılabilmesi için zincirdeki işleme, üretim ve ilgili ticaret aşamalarının belgeli olması gerekir.\n\n" +
      "GOTS 8.0 Mart 2026'da yayımlandı ve 1 Mart 2027'den itibaren zorunlu. Bu tarihten sonra yapılan denetimlerin tamamı yeni sürüme göre yürütülecek; isteyen işletmeler daha önce geçebilir. Yeni sürüm; sera gazı yönetimi, ambalaj, ürün dayanıklılığı, tedarik zinciri özen yükümlülüğü ve aşırı sıcakta çalışan koruması konularında şartları genişletiyor.\n\n" +
      "DVN Cert; lif karışımlarını ve etiket sınıfını kontrol eder, boya ve kimyasal girdilerin GOTS onayını doğrular, atık su ve enerji kayıtlarını düzenler, sosyal şartlar için ön inceleme yapar. GOTS organik lif kadar üretim koşullarını da denetlediği için [OCS](/hizmetler/ocs-danismanligi) belgesinden daha kapsamlıdır.",
    faydalar: [
      "1 Mart 2027 öncesinde GOTS 8.0 fark analizi",
      "Doğru lif oranı ve etiket sınıfının belirlenmesi",
      "Onaysız kimyasal girdi riskinin azalması",
      "Organik ve konvansiyonel ürünlerin güvenle ayrılması",
      "Giren ve çıkan miktarların doğrulanabilir olması",
      "Sosyal ve çevresel şartların tek sistemde yönetilmesi",
    ],
    surec: [
      { baslik: "Ürün ve Zincir Analizi", aciklama: "Ürünler, lif karışımları, tedarikçiler ve fason işletmeler incelenir." },
      { baslik: "Kimyasal ve Çevre", aciklama: "Kimyasal envanteri, güvenlik bilgi formları, atık su ve enerji verileri düzenlenir." },
      { baslik: "Sosyal ve İzlenebilirlik", aciklama: "Çalışma koşulları, ayrı depolama, parti takibi ve miktar mutabakatı kurulur." },
      { baslik: "Denetime Hazırlık", aciklama: "İç denetim yapılır, etiket örnekleri ve denetim dosyası tamamlanır." },
    ],
    karsilastirma: {
      baslik: "GOTS etiket sınıfları nelerdir?",
      sutunlar: ["Etiket", "Belgeli organik lif oranı", "Kalan lifler"],
      satirlar: [
        ["Organik (Organic)", "En az %95", "Standardın izin verdiği ek lifler"],
        ["Organik malzemelerle üretilmiştir (Made with organic materials)", "En az %70", "Standardın izin verdiği ek lifler, belirlenen sınırlar içinde"],
        ["GOTS etiketi kullanılamaz", "%70'in altı", "OCS gibi içerik standartları değerlendirilebilir"],
      ],
    },
    sss: [
      { soru: "GOTS belgesi nedir?", cevap: "GOTS, organik liflerden üretilen tekstil için küresel bir işleme standardıdır. Organik lif oranını, kullanılan kimyasalları, atık suyu, çalışma koşullarını ve izlenebilirliği birlikte değerlendirir." },
      { soru: "GOTS 8.0 ne zaman zorunlu olacak?", cevap: "GOTS 8.0, 1 Mart 2027'de zorunlu oluyor. Bu tarihte ve sonrasında yapılan denetimler yeni sürüme göre yürütülür. Daha erken geçiş yapılabilir." },
      { soru: "GOTS için bütün tedarikçilerin belgeli olması gerekir mi?", cevap: "Evet. Ürünün GOTS belgeli olarak satılabilmesi için işleme ve üretim zincirindeki firmaların belgeli olması gerekir. Fason işletmeler de kapsama alınır; düşük riskli küçük fasoncular için uygulama kılavuzunda özel kurallar vardır." },
      { soru: "GOTS ile OEKO-TEX arasındaki fark nedir?", cevap: "OEKO-TEX STANDARD 100 ürünü zararlı maddeler açısından test eder ve organik lif şartı aramaz. GOTS ise organik lif oranını, üretim sürecini, çevresel ve sosyal şartları kapsar. İki belge farklı ihtiyaçlara yanıt verir ve birlikte bulunabilir." },
      { soru: "Transaction Certificate (TC) nedir?", cevap: "İşlem belgesi olarak da bilinen TC, belgeli bir ürünün sevkiyatını satıcıdan alıcıya doğrulayan belgedir. Zincirdeki miktarların ve organik beyanın takip edilmesini sağlar ve belgelendirme kuruluşu tarafından düzenlenir." },
    ],
  },
  {
    slug: "ocs-danismanligi",
    grup: "Tekstil",
    kisaAd: "OCS",
    kartAciklama: "Organik içerik beyanı: OCS 100 ve OCS Blended, izlenebilirlik ve miktar mutabakatı.",
    kod: "OCS",
    ikon: "cevre",
    baslik: "OCS Belgesi Danışmanlığı",
    seoTitle: "OCS Belgesi: OCS 100 ve Blended, Organik İçerik Standardı",
    seoAciklama:
      "OCS belgesi nedir, GOTS'tan farkı ne? Organic Content Standard'da %5 ve %95 oranları, OCS 100 ve Blended etiketleri, izlenebilirlik ve denetim hazırlığı.",
    kisaAciklama:
      "Üründeki organik lif oranını doğrulamak isteyen tekstil işletmeleri için OCS izlenebilirlik sistemi, miktar mutabakatı ve denetim hazırlığı danışmanlığı.",
    alternatifAdlar: ["Organic Content Standard", "OCS sertifikası", "OCS danışmanlığı", "Organik içerik standardı"],
    hedefKitle: ["Pamuk ipliği üreticileri", "Örme ve dokuma kumaş üreticileri", "Konfeksiyon üreticileri", "Organik karışımlı ürün satan markalar"],
    giris:
      "OCS belgesi, bir üründeki organik lifin miktarını ve kaynaktan bitmiş ürüne kadar izlenebilirliğini doğrular. Standardın sahibi Textile Exchange'dir. OCS yalnızca organik içeriğe bakar; boya, kimyasal, atık su veya çalışma koşullarına ilişkin GOTS benzeri şartlar içermez.\n\n" +
      "Bu nedenle OCS, organik lif oranı GOTS için yeterli olmayan karışımlarda veya müşterinin yalnızca içerik doğrulaması istediği ürünlerde kullanılır. İki etiket seçeneği vardır: yüksek organik oranlı ürünler için OCS 100 ve karışımlar için OCS Blended.\n\n" +
      "Textile Exchange'in yeni Materials Matter Standard'ı, geri dönüştürülmüş malzeme ve bazı hayvansal lif standartlarının yerini alırken OCS izlenebilirlik standardı olarak kullanılmaya devam ediyor. DVN Cert; satın alma, depolama, üretim ve sevkiyat kayıtlarını birbirine bağlar, organik partilerin karışmasını önleyen düzeni kurar.",
    faydalar: [
      "GOTS yerine OCS'nin yeterli olup olmadığının netleşmesi",
      "Organik lif oranının belgeyle kanıtlanması",
      "Organik partilerin depoda ve üretimde ayrılması",
      "Fire ve verim hesaplarının tutarlı olması",
      "İşlem belgesi başvurularında eksik bilgi riskinin azalması",
      "Etiket ve satış beyanlarının kurallara uygun olması",
    ],
    surec: [
      { baslik: "Ürün ve Oranlar", aciklama: "Ürün karışımları ve kullanılacak etiket seçeneği belirlenir." },
      { baslik: "Tedarikçi Belgeleri", aciklama: "Kapsam ve işlem belgeleri kontrol edilir, giriş kabul kuralları yazılır." },
      { baslik: "İzlenebilirlik", aciklama: "Parti takibi, ayrı depolama, fire ve miktar mutabakatı uygulanır." },
      { baslik: "Denetime Hazırlık", aciklama: "Seçilen partilerde geriye dönük takip testi yapılır ve eksikler giderilir." },
    ],
    karsilastirma: {
      baslik: "OCS ile GOTS arasındaki fark nedir?",
      sutunlar: ["Konu", "OCS", "GOTS"],
      satirlar: [
        ["En düşük organik lif oranı", "%5", "%70"],
        ["Yüksek oranlı etiket", "OCS 100: en az %95", "Organic: en az %95"],
        ["Karışım etiketi", "OCS Blended: %5 ile %95 arası", "Made with organic materials: en az %70"],
        ["Kimyasal ve atık su şartları", "Yok", "Var"],
        ["Sosyal şartlar", "Yok", "Var"],
      ],
    },
    sss: [
      { soru: "OCS belgesi nedir?", cevap: "OCS, bir üründeki organik lif içeriğinin miktarını ve izlenebilirliğini doğrulayan Textile Exchange standardıdır. Organik lifin çiftlikten bitmiş ürüne kadar takip edildiğini gösterir." },
      { soru: "OCS 100 ile OCS Blended farkı nedir?", cevap: "OCS 100, en az %95 organik malzeme içeren ürünlerde kullanılır. OCS Blended ise en az %5 organik malzeme içeren karışımlar içindir ve etikette organik oran belirtilir." },
      { soru: "OCS mi GOTS mu alınmalı?", cevap: "Müşteri üretim koşullarını, kimyasalları ve sosyal şartları da kapsayan bir belge istiyorsa GOTS gerekir. Yalnızca organik içerik doğrulanacaksa veya organik oran %70'in altındaysa OCS uygundur." },
      { soru: "OCS yürürlükten kalkıyor mu?", cevap: "Mevcut geçiş kurallarına göre hayır. GRS ve RCS yerini Materials Matter Standard'a bırakırken OCS izlenebilirlik standardı olarak kullanılmaya devam ediyor. Organik pamuk için aşamalı bir geçiş planlandığından duyurular takip edilmelidir." },
    ],
  },
  {
    slug: "grs-rcs-danismanligi",
    grup: "Tekstil",
    kisaAd: "GRS ve RCS",
    kartAciklama: "Geri dönüştürülmüş içerik: GRS ve RCS farkı, Materials Matter Standard geçişi.",
    kod: "GRS / RCS",
    ikon: "sureklilik",
    baslik: "GRS ve RCS Belgesi Danışmanlığı",
    seoTitle: "GRS Belgesi ve RCS: Oranlar ve Materials Matter Geçişi",
    seoAciklama:
      "GRS belgesi nasıl alınır, RCS'den farkı ne? %20 ve %50 geri dönüştürülmüş içerik sınırları ve 31 Aralık 2027'de zorunlu olacak Materials Matter Standard geçişi.",
    kisaAciklama:
      "Geri dönüştürülmüş iplik, kumaş, plastik ve hazır ürünlerde GRS ve RCS şartlarının kurulması ile Materials Matter Standard geçişinin planlanması için uzman danışmanlık.",
    alternatifAdlar: ["GRS sertifikası", "Global Recycled Standard", "RCS belgesi", "Recycled Claim Standard", "Geri dönüştürülmüş ürün belgesi"],
    hedefKitle: ["Geri dönüştürülmüş polyester ve pamuk işleyenler", "İplik, kumaş ve konfeksiyon üreticileri", "Geri dönüşüm tesisleri", "Plastik ambalaj üreticileri"],
    giris:
      "GRS belgesi, bir üründeki geri dönüştürülmüş malzemenin miktarını ve izlenebilirliğini doğrular; ayrıca üretimde sosyal, çevresel ve kimyasal şartlar arar. RCS ise yalnızca geri dönüştürülmüş içeriği ve izlenebilirliği kapsar. İki standardın da sahibi Textile Exchange'dir.\n\n" +
      "Bu belgelerde önemli bir değişiklik başlıyor. Textile Exchange'in [Materials Matter Standard'ı](https://textileexchange.org/materials-matter-standards-transition/) 31 Aralık 2026'da yürürlüğe giriyor ve 31 Aralık 2027'de zorunlu oluyor. Zorunluluk tarihinden sonra mevcut GRS ve RCS belgeleri yenilenmeyecek. Geçiş yılında işletmeler mevcut belgeyle devam edebilir veya erken geçebilir.\n\n" +
      "Yeni yapıda geri dönüşüm tesisi gibi ilk işleme aşamaları Materials Matter Standard'a göre, iplik, kumaş ve konfeksiyon gibi sonraki aşamalar ise izlenebilirlik standardı olan Content Claim Standard'a (CCS) göre değerlendirilecek. DVN Cert, zincirdeki yerinize göre hangi standardın geçerli olacağını belirler ve belge yenileme tarihinizle uyumlu bir geçiş planı hazırlar.",
    faydalar: [
      "Zincirdeki konumunuza göre doğru standardın belirlenmesi",
      "Belge yenileme tarihine uygun geçiş planı",
      "Geri dönüştürülmüş içerik oranının doğru hesaplanması",
      "Kaynak beyanı ve atık kayıtlarının eksiksiz olması",
      "Sosyal ve kimyasal şartlarda ön inceleme",
      "Etiket ve beyanlarda hatalı kullanım riskinin azalması",
    ],
    surec: [
      { baslik: "Konum ve İhtiyaç", aciklama: "İşletmenin zincirdeki yeri, müşterinin isteği ve mevcut belge süresi incelenir." },
      { baslik: "İçerik Hesabı", aciklama: "Geri dönüştürülmüş malzeme oranı, fire ve kaynak belgeleri doğrulanır." },
      { baslik: "Sistem Kurulumu", aciklama: "İzlenebilirlik, kimyasal, çevre ve sosyal şartlar uygulanır." },
      { baslik: "Denetim ve Geçiş", aciklama: "İç denetim yapılır, Materials Matter Standard veya CCS geçiş adımları takvime bağlanır." },
    ],
    karsilastirma: {
      baslik: "GRS ile RCS arasındaki fark nedir?",
      sutunlar: ["Konu", "GRS", "RCS"],
      satirlar: [
        ["En düşük geri dönüştürülmüş içerik", "%20", "%5"],
        ["Ürün üzerinde etiket için", "En az %50", "RCS etiket kurallarına göre"],
        ["İzlenebilirlik", "Var", "Var"],
        ["Sosyal, çevresel ve kimyasal şartlar", "Var", "Yok"],
        ["31 Aralık 2027'den sonra", "Denetim ve yenileme yapılmaz", "Denetim ve yenileme yapılmaz"],
      ],
    },
    sss: [
      { soru: "GRS belgesi nedir?", cevap: "GRS, geri dönüştürülmüş malzeme içeren ürünler için uluslararası bir standarttır. İçerik oranını ve izlenebilirliği doğrular, üretim tesislerinde sosyal, çevresel ve kimyasal şartları da değerlendirir." },
      { soru: "GRS yürürlükten kalkıyor mu?", cevap: "Evet, aşamalı olarak. Materials Matter Standard 31 Aralık 2026'da yürürlüğe giriyor ve 31 Aralık 2027'de zorunlu oluyor. Bu tarihten sonra GRS ve RCS belgeleri yenilenmeyecek." },
      { soru: "Şimdi GRS belgesi almak mantıklı mı?", cevap: "Müşteriniz bugün GRS istiyorsa evet, çünkü geçiş döneminde mevcut standartlar kullanılmaya devam ediyor. Başvurudan önce zincirdeki konumunuz ve belge süresi incelenmeli, geçiş adımları baştan planlanmalıdır." },
      { soru: "GRS için en az ne kadar geri dönüştürülmüş malzeme gerekir?", cevap: "Ürünün GRS kapsamında belgelendirilebilmesi için en az %20, ürün üzerinde GRS etiketi kullanılabilmesi için en az %50 geri dönüştürülmüş içerik gerekir. Daha düşük oranlarda RCS değerlendirilebilir." },
      { soru: "GRS yalnızca tekstil için mi?", cevap: "Hayır. GRS geri dönüştürülmüş malzeme içeren farklı ürünlerde kullanılabilir. En yaygın olduğu alan tekstildir; plastik ve ambalaj ürünlerinde de uygulanır." },
    ],
  },
  {
    slug: "oeko-tex-danismanligi",
    grup: "Tekstil",
    kisaAd: "OEKO-TEX",
    kartAciklama: "STANDARD 100 ürün sınıfları, STeP tesis belgesi ve MADE IN GREEN etiketi.",
    kod: "OEKO-TEX",
    ikon: "lab",
    baslik: "OEKO-TEX Danışmanlığı",
    seoTitle: "OEKO-TEX Belgesi: STANDARD 100 Sınıfları, STeP, MADE IN GREEN",
    seoAciklama:
      "OEKO-TEX belgesi nasıl alınır? STANDARD 100 ürün sınıfları, bir yıllık geçerlilik, STeP ve MADE IN GREEN farkı, gerekli belgeler ve başvuru hazırlığı.",
    kisaAciklama:
      "Tekstil ve deri ürünlerinde OEKO-TEX STANDARD 100 başvurusu, STeP tesis değerlendirmesi ve MADE IN GREEN etiketi için belge, tedarikçi ve kimyasal yönetimi danışmanlığı.",
    alternatifAdlar: ["OEKO-TEX sertifikası", "OEKO-TEX Standard 100", "Ökotex belgesi", "OEKO-TEX STeP"],
    hedefKitle: ["İplik, kumaş ve aksesuar üreticileri", "Bebek ve iç giyim üreticileri", "Ev tekstili üreticileri", "Boya, baskı ve terbiye tesisleri"],
    giris:
      "OEKO-TEX STANDARD 100 belgesi, bir tekstil ürününün ve bileşenlerinin zararlı maddeler açısından test edildiğini gösterir. İplikten bitmiş ürüne kadar her aşamada alınabilir ve bir yıl geçerlidir. Belge ürün güvenliğine ilişkindir; ürünün organik olduğunu göstermez.\n\n" +
      "Sınır değerler ürünün kullanımına göre dört sınıfa ayrılır ve bebek ürünlerinde en sıkı düzeydedir. İplik, düğme, fermuar, baskı ve etiket gibi bütün bileşenler değerlendirmeye girer. OEKO-TEX standartları en az yılda bir gözden geçirildiği için sınır değerler ve belge kuralları her yenilemede kontrol edilmelidir.\n\n" +
      "OEKO-TEX yalnızca STANDARD 100'den oluşmaz. STeP üretim tesisini, ECO PASSPORT kimyasalları, MADE IN GREEN ise hem test edilmiş hem sorumlu tesislerde üretilmiş ürünü kapsar. DVN Cert; ürün gruplarını, tedarikçi belgelerini ve kimyasal listesini başvuruya hazırlar. Test ve belgelendirmeyi OEKO-TEX üyesi enstitüler yürütür.",
    faydalar: [
      "Müşterinin istediği OEKO-TEX belgesinin doğru belirlenmesi",
      "Ürünlerin uygun sınıf ve gruplarda toplanması",
      "Tedarikçi belgelerinin geçerlilik ve kapsam kontrolü",
      "Riskli kimyasal ve aksesuarların testten önce ayıklanması",
      "Yenileme tarihlerinin düzenli takibi",
      "STeP için çevre, kimyasal ve sosyal konularda ön inceleme",
    ],
    surec: [
      { baslik: "Belge ve Sınıf Seçimi", aciklama: "Ürünün kullanımı, müşteri isteği ve uygun OEKO-TEX programı belirlenir." },
      { baslik: "Bileşen Envanteri", aciklama: "Kumaş, iplik, aksesuar, boya ve kimyasallar ile tedarikçi belgeleri toplanır." },
      { baslik: "Başvuru ve Numune", aciklama: "Başvuru formu, uygunluk beyanı ve numuneler enstitüye gönderilmek üzere hazırlanır." },
      { baslik: "Sürdürme", aciklama: "Değişiklik yönetimi, iç kontroller ve yıllık yenileme takvimi kurulur." },
    ],
    karsilastirma: {
      baslik: "OEKO-TEX STANDARD 100 ürün sınıfları nelerdir?",
      sutunlar: ["Sınıf", "Kapsam", "Örnek"],
      satirlar: [
        ["Sınıf I", "36 aya kadar bebek ve çocuk ürünleri", "Body, bebek nevresimi"],
        ["Sınıf II", "Yüzeyinin büyük bölümü cilde temas eden ürünler", "İç giyim, gömlek, yatak"],
        ["Sınıf III", "Yüzeyinin çok az bölümü cilde temas eden ürünler", "Dolgu malzemesi, mont"],
        ["Sınıf IV", "Dekorasyon malzemeleri", "Perde, masa örtüsü"],
      ],
    },
    sss: [
      { soru: "OEKO-TEX belgesi nedir?", cevap: "OEKO-TEX, tekstil ve deri ürünleri için belge ve etiketlerden oluşan bir sistemdir. En yaygın olanı STANDARD 100'dür ve ürünün zararlı maddeler açısından test edildiğini gösterir." },
      { soru: "OEKO-TEX belgesi kaç yıl geçerlidir?", cevap: "STANDARD 100 belgesi bir yıl geçerlidir ve yenileme başvurusuyla bir yıl daha uzatılabilir. STeP tesis belgesi ise üç yıl için düzenlenir." },
      { soru: "OEKO-TEX organik demek mi?", cevap: "Hayır. STANDARD 100 zararlı madde testine dayanır, organik lif şartı aramaz. Organik tekstil için GOTS veya OCS, OEKO-TEX sistemi içinde ise ORGANIC COTTON belgesi değerlendirilir." },
      { soru: "STeP ile STANDARD 100 arasındaki fark nedir?", cevap: "STANDARD 100 ürünü, STeP ise üretim tesisini değerlendirir. STeP; kimyasal yönetimi, çevre performansı, çevre yönetimi, sosyal sorumluluk, kalite yönetimi ile iş sağlığı ve güvenliği modüllerinden oluşur." },
      { soru: "MADE IN GREEN etiketi nasıl alınır?", cevap: "Ürünün zararlı maddeler açısından test edilmiş, üretimin de sorumlu koşullarda yapılmış olması gerekir. Tesislerin STeP belgesi bu etikete başvurmanın temelidir. Etiketteki ürün kimliği veya QR kod ile üretim zinciri görülebilir." },
    ],
  },
];

const kart = (h: Sayfa) => ({ baslik: h.kisaAd, aciklama: h.kartAciklama, href: `/hizmetler/${h.slug}`, ikon: h.ikon });

const tekstilKartlari = [
  ...sayfalar.filter((h) => h.grup === "Tekstil"),
  ...sayfalar.filter((h) => h.grup === "Sosyal uygunluk"),
].map(kart);

const tekstilMerkezi: Sayfa = {
  slug: "tekstil-belgeleri",
  grup: "Tekstil",
  kisaAd: "Tekstil Belgeleri",
  kartAciklama: "Tekstil üreticileri için GOTS, OCS, GRS, OEKO-TEX, SMETA ve BSCI seçimi.",
  kod: "Tekstil",
  ikon: "kalite",
  baslik: "Tekstil Belgeleri Danışmanlığı",
  seoTitle: "Tekstil Belgeleri: GOTS, OEKO-TEX, GRS, OCS, SMETA ve BSCI",
  seoAciklama:
    "Tekstil ihracatı için hangi belgeler gerekir? GOTS, OCS, GRS, RCS, OEKO-TEX, SMETA ve BSCI arasındaki farklar, 2027 değişiklikleri ve belge seçim tablosu.",
  kisaAciklama:
    "İplik, kumaş, terbiye ve konfeksiyon işletmelerinin müşteri isteğine uygun belgeyi seçmesi, organik, geri dönüştürülmüş, zararlı madde ve sosyal uygunluk şartlarına hazırlanması için danışmanlık.",
  alternatifAdlar: ["Tekstil sertifikaları", "Tekstil sektörü belgeleri", "Tekstil ihracat belgeleri", "Hazır giyim sosyal uygunluk"],
  hedefKitle: ["İplik ve kumaş üreticileri", "Boya, baskı ve terbiye tesisleri", "Konfeksiyon ve ev tekstili üreticileri", "Tekstil ihracatçıları ve markalar"],
  giris:
    "Tekstil sektöründe istenen belgeler dört gruba ayrılır: organik içerik için GOTS ve OCS, geri dönüştürülmüş içerik için GRS ve RCS, zararlı madde testi için OEKO-TEX, çalışma koşulları için SMETA ve BSCI. Hangisinin gerektiğini müşterinin isteği ve üründeki lif belirler.\n\n" +
    "Bu belgelerin büyük bölümü yasal zorunluluk değildir, markaların ve perakendecilerin tedarikçilerinden istediği şartlardır. Bu nedenle başvurudan önce müşterinin hangi belgeyi, hangi kapsam ve hangi ürün için istediği yazılı olarak netleştirilmelidir.\n\n" +
    "Önümüzdeki dönemde iki tarih öne çıkıyor. GOTS 8.0, 1 Mart 2027'de zorunlu olacak. GRS ve RCS'nin yerini alan Materials Matter Standard ise 31 Aralık 2026'da yürürlüğe giriyor ve 31 Aralık 2027'de zorunlu oluyor.\n\n" +
    "DVN Cert, ortak şartları tek sistemde toplar: izlenebilirlik, kimyasal envanteri, atık su kayıtları ve sosyal uygunluk birden fazla belge için birlikte yürütülür. Çalışma, işletmedeki [ISO 14001](/hizmetler/iso-14001-danismanligi) ve [ISO 45001](/hizmetler/iso-45001-danismanligi) sistemlerinden de yararlanır.",
  faydalar: [
    "Müşteri isteğine uygun belgenin baştan doğru seçilmesi",
    "Birden fazla belge için ortak izlenebilirlik sistemi",
    "Kimyasal ve tedarikçi belgelerinin tek listede yönetilmesi",
    "Tekrarlanan denetim hazırlıklarının azalması",
    "2027'deki sürüm değişikliklerine zamanında hazırlık",
    "Etiket ve sürdürülebilirlik beyanlarının kanıta dayanması",
  ],
  surec: [
    { baslik: "İhtiyaç Analizi", aciklama: "Müşteri istekleri, ürünler, lif karışımları ve üretim aşamaları incelenir." },
    { baslik: "Belge Seçimi", aciklama: "Uygun belgeler ve kapsamları belirlenir, ortak şartlar çıkarılır." },
    { baslik: "Sistem Kurulumu", aciklama: "İzlenebilirlik, kimyasal, çevre ve sosyal uygunluk uygulamaları kurulur." },
    { baslik: "Denetime Hazırlık", aciklama: "İç denetim yapılır, başvuru dosyaları ve yenileme takvimi hazırlanır." },
  ],
  altKartlar: {
    etiket: "TEKSTİL",
    baslik: "Hangi tekstil belgesi hakkında bilgi almak istiyorsunuz?",
    aciklama: "Her belgenin şartları, oranları ve hazırlık adımları ayrı sayfada anlatılıyor.",
    kartlar: tekstilKartlari,
  },
  karsilastirma: {
    baslik: "Hangi tekstil belgesi ne işe yarar?",
    sutunlar: ["İhtiyaç", "Belge veya program", "Neyi gösterir?"],
    satirlar: [
      ["Organik ürün ve üretim koşulları", "GOTS", "En az %70 organik lif ile çevresel, kimyasal ve sosyal şartlar"],
      ["Yalnızca organik içerik", "OCS", "En az %5 organik lifin miktarı ve izlenebilirliği"],
      ["Geri dönüştürülmüş içerik", "GRS veya RCS", "Geri dönüştürülmüş malzemenin oranı ve izlenebilirliği"],
      ["Zararlı madde testi", "OEKO-TEX STANDARD 100", "Ürün ve bileşenlerinin sınır değerlere uygunluğu"],
      ["Sorumlu üretim tesisi", "OEKO-TEX STeP", "Tesisin kimyasal, çevre ve sosyal performansı"],
      ["Çalışma koşulları", "SMETA veya BSCI", "Sosyal uygunluk denetim raporu (belge değildir)"],
    ],
  },
  sss: [
    { soru: "Tekstil ihracatı için hangi belgeler gerekir?", cevap: "Belge ihtiyacı müşteriye göre değişir. Avrupalı markalar genellikle zararlı madde için OEKO-TEX, sosyal uygunluk için SMETA veya BSCI, organik ürünlerde GOTS ya da OCS, geri dönüştürülmüş ürünlerde GRS veya RCS ister." },
    { soru: "Tekstil belgeleri yasal olarak zorunlu mu?", cevap: "GOTS, OCS, GRS, OEKO-TEX, SMETA ve BSCI gönüllü programlardır, müşteri sözleşmesiyle şart hâline gelebilir. Kimyasal sınırlamalar, lif etiketi ve ürün güvenliği gibi konularda ise satış yapılan ülkenin mevzuatı ayrıca uygulanır." },
    { soru: "Fason üretim yapan işletme belge almalı mı?", cevap: "Üretilen ürün belgeli olarak satılacaksa fason aşama da belgenin kapsamında değerlendirilir. Fasoncunun kendi belgesini alması veya ana firmanın kapsamına dahil edilmesi, standardın kurallarına göre belirlenir." },
    { soru: "Birden fazla tekstil belgesi birlikte alınabilir mi?", cevap: "Evet. İzlenebilirlik, kimyasal yönetimi ve sosyal uygunluk gibi ortak konular bir kez kurulup birden fazla belge için kullanılabilir. Denetimler programlara göre ayrı veya birlikte planlanır." },
    { soru: "Yün ve kaz tüyü için hangi belgeler var?", cevap: "Textile Exchange'in sorumlu yün (RWS), moher (RMS) ve alpaka (RAS) standartları Materials Matter Standard'a geçiyor. Kaz ve ördek tüyü için sorumlu tüy standardı (RDS) kullanılır." },
  ],
};

const uluslararasiMerkezi: Sayfa = {
  slug: "uluslararasi-belgeler",
  grup: "Gıda",
  kisaAd: "Uluslararası Belgeler",
  kartAciklama: "BRCGS, IFS, GLOBALG.A.P., helal, SMETA, BSCI, FSC ve tekstil belgeleri.",
  kod: "Uluslararası",
  ikon: "uyum",
  baslik: "Uluslararası Belgeler Danışmanlığı",
  seoTitle: "Uluslararası Belgeler: BRCGS, IFS, SMETA, FSC, GOTS ve Diğerleri",
  seoAciklama:
    "İhracatta istenen uluslararası belgeler nelerdir? Gıdada BRCGS, IFS, GLOBALG.A.P. ve helal, sosyal uygunlukta SMETA ve BSCI, FSC ve tekstil belgeleri rehberi.",
  kisaAciklama:
    "Yurt dışındaki alıcıların istediği gıda, tekstil, orman ürünleri ve sosyal uygunluk belgelerinin seçilmesi ve denetime hazırlanması için uzman danışmanlık.",
  alternatifAdlar: ["Uluslararası sertifikalar", "İhracat belgeleri danışmanlığı", "Perakende tedarikçi belgeleri"],
  hedefKitle: ["Gıda ve tarım ürünü ihracatçıları", "Tekstil ve hazır giyim üreticileri", "Kâğıt, ambalaj ve mobilya üreticileri", "Avrupa perakende zincirlerinin tedarikçileri"],
  giris:
    "Uluslararası belgeler, yurt dışındaki alıcıların ürün güvenliği, sürdürülebilirlik ve çalışma koşulları için tedarikçilerinden istediği özel standartlardır. Gıdada BRCGS, IFS, GLOBALG.A.P. ve helal belgesi, tekstilde GOTS, GRS ve OEKO-TEX, sosyal uygunlukta SMETA ve BSCI, orman ürünlerinde FSC öne çıkar.\n\n" +
    "Bu belgelerin çoğu yasal zorunluluk değildir, alıcının satın alma şartıdır. Aynı sektörde bile ülkeye ve müşteriye göre farklı belge istenebilir. Doğru başlangıç, müşterinin istediği standardı, sürümü ve kapsamı yazılı olarak netleştirmektir.\n\n" +
    "Her programın bir sahibi ve yetkilendirdiği denetim kuruluşları vardır. DVN Cert işletmenin denetime hazırlanmasını sağlar: mevcut durumu inceler, eksikleri giderir, ekibi eğitir ve deneme denetimi yapar. İşletmede bulunan [ISO yönetim sistemi](/hizmetler/danismanlik) bu hazırlığın temelini oluşturabilir.",
  faydalar: [
    "Müşterinin istediği belge ve kapsamın doğru belirlenmesi",
    "Standartların güncel sürümüne göre hazırlık",
    "Birden fazla program için ortak doküman ve kayıt düzeni",
    "Denetim öncesinde eksiklerin görülmesi",
    "ISO sistemleriyle bütünleşik çalışma",
    "Yenileme ve sürüm geçişlerinin takvime bağlanması",
  ],
  surec: [
    { baslik: "Müşteri İsteği", aciklama: "İstenen belge, sürüm, kapsam ve hedef pazar netleştirilir." },
    { baslik: "Fark Analizi", aciklama: "Tesis, kayıtlar ve uygulamalar ilgili standarda göre incelenir." },
    { baslik: "Uygulama ve Eğitim", aciklama: "Eksikler giderilir, dokümanlar düzenlenir ve ekip eğitilir." },
    { baslik: "Denetime Hazırlık", aciklama: "İç denetim ve deneme denetimi yapılır, başvuru dosyası tamamlanır." },
  ],
  altKartlar: {
    etiket: "ULUSLARARASI BELGELER",
    baslik: "Hangi belge hakkında bilgi almak istiyorsunuz?",
    aciklama: "Gıda, sosyal uygunluk, orman ürünleri ve tekstil programlarının şartları ayrı sayfalarda anlatılıyor.",
    kartlar: [...sayfalar.filter((h) => h.grup !== "Tekstil"), tekstilMerkezi, ...sayfalar.filter((h) => h.grup === "Tekstil")].map(kart),
  },
  karsilastirma: {
    baslik: "Sektöre göre hangi uluslararası belge istenir?",
    sutunlar: ["Sektör", "Belge veya program", "Sonuç"],
    satirlar: [
      ["Gıda üretimi", "BRCGS Food Safety, IFS Food", "Dereceli veya puanlı belge"],
      ["Tarımsal üretim", "GLOBALG.A.P.", "Bir yıl geçerli belge"],
      ["Gıda ve kozmetikte helal", "OIC/SMIIC standartlarına göre helal belgesi", "Belge"],
      ["Tekstil", "GOTS, OCS, GRS, RCS, OEKO-TEX", "Belge ve ürün etiketi"],
      ["Kâğıt, ambalaj, mobilya", "FSC gözetim zinciri", "Belge ve ürün etiketi"],
      ["Tüm üretim sektörlerinde sosyal uygunluk", "SMETA, amfori BSCI", "Denetim raporu (belge değildir)"],
    ],
  },
  sss: [
    { soru: "İhracat için hangi uluslararası belge gerekir?", cevap: "Ürüne, hedef ülkeye ve alıcıya göre değişir. Gıda üreticilerinden çoğunlukla BRCGS veya IFS, yaş meyve sebzede GLOBALG.A.P., tekstilde OEKO-TEX ve GOTS, sosyal uygunluk için SMETA veya BSCI istenir." },
    { soru: "Bu belgeler CE işaretinin yerine geçer mi?", cevap: "Hayır. CE işareti belirli ürün gruplarında yasal bir zorunluluktur. BRCGS, GOTS veya FSC gibi belgeler ise alıcıların istediği gönüllü programlardır. Ürünün girdiği mevzuat ayrıca değerlendirilir." },
    { soru: "ISO 9001 belgesi olan işletme için hazırlık kolaylaşır mı?", cevap: "Evet. Doküman yönetimi, iç denetim, düzeltici faaliyet ve tedarikçi değerlendirmesi gibi uygulamalar ortak kullanılabilir. Programa özgü saha, ürün ve izlenebilirlik şartları ayrıca kurulur." },
    { soru: "Hazırlık ne kadar sürer?", cevap: "Süre; standardın kapsamına, tesisin büyüklüğüne ve mevcut uygulamaların durumuna bağlıdır. Fark analizinden sonra işletmeye özel bir takvim hazırlanır." },
  ],
};

/** `hizmetler` dizisine eklenen kayıtlar (merkez sayfalar başta). */
export const uluslararasiHizmetler: Hizmet[] = [uluslararasiMerkezi, tekstilMerkezi, ...sayfalar].map((h) => ({
  ...h,
  kategori: "Uluslararası Belgeler",
  guncellenme: "2026-12-23",
  giris:
    h.slug === "uluslararasi-belgeler"
      ? h.giris
      : h.giris +
        (h.grup === "Tekstil" && h.slug !== "tekstil-belgeleri"
          ? "\n\nDiğer tekstil belgeleriyle karşılaştırma için [tekstil belgeleri](/hizmetler/tekstil-belgeleri) sayfamıza bakabilirsiniz."
          : "\n\nDiğer programlar için [uluslararası belgeler](/hizmetler/uluslararasi-belgeler) sayfamıza bakabilirsiniz."),
}));

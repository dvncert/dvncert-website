import type { Kaynak } from "@/lib/blog-kaynaklar";

/**
 * Hizmet sayfalarında girişten sonra gösterilen soru başlıklı bölümler ve kaynakça.
 *
 * Kurallar:
 * - Başlık soru biçimindedir; ilk cümle sorunun doğrudan yanıtıdır.
 * - Standart ve kural bilgisi yalnızca resmî kaynağından alınır ve `kaynaklar`da gösterilir.
 * - Doğrulanmamış süre, fiyat, müşteri veya proje sayısı yazılmaz.
 */
export type HizmetBolumu = {
  baslik: string;
  metin: string;
  /** Metinden sonra gösterilen maddeler. */
  maddeler?: string[];
  /** Metinden sonra gösterilen tablo; sutunlar[0] satır başlığı sütunudur. */
  tablo?: { sutunlar: string[]; satirlar: string[][] };
  /** Tablo ve maddelerden sonraki metin. */
  son?: string;
  /** Kaynağı belirtilen alıntı. */
  alinti?: { metin: string; kaynak: string; url: string };
};

export type HizmetEki = { bolumler: HizmetBolumu[]; kaynaklar?: Kaynak[] };

const IATF = "https://www.iatfglobaloversight.org";
const IATF_2_BASKI = `${IATF}/wp/wp-content/uploads/2026/07/Stakeholder-Communique-SC-2026-005_IATF-16949-2nd-Edition-status.pdf`;
const IATF_GECERLILIK = `${IATF}/wp/wp-content/uploads/2026/12/IATF-CB-Communique-2026-006-IATF-16949-2016-Certificate-Validity.pdf`;
const IATF_CSR = `${IATF}/oem-requirements/customer-specific-requirements/`;

export const hizmetEkleri: Record<string, HizmetEki> = {
  "iatf-16949-danismanligi": {
    bolumler: [
      {
        baslik: "IATF 16949 nedir?",
        metin:
          "IATF 16949, otomotiv için seri üretim, servis ve aksesuar parçası üreten kuruluşların kalite yönetim sistemi şartlarını tanımlayan uluslararası standarttır. International Automotive Task Force (IATF) tarafından yayımlanır. Yürürlükteki baskı, Ekim 2016'da yayımlanan IATF 16949:2016'dır.\n\n" +
          "Standart tek başına uygulanmaz. ISO 9001'e ek olarak ve onunla birlikte uygulanır; müşterilerin yayımladığı özel şartlar da sistemin parçasıdır. Bu nedenle bir IATF 16949 projesinde üç kaynak birlikte ele alınır: ISO 9001 şartları, IATF 16949'un otomotive özgü ek şartları ve müşteri özel şartları.",
      },
      {
        baslik: "IATF 16949 danışmanlığında hangi core tools uygulanır?",
        metin:
          "IATF 16949 danışmanlığında APQP, kontrol planı, PPAP, FMEA, MSA ve SPC uygulanır. Bu araçlar birbirinden bağımsız dosyalar değildir: FMEA'da belirlenen risk kontrol planına, kontrol planı ölçüm ve proses izleme çalışmalarına, tamamı da PPAP dosyasına yansır. Ayrıntılar için [APQP](/blog/apqp-nedir), [PPAP](/blog/ppap-nedir), [FMEA](/blog/fmea-nedir), [MSA](/blog/msa-nedir) ve [SPC](/blog/spc-nedir) rehberlerimize bakabilirsiniz.",
        tablo: {
          sutunlar: ["Araç", "Ne işe yarar?", "Danışmanlıkta yapılan çalışma"],
          satirlar: [
            ["APQP", "Yeni ürün ve prosesin aşamalı olarak planlanması", "Proje aşamaları, sorumluluklar ve onay noktaları tanımlanır"],
            ["Kontrol planı", "Üretimde neyin, nasıl ve ne sıklıkta kontrol edileceğinin belirlenmesi", "Prosesler sahada incelenir, plan FMEA ile eşleştirilir"],
            ["PPAP", "Müşteriye ürün ve proses onayı için kanıt sunulması", "Müşterinin istediği seviyeye göre dosya düzeni kurulur"],
            ["FMEA", "Tasarım ve proses hatalarının oluşmadan önce analiz edilmesi", "Ekiple birlikte risk analizi yapılır, aksiyonlar takibe alınır"],
            ["MSA", "Ölçüm sisteminin güvenilirliğinin değerlendirilmesi", "Kontrol planındaki ölçüm sistemleri için çalışma planı hazırlanır"],
            ["SPC", "Prosesin istatistiksel olarak izlenmesi", "Özel karakteristikler için izleme ve yeterlilik çalışmaları başlatılır"],
          ],
        },
      },
      {
        baslik: "Hangi otomotiv üreticileri müşteri özel şartı (CSR) yayımlıyor?",
        metin:
          `BMW, Ford, Geely, General Motors, IVECO, Mercedes-Benz, Renault, Stellantis, Volkswagen ve Volvo gruplarının müşteri özel şartları [IATF'nin resmî sayfasında](${IATF_CSR}) yayımlanır. BYD ve Jaguar Land Rover şartlarının hazırlandığı aynı sayfada belirtilir.\n\n` +
          "Bu belgeler düzenli olarak yenilenir. Örneğin Ford'un güncel şartları 9 Kasım 2026'da, Geely'nin yeni şartları ise 22 Mart 2027'de yürürlüğe girecek şekilde yayımlanmıştır. Danışmanlıkta önce müşteri listeniz çıkarılır, her müşterinin güncel şartı ilgili süreçle bir matriste eşleştirilir ve güncellemeleri kimin izleyeceği belirlenir. Doğrudan üreticiye değil, birinci seviye tedarikçiye çalışıyorsanız o müşterinin tedarikçi el kitabı da bu matrise girer.",
      },
      {
        baslik: "IATF 16949 2. baskı ne zaman yayımlanacak, mevcut belgeler ne olacak?",
        metin:
          `IATF, standardın 2. baskısını 2027 ortasında yayımlamayı planlıyor; takvimin değişebileceğini de belirtiyor. Yeni baskının öncelikli konuları sadeleştirme, yazılım kalitesi, alt kademe tedarikçi yönetimi, devreye alma yönetimi ve müşteri özel şartlarıdır ([IATF duyurusu, Temmuz 2026](${IATF_2_BASKI})).\n\n` +
          `IATF 16949:2016'ya göre düzenlenen belgelerin geçerlilik tarihi en geç 30 Eylül 2029 olabilir ([IATF duyurusu, Aralık 2026](${IATF_GECERLILIK})). Bu nedenle bugün başlayan bir projenin yeni baskıyı beklemesi gerekmez: sistem yürürlükteki 2016 baskısına göre kurulur, geçiş planı yeni baskı yayımlandığında hazırlanır.`,
        alinti: {
          metin: "2. baskının amacı, IATF 16949'u etkinliğini koruyarak daha kolay anlaşılır, uygulanır ve denetlenir hale getirmektir.",
          kaynak: "IATF Global Oversight, SC-2026-005 sayılı duyuru, Temmuz 2026 (İngilizce aslından çeviri)",
          url: IATF_2_BASKI,
        },
      },
      {
        baslik: "IATF 16949 danışmanlığı ile belgelendirme arasındaki fark nedir?",
        metin:
          "Danışmanlık sistemi kurar ve denetime hazırlar; belgelendirme ise kurulan sistemi bağımsız olarak denetler ve belge kararını verir. Tarafsızlık gereği bir belgelendirme kuruluşu, belgelendirdiği kuruluşa yönetim sistemi danışmanlığı veremez. DVN Cert, IATF 16949 konusunda danışmanlık ve eğitim verir; IATF 16949 belgesi düzenlemez.",
        tablo: {
          sutunlar: ["Konu", "Danışmanlık", "Belgelendirme"],
          satirlar: [
            ["Amaç", "Sistemi kurmak ve denetime hazırlamak", "Sistemin şartlara uygunluğunu denetlemek"],
            ["Kim yürütür?", "Kuruluşun seçtiği danışmanlık firması", "IATF tarafından tanınan belgelendirme kuruluşu"],
            ["Çıktı", "İşleyen süreçler, kayıtlar, yetkin ekip", "Denetim raporu ve belgelendirme kararı"],
            ["Belge kararı", "Veremez, garanti edemez", "Kararı bağımsız olarak verir"],
          ],
        },
      },
      {
        baslik: "IATF 16949 danışmanlık firması nasıl seçilir?",
        metin:
          "IATF 16949 danışmanlık firması seçilirken otomotiv üretimini sahada bilen, core tools çalışmalarını ekibinizle birlikte yapan ve belge garantisi vermeyen bir firma aranmalıdır. Teklif aşamasında şu sorular sorulabilir:",
        maddeler: [
          "Projede görev alacak danışman kim ve otomotivde hangi proseslerde çalıştı?",
          "Müşterilerimizin özel şartları teklif kapsamına dahil mi, yoksa yalnızca standart mı ele alınıyor?",
          "FMEA, kontrol planı ve PPAP çalışmaları sahada ekibimizle mi yapılacak, yoksa hazır doküman mı verilecek?",
          "Sistem, proses ve ürün tetkiklerini kim yapacak; kendi iç tetkikçilerimiz yetiştirilecek mi?",
          "Belgelendirme denetiminde çıkan uygunsuzlukların kapatılmasına destek veriliyor mu?",
          "Danışmanlık firması ile belgelendirme kuruluşu birbirinden bağımsız mı?",
        ],
      },
      {
        baslik: "Her otomotiv firması IATF 16949 danışmanlığı almalı mı?",
        metin:
          "Hayır, danışmanlık zorunlu değildir. Otomotiv deneyimi olan bir kalite ekibi ve çalışan bir ISO 9001 sistemi bulunan kuruluşlar hazırlığı kendi kadrosuyla yürütebilir; bu durumda yalnızca eğitim veya denetim öncesi iç tetkik desteği yeterli olabilir.\n\n" +
          "Ayrıca her tedarikçinin IATF 16949 belgesi alması mümkün değildir: üretim sahası olmayan veya araca takılan parça üretmeyen kuruluşlar kapsam dışında kalır. Böyle bir durumda müşterinin beklentisine göre [ISO 9001 danışmanlığı](/hizmetler/iso-9001-danismanligi) veya [VDA 6.3 proses denetimine](/blog/vda-6-3-nedir) hazırlık daha doğru bir seçenek olabilir. Kapsam uygunluğu, projeye başlamadan önce belgelendirme kuruluşuyla netleştirilmelidir.",
      },
      {
        baslik: "DVN Cert IATF 16949 danışmanlığını hangi illerde veriyor?",
        metin:
          "DVN Cert, IATF 16949 danışmanlığını Türkiye genelinde verir. Merkezimiz İstanbul Pendik'tedir; Kocaeli, Sakarya ve Bursa gibi otomotiv üretiminin yoğun olduğu illerdeki tesisler de hizmet bölgemizdedir. Saha çalışmaları tesisinizde, doküman incelemesi ve uygun eğitimler çevrim içi yürütülebilir.\n\n" +
          "DVN Cert 300'ü aşkın müşteriye hizmet vermiş, 20'den fazla sektörde 2.000'i aşkın denetim gerçekleştirmiştir. IATF 16949 hazırlığınız için [bizimle iletişime geçebilir](/iletisim) veya [danışmanlık başvurusu](/basvuru?tur=danismanlik) yapabilirsiniz.",
      },
    ],
    kaynaklar: [
      { ad: "IATF 16949:2016 hakkında", kurum: "IATF Global Oversight", url: `${IATF}/iatf-169492016/about/` },
      { ad: "Müşteri özel şartları (Customer Specific Requirements)", kurum: "IATF Global Oversight", url: IATF_CSR },
      { ad: "IATF 16949 2. baskı durum duyurusu, SC-2026-005", kurum: "IATF Global Oversight", url: IATF_2_BASKI },
      { ad: "IATF 16949:2016 belgelerinin geçerlilik süresi, CB 2026-006", kurum: "IATF Global Oversight", url: IATF_GECERLILIK },
      { ad: "IATF tarafından tanınan belgelendirme kuruluşları", kurum: "IATF Global Oversight", url: `${IATF}/certification-bodies/under-contract/` },
      { ad: "APQP, Kontrol Planı, PPAP, FMEA, MSA ve SPC el kitapları", kurum: "AIAG", url: "https://www.aiag.org/training-and-resources/manuals" },
    ],
  },
  "iso-9001-danismanligi": {
    bolumler: [
      {
        baslik: "ISO 9001 nedir?",
        metin:
          "ISO 9001, bir kuruluşun müşteri şartlarına ve yasal şartlara uygun ürün veya hizmeti düzenli olarak sunabilmesi için kalite yönetim sisteminde bulunması gerekenleri tanımlayan uluslararası standarttır. Yürürlükteki sürüm, 16 Eylül 2026'da yayımlanan ISO 9001:2026'dır.\n\n" +
          "Standart ürünün kendisini değil, ürünü ortaya çıkaran çalışma düzenini ele alır. Bu nedenle beş kişilik bir atölyeye de çok lokasyonlu bir üreticiye de uygulanabilir. Değişen, sistemin büyüklüğü ve ayrıntısıdır.",
      },
      {
        baslik: "ISO 9001 danışmanlığında hangi çalışmalar yapılır?",
        metin:
          "ISO 9001 danışmanlığında standardın 4 ile 10 arasındaki maddeleri kuruluşun kendi işleyişine uyarlanır. Her maddenin sonunda denetimde gösterilebilecek somut bir çıktı oluşur.",
        tablo: {
          sutunlar: ["Madde","Danışmanlıkta yapılan çalışma","Ortaya çıkan sonuç"],
          satirlar: [
            ["4. Kuruluşun bağlamı", "İç ve dış etkenler, ilgili taraflar ve iklim değişikliğinin kuruluşla ilgisi değerlendirilir, süreçler belirlenir", "Kapsam ve süreç haritası"],
            ["5. Liderlik", "Üst yönetimin rolü, görev ve yetkiler netleştirilir, kalite kültürü ve etik davranış ele alınır", "Kalite politikası, görev ve yetki dağılımı"],
            ["6. Planlama", "Riskler ve fırsatlar ayrı ayrı değerlendirilir, hedefler ve değişiklikler planlanır", "Risk ve fırsat değerlendirmesi, ölçülebilir hedefler"],
            ["7. Destek", "Yetkinlik, farkındalık, ölçüm aletleri ve doküman düzeni gözden geçirilir", "Eğitim planı, kalibrasyon takibi, doküman düzeni"],
            ["8. Operasyon", "Teklif, satın alma, üretim veya hizmet ve teslim adımları ekibinizle birlikte incelenir", "Uygulanan iş akışları ve kontrol noktaları"],
            ["9. Performans değerlendirme", "Müşteri memnuniyeti ölçülür, iç tetkik ve yönetimin gözden geçirmesi yapılır", "Tetkik raporu, toplantı kararları"],
            ["10. İyileştirme", "Uygunsuzlukların nedeni bulunur, düzeltici faaliyetler takip edilir", "Kapatılmış düzeltici faaliyetler"],
          ],
        },
      },
      {
        baslik: "ISO 9001 için hangi belge ve kayıtlar hazırlanmalı?",
        metin:
          "Yazılı olması gerekenlerin başında kapsam, kalite politikası ve kalite hedefleri gelir. Bunun dışında yapılan işin kanıtı olan kayıtlar tutulur. Kalite el kitabı hazırlamak zorunlu değildir.",
        tablo: {
          sutunlar: ["Konu","Saklanan kanıt örneği"],
          satirlar: [
            ["Yetkinlik", "Eğitim kaydı, diploma, ustalık belgesi"],
            ["Ölçüm aletleri", "Kalibrasyon veya doğrulama kaydı"],
            ["Müşteri siparişi", "Onaylanmış teklif, sipariş ve değişiklik kaydı"],
            ["Tasarım (yapılıyorsa)", "Tasarım girdisi, kontrolü ve değişiklik kaydı"],
            ["Tedarikçiler", "Seçim, değerlendirme ve izleme kaydı"],
            ["Ürün veya hizmetin teslimi", "Son kontrol sonucu ve onaylayan kişi"],
            ["Uygunsuzluklar", "Hatanın kaydı, yapılan işlem ve sonucu"],
            ["İç tetkik ve yönetim toplantısı", "Tetkik programı, rapor ve alınan kararlar"],
          ],
        },
        son:
          "Bu kayıtların çoğu işletmede zaten farklı adlarla tutulur. Danışmanlıkta önce mevcut formlara ve yazılıma bakılır, yalnızca eksik olan eklenir. Muhasebe veya üretim programından alınan bir rapor da kayıt sayılabilir.",
      },
      {
        baslik: "Hazırlık ISO 9001:2015'e mi, ISO 9001:2026'ya mı göre yapılmalı?",
        metin:
          "Sistemini ilk kez kuracak kuruluşun doğrudan ISO 9001:2026'ya göre hazırlanması uygundur. 2015 sürümüne göre alınan belge için kısa süre sonra ayrıca geçiş çalışması gerekir.",
        tablo: {
          sutunlar: ["Durumunuz","Önerilen yol"],
          satirlar: [
            ["ISO 9001 belgeniz yok", "Sistemi baştan ISO 9001:2026'ya göre kurmak"],
            ["2015 sürümüne göre kuruluma başladınız", "Kalan çalışmayı yeni sürüme göre tamamlamak"],
            ["ISO 9001:2015 belgeniz var", "Fark analizi yapıp geçişi gözetim veya yeniden belgelendirme tetkikiyle birlikte planlamak"],
          ],
        },
        son:
          "[Global ACI geçiş şartlarına](https://global-aci.org/en/news/global-aci-publishes-transition-requirements-for-iso-90012026/) göre 31 Mart 2028'den sonra ilk belgelendirme yalnızca yeni sürüme göre yapılır. 2015 sürümüne göre verilen akredite belgeler 30 Eylül 2029'dan sonra geçerli sayılmaz. Belgeli kuruluşlar için ayrıntılar [ISO 9001:2026 geçiş danışmanlığı](/hizmetler/iso-9001-2026-gecis-danismanligi) sayfamızdadır.",
      },
      {
        baslik: "Belgelendirme denetiminden önce neler hazır olmalı?",
        metin:
          "Denetimden önce sistemin yazılmış olması yetmez, bir süre uygulanmış ve kayıt üretmiş olması gerekir. Başvurudan önce şu sorulara evet diyebilmelisiniz:",
        maddeler: [
          "Kapsam, gerçekte yaptığınız işi ve bütün lokasyonları anlatıyor mu?",
          "Kalite hedefleri ölçülüyor mu, son değerleri biliniyor mu?",
          "Bütün süreçleri kapsayan bir iç tetkik yapıldı mı?",
          "Yönetimin gözden geçirme toplantısı yapıldı ve kararlar yazıldı mı?",
          "İç tetkikte bulunan uygunsuzlukların nedeni bulunup kapatıldı mı?",
          "Çalışanlar kendi işiyle ilgili hedefi ve hata olduğunda ne yapacağını biliyor mu?",
          "Kritik tedarikçiler değerlendirildi mi?",
          "Ölçüm aletlerinin kalibrasyonu güncel mi?",
        ],
        son:
          "Danışmanlığın son aşamasında bu liste ekibinizle birlikte kontrol edilir, eksik kalan konular denetimden önce tamamlanır.",
      },
      {
        baslik: "ISO 9001 danışmanlık firması nasıl seçilir?",
        metin:
          "ISO 9001 danışmanlık firması seçilirken işleyişinizi ayrıntılı olarak inceleyen, dokümanları ekibinizle birlikte hazırlayan ve belge garantisi vermeyen bir firma aranmalıdır. Teklif alırken şunları sorun:",
        maddeler: [
          "Projede görev alacak danışman kim, sektörümüzde çalıştı mı?",
          "Çalışma uzaktan mı, işletmemizde mi yürütülecek, tercihimize göre planlanabiliyor mu?",
          "Dokümanlar bizim işimize göre mi hazırlanacak, hazır şablon mu verilecek?",
          "Çalışma ISO 9001:2026'ya göre mi yürütülecek?",
          "İç tetkiki kim yapacak, bizim ekibimiz de yetiştirilecek mi?",
          "Denetimde çıkan uygunsuzlukların kapatılmasına destek veriliyor mu?",
          "Belgelendirme ücretini teklife dahil veya ayrı olarak isteyebiliyor muyuz?",
        ],
        son:
          "Birkaç günde belge sözü veren veya işleyişinizi sormadan hazır doküman gönderen tekliflerde dikkatli olun. Uygulanmayan bir sistem denetimde de müşteri ziyaretinde de anlaşılır.",
      },
      {
        baslik: "ISO 9001 danışmanlığı almak zorunlu mu?",
        metin:
          "Hayır. ISO 9001 danışmanlık alınmasını şart koşmaz, sistemi kendi ekibiniz de kurabilir. Kalite deneyimi olan ve bu işe zaman ayırabilen bir çalışanınız varsa yalnızca eğitim veya denetim öncesi iç tetkik desteği yeterli olabilir.\n\n" +
          "ISO 9001 belgesinin kendisi de genel bir yasal zorunluluk değildir. Belge çoğunlukla müşteri, ihale veya sektör şartı olarak istenir. ISO standardı yayımlar, belgelendirme yapmaz ve belge düzenlemez. Bu iş bağımsız belgelendirme kuruluşlarınca yürütülür ([ISO](https://www.iso.org/certification.html)).\n\n" +
          "Ekibinizi hazırlamak için [ISO 9001 temel eğitimi](/egitimler/iso-9001-temel-egitimi) ve [ISO 9001 iç tetkikçi eğitimi](/egitimler/iso-9001-ic-tetkikci-egitimi) sayfalarımıza, küçük işletmeler için [KOBİ'ler için ISO 9001](/blog/iso-9001-kobiler-icin) yazımıza bakabilirsiniz.",
      },
      {
        baslik: "ISO 9001 hangi standartlarla birlikte kurulabilir?",
        metin:
          "ISO 9001, aynı ana yapıyı kullanan ISO 14001, ISO 45001 ve ISO 27001 ile birlikte kurulabilir. Doküman düzeni, iç tetkik ve yönetimin gözden geçirmesi ortak yürütülür.",
        tablo: {
          sutunlar: ["İhtiyaç","Birlikte ele alınan standart"],
          satirlar: [
            ["Atık, emisyon ve çevre izinlerinin yönetimi", "[ISO 14001](/hizmetler/iso-14001-danismanligi)"],
            ["İş kazası ve meslek hastalığı risklerinin yönetimi", "[ISO 45001](/hizmetler/iso-45001-danismanligi)"],
            ["Müşteri verisi ve bilgi güvenliği", "[ISO 27001](/hizmetler/iso-27001-danismanligi)"],
            ["Otomotiv ana sanayisine parça üretimi", "[IATF 16949](/hizmetler/iatf-16949-danismanligi)"],
            ["Tıbbi cihaz üretimi", "[ISO 13485](/hizmetler/iso-13485-danismanligi)"],
          ],
        },
        son:
          "Birden fazla sistemi aynı anda kuracaksanız [entegre yönetim sistemi danışmanlığı](/hizmetler/entegre-yonetim-sistemi-danismanligi) tekrarlanan işi azaltır.",
      },
      {
        baslik: "ISO 9001 danışmanlığı online alınabilir mi?",
        metin:
          "Evet. DVN Cert, ISO 9001 danışmanlığını tercihinize göre uzaktan, işletmenizde veya ikisini birleştirerek yürütür. Müşterilerimiz genellikle çevrim içi çalışmayı tercih eder.",
        tablo: {
          sutunlar: ["Çalışma şekli","Nasıl ilerler?","Ne zaman uygundur?"],
          satirlar: [
            ["Uzaktan", "Görüşmeler, doküman hazırlığı ve eğitimler çevrim içi bağlantıyla yapılır", "Zamanı esnek kullanmak isteyen veya farklı şehirlerde ekibi olan kuruluşlar"],
            ["İşletmenizde", "Danışman süreçleri yerinde inceler, ekiple yüz yüze çalışır", "Üretim ve saha adımlarını yerinde göstermek isteyen kuruluşlar"],
            ["Karma", "Doküman ve eğitim uzaktan, gerekli görülen incelemeler yerinde yapılır", "İki yöntemi birlikte kullanmak isteyen kuruluşlar"],
          ],
        },
        son:
          "Uzaktan çalışmada da sistem hazır şablonla kurulmaz. Süreçler ekibinizle görüşülerek, ekran paylaşımı, kayıt örnekleri ve gerektiğinde görüntülü saha turuyla incelenir. Çalışma şekli ve belgelendirme ücretinin teklife dahil edilip edilmeyeceği ön görüşmede tercihinize göre belirlenir.",
      },
      {
        baslik: "DVN Cert ISO 9001 danışmanlığını nerede veriyor?",
        metin:
          "DVN Cert, ISO 9001 danışmanlığını Türkiye genelinde verir. Merkezimiz İstanbul Pendik'tedir.\n\n" +
          "DVN Cert 300'ü aşkın müşteriye hizmet vermiş, 20'den fazla sektörde 2.000'i aşkın denetim gerçekleştirmiştir. İşletmeniz için kapsamı görüşmek üzere [bizimle iletişime geçebilir](/iletisim) veya [danışmanlık başvurusu](/basvuru?tur=danismanlik) yapabilirsiniz.",
      },
    ],
    kaynaklar: [
      { ad: "ISO 9001:2026 Kalite yönetim sistemleri, Şartlar", kurum: "ISO", url: "https://www.iso.org/standard/88464.html" },
      { ad: "ISO 9001:2026 geçiş şartları", kurum: "Global ACI", url: "https://global-aci.org/en/news/global-aci-publishes-transition-requirements-for-iso-90012026/" },
      { ad: "Belgelendirme hakkında", kurum: "ISO", url: "https://www.iso.org/certification.html" },
    ],
  },
};

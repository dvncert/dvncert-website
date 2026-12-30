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
  "iso-50001-danismanligi": {
    bolumler: [
      {
        baslik: "ISO 50001 zorunlu mu, kimler belge almalı?",
        metin:
          "ISO 50001 her kuruluş için zorunlu değildir. Ancak [enerji verimliliği yönetmeliği](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=15437&MevzuatTur=7&MevzuatTertip=5) (madde 8/2), enerji yöneticisi görevlendirmekle veya enerji yönetim birimi kurmakla yükümlü olan aşağıdaki işletme ve binalardan TS EN ISO 50001 sistemini kurup belgelendirmelerini ister.",
        tablo: {
          sutunlar: ["Kuruluş","Yükümlülük sınırı (madde 9)"],
          satirlar: [
            ["Endüstriyel işletme", "Yıllık enerji tüketimi 1.000 TEP ve üzeri"],
            ["Ticari bina ve hizmet binası", "İnşaat alanı en az 20.000 m² veya yıllık tüketim 500 TEP ve üzeri"],
            ["Kamu binası", "İnşaat alanı en az 10.000 m² veya yıllık tüketim 250 TEP ve üzeri"],
            ["Organize sanayi bölgesi", "Bölgede faal en az 50 işletme bulunması"],
          ],
        },
        son:
          "Enerji yöneticisi görevlendirmekle yükümlü elektrik üretim tesisleri de bu kapsamdadır. TEP, farklı enerji kaynaklarını tek birimde toplamaya yarayan ton eşdeğer petrol birimidir. Sınır değerlendirilirken son üç yılın ortalama tüketimine bakılır.\n\n" +
          "Yönetmelik bu yükümlülük için son tarihi 2023 yılı sonu olarak belirlemiştir (geçici madde 14). Kapsama girip girmediğini takip etmek işletmenin kendi sorumluluğundadır.",
      },
      {
        baslik: "ISO 50001 yükümlülüğü yerine getirilmezse ne olur?",
        metin:
          "[Enerji Verimliliği Kanunu](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5627&MevzuatTur=1&MevzuatTertip=5) (madde 10), enerji yönetimiyle ilgili kanun ve yönetmelik hükümlerine aykırılıkta işletmenin önce ihtar edilmesini öngörür. Aykırılık otuz gün içinde giderilmezse idari para cezası verilir. Bu cezanın 2027 yılı tutarı 829.150 TL'dir.\n\n" +
          "Aynı aykırılık bir yıl içinde tekrarlanırsa ceza artırılarak uygulanır. Belgelendirme otuz günde tamamlanabilecek bir çalışma olmadığından, kapsama giren işletmelerin ihtarı beklemeden hazırlığa başlaması uygundur.",
      },
      {
        baslik: "Yükümlü işletme ISO 50001 belgesini nereden almalı?",
        metin:
          "Yönetmelik, yükümlü kuruluşların belgelendirmesinde Türk Akreditasyon Kurumu (TÜRKAK) tarafından akredite edilmiş kuruluşları arar. Bu ifade 21 Eylül 2024 değişikliğiyle eklenmiştir. Belgelendirme teklifi alırken kuruluşun ISO 50001 kapsamındaki akreditasyonunu ve geçerlilik tarihini TÜRKAK kayıtlarından kontrol edin.\n\n" +
          "Yükümlü değilseniz bu şart sizin için yönetmelikten doğmaz. Bu durumda TÜRKAK, DAkkS, IAS veya UAF gibi akreditasyon seçenekleri, belgeyi isteyen müşterinin veya ihale şartnamesinin beklentisine göre değerlendirilir. DVN Cert, hangi akreditasyona ihtiyaç duyduğunuzu teklif aşamasında sorar. Karar tablosu için [TÜRKAK mı IAS mı](/blog/turkak-ias-farki) yazımıza bakabilirsiniz.",
      },
      {
        baslik: "ISO 50001 danışmanlığında hangi çalışmalar yapılır?",
        metin:
          "ISO 50001 danışmanlığında enerji verileri toplanır, en çok enerji tüketen alanlar belirlenir ve iyileşmeyi gösterecek ölçüm düzeni kurulur. Standardın maddelerine göre çalışma şöyle ilerler:",
        tablo: {
          sutunlar: ["Madde","Danışmanlıkta yapılan çalışma","Ortaya çıkan sonuç"],
          satirlar: [
            ["4. Kuruluşun bağlamı", "Kapsam ve sınırlar, yasal şartlar ve iklim değişikliğinin kuruluşla ilgisi değerlendirilir", "Kapsam ve sınırlar"],
            ["5. Liderlik", "Enerji politikası hazırlanır, enerji yönetim ekibi kurulur", "Politika, görev ve yetkiler"],
            ["6. Planlama", "Enerji gözden geçirmesi yapılır, göstergeler, referans ve hedefler belirlenir", "Önemli enerji kullanımları, eylem planı"],
            ["7. Destek", "Yetkinlik, farkındalık ve doküman düzeni ele alınır", "Eğitim kayıtları"],
            ["8. Operasyon", "İşletme ve bakım kriterleri, tasarım ve satın alma kuralları belirlenir", "Kontrol kriterleri, satın alma şartları"],
            ["9. Performans değerlendirme", "Enerji performansı ve yasal uygunluk izlenir, iç tetkik yapılır", "Performans sonuçları, tetkik raporu"],
            ["10. İyileştirme", "Sapmaların nedeni bulunur, enerji performansındaki iyileşme gösterilir", "Düzeltici faaliyet, iyileşme kanıtı"],
          ],
        },
      },
      {
        baslik: "ISO 50001 için hangi veriler gerekir?",
        metin:
          "Çalışmaya enerji faturaları, üretim miktarları ve ekipman bilgileriyle başlanır. Her makinede ayrı sayaç bulunması başlangıç için şart değildir. Eksik ölçümler veri toplama planında ele alınır.",
        tablo: {
          sutunlar: ["Veri","Ne için kullanılır?"],
          satirlar: [
            ["Elektrik, doğal gaz ve diğer yakıt faturaları", "Toplam tüketimi ve yıllar içindeki değişimi görmek"],
            ["Üretim miktarı, çalışma saati, hava sıcaklığı", "Tüketimi etkileyen değişkenleri belirlemek"],
            ["Ekipman listesi, güçleri ve çalışma süreleri", "Önemli enerji kullanımlarını bulmak"],
            ["Ana ve ara sayaç kayıtları", "Bölüm veya hat bazında izleme yapmak"],
            ["Önceki enerji etüdü raporları", "İyileştirme fırsatlarını değerlendirmek"],
            ["Bakım ve kalibrasyon kayıtları", "Ekipman verimini ve ölçümün güvenilirliğini görmek"],
          ],
        },
      },
      {
        baslik: "Enerji performans göstergesi nasıl belirlenir?",
        metin:
          "Enerji performans göstergesi, enerji tüketimini onu etkileyen işle birlikte gösteren ölçüdür. Yalnızca toplam faturaya bakmak yanıltabilir, çünkü üretim arttığında tüketim de artar.\n\n" +
          "Örneğin bir fabrika ilk yıl 1.000 ton üretim için 500.000 kWh, ikinci yıl 1.200 ton için 540.000 kWh kullanmış olsun. Toplam tüketim artmıştır, ton başına tüketim ise 500 kWh'ten 450 kWh'e inmiştir. Bu rakamlar yalnızca hesabı göstermek içindir.\n\n" +
          "Üretimden bağımsız sabit bir tüketim varsa ton başına tüketim tek başına yeterli olmaz. Bu durumda üretim ve hava sıcaklığı gibi değişkenleri hesaba katan bir model kurulur, sonuç aynı koşullara göre düzeltilmiş başlangıç referansıyla karşılaştırılır.",
      },
      {
        baslik: "Enerji etüdü yaptırmak ISO 50001 yerine geçer mi?",
        metin:
          "Hayır. Enerji etüdü ve ISO 50001 belgelendirmesi yönetmelikte ayrı yükümlülüklerdir. 1.000 TEP ve üzeri tüketen endüstriyel işletmeler etüdü dört yılda bir, kapsamdaki binalar yedi yılda bir yeniler (madde 10).\n\n" +
          "Etüt raporu ISO 50001 çalışmasında enerji gözden geçirmesine veri sağlar. Etüdü yetkili şirketler veya gerekli sertifikaya sahip personel yapar. Bu konuda ekibinizi [enerji verimliliği ve enerji etüdü eğitimi](/egitimler/enerji-verimliligi-enerji-etudu-egitimi) ile hazırlayabilirsiniz.",
      },
      {
        baslik: "ISO 50001 yenilenecek mi, 2018 sürümüyle başlanır mı?",
        metin:
          "Evet, çalışmaya ISO 50001:2018 ile başlanabilir. Yürürlükteki sürüm budur ve 2024'te iklim değişikliğiyle ilgili kısa bir ek yayımlanmıştır. Aralık 2026 kayıtlarında standardın yeni bir sürümü için başlatılmış bir çalışma görünmemektedir.",
      },
      {
        baslik: "Belgelendirme denetiminden önce neler hazır olmalı?",
        metin:
          "Denetimden önce sistemin bir süre uygulanmış ve enerji performansındaki değişimi gösterecek veriyi üretmiş olması gerekir. Başvurudan önce şu sorulara evet diyebilmelisiniz:",
        maddeler: [
          "Kapsam ve sınırlar içindeki bütün enerji kaynakları hesaba katıldı mı?",
          "Önemli enerji kullanımları ve bunları etkileyen değişkenler belirlendi mi?",
          "Göstergeler başlangıç referansıyla karşılaştırıldı mı?",
          "Hedefler için sorumlusu, kaynağı ve takvimi belli eylem planları var mı?",
          "Beklenmeyen tüketim artışları incelendi mi?",
          "Yeni ekipman alımında enerji performansı değerlendiriliyor mu?",
          "Yasal yükümlülüklere uygunluk değerlendirildi mi?",
          "İç tetkik ve yönetimin gözden geçirmesi tamamlandı mı?",
        ],
      },
      {
        baslik: "ISO 50001 danışmanlık firması nasıl seçilir?",
        metin:
          "ISO 50001 danışmanlık firması seçilirken doküman hazırlamanın yanında enerji verisini çözümleyebilen bir ekip aranmalıdır. Teklif alırken şunları sorun:",
        maddeler: [
          "Projede görev alacak danışmanın enerji yönetimi deneyimi nedir?",
          "Göstergeler ve başlangıç referansı bizim verilerimizle mi oluşturulacak?",
          "Enerji etüdü, ölçüm cihazı ve sayaç bedelleri teklife dahil mi?",
          "Çalışma uzaktan mı, tesisimizde mi yürütülecek?",
          "Yasal yükümlülüğümüz değerlendirilecek mi?",
          "Belgelendirme ücreti dahilse belge hangi kuruluştan alınacak, akreditasyonu bizim için yeterli mi?",
        ],
        son:
          "Verilerinizi görmeden belirli bir tasarruf oranı veya kesin belge sözü veren tekliflerde dikkatli olun.",
      },
      {
        baslik: "ISO 50001 danışmanlığı online alınabilir mi?",
        metin:
          "Evet. DVN Cert, ISO 50001 danışmanlığını tercihinize göre uzaktan, tesisinizde veya ikisini birleştirerek yürütür. Fatura, üretim ve sayaç verileri çevrim içi ortamda incelenebilir.\n\n" +
          "Ekipmanların ve ölçüm noktalarının yerinde görülmesi gereken konular ön görüşmede belirlenir. Belgelendirme ücretinin teklife dahil edilip edilmeyeceği de tercihinize göre kararlaştırılır.\n\n" +
          "DVN Cert, danışmanlığı Türkiye genelinde verir. Kapsamı görüşmek için [bizimle iletişime geçebilir](/iletisim) veya [danışmanlık başvurusu](/basvuru?tur=danismanlik) yapabilirsiniz.",
      },
    ],
    kaynaklar: [
      { ad: "ISO 50001:2018 Enerji yönetim sistemleri", kurum: "ISO", url: "https://www.iso.org/standard/69426.html" },
      { ad: "Enerji Kaynaklarının ve Enerjinin Kullanımında Verimliliğin Artırılmasına Dair Yönetmelik", kurum: "Mevzuat Bilgi Sistemi", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=15437&MevzuatTur=7&MevzuatTertip=5" },
      { ad: "5627 sayılı Enerji Verimliliği Kanunu", kurum: "Mevzuat Bilgi Sistemi", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5627&MevzuatTur=1&MevzuatTertip=5" },
      { ad: "21 Eylül 2024 tarihli yönetmelik değişikliği", kurum: "Resmî Gazete", url: "https://www.resmigazete.gov.tr/eskiler/2024/09/20240921-4.htm" },
    ],
  },
  "iso-27001-danismanligi": {
    bolumler: [
      {
        baslik: "ISO 27001 danışmanlığında hangi çalışmalar yapılır?",
        metin:
          "ISO 27001 danışmanlığında korunması gereken bilgiler belirlenir, riskler değerlendirilir ve bu risklere uygun güvenlik kontrolleri uygulanır. Standardın maddelerine göre çalışma şöyle ilerler:",
        tablo: {
          sutunlar: ["Madde","Danışmanlıkta yapılan çalışma","Ortaya çıkan sonuç"],
          satirlar: [
            ["4. Kuruluşun bağlamı", "Müşteri şartları, yasal şartlar ve sistemin sınırları belirlenir", "Kapsam dokümanı"],
            ["5. Liderlik", "Üst yönetimin rolü ve bilgi güvenliği sorumlulukları netleştirilir", "Politika, görev ve yetkiler"],
            ["6. Planlama", "Riskler değerlendirilir, uygulanacak kontroller seçilir", "Risk işleme planı, uygulanabilirlik bildirgesi"],
            ["7. Destek", "Yetkinlik, farkındalık ve doküman düzeni ele alınır", "Eğitim kayıtları"],
            ["8. Operasyon", "Risk işleme planı uygulanır, değişiklikler kontrol edilir", "Uygulanan kontroller ve kayıtları"],
            ["9. Performans değerlendirme", "Kontrollerin etkinliği ölçülür, iç tetkik yapılır", "Ölçüm sonuçları, tetkik raporu"],
            ["10. İyileştirme", "Uygunsuzlukların nedeni bulunur ve giderilir", "Kapatılmış düzeltici faaliyetler"],
          ],
        },
      },
      {
        baslik: "ISO 27001 kapsamı nasıl belirlenir?",
        metin:
          "Kapsam, bilgi güvenliği yönetim sisteminin hangi hizmetleri, birimleri, lokasyonları ve sistemleri içerdiğini gösterir. Müşteriniz hangi hizmetinizi güvence altında görmek istiyorsa kapsam o hizmeti açıkça içermelidir.\n\n" +
          "Bir yazılım firması kapsamına yazılım geliştirme, bulut ortamı ve destek hizmetini alabilir. Barındırma dış firmadan alınıyorsa bu tedarikçiyle olan bağlantı da değerlendirilir. Yalnızca bilgi işlem birimini kapsama almak, müşteri verisi başka birimlerde işleniyorsa beklentiyi karşılamayabilir.",
      },
      {
        baslik: "ISO 27001 risk değerlendirmesi nasıl yapılır?",
        metin:
          "Risk değerlendirmesinde bilginin gizliliğini, bütünlüğünü ve erişilebilirliğini bozabilecek durumlar belirlenir, olasılık ve etkilerine göre sıralanır. Standart belirli bir puanlama yöntemi şart koşmaz. Kullanılan yöntemin tutarlı ve karşılaştırılabilir sonuç vermesi gerekir.",
        tablo: {
          sutunlar: ["Örnek risk","Olası etki","Ele alma yolu"],
          satirlar: [
            ["İşten ayrılan çalışanın hesabının açık kalması", "Müşteri verisine yetkisiz erişim", "Ayrılış günü hesap kapatma, düzenli yetki kontrolü"],
            ["Fidye yazılımı bulaşması", "Dosyalara erişilememesi, hizmetin durması", "Ayrı ortamda yedek, geri yükleme denemesi, güncelleme takibi"],
            ["Dizüstü bilgisayarın çalınması", "Cihazdaki bilginin açığa çıkması", "Disk şifreleme, uzaktan silme"],
            ["Bulut hizmetinin yanlış ayarlanması", "Dosyaların herkese açık hale gelmesi", "Yapılandırma standardı ve düzenli kontrol"],
          ],
        },
        son:
          "Her riskin bir sahibi olur. Risk sahibi işleme planını ve geriye kalan riski onaylar.",
      },
      {
        baslik: "Uygulanabilirlik bildirgesi nasıl hazırlanır?",
        metin:
          "Uygulanabilirlik bildirgesi, risk değerlendirmesinden sonra gerekli kontrolleri ve bunların uygulanma durumunu gösterir. Ek A'daki 93 kontrolün tümünü uygulamak zorunlu değildir, ancak hariç tutulan her kontrolün gerekçesi yazılır.",
        tablo: {
          sutunlar: ["Kontrol","Durum","Örnek gerekçe"],
          satirlar: [
            ["5.23 Bulut hizmetlerinin kullanımında bilgi güvenliği", "Uygulanıyor", "Müşteri verisi bulut ortamında tutuluyor"],
            ["8.13 Bilgi yedekleme", "Uygulanıyor", "Veri kaybı riski yüksek değerlendirildi"],
            ["8.28 Güvenli kodlama", "Uygulanıyor", "Müşterilere yazılım geliştiriliyor"],
            ["8.30 Dış kaynaklı geliştirme", "Hariç", "Geliştirme işi dışarıya verilmiyor"],
          ],
        },
        son:
          "\"Uygulanıyor\" yazılan her satırın karşılığı denetimde gösterilebilmelidir. Bildirge, kapsam veya riskler değiştiğinde güncellenir.",
      },
      {
        baslik: "ISO 27001 için hangi belge ve kayıtlar gerekir?",
        metin:
          "Yazılı olması gereken başlıca dokümanlar kapsam, bilgi güvenliği politikası, risk değerlendirme ve işleme yöntemi, uygulanabilirlik bildirgesi ve hedeflerdir. Bunların yanında uygulamanın kanıtı olan kayıtlar tutulur.",
        tablo: {
          sutunlar: ["Konu","Saklanan kanıt örneği"],
          satirlar: [
            ["Riskler", "Risk değerlendirme sonuçları, risk işleme sonuçları"],
            ["Yetkinlik", "Eğitim ve farkındalık kayıtları"],
            ["Erişim", "Yetki talebi, onayı ve düzenli yetki kontrolü"],
            ["Yedekleme", "Yedekleme raporu, geri yükleme denemesi"],
            ["Olaylar", "Olay kaydı, yapılan müdahale ve çıkarılan ders"],
            ["Tedarikçiler", "Güvenlik şartları, sözleşme ve değerlendirme"],
            ["Denetim ve yönetim", "İç tetkik raporu, gözden geçirme kararları"],
          ],
        },
        son:
          "Kayıtların ayrı formlarda tutulması gerekmez. Kullandığınız destek, insan kaynakları veya bulut yönetim yazılımından alınan raporlar da kanıt olabilir.",
      },
      {
        baslik: "ISO 27001 hangi sektörlerde yasal olarak zorunlu?",
        metin:
          "Bütün firmaları kapsayan genel bir ISO 27001 zorunluluğu yoktur. Ancak aşağıdaki faaliyetleri yürüten kuruluşlardan kendi mevzuatları gereği ISO 27001 belgesi istenir.",
        tablo: {
          sutunlar: ["Kim yükümlü?","Dayanak","Aranan akreditasyon"],
          satirlar: [
            ["Kurulu gücü 100 MWe ve üzeri elektrik üretim tesisleri (OSB üretim lisansları hariç)", "[Elektrik Piyasası Lisans Yönetmeliği](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=18985&MevzuatTur=7&MevzuatTertip=5), madde 30", "TÜRKAK"],
            ["Elektrik iletim, piyasa işletim ve dağıtım lisansı sahipleri (OSB dağıtım lisansları hariç), görevli tedarik şirketleri", "Aynı yönetmelik, madde 31, 32, 33 ve 34", "TÜRKAK"],
            ["Doğal gaz iletim lisansı sahipleri, sevkiyat kontrol merkezi kurmakla yükümlü dağıtım şirketleri", "[Doğal Gaz Piyasası Lisans Yönetmeliği](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5717&MevzuatTur=7&MevzuatTertip=5), madde 21 ve 28", "TÜRKAK"],
            ["Rafinerici lisansı sahipleri", "[Petrol Piyasası Lisans Yönetmeliği değişikliği](https://www.resmigazete.gov.tr/eskiler/2017/07/20170713-6.htm), madde 20", "TÜRKAK"],
            ["Elektrikli araç şarj ağı işletmecileri", "[Şarj Hizmeti Yönetmeliği](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=39454&MevzuatTur=7&MevzuatTertip=5), madde 18 ve geçici madde 4", "Metinde belirtilmemiş"],
            ["BTK düzenlemesine göre yükümlü elektronik haberleşme işletmecileri", "[Şebeke ve Bilgi Güvenliği Yönetmeliği](https://www.resmigazete.gov.tr/eskiler/2014/07/20140713-4.htm), madde 36", "Akredite kuruluş"],
            ["e-Fatura özel entegratörleri", "[GİB Özel Entegrasyon Kılavuzu](https://ebelge.gib.gov.tr/dosyalar/kilavuzlar/e-Fatura_Uygulamasi_Ozel_Entegrasyon_Kilavuzu_v1.14.pdf), Haziran 2026", "TÜRKAK"],
            ["Yetkilendirilmiş yükümlü sertifikası (YYS) başvurusu yapan firmalar", "[Gümrük İşlemlerinin Kolaylaştırılması Yönetmeliği](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=19689&MevzuatTur=7&MevzuatTertip=5), madde 10", "Avrupa Akreditasyon Birliği karşılıklı tanıma anlaşmasını imzalamış kurum"],
          ],
        },
        son:
          "Mart 2026'da mevcut şarj ağı işletmecilerine sistemlerini ISO 27001 belgeli hale getirmeleri için bir yıl süre verilmiştir. e-Fatura özel entegratörlerinden ISO 22301 ve ISO 20000 belgeleri, YYS başvurusunda ise ISO 9001 belgesi de istenir. Gümrük mevzuatındaki şart yalnızca bu statüyü almak isteyen firmalar içindir.\n\n" +
          "Bu tablo Aralık 2026'da incelenen resmî metinlere dayanır ve bütün sektörleri kapsamaz. Başvurudan önce ilgili kurumun güncel düzenlemesini kontrol edin.",
      },
      {
        baslik: "Yasal zorunluluk yoksa ISO 27001 belgesi neden istenir?",
        metin:
          "Belge, bu sektörlerin dışında çoğunlukla ihale şartı veya müşteri sözleşmesi nedeniyle istenir. Müşterisinin verisini işleyen yazılım, barındırma ve destek firmaları bu taleple sık karşılaşır.\n\n" +
          "Belgeyi bir düzenleme, ihale veya müşteri şartı için alacaksanız hangi akreditasyonun kabul edildiğini önceden öğrenin. Mevzuat belirli bir akreditasyon istemiyorsa TÜRKAK, DAkkS, IAS veya UAF gibi seçenekler değerlendirilebilir. DVN Cert, hangisine ihtiyaç duyduğunuzu teklif aşamasında sorar. Karar tablosu için [TÜRKAK mı IAS mı](/blog/turkak-ias-farki) yazımıza bakabilirsiniz.",
      },
      {
        baslik: "ISO 27001'in yanında hangi standartlar gerekir?",
        metin:
          "Çoğu kuruluş için başlangıç noktası ISO 27001'dir. İşlediğiniz veriye ve sunduğunuz hizmete göre aşağıdaki standartlar eklenebilir.",
        tablo: {
          sutunlar: ["İhtiyaç","Standart"],
          satirlar: [
            ["Kontrollerin nasıl uygulanacağına dair rehber", "ISO/IEC 27002"],
            ["Bilgi güvenliği risklerinin yönetimi için rehber", "ISO/IEC 27005"],
            ["Bulut hizmeti sunan veya kullanan kuruluşlar", "[ISO 27017](/hizmetler/iso-27017)"],
            ["Bulutta kişisel veri işleyen hizmet sağlayıcılar", "[ISO 27018](/hizmetler/iso-27018)"],
            ["Kişisel verilerin sistemli yönetimi", "[ISO 27701](/hizmetler/iso-27701-danismanligi)"],
            ["Kesinti ve felaket durumunda hizmetin sürmesi", "[ISO 22301](/hizmetler/iso-22301-danismanligi)"],
            ["Yapay zekâ geliştiren veya kullanan kuruluşlar", "[ISO 42001](/hizmetler/iso-42001-danismanligi)"],
          ],
        },
        son:
          "ISO 27002 ve ISO 27005 rehber standartlardır, bunlara göre yönetim sistemi belgesi alınmaz.",
      },
      {
        baslik: "2022 sürümünde hangi yeni kontroller var?",
        metin:
          "ISO/IEC 27001:2022 Ek A'ya 11 yeni kontrol eklenmiştir. Sistemini 2013 sürümüne göre kurmuş kuruluşların özellikle bu konuları gözden geçirmesi gerekir:",
        maddeler: [
          "Tehdit istihbaratı (5.7)",
          "Bulut hizmetlerinin kullanımında bilgi güvenliği (5.23)",
          "İş sürekliliği için bilgi ve iletişim teknolojilerinin hazır olması (5.30)",
          "Fiziksel güvenliğin izlenmesi (7.4)",
          "Yapılandırma yönetimi (8.9)",
          "Bilgi silme (8.10)",
          "Veri maskeleme (8.11)",
          "Veri sızıntısını önleme (8.12)",
          "İzleme faaliyetleri (8.16)",
          "Web filtreleme (8.23)",
          "Güvenli kodlama (8.28)",
        ],
        son:
          "2013 sürümünden geçiş süresi 31 Ekim 2025'te dolmuştur. Yeni kurulumlar 2022 sürümüne ve iklim değişikliğiyle ilgili 2024 ekine göre yapılır.",
      },
      {
        baslik: "Belgelendirme denetiminden önce neler hazır olmalı?",
        metin:
          "Denetimden önce kontrollerin uygulanmış ve kayıt üretmiş olması gerekir. Başvurudan önce şu sorulara evet diyebilmelisiniz:",
        maddeler: [
          "Kapsam, müşterilere verdiğiniz hizmeti doğru anlatıyor mu?",
          "Risk sahipleri işleme planını ve kalan riskleri onayladı mı?",
          "Uygulanabilirlik bildirgesi gerçek durumla aynı mı?",
          "Ayrılan çalışanların hesapları kapatıldı mı?",
          "Yedekten geri yükleme denendi mi?",
          "Çalışanlar şüpheli bir durumu kime bildireceğini biliyor mu?",
          "Kritik tedarikçilerin güvenlik şartları yazılı mı?",
          "İç tetkik ve yönetimin gözden geçirmesi tamamlandı mı?",
        ],
      },
      {
        baslik: "ISO 27001 danışmanlık firması nasıl seçilir?",
        metin:
          "ISO 27001 danışmanlık firması seçilirken riskleri sizin sistemlerinize göre değerlendiren ve bilgi işlem ekibinizle birlikte çalışan bir firma aranmalıdır. Teklif alırken şunları sorun:",
        maddeler: [
          "Projede görev alacak danışmanın bilgi güvenliği deneyimi nedir?",
          "Risk değerlendirmesi bizim ekibimizle mi yapılacak, hazır liste mi verilecek?",
          "Teknik önlemleri kim uygulayacak, yazılım ve lisans bedelleri teklife dahil mi?",
          "Sızma testi gerekiyorsa teklife dahil mi, kim yapacak?",
          "Danışman hangi bilgilerimize erişecek, gizlilik sözleşmesi yapılacak mı?",
          "Belgelendirme ücreti dahilse belge hangi kuruluştan alınacak, akreditasyonu bizim için yeterli mi?",
        ],
        son:
          "Sistemlerinizi sormadan hazır politika seti gönderen veya kesin belge sözü veren tekliflerde dikkatli olun.",
      },
      {
        baslik: "ISO 27001 danışmanlığı online alınabilir mi?",
        metin:
          "Evet. DVN Cert, ISO 27001 danışmanlığını tercihinize göre uzaktan, işletmenizde veya ikisini birleştirerek yürütür. Risk görüşmeleri, doküman hazırlığı ve eğitimler çevrim içi yapılabilir.\n\n" +
          "Sunucu odası, giriş kontrolü ve arşiv gibi fiziksel güvenlik konularının nasıl inceleneceği ön görüşmede belirlenir. Belgelendirme ücretinin teklife dahil edilip edilmeyeceği de tercihinize göre kararlaştırılır.\n\n" +
          "DVN Cert, danışmanlığı Türkiye genelinde verir. Kapsamı görüşmek için [bizimle iletişime geçebilir](/iletisim) veya [danışmanlık başvurusu](/basvuru?tur=danismanlik) yapabilirsiniz.",
      },
    ],
    kaynaklar: [
      { ad: "ISO/IEC 27001:2022 Bilgi güvenliği yönetim sistemleri", kurum: "ISO", url: "https://www.iso.org/standard/27001" },
      { ad: "ISO/IEC 27002:2022 Bilgi güvenliği kontrolleri", kurum: "ISO", url: "https://www.iso.org/standard/75652.html" },
      { ad: "Elektrik Piyasası Lisans Yönetmeliği", kurum: "Mevzuat Bilgi Sistemi", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=18985&MevzuatTur=7&MevzuatTertip=5" },
      { ad: "e-Fatura Özel Entegrasyon Kılavuzu, Haziran 2026", kurum: "GİB", url: "https://ebelge.gib.gov.tr/dosyalar/kilavuzlar/e-Fatura_Uygulamasi_Ozel_Entegrasyon_Kilavuzu_v1.14.pdf" },
      { ad: "Gümrük İşlemlerinin Kolaylaştırılması Yönetmeliği", kurum: "Mevzuat Bilgi Sistemi", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=19689&MevzuatTur=7&MevzuatTertip=5" },
      { ad: "Şebeke ve Bilgi Güvenliği Yönetmeliği", kurum: "Resmî Gazete", url: "https://www.resmigazete.gov.tr/eskiler/2014/07/20140713-4.htm" },
    ],
  },
  "iso-42001-danismanligi": {
    bolumler: [
      {
        baslik: "ISO 42001 danışmanlığında hangi çalışmalar yapılır?",
        metin:
          "ISO 42001 danışmanlığında kuruluşun kullandığı ve geliştirdiği yapay zekâ sistemleri belirlenir, riskleri ve insanlar üzerindeki etkileri değerlendirilir, kullanım kuralları kurulur. Standardın maddelerine göre çalışma şöyle ilerler:",
        tablo: {
          sutunlar: ["Madde","Danışmanlıkta yapılan çalışma","Ortaya çıkan sonuç"],
          satirlar: [
            ["4. Kuruluşun bağlamı", "Kuruluşun yapay zekâdaki rolü, beklentiler ve sınırlar belirlenir", "Kapsam dokümanı"],
            ["5. Liderlik", "Yapay zekâ politikası hazırlanır, sorumlular atanır", "Politika, görev ve yetkiler"],
            ["6. Planlama", "Risk değerlendirmesi yapılır, kontroller seçilir, etki değerlendirme yöntemi kurulur", "Risk işleme planı, uygulanabilirlik bildirgesi"],
            ["7. Destek", "Yetkinlik, farkındalık ve doküman düzeni ele alınır", "Eğitim kayıtları"],
            ["8. Operasyon", "Risk işleme planı uygulanır, sistemlerin etkileri değerlendirilir", "Etki değerlendirmeleri, uygulama kayıtları"],
            ["9. Performans değerlendirme", "Sistemler ve kontroller izlenir, iç tetkik yapılır", "İzleme sonuçları, tetkik raporu"],
            ["10. İyileştirme", "Hatalı sonuçların ve uygunsuzlukların nedeni bulunur", "Düzeltici faaliyet kayıtları"],
          ],
        },
      },
      {
        baslik: "Yapay zekâ envanteri nasıl çıkarılır?",
        metin:
          "Yapay zekâ envanteri, kuruluşta kullanılan bütün yapay zekâ araçlarını amacı, verisi ve sorumlusuyla birlikte gösteren listedir. Çalışanların kendi hesaplarıyla kullandığı araçlar ve satın alınan yazılımların içindeki yapay zekâ özellikleri de listeye alınır.",
        tablo: {
          sutunlar: ["Örnek sistem","Kullanım amacı","Öncelikle sorulacak soru"],
          satirlar: [
            ["Üretken yapay zekâ sohbet aracı", "Metin yazma, özetleme, çeviri", "Çalışanlar hangi bilgileri araca giriyor?"],
            ["Müşteri hizmetleri sohbet botu", "Soruları yanıtlama", "Müşteri yapay zekâyla görüştüğünü biliyor mu?"],
            ["Özgeçmiş ön eleme aracı", "Aday sıralama", "Sonuç bir gruba karşı ayrımcılık yaratıyor mu?"],
            ["Görüntüyle kalite kontrol", "Hatalı ürünü ayırma", "Işık veya ürün değişince doğruluk düşüyor mu?"],
            ["Talep tahmin modeli", "Stok ve üretim planı", "Tahmin sapınca kim müdahale ediyor?"],
          ],
        },
      },
      {
        baslik: "Yapay zekâ risk değerlendirmesi ile etki değerlendirmesi arasındaki fark nedir?",
        metin:
          "Risk değerlendirmesi yapay zekânın kuruluşun hedeflerine etkisine, etki değerlendirmesi ise sistemin kişiler ve toplum üzerindeki sonuçlarına odaklanır. ISO 42001 ikisini de ister.",
        tablo: {
          sutunlar: ["Konu","Risk değerlendirmesi","Etki değerlendirmesi"],
          satirlar: [
            ["Temel soru", "Bu sistem kuruluşa ne kaybettirebilir?", "Bu sistem insanları nasıl etkileyebilir?"],
            ["Örnek", "Hatalı tahmin nedeniyle fazla stok", "Uygun bir adayın haksız yere elenmesi"],
            ["İlgili standart", "ISO/IEC 23894", "ISO/IEC 42005"],
            ["Çıktı", "Risk işleme planı", "Etki değerlendirme kaydı"],
          ],
        },
        son:
          "Etki değerlendirmesinin sonucu risk değerlendirmesinde de dikkate alınır. Sistemin amacı, verisi veya kullanıcı grubu değiştiğinde değerlendirme yenilenir.",
      },
      {
        baslik: "ISO 42001 Ek A kontrolleri hangi konuları kapsar?",
        metin:
          "ISO/IEC 42001 Ek A, dokuz konu altında 38 kontrol içerir. Kuruluş bu kontrolleri risklerine göre seçer ve hariç tuttuklarının gerekçesini uygulanabilirlik bildirgesine yazar.",
        tablo: {
          sutunlar: ["Konu","Uygulama örneği"],
          satirlar: [
            ["A.2 Yapay zekâ politikaları", "Hangi araçların hangi işlerde kullanılabileceğinin yazılması"],
            ["A.3 İç organizasyon", "Her sistem için sorumlu atanması, sorun bildirme yolu"],
            ["A.4 Kaynaklar", "Veri, araç, altyapı ve uzmanlığın kayda geçirilmesi"],
            ["A.5 Etkilerin değerlendirilmesi", "Kişiler ve toplum üzerindeki sonuçların incelenmesi"],
            ["A.6 Yaşam döngüsü", "Gereksinim, test, devreye alma, izleme ve olay kayıtları"],
            ["A.7 Veri", "Verinin kaynağı, kalitesi ve hazırlanma yöntemi"],
            ["A.8 İlgili taraflara bilgi", "Kullanıcı bilgilendirmesi, olayların duyurulması"],
            ["A.9 Kullanım", "Amaç dışı kullanımın önlenmesi, insan gözetimi"],
            ["A.10 Üçüncü taraflar", "Model ve yazılım sağlayıcılarıyla sorumluluk paylaşımı"],
          ],
        },
      },
      {
        baslik: "Çalışanların yapay zekâ kullanımı için hangi kurallar gerekir?",
        metin:
          "Çalışanlar için onaylı araçları, girilmemesi gereken bilgileri ve sonucun nasıl kontrol edileceğini anlatan kısa bir kullanım kuralı gerekir. Kural en az şu konuları açıklamalıdır:",
        maddeler: [
          "İş için kullanılabilecek araçlar ve hesap türleri",
          "Araca girilmeyecek bilgiler: kişisel veriler, müşteri sırları, parolalar ve yayımlanmamış mali bilgiler",
          "Yapay zekâ çıktısını kullanmadan önce kimin kontrol edeceği",
          "Yapay zekâ kullanıldığının ne zaman belirtileceği",
          "Hatalı veya sakıncalı bir sonucun kime bildirileceği",
          "Yeni bir araç için onayın nasıl alınacağı",
        ],
        son:
          "Kişisel veri girilen araçlarda kişisel verilerin korunması mevzuatı ayrıca uygulanır. Kişisel Verileri Koruma Kurumu bu konuda [üretken yapay zekâ rehberi](https://www.kvkk.gov.tr/Icerik/8547/uretken-yapay-zeka-ve-kisisel-verilerin-korunmasi-rehberi-15-soruda) yayımlamıştır.",
      },
      {
        baslik: "ISO 42001 zorunlu mu?",
        metin:
          "Hayır, ISO 42001 gönüllü bir standarttır. Belge, müşterinin, yatırımcının veya ihale makamının talebiyle istenebilir. Faaliyet alanınızdaki kurumun yapay zekâ ve bilgi sistemleri kurallarını ayrıca kontrol edin.\n\n" +
          "Belge istenirse hangi akreditasyonun kabul edildiğini de önceden öğrenin. DVN Cert, hangi akreditasyona ihtiyaç duyduğunuzu teklif aşamasında sorar. Karar tablosu için [TÜRKAK mı IAS mı](/blog/turkak-ias-farki) yazımıza bakabilirsiniz.",
      },
      {
        baslik: "AB Yapay Zekâ Yasası Türkiye'deki firmaları etkiler mi?",
        metin:
          "Evet, etkileyebilir. [Yasanın 2. maddesi](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-2), AB pazarına yapay zekâ sistemi sunan sağlayıcıları nerede kurulu olduklarına bakmadan kapsar. Yapay zekâ sisteminin çıktısı AB'de kullanılıyorsa AB dışındaki sağlayıcı ve kullanıcılar da kapsama girer.",
        tablo: {
          sutunlar: ["Tarih","Uygulanmaya başlayan kurallar"],
          satirlar: [
            ["2 Şubat 2025", "Yasaklanan uygulamalar ve yapay zekâ okuryazarlığı"],
            ["2 Ağustos 2025", "Genel amaçlı yapay zekâ modelleri"],
            ["2 Ağustos 2026", "Şeffaflık yükümlülükleri"],
            ["2 Aralık 2027", "Ek III'teki yüksek riskli sistemler, örneğin işe alım ve kredi puanlama"],
            ["2 Ağustos 2028", "Ek I kapsamındaki ürünlerin içinde yer alan yüksek riskli sistemler"],
          ],
        },
        son:
          "Yüksek riskli sistemlere ait son iki tarih, 27 Temmuz 2026'da yürürlüğe giren değişiklikle ertelenmiştir. Avrupa Komisyonu'nun [uygulama takvimi](https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act) güncel durumu gösterir.\n\n" +
          "ISO 42001 belgesi bu yasaya uyum belgesi değildir. Hazırlıkta envanter, risk yönetimi ve insan gözetimi için düzen kurar, ürününüzün yasal yükümlülükleri ayrıca değerlendirilir.",
      },
      {
        baslik: "ISO 27001 belgesi olan firma ISO 42001'e nasıl geçer?",
        metin:
          "ISO 27001 sistemi kurulu olan firma, ortak yapıyı koruyup yapay zekâya özgü çalışmaları ekler. Doküman düzeni, iç tetkik, yönetimin gözden geçirmesi ve düzeltici faaliyet süreçleri ortak yürütülebilir.\n\n" +
          "Eklenmesi gereken başlıca konular yapay zekâ envanteri, etki değerlendirmesi, veri kalitesi, model testleri ve insan gözetimidir. Ek A kontrolleri farklı olduğu için iki standardın uygulanabilirlik bildirgeleri ayrı ayrı ele alınır. Bilgi güvenliği sisteminiz yoksa [ISO 27001 danışmanlığı](/hizmetler/iso-27001-danismanligi) ile birlikte planlanabilir.",
      },
      {
        baslik: "Belgelendirme denetiminden önce neler hazır olmalı?",
        metin:
          "Denetimden önce sistemin uygulanmış ve kayıt üretmiş olması gerekir. Başvurudan önce şu sorulara evet diyebilmelisiniz:",
        maddeler: [
          "Bütün yapay zekâ sistemleri envanterde ve her birinin sorumlusu belli mi?",
          "Kuruluşun geliştirici, sağlayıcı veya kullanıcı rolü tanımlandı mı?",
          "Risk ve etki değerlendirmeleri tamamlandı mı?",
          "Uygulanabilirlik bildirgesi gerçek durumla aynı mı?",
          "Önemli kararlarda insan kontrolü nasıl yapılıyor, kaydı var mı?",
          "Çalışanlar kullanım kurallarını biliyor mu?",
          "Dış model ve yazılım sağlayıcıları değerlendirildi mi?",
          "İç tetkik ve yönetimin gözden geçirmesi tamamlandı mı?",
        ],
      },
      {
        baslik: "ISO 42001 danışmanlık firması nasıl seçilir?",
        metin:
          "ISO 42001 danışmanlık firması seçilirken hem yönetim sistemini hem de yapay zekâ kullanımını anlayan bir ekip aranmalıdır. Teklif alırken şunları sorun:",
        maddeler: [
          "Projede görev alacak danışmanın yapay zekâ ve bilgi güvenliği deneyimi nedir?",
          "Envanter bizim ekiplerimizle görüşülerek mi çıkarılacak?",
          "Etki değerlendirmesi hangi yöntemle yapılacak?",
          "Model testi gibi teknik çalışmalar teklife dahil mi?",
          "Danışman hangi verilerimize erişecek, bunları yapay zekâ araçlarına girecek mi?",
          "Belgelendirme ücreti dahilse belge hangi kuruluştan alınacak, akreditasyonu bizim için yeterli mi?",
        ],
        son:
          "Yapay zekâ sistemlerinizi sormadan hazır politika gönderen veya belgenin AB yasasına uyum sağladığını söyleyen tekliflerde dikkatli olun.",
      },
      {
        baslik: "ISO 42001 danışmanlığı online alınabilir mi?",
        metin:
          "Evet. DVN Cert, ISO 42001 danışmanlığını tercihinize göre uzaktan, işletmenizde veya ikisini birleştirerek yürütür. Envanter görüşmeleri, risk çalışmaları ve eğitimler çevrim içi yapılabilir.\n\n" +
          "Belgelendirme ücretinin teklife dahil edilip edilmeyeceği de tercihinize göre kararlaştırılır. DVN Cert, danışmanlığı Türkiye genelinde verir. Kapsamı görüşmek için [bizimle iletişime geçebilir](/iletisim) veya [danışmanlık başvurusu](/basvuru?tur=danismanlik) yapabilirsiniz.",
      },
    ],
    kaynaklar: [
      { ad: "ISO/IEC 42001:2023 Yapay zekâ yönetim sistemi", kurum: "ISO", url: "https://www.iso.org/standard/42001" },
      { ad: "AB Yapay Zekâ Yasası uygulama takvimi", kurum: "Avrupa Komisyonu", url: "https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act" },
      { ad: "AB Yapay Zekâ Yasası madde 2, kapsam", kurum: "Avrupa Komisyonu", url: "https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-2" },
      { ad: "Üretken Yapay Zekâ ve Kişisel Verilerin Korunması Rehberi", kurum: "Kişisel Verileri Koruma Kurumu", url: "https://www.kvkk.gov.tr/Icerik/8547/uretken-yapay-zeka-ve-kisisel-verilerin-korunmasi-rehberi-15-soruda" },
    ],
  },
};

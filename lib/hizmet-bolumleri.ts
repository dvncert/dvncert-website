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
};

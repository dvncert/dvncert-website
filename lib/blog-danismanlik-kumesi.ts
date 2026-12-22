/**
 * DVN Cert - Danışmanlık içerik kümesi (2026-12-22)
 *
 * Yeni danışmanlık sayfalarını (/hizmetler/*-danismanligi) destekleyen,
 * GEO uyumlu bilgilendirici yazılar: soru biçimli H2'ler, ilk cümlede
 * doğrudan yanıt, karşılaştırma tablosu, özet listesi; FAQ'ları
 * lib/blog-sss.ts'te, kısa arama başlıkları lib/blog-seo.ts'te.
 *
 * Kurallar: belgeyi kimin düzenleyeceği yazılmaz ("bağımsız belgelendirme
 * kuruluşu"); süre/fiyat/vaka uydurulmaz; değişebilen mevzuat eşikleri
 * rakamla verilmez, güncel düzenlemeye yönlendirilir.
 */

import type { BlogYazisi } from "./blog";

const p = (...bloklar: string[]) => bloklar.join("\n\n");
const liste = (...maddeler: string[]) => maddeler.map((m) => `- ${m}`).join("\n");
const adim = (...maddeler: string[]) => maddeler.map((m, i) => `${i + 1}. ${m}`).join("\n");

const TARIH = "2026-12-22";
const H = (slug: string) => `/hizmetler/${slug}`;
const E = (slug: string) => `/egitimler/${slug}`;

export const danismanlikKumesi: BlogYazisi[] = [
  // 1 ---------------------------------------------------------------------
  {
    slug: "danismanlik-ve-belgelendirme-farki",
    baslik: "Danışmanlık ile Belgelendirme Arasındaki Fark Nedir? Hangisine Ne Zaman İhtiyaç Duyulur?",
    ozet:
      "Yönetim sistemi danışmanlığı sistemi kurar, belgelendirme ise sistemin standarda uygunluğunu bağımsız olarak doğrular. İki hizmetin farkını, sırasını ve tarafsızlık kuralını tabloyla açıklıyoruz.",
    tarih: TARIH,
    kategori: "Danışmanlık",
    ilgiliHizmetler: ["danismanlik", "iso-9001-danismanligi", "sistem-belgelendirme"],
    icerik: p(
      "Danışmanlık, bir kuruluşun yönetim sistemini standarda uygun şekilde kurmasına ve işletmesine yardım eden hizmettir; belgelendirme ise kurulmuş sistemin standardın şartlarını karşılayıp karşılamadığını bağımsız bir belgelendirme kuruluşunun denetleyerek doğrulamasıdır. Kısacası danışman sistemi birlikte inşa eder, belgelendirme kuruluşu ise inşa edilen sistemi tarafsız gözle değerlendirir. Bu yazıda iki hizmetin farkını, hangi sırayla ilerlendiğini ve aynı kuruluşun neden ikisini birden aynı müşteriye veremeyeceğini açıklıyoruz.",
      "## Yönetim sistemi danışmanlığı nedir?",
      "Yönetim sistemi danışmanlığı; ISO 9001, ISO 14001, ISO 45001, IATF 16949 gibi bir standardın şartlarının kuruluşun gerçek iş yapış şekline uyarlanmasıdır. Danışman, mevcut durumu standart şartlarıyla karşılaştırır (boşluk analizi), süreçleri ve dokümanları kuruluşla birlikte hazırlar, ekipleri eğitir, iç tetkik ve yönetimin gözden geçirmesi döngüsünü çalıştırır. Amaç yalnızca belge almak değil, sistemin denetimden sonra da işler halde kalmasıdır.",
      "## Belgelendirme nedir?",
      "Belgelendirme, bağımsız bir belgelendirme kuruluşunun yönetim sistemini planlı tetkiklerle değerlendirmesi ve uygunluk sağlanırsa sertifika düzenlemesidir. Süreç genellikle iki aşamalı ilk belgelendirme tetkiki, yıllık gözetim tetkikleri ve belge döngüsü sonunda yeniden belgelendirmeden oluşur. Belgelendirme kararını tetkik ekibinden bağımsız bir karar mercii verir; ayrıntılar için [belgelendirme kararı nasıl verilir](/blog/belgelendirme-karari-nasil-verilir) yazımıza bakabilirsiniz.",
      "## Danışmanlık ile belgelendirme arasındaki temel farklar nelerdir?",
      "| Konu | Danışmanlık | Belgelendirme |\n|---|---|---|\n| Amaç | Sistemi kurmak ve işletmek | Sistemin uygunluğunu doğrulamak |\n| Rol | Kuruluşla birlikte çalışır, çözüm önerir | Bağımsız ve tarafsız değerlendirir, çözüm önermez |\n| Çıktı | Süreçler, dokümanlar, eğitilmiş ekip, hazır sistem | Tetkik raporu ve uygunluk halinde sertifika |\n| Zorunluluk | Zorunlu değildir | Belge isteniyorsa zorunludur |\n| Dayanak | İlgili yönetim sistemi standardı | İlgili standart ve ISO/IEC 17021-1 |\n| Süreklilik | Proje bazlı veya destek şeklinde | Belge döngüsü boyunca gözetim tetkikleri |",
      "## Aynı kuruluş hem danışmanlık hem belgelendirme yapabilir mi?",
      "Aynı müşteri için hayır. ISO/IEC 17021-1 standardı, belgelendirme kuruluşunun belgelendirdiği kuruluşa yönetim sistemi danışmanlığı vermesini tarafsızlık tehdidi olarak tanımlar ve yasaklar. Kendi kurduğu sistemi kendisi denetleyen bir kuruluşun objektif kalması beklenemez. Bu nedenle danışmanlık alan bir kuruluş, belgelendirme için danışmanından bağımsız bir belgelendirme kuruluşuna başvurur. Konuyu [belgelendirmede tarafsızlık ilkesi](/blog/belgelendirmede-tarafsizlik-ilkesi) yazımızda ayrıntılı ele aldık.",
      "## Önce danışmanlık mı, belgelendirme mi?",
      "Sıra her zaman önce sistemin kurulması, sonra belgelendirmedir. Sistemi kendi ekibiyle kurabilen kuruluşlar danışmanlık almadan da belgelendirmeye başvurabilir; danışmanlık bir ön koşul değildir. Danışmanlık genellikle şu durumlarda tercih edilir:",
      liste(
        "Kuruluşta yönetim sistemi deneyimi olan bir ekip yoksa",
        "Müşteri veya ihale belirli bir tarihte belge istiyorsa",
        "IATF 16949 gibi sektöre özel şartları yoğun bir standart hedefleniyorsa",
        "Birden fazla standart entegre bir sistemde birleştirilecekse",
        "Önceki denetimlerde tekrarlayan uygunsuzluklar çıkmışsa",
      ),
      "## Danışmanlık süreci hangi adımlardan oluşur?",
      adim(
        "Ön değerlendirme ve boşluk analizi",
        "Kapsam, bağlam ve risklerin belirlenmesi",
        "Süreçlerin ve dokümantasyonun kuruluşla birlikte hazırlanması",
        "Çalışanlara standart ve iç tetkik eğitimi",
        "Sistemin sahada uygulanması ve kayıtların oluşması",
        "İç tetkik ve yönetimin gözden geçirmesi",
        "Belgelendirme tetkikine hazırlık ve tetkik sonrası düzeltici faaliyet desteği",
      ),
      "## Danışmanlık belge almayı garanti eder mi?",
      "Hayır. Danışmanlık sistemin denetime hazır olmasını sağlar; ancak belgelendirme kararını her zaman bağımsız belgelendirme kuruluşu verir. Belge garantisi veren bir danışmanlık teklifi, tarafsızlık ilkesine aykırı bir vaattir ve dikkatle değerlendirilmelidir.",
      "## Özet",
      liste(
        "Danışmanlık sistemi kurar; belgelendirme sistemi bağımsız olarak doğrular.",
        "Danışmanlık zorunlu değildir; belgelendirme ise belge isteniyorsa zorunludur.",
        "Aynı kuruluş aynı müşteriye hem danışmanlık hem belgelendirme veremez.",
        "Sıra her zaman önce sistemin kurulması, sonra belgelendirme tetkikidir.",
        "Belgelendirme kararı bağımsız belgelendirme kuruluşuna aittir; danışmanlık belge garantisi vermez.",
      ),
      `DVN Cert, tüm yönetim sistemi standartlarında [danışmanlık hizmeti](${H("danismanlik")}) verir. Hizmet ve standart listesi için [danışmanlık sayfamızı](${H("danismanlik")}) inceleyebilirsiniz.`,
    ),
  },

  // 2 ---------------------------------------------------------------------
  {
    slug: "iatf-16949-danismanligi-sureci",
    baslik: "IATF 16949 Danışmanlığı Nasıl İlerler? Adımlar, Temel Araçlar ve Müşteri Özel Şartları",
    ozet:
      "IATF 16949 danışmanlığı; boşluk analizi, müşteri özel şartları, APQP, PPAP, FMEA, MSA ve SPC gibi temel araçların sisteme entegrasyonuyla ilerler. Süreci adım adım ve ISO 9001 farkıyla anlatıyoruz.",
    tarih: TARIH,
    kategori: "Danışmanlık",
    ilgiliHizmetler: ["iatf-16949-danismanligi", "iso-9001-danismanligi"],
    icerik: p(
      "IATF 16949 danışmanlığı, otomotiv tedarik zincirindeki bir kuruluşun kalite yönetim sistemini IATF 16949 şartlarına, müşterilerinin özel şartlarına ve otomotivin temel kalite araçlarına (APQP, PPAP, FMEA, MSA, SPC) uygun şekilde kurmasına yardım eden hizmettir. ISO 9001'den farklı olarak IATF 16949'da sistem yalnızca standarda değil, her otomotiv müşterisinin kendi yayımladığı şartlara da uymak zorundadır. Bu yazıda danışmanlık sürecinin adımlarını ve en çok zorlanılan konuları ele alıyoruz.",
      "## IATF 16949 nedir ve kimleri kapsar?",
      "IATF 16949, otomotiv sektörü için kalite yönetim sistemi şartlarını tanımlayan ve International Automotive Task Force (IATF) tarafından yayımlanan standarttır. ISO 9001'in üzerine otomotive özgü ek şartlar getirir ve tek başına değil, ISO 9001 ile birlikte uygulanır. Seri üretim araç parçası, servis parçası veya aksesuar parçası üreten tesisler kapsama girer. Belgelendirme yalnızca IATF tarafından tanınan belgelendirme kuruluşlarınca yapılabilir.",
      "## IATF 16949 ile ISO 9001 arasındaki fark nedir?",
      "| Konu | ISO 9001 | IATF 16949 |\n|---|---|---|\n| Kapsam | Her sektör | Otomotiv üretim tedarik zinciri |\n| Müşteri özel şartları | Genel müşteri şartları | Her OEM'in yayımladığı özel şartlar zorunlu |\n| Temel araçlar | Zorunlu değil | APQP, PPAP, FMEA, MSA, SPC sisteme entegre |\n| Ürün güvenliği | Ayrı şart yok | Ürün güvenliği süreci zorunlu |\n| İç tetkik | Yönetim sistemi tetkiki | Sistem, proses ve ürün tetkikleri |\n| Tetkikçi yetkinliği | Genel yetkinlik | İkinci taraf ve proses tetkikçisi yetkinlik şartları |",
      "## IATF 16949 danışmanlığı hangi adımlardan oluşur?",
      adim(
        "Ön değerlendirme: mevcut ISO 9001 sistemi, müşteri portföyü ve ürünler incelenir.",
        "Müşteri özel şartlarının (CSR) listelenmesi ve sistemle eşleştirilmesi",
        "Proses haritası ve otomotiv proses yaklaşımının (kaplumbağa diyagramları) kurulması",
        "Temel araçların uygulamaya alınması: APQP, PPAP, FMEA, MSA, SPC",
        "Ürün güvenliği, acil durum planları ve tedarikçi geliştirme süreçlerinin kurulması",
        "Sistem, proses ve ürün iç tetkiklerinin yapılması",
        "Yönetimin gözden geçirmesi ve belgelendirme tetkikine hazırlık",
      ),
      "## Müşteri özel şartları (CSR) neden bu kadar önemlidir?",
      "IATF 16949 belgelendirme tetkikinde tetkikçi, her müşteri için geçerli özel şartların sisteme yansıtılıp yansıtılmadığını kontrol eder. OEM'ler PPAP seviyesi, değişiklik bildirimi, ürün güvenliği temsilcisi, yıllık yeniden yeterlilik testleri gibi konularda kendi kurallarını yayımlar. Bu şartların bir matriste listelenip ilgili süreçle eşleştirilmesi, danışmanlığın en kritik adımlarından biridir. Tedarik zincirinin alt halkalarında ise müşteriler tedarikçilerinden aynı disiplini bekler; konuyu [otomotiv tedarikçi denetimi](/blog/otomotiv-tedarikci-denetimi) yazımızda ele aldık.",
      "## Temel araçlar sisteme nasıl entegre edilir?",
      liste(
        "APQP: yeni ürün ve proses geliştirme aşamalarının planlanması ve onay kapıları",
        "FMEA: tasarım ve proses risklerinin sistematik analizi; kontrol planıyla ilişkilendirilmesi",
        "PPAP: müşteriye ürün ve proses onayı için sunulan doküman ve numune paketi",
        "MSA: ölçüm sistemlerinin tekrarlanabilirlik ve tekrar üretilebilirlik analizi",
        "SPC: kritik karakteristiklerin istatistiksel olarak izlenmesi ve proses yeterliliği",
      ),
      `Bu araçlar ayrı ayrı eğitim konusu olduğu kadar, sistemde birbirine bağlı çalışmalıdır: FMEA'da belirlenen özel karakteristik kontrol planına, kontrol planı SPC ve MSA planına, tamamı da PPAP dosyasına yansır. Ekiplerin bu araçlarda yetkinleşmesi için [FMEA eğitimi](${E("fmea-egitimi")}), [SPC ve MSA eğitimi](${E("spc-msa-egitimi")}) ve [APQP, PPAP ve kontrol planı eğitimi](${E("apqp-ppap-kontrol-plani-egitimi")}) programlarımız bulunur.`,
      "## IATF 16949 danışmanlığında en sık zorlanılan konular nelerdir?",
      liste(
        "Müşteri özel şartlarının eksik tanımlanması veya güncel tutulmaması",
        "FMEA ile kontrol planı arasında izlenebilirlik kopukluğu",
        "Proses tetkikçisi ve ürün tetkikçisi yetkinliğinin kanıtlanamaması",
        "Tedarikçi geliştirme ve ikinci taraf tetkik programının zayıf kalması",
        "Kalibrasyon ve MSA çalışmalarının tüm ölçüm sistemlerini kapsamaması",
      ),
      "## Özet",
      liste(
        "IATF 16949, ISO 9001 ile birlikte uygulanan otomotiv kalite yönetim sistemi standardıdır.",
        "Sistem standarda ek olarak her müşterinin özel şartlarını karşılamak zorundadır.",
        "APQP, PPAP, FMEA, MSA ve SPC sistemin ayrılmaz parçalarıdır.",
        "Belgelendirme yalnızca IATF tarafından tanınan belgelendirme kuruluşlarınca yapılır.",
        "Danışmanlık sistemi hazırlar; belgelendirme kararı bağımsız belgelendirme kuruluşuna aittir.",
      ),
      `IATF 16949 sistem kurulumu, iç tetkik ve denetime hazırlık için [IATF 16949 danışmanlığı](${H("iatf-16949-danismanligi")}) sayfamızı, ekip eğitimi için [IATF 16949 temel eğitimi](${E("iatf-16949-temel-egitimi")}) ve [IATF 16949 iç tetkikçi eğitimi](${E("iatf-16949-ic-tetkikci-egitimi")}) programlarımızı inceleyebilirsiniz.`,
    ),
  },

  // 3 ---------------------------------------------------------------------
  {
    slug: "iso-27701-nedir-kvkk-iliskisi",
    baslik: "ISO/IEC 27701 Nedir? Kişisel Bilgi Yönetim Sistemi ve KVKK ile İlişkisi",
    ozet:
      "ISO/IEC 27701, kişisel verilerin korunması için bir yönetim sistemi çerçevesi sunar. ISO 27001 ile ilişkisini, KVKK ve GDPR'a uyuma katkısını ve veri sorumlusu ile veri işleyen kontrollerini açıklıyoruz.",
    tarih: TARIH,
    kategori: "Danışmanlık",
    ilgiliHizmetler: ["iso-27701-danismanligi", "iso-27001-danismanligi"],
    icerik: p(
      "ISO/IEC 27701, kuruluşların kişisel verileri sistematik biçimde korumasını sağlayan Kişisel Bilgi Yönetim Sistemi (KBYS, İngilizce PIMS) standardıdır. 2019 baskısı ISO/IEC 27001 ve 27002'ye eklenen bir uzantı olarak yayımlanmıştı; güncel baskı ise kendi başına uygulanabilen bir yönetim sistemi standardı olarak yapılandırılmıştır. KVKK ve GDPR gibi veri koruma mevzuatına uyumu kanıtlamak isteyen kuruluşlar için yapılandırılmış bir çerçeve sunar. Bu yazıda standardın ne getirdiğini ve KVKK ile ilişkisini ele alıyoruz.",
      "## ISO/IEC 27701 ne işe yarar?",
      "Standart, kişisel verilerin toplanmasından imhasına kadar tüm yaşam döngüsünde kimin neyden sorumlu olduğunu, hangi risklerin nasıl yönetileceğini ve hangi kontrollerin uygulanacağını tanımlar. Böylece veri koruma, tek seferlik bir uyum projesi olmaktan çıkar ve iç tetkik, yönetimin gözden geçirmesi ve sürekli iyileştirme döngüsüne bağlanır.",
      "## ISO/IEC 27701 ile ISO/IEC 27001 arasındaki fark nedir?",
      "| Konu | ISO/IEC 27001 | ISO/IEC 27701 |\n|---|---|---|\n| Odak | Tüm bilgi varlıklarının güvenliği | Kişisel verilerin ve mahremiyetin korunması |\n| Korunan taraf | Kuruluş ve bilgi varlıkları | Veri sahibi (kişi) ve kişisel veriler |\n| Rol ayrımı | Yok | Veri sorumlusu ve veri işleyen için ayrı kontroller |\n| Mevzuat bağlantısı | Genel yasal şartlar | KVKK, GDPR gibi veri koruma mevzuatı |\n| Birlikte kullanım | Tek başına uygulanır | 27001 ile entegre veya güncel baskıyla bağımsız uygulanabilir |",
      "## Veri sorumlusu ve veri işleyen kontrolleri nelerdir?",
      "ISO/IEC 27701'in en ayırt edici yanı, kuruluşun kişisel veri karşısındaki rolüne göre farklı kontroller tanımlamasıdır. Bir kuruluş kendi çalışan ve müşteri verileri için veri sorumlusu, müşterisi adına işlediği veriler için ise veri işleyen olabilir.",
      liste(
        "Veri sorumlusu kontrolleri: işleme amacının ve hukuki dayanağın belirlenmesi, aydınlatma, açık rıza yönetimi, veri sahibi başvurularının karşılanması, veri koruma etki değerlendirmesi",
        "Veri işleyen kontrolleri: müşteri talimatına göre işleme, alt işleyenlerin yönetimi, veri ihlallerinin müşteriye bildirimi, sözleşme sonunda verinin iadesi veya imhası",
        "Ortak kontroller: kişisel veri envanteri, aktarım kayıtları, saklama ve imha süreleri, gizlilik odaklı tasarım",
      ),
      "## ISO/IEC 27701 KVKK uyumunu sağlar mı?",
      "ISO/IEC 27701 tek başına KVKK'ya uyum anlamına gelmez; ancak KVKK'nın istediği idari ve teknik tedbirleri sistematik hale getirmek için güçlü bir çerçevedir. 6698 sayılı Kanun'un getirdiği aydınlatma yükümlülüğü, veri sahibi hakları, veri güvenliği tedbirleri, yurt dışına aktarım ve kişisel veri saklama-imha politikası gibi yükümlülükler, standardın kontrolleriyle eşleştirilerek izlenebilir hale getirilir. Uyumun hukuki değerlendirmesi ise her zaman güncel mevzuat ve Kurul kararları esas alınarak yapılmalıdır.",
      "## ISO/IEC 27701 danışmanlığı hangi adımlarla ilerler?",
      adim(
        "Kişisel veri envanteri ve veri akış haritasının çıkarılması",
        "Veri sorumlusu ve veri işleyen rollerinin belirlenmesi",
        "Mahremiyet risk değerlendirmesi ve gerekli durumlarda etki değerlendirmesi",
        "Kontrollerin seçilmesi ve uygulanabilirlik bildiriminin hazırlanması",
        "Politika, prosedür ve kayıtların kurulması; çalışan eğitimleri",
        "İç tetkik, yönetimin gözden geçirmesi ve belgelendirme tetkikine hazırlık",
      ),
      "## Özet",
      liste(
        "ISO/IEC 27701 kişisel verilerin korunması için yönetim sistemi standardıdır.",
        "Veri sorumlusu ve veri işleyen rolleri için ayrı kontroller içerir.",
        "ISO/IEC 27001 ile entegre uygulanabilir; güncel baskı bağımsız uygulamaya da imkân tanır.",
        "KVKK ve GDPR uyumunu sistematik hale getirir, ancak hukuki uyum değerlendirmesinin yerini tutmaz.",
      ),
      `Kişisel bilgi yönetim sistemi kurulumu için [ISO 27701 danışmanlığı](${H("iso-27701-danismanligi")}), bilgi güvenliği altyapısı için [ISO 27001 danışmanlığı](${H("iso-27001-danismanligi")}) sayfalarımızı inceleyebilirsiniz. Bilgi güvenliğinin temelleri için [ISO 27001 nedir](/blog/iso-27001-nedir-bilgi-guvenligi-yonetim-sistemi) yazımız da yol gösterici olacaktır.`,
    ),
  },

  // 4 ---------------------------------------------------------------------
  {
    slug: "iso-42001-nedir-yapay-zeka-yonetim-sistemi",
    baslik: "ISO/IEC 42001 Nedir? Yapay Zekâ Yönetim Sistemi ve AB Yapay Zekâ Yasası ile İlişkisi",
    ozet:
      "ISO/IEC 42001, yapay zekâ sistemlerini geliştiren veya kullanan kuruluşlar için ilk yönetim sistemi standardıdır. Kapsamını, risk ve etki değerlendirmesini ve AB Yapay Zekâ Yasası ile bağlantısını açıklıyoruz.",
    tarih: TARIH,
    kategori: "Danışmanlık",
    ilgiliHizmetler: ["iso-42001-danismanligi", "iso-27001-danismanligi"],
    icerik: p(
      "ISO/IEC 42001, yapay zekâ sistemlerini geliştiren, sağlayan veya kullanan kuruluşların bu sistemleri sorumlu, şeffaf ve kontrollü şekilde yönetmesi için şartları tanımlayan Yapay Zekâ Yönetim Sistemi standardıdır. 2023 sonunda yayımlanan standart, yapay zekâ alanında belgelendirilebilir ilk yönetim sistemi standardıdır. Diğer ISO yönetim sistemleriyle aynı üst yapıyı kullandığından ISO 9001 ve ISO/IEC 27001 ile entegre uygulanabilir.",
      "## ISO/IEC 42001 kimler için uygundur?",
      "Standart yalnızca yapay zekâ geliştiren teknoloji şirketleri için değildir. Müşteri hizmetlerinde sohbet botu kullanan, işe alımda özgeçmiş tarama aracı kullanan, üretimde görüntü işleme ile kalite kontrol yapan ya da çalışanlarına üretken yapay zekâ araçları açan her kuruluş, yapay zekânın kullanımını yönetmek zorundadır. ISO/IEC 42001 bu kullanımı envantere, risk değerlendirmesine ve kontrollere bağlar.",
      "## ISO/IEC 42001 neleri ister?",
      liste(
        "Yapay zekâ politikası ve yapay zekâ ile ilgili rol ve sorumlulukların tanımlanması",
        "Kuruluşun kullandığı ve geliştirdiği yapay zekâ sistemlerinin envanteri",
        "Yapay zekâ risk değerlendirmesi ve risklerin işlenmesi",
        "Yapay zekâ sistem etki değerlendirmesi: bireyler, gruplar ve toplum üzerindeki olası etkiler",
        "Veri kalitesi, veri kaynağı ve veri hazırlama süreçlerinin yönetimi",
        "Yapay zekâ sistem yaşam döngüsü: tasarım, doğrulama, devreye alma, izleme ve kullanımdan kaldırma",
        "İnsan gözetimi, şeffaflık ve ilgili taraflara bilgi verme",
        "Tedarikçi ve üçüncü taraf yapay zekâ hizmetlerinin yönetimi",
      ),
      "## ISO/IEC 42001 ile AB Yapay Zekâ Yasası arasındaki ilişki nedir?",
      "AB Yapay Zekâ Yasası, yapay zekâ sistemlerini risk seviyelerine göre sınıflandıran ve yüksek riskli sistemler için risk yönetimi, veri yönetişimi, kayıt tutma, şeffaflık ve insan gözetimi gibi yükümlülükler getiren bir AB düzenlemesidir; yükümlülükleri kademeli olarak yürürlüğe girmektedir. AB pazarına yapay zekâ içeren ürün veya hizmet sunan Türk kuruluşları da bu kurallardan etkilenebilir.",
      "| Konu | ISO/IEC 42001 | AB Yapay Zekâ Yasası |\n|---|---|---|\n| Niteliği | Gönüllü yönetim sistemi standardı | Bağlayıcı AB mevzuatı |\n| Kapsam | Tüm yapay zekâ kullanımı | Risk sınıfına göre farklılaşan yükümlülükler |\n| Çıktı | Belgelendirilebilir yönetim sistemi | Yasal uygunluk yükümlülükleri |\n| İlişki | Yükümlülükleri sistematik yönetmek için altyapı sağlar | Uyulması zorunlu şartları belirler |",
      "ISO/IEC 42001 belgesi tek başına yasaya uyum anlamına gelmez; ancak yasanın istediği risk yönetimi, dokümantasyon ve insan gözetimi süreçlerini kurumsal bir sisteme bağlayarak uyum çalışmalarını kolaylaştırır.",
      "## ISO/IEC 42001 ile ISO/IEC 27001 birlikte uygulanabilir mi?",
      "Evet. İki standart aynı üst yapıyı paylaştığı için bağlam, liderlik, risk, iç tetkik ve yönetimin gözden geçirmesi süreçleri ortak yürütülebilir. Bilgi güvenliği kontrolleri yapay zekâ sistemlerinin verilerini ve modellerini korurken, ISO/IEC 42001 kontrolleri yapay zekânın sorumlu kullanımına odaklanır. Entegre yaklaşım için [entegre yönetim sistemi nedir](/blog/entegre-yonetim-sistemi-nedir) yazımıza bakabilirsiniz.",
      "## ISO/IEC 42001 danışmanlığı hangi adımlarla ilerler?",
      adim(
        "Yapay zekâ kullanım envanterinin çıkarılması",
        "Kuruluşun rolünün (geliştirici, sağlayıcı, kullanıcı) belirlenmesi",
        "Risk ve etki değerlendirmesi metodolojisinin kurulması",
        "Kontrollerin seçilmesi ve uygulanabilirlik bildiriminin hazırlanması",
        "Yapay zekâ politikası, kullanım kuralları ve çalışan eğitimleri",
        "İç tetkik, yönetimin gözden geçirmesi ve belgelendirme tetkikine hazırlık",
      ),
      "## Özet",
      liste(
        "ISO/IEC 42001, yapay zekâ için belgelendirilebilir ilk yönetim sistemi standardıdır.",
        "Yapay zekâ geliştiren kuruluşlar kadar yapay zekâ kullanan kuruluşlar için de uygundur.",
        "Envanter, risk ve etki değerlendirmesi, insan gözetimi ve yaşam döngüsü yönetimi temel unsurlardır.",
        "AB Yapay Zekâ Yasası'na uyum çalışmalarına altyapı sağlar, ancak yasal uyumun yerini tutmaz.",
      ),
      `Yapay zekâ yönetim sistemi kurulumu için [ISO 42001 danışmanlığı](${H("iso-42001-danismanligi")}) sayfamızı, ekip eğitimi için [ISO 42001 yapay zekâ yönetim sistemi eğitimi](${E("iso-42001-yapay-zeka-yonetim-sistemi-egitimi")}) programımızı inceleyebilirsiniz.`,
    ),
  },

  // 5 ---------------------------------------------------------------------
  {
    slug: "skdm-cbam-ihracatcilari-nasil-etkiler",
    baslik: "SKDM (CBAM) Nedir? Sınırda Karbon Düzenleme Mekanizması Türk İhracatçıları Nasıl Etkiler?",
    ozet:
      "SKDM (CBAM), AB'ye ithal edilen bazı ürünlerin üretiminden kaynaklanan emisyonlara karbon maliyeti uygular. Kapsamdaki sektörleri, ithalatçı ile ihracatçının rolünü ve hazırlık adımlarını açıklıyoruz.",
    tarih: TARIH,
    kategori: "Sürdürülebilirlik",
    ilgiliHizmetler: ["skdm-cbam-danismanligi", "karbon-ayak-izi-danismanligi"],
    icerik: p(
      "Sınırda Karbon Düzenleme Mekanizması (SKDM, İngilizce CBAM), Avrupa Birliği'ne ithal edilen belirli ürünlerin üretimi sırasında ortaya çıkan sera gazı emisyonları için AB içindeki üreticilere uygulanan karbon maliyetine denk bir yükümlülük getiren AB düzenlemesidir. Geçiş döneminde yalnızca raporlama yapılıyordu; 1 Ocak 2026 itibarıyla kesin döneme geçilmiştir. Yükümlülük hukuken AB'deki ithalatçıya aittir, ancak emisyon verisini üretebilecek tek taraf üretici olduğundan Türk ihracatçıları doğrudan etkilenir.",
      "## SKDM hangi sektörleri kapsar?",
      liste(
        "Çimento",
        "Demir ve çelik",
        "Alüminyum",
        "Gübre",
        "Elektrik",
        "Hidrojen",
      ),
      "Kapsam, ürünlerin gümrük tarife kodlarıyla tanımlanır; bu nedenle aynı sektörde bile hangi ürünün kapsamda olduğu kod bazında kontrol edilmelidir. Bazı aşağı akış ürünleri, örneğin belirli çelik ve alüminyum mamulleri de kapsama girebilir. AB'nin kapsamı genişletme ve muafiyet eşiklerini güncelleme çalışmaları sürdüğü için güncel listenin AB'nin resmi kaynaklarından takip edilmesi gerekir.",
      "## SKDM'de ithalatçı ile ihracatçının rolü nedir?",
      "| Konu | AB'deki ithalatçı (beyan sahibi) | Türk ihracatçı (üretici) |\n|---|---|---|\n| Hukuki yükümlülük | SKDM beyanı ve sertifika teslimi | Doğrudan yükümlülük yok |\n| Veri ihtiyacı | Ürün bazında gömülü emisyon verisi | Bu veriyi tesis bazında hesaplayıp paylaşmak |\n| Doğrulama | Doğrulanmış emisyon verisi kullanmak | Emisyon verisinin doğrulanmasına hazır olmak |\n| Maliyet etkisi | Sertifika maliyeti | Fiyat rekabeti ve müşteri kaybı riski |\n| Ödenen karbon fiyatı | Menşe ülkede ödenen karbon fiyatını düşebilir | Ödenen karbon fiyatını belgelemek |",
      "Gerçek emisyon verisi sağlanamazsa ithalatçı AB'nin belirlediği varsayılan değerleri kullanmak zorunda kalabilir. Varsayılan değerler genellikle temkinli belirlendiği için, verimli üretim yapan bir tesis için gerçek veriye göre daha yüksek maliyet anlamına gelebilir. Bu da doğru ve doğrulanabilir emisyon verisini ihracatçı için bir rekabet unsuruna dönüştürür.",
      "## Gömülü emisyon nedir ve nasıl hesaplanır?",
      "Gömülü emisyon, bir ürünün üretim sürecinde ortaya çıkan doğrudan emisyonlar ile belirli durumlarda üretimde tüketilen elektrikten kaynaklanan dolaylı emisyonların ürün miktarına bölünmesiyle bulunan değerdir; genellikle ton ürün başına ton CO2 eşdeğeri olarak ifade edilir. Hesaplama AB'nin SKDM uygulama kurallarındaki metodolojiye göre yapılır ve şu bilgileri gerektirir:",
      liste(
        "Tesis sınırlarının ve üretim proseslerinin tanımlanması",
        "Yakıt, hammadde ve elektrik tüketim verileri",
        "Emisyon faktörleri ve ölçüm/hesaplama yöntemleri",
        "Ürün bazında üretim miktarları",
        "Kullanılan öncül (prekürsör) malzemelerin gömülü emisyonları",
      ),
      "## Türk ihracatçılar SKDM'ye nasıl hazırlanmalı?",
      adim(
        "Ürünlerin gümrük tarife kodlarıyla SKDM kapsamında olup olmadığını kontrol edin.",
        "AB'deki müşterilerinizin hangi formatta ve ne sıklıkla veri istediğini netleştirin.",
        "Tesis bazında emisyon izleme planı kurun ve veri toplama sorumlularını belirleyin.",
        "Ürün bazında gömülü emisyonları AB metodolojisine göre hesaplayın.",
        "Verilerin bağımsız doğrulamaya hazır olmasını sağlayın: kayıtlar, kanıtlar, hesap izlenebilirliği.",
        "Emisyon azaltım fırsatlarını belirleyin; enerji verimliliği ve yakıt değişimi maliyeti doğrudan düşürür.",
      ),
      `Kurumsal karbon envanteri ve enerji yönetimi bu hazırlığı güçlendirir. Kurumsal ölçekte emisyon hesabı için [karbon ayak izi danışmanlığı](${H("karbon-ayak-izi-danismanligi")}), enerji tüketimini sistematik azaltmak için [ISO 50001 danışmanlığı](${H("iso-50001-danismanligi")}) sayfalarımızı inceleyebilirsiniz.`,
      "## Özet",
      liste(
        "SKDM (CBAM), AB'ye ithal edilen belirli ürünlerin gömülü emisyonlarına karbon maliyeti uygular.",
        "Kesin dönem 1 Ocak 2026 itibarıyla başlamıştır.",
        "Hukuki yükümlülük AB'deki ithalatçıdadır; ancak veri ihracatçı üreticiden gelir.",
        "Gerçek veri yoksa varsayılan değerler kullanılabilir ve bu genellikle maliyeti artırır.",
        "Kapsam ve eşikler değişebildiği için AB'nin resmi kaynakları düzenli takip edilmelidir.",
      ),
      `Kapsam kontrolü, emisyon izleme planı ve ürün bazında gömülü emisyon hesabı için [SKDM (CBAM) danışmanlığı](${H("skdm-cbam-danismanligi")}) sayfamızı inceleyebilirsiniz.`,
    ),
  },

  // 6 ---------------------------------------------------------------------
  {
    slug: "karbon-ayak-izi-nasil-hesaplanir-iso-14064-iso-14067",
    baslik: "Karbon Ayak İzi Nasıl Hesaplanır? ISO 14064-1 ile ISO 14067 Arasındaki Fark",
    ozet:
      "Kurumsal karbon ayak izi ISO 14064-1, ürün karbon ayak izi ISO 14067 ile hesaplanır. Emisyon kategorilerini, hesaplama adımlarını, doğrulamayı ve iki standardın farkını tabloyla açıklıyoruz.",
    tarih: TARIH,
    kategori: "Sürdürülebilirlik",
    ilgiliHizmetler: ["karbon-ayak-izi-danismanligi", "skdm-cbam-danismanligi", "iso-14001-danismanligi"],
    icerik: p(
      "Karbon ayak izi, bir kuruluşun veya ürünün neden olduğu sera gazı emisyonlarının karbondioksit eşdeğeri (CO2e) cinsinden toplamıdır ve faaliyet verilerinin emisyon faktörleriyle çarpılmasıyla hesaplanır. Kuruluş düzeyindeki hesap ISO 14064-1, ürün düzeyindeki hesap ise ISO 14067 standardına göre yapılır. İki hesap birbirini tamamlar ama aynı soruya cevap vermez: biri kuruluşun yıllık envanterini, diğeri tek bir ürünün yaşam döngüsü boyunca oluşturduğu emisyonu gösterir.",
      "## ISO 14064-1 ile ISO 14067 arasındaki fark nedir?",
      "| Konu | ISO 14064-1 (kurumsal) | ISO 14067 (ürün) |\n|---|---|---|\n| Hesaplanan | Kuruluşun bir yıllık sera gazı envanteri | Bir ürünün yaşam döngüsü boyunca emisyonu |\n| Birim | Ton CO2e / yıl | kg CO2e / ürün birimi |\n| Sınır | Kuruluş ve operasyonel sınırlar | Beşikten kapıya veya beşikten mezara |\n| Tipik kullanım | Sürdürülebilirlik raporu, TSRS, kurumsal hedefler | Müşteri talebi, ürün beyanı, SKDM verisi hazırlığı |\n| Doğrulama | ISO 14064-3 ile bağımsız doğrulama | Bağımsız doğrulama veya kritik gözden geçirme |",
      "## Kurumsal karbon ayak izinde emisyon kategorileri nelerdir?",
      "ISO 14064-1 emisyonları altı kategoride sınıflandırır. Sera Gazı Protokolü'ndeki kapsam 1, 2 ve 3 sınıflandırmasıyla eşleştirilebilir:",
      "| ISO 14064-1 kategorisi | Örnek | Sera Gazı Protokolü karşılığı |\n|---|---|---|\n| 1. Doğrudan emisyonlar | Kazan, fırın, şirket araçları, soğutucu gaz kaçakları | Kapsam 1 |\n| 2. Satın alınan enerjiden dolaylı emisyonlar | Satın alınan elektrik ve ısı | Kapsam 2 |\n| 3. Taşımacılıktan dolaylı emisyonlar | Hammadde ve ürün nakliyesi, çalışan servisleri, iş seyahatleri | Kapsam 3 |\n| 4. Kuruluşun kullandığı ürünlerden | Satın alınan malzeme ve hizmetler, atıkların bertarafı | Kapsam 3 |\n| 5. Kuruluşun ürünlerinin kullanımından | Satılan ürünlerin kullanımı ve ömür sonu | Kapsam 3 |\n| 6. Diğer kaynaklar | Yukarıdakilere girmeyen dolaylı emisyonlar | Kapsam 3 |",
      "Kategori 1 ve 2 her envanterde raporlanır. Kategori 3 ile 6 arasındaki dolaylı emisyonlar için standart, kuruluşun önemlilik kriterleri belirleyerek hangi kaynakları dahil edeceğine karar vermesini ister.",
      "## Kurumsal karbon ayak izi hangi adımlarla hesaplanır?",
      adim(
        "Kuruluş sınırlarının belirlenmesi: hangi tesisler ve şirketler, hangi konsolidasyon yaklaşımıyla",
        "Raporlama yılının ve baz yılın seçilmesi",
        "Emisyon kaynaklarının kategorilere göre listelenmesi ve önemlilik değerlendirmesi",
        "Faaliyet verilerinin toplanması: yakıt, elektrik, nakliye, satın alma, atık",
        "Uygun emisyon faktörlerinin seçilmesi ve hesaplama",
        "Belirsizlik değerlendirmesi ve veri kalitesinin kontrolü",
        "Sera gazı raporunun hazırlanması ve doğrulamaya hazırlık",
      ),
      "## Karbon ayak izi doğrulaması nedir? Belge alınır mı?",
      "Karbon ayak izi hesabı için yönetim sistemi belgesi gibi bir sertifika düzenlenmez. Kurumsal envanter ISO 14064-3'e göre bağımsız bir doğrulama kuruluşu tarafından incelenir ve sonuçta bir doğrulama beyanı yayımlanır. Doğrulama beyanı, hesabın belirtilen güvence seviyesinde (sınırlı veya makul) önemli bir hata içermediğini gösterir. Ürün karbon ayak izinde de benzer şekilde bağımsız doğrulama veya kritik gözden geçirme yapılır.",
      "## Karbon ayak izi neden önemli hale geldi?",
      liste(
        "AB pazarında SKDM kapsamındaki ürünler için gömülü emisyon verisi istenmesi",
        "Kurumsal müşterilerin tedarikçilerinden ürün bazında emisyon verisi talep etmesi",
        "TSRS kapsamında iklimle ilgili açıklamalarda kapsam 1, 2 ve 3 emisyonlarının raporlanması",
        "Finans kuruluşlarının kredi değerlendirmelerinde iklim riskini dikkate alması",
        "Enerji ve maliyet azaltım fırsatlarının veriye dayalı olarak belirlenmesi",
      ),
      "## Özet",
      liste(
        "Kurumsal karbon ayak izi ISO 14064-1, ürün karbon ayak izi ISO 14067 ile hesaplanır.",
        "ISO 14064-1 emisyonları altı kategoride sınıflandırır; kapsam 1, 2 ve 3 ile eşleştirilebilir.",
        "Hesap, faaliyet verisi ile emisyon faktörünün çarpımına dayanır.",
        "Sonuç için sertifika değil, bağımsız doğrulama sonrası doğrulama beyanı alınır.",
      ),
      `Kurumsal ve ürün karbon ayak izi hesabı için [karbon ayak izi danışmanlığı](${H("karbon-ayak-izi-danismanligi")}) sayfamızı; ekip eğitimi için [ISO 14064-1 kurumsal karbon ayak izi eğitimi](${E("iso-14064-1-kurumsal-karbon-ayak-izi-egitimi")}) ve [ISO 14067 ürün karbon ayak izi eğitimi](${E("iso-14067-urun-karbon-ayak-izi-egitimi")}) programlarımızı inceleyebilirsiniz.`,
    ),
  },

  // 7 ---------------------------------------------------------------------
  {
    slug: "tsrs-surdurulebilirlik-raporlamasi-nedir",
    baslik: "TSRS Nedir? Türkiye Sürdürülebilirlik Raporlama Standartları ve Hazırlık Adımları",
    ozet:
      "TSRS, KGK tarafından yayımlanan ve IFRS S1 ile S2 ile uyumlu sürdürülebilirlik raporlama standartlarıdır. TSRS 1 ve TSRS 2'nin içeriğini, güvence denetimini ve raporlamaya hazırlık adımlarını açıklıyoruz.",
    tarih: TARIH,
    kategori: "Sürdürülebilirlik",
    ilgiliHizmetler: ["tsrs-surdurulebilirlik-raporlama-danismanligi", "karbon-ayak-izi-danismanligi"],
    icerik: p(
      "Türkiye Sürdürülebilirlik Raporlama Standartları (TSRS), Kamu Gözetimi, Muhasebe ve Denetim Standartları Kurumu (KGK) tarafından yayımlanan ve uluslararası IFRS S1 ile IFRS S2 standartlarıyla uyumlu sürdürülebilirlik raporlama standartlarıdır. TSRS 1 sürdürülebilirlikle ilgili finansal bilgilerin genel açıklama şartlarını, TSRS 2 ise iklimle ilgili açıklamaları düzenler. Hangi kuruluşların raporlama yapmak zorunda olduğu KGK kararlarıyla belirlenir.",
      "## TSRS 1 ve TSRS 2 neyi düzenler?",
      "| Konu | TSRS 1 | TSRS 2 |\n|---|---|---|\n| Uluslararası karşılığı | IFRS S1 | IFRS S2 |\n| Kapsam | Sürdürülebilirlikle ilgili tüm risk ve fırsatlar | İklimle ilgili risk ve fırsatlar |\n| Temel içerik | Yönetişim, strateji, risk yönetimi, ölçütler ve hedefler | Fiziksel ve geçiş riskleri, senaryo analizi, sera gazı emisyonları |\n| Emisyon açıklaması | Genel çerçeve | Kapsam 1, 2 ve 3 emisyonları |",
      "## TSRS raporlaması kimleri kapsar?",
      "TSRS uygulama kapsamı KGK'nın kararlarıyla belirlenir; kapsam ölçütleri aktif toplamı, net satış hasılatı ve çalışan sayısı gibi büyüklük göstergelerine ve kuruluşun niteliğine göre tanımlanır. Ölçütler ve uygulama takvimi zaman içinde güncellenebildiği için kuruluşların kendi durumunu KGK'nın güncel kararı üzerinden kontrol etmesi gerekir. Kapsam dışında kalan kuruluşlar da kurumsal müşteri, finans kuruluşu veya yatırımcı talebiyle TSRS uyumlu bilgi sağlamak durumunda kalabilir.",
      "## Finansal önemlilik nedir?",
      "TSRS'nin temel ilkesi finansal önemliliktir: bir sürdürülebilirlik bilgisinin, ihmal edilmesi veya hatalı sunulması halinde yatırımcıların kararlarını etkileyip etkilemeyeceği esas alınır. Yani rapor, kuruluşun çevreye etkisinden çok, sürdürülebilirlik konularının kuruluşun nakit akışlarını, finansmana erişimini ve sermaye maliyetini kısa, orta ve uzun vadede nasıl etkileyebileceğine odaklanır.",
      "## TSRS raporunda hangi dört alan açıklanır?",
      liste(
        "Yönetişim: sürdürülebilirlik risklerinin yönetim kurulu ve üst yönetim düzeyinde nasıl izlendiği",
        "Strateji: risk ve fırsatların iş modeline, değer zincirine ve finansal duruma etkisi; iklim senaryo analizi",
        "Risk yönetimi: risklerin nasıl belirlendiği, değerlendirildiği ve kurumsal risk yönetimine nasıl entegre edildiği",
        "Ölçütler ve hedefler: sera gazı emisyonları, sektöre özgü göstergeler ve belirlenen hedeflere ilerleme",
      ),
      "## TSRS raporları denetlenir mi?",
      "Evet. Raporlama yükümlülüğü olan kuruluşların sürdürülebilirlik raporları, KGK düzenlemeleri çerçevesinde bağımsız denetçiler tarafından güvence denetimine tabi tutulur. Bu nedenle rapordaki her rakamın kaynağı, hesaplama yöntemi ve onay süreci izlenebilir olmalıdır. Sera gazı verilerinin [ISO 14064-1'e göre hesaplanmış](/blog/karbon-ayak-izi-nasil-hesaplanir-iso-14064-iso-14067) olması güvence sürecini kolaylaştırır.",
      "## TSRS raporlamasına nasıl hazırlanılır?",
      adim(
        "Kapsam kontrolü: KGK'nın güncel kararına göre kuruluşun raporlama yükümlülüğünün ve ilk raporlama döneminin belirlenmesi",
        "Sürdürülebilirlik ve iklim risk ve fırsatlarının belirlenmesi",
        "Yönetişim yapısının kurulması: sorumluluklar, komite, raporlama hattı",
        "Sera gazı envanterinin kapsam 1, 2 ve 3 için hazırlanması",
        "İklim senaryo analizi ve finansal etkilerin değerlendirilmesi",
        "Veri toplama, kontrol ve onay süreçlerinin güvence denetimine hazır hale getirilmesi",
        "Raporun finansal tablolarla tutarlı şekilde hazırlanması",
      ),
      "## Özet",
      liste(
        "TSRS, KGK'nın yayımladığı ve IFRS S1 ile S2 ile uyumlu raporlama standartlarıdır.",
        "TSRS 1 genel şartları, TSRS 2 iklimle ilgili açıklamaları düzenler.",
        "Kapsam ve takvim KGK kararlarıyla belirlenir ve güncellenebilir.",
        "Temel ilke finansal önemliliktir; rapor yatırımcı kararına etki eden bilgilere odaklanır.",
        "Raporlar bağımsız denetçilerin güvence denetimine tabidir.",
      ),
      `Kapsam kontrolü, risk analizi, sera gazı envanteri ve rapor hazırlığı için [TSRS raporlama danışmanlığı](${H("tsrs-surdurulebilirlik-raporlama-danismanligi")}) sayfamızı inceleyebilirsiniz.`,
    ),
  },

  // 8 ---------------------------------------------------------------------
  {
    slug: "iso-22301-is-surekliligi-nedir",
    baslik: "ISO 22301 Nedir? İş Sürekliliği Yönetim Sistemi, İş Etki Analizi ve RTO",
    ozet:
      "ISO 22301, kuruluşların kesinti durumunda kritik faaliyetlerini sürdürmesi için iş sürekliliği yönetim sistemi şartlarını tanımlar. İş etki analizi, RTO ve RPO kavramlarını ve plan türlerini açıklıyoruz.",
    tarih: TARIH,
    kategori: "Danışmanlık",
    ilgiliHizmetler: ["iso-22301-danismanligi", "iso-27001-danismanligi"],
    icerik: p(
      "ISO 22301, kuruluşların siber saldırı, yangın, sel, tedarikçi kaybı, enerji kesintisi veya salgın gibi kesintilere karşı hazırlıklı olmasını ve kritik faaliyetlerini kabul edilebilir bir sürede yeniden başlatabilmesini sağlayan İş Sürekliliği Yönetim Sistemi standardıdır. Standart, hangi faaliyetlerin kritik olduğunun iş etki analiziyle belirlenmesini, bu faaliyetler için kurtarma hedeflerinin tanımlanmasını ve planların tatbikatlarla test edilmesini ister.",
      "## İş etki analizi (BIA) nedir?",
      "İş etki analizi, faaliyetlerin kesintiye uğraması halinde zamanla ortaya çıkacak etkileri (finansal kayıp, müşteri kaybı, yasal yaptırım, itibar kaybı, güvenlik riski) değerlendirerek hangi faaliyetlerin öncelikli olduğunu belirleyen çalışmadır. Analiz sonunda her kritik faaliyet için kurtarma hedefleri ve bu faaliyetin bağımlı olduğu kaynaklar (personel, tesis, BT sistemleri, tedarikçiler, bilgi) ortaya çıkar.",
      "## RTO, RPO ve MTPD nedir?",
      "| Kavram | Açılımı | Anlamı | Örnek |\n|---|---|---|---|\n| MTPD | Kabul edilebilir azami kesinti süresi | Bu süreden sonra etkiler kabul edilemez hale gelir | Sipariş alma en fazla 3 gün durabilir |\n| RTO | Kurtarma süresi hedefi | Faaliyetin yeniden başlatılması gereken süre; MTPD'den kısa olmalı | Sipariş sistemi 24 saatte yeniden çalışmalı |\n| RPO | Kurtarma noktası hedefi | Kaybedilmesi kabul edilebilir azami veri miktarı (zaman olarak) | En fazla son 4 saatin verisi kaybedilebilir |",
      "Tablodaki örnek değerler yalnızca kavramları açıklamak içindir; gerçek değerler her kuruluşun kendi iş etki analizinden çıkar.",
      "## İş sürekliliği planı ile acil durum planı arasındaki fark nedir?",
      "| Konu | Acil durum planı | İş sürekliliği planı |\n|---|---|---|\n| Amaç | Can ve mal güvenliğini korumak | Kritik faaliyetleri sürdürmek veya yeniden başlatmak |\n| Zaman | Olayın ilk dakikaları ve saatleri | Olaydan normale dönüşe kadar |\n| Örnek içerik | Tahliye, yangın söndürme, ilk yardım | Alternatif tesis, yedek tedarikçi, sistem geri yükleme |\n| Dayanak | İş sağlığı ve güvenliği mevzuatı | ISO 22301 ve iş etki analizi |",
      "## ISO 22301 neleri ister?",
      liste(
        "Kuruluşun bağlamı ve iş sürekliliği kapsamının belirlenmesi",
        "İş etki analizi ve risk değerlendirmesi",
        "İş sürekliliği stratejilerinin ve çözümlerinin seçilmesi",
        "İş sürekliliği planları ve olay müdahale yapısının kurulması",
        "Tatbikat ve testlerle planların doğrulanması",
        "Performans değerlendirmesi, iç tetkik ve yönetimin gözden geçirmesi",
      ),
      "## ISO 22301 ile ISO/IEC 27001 nasıl ilişkilidir?",
      "ISO/IEC 27001 bilgi güvenliğinin kesinti sırasında da korunmasını ve bilgi işleme olanaklarının yedekliliğini ister; ISO 22301 ise tüm kritik faaliyetlerin sürekliliğini kapsar. BT felaket kurtarma planları iki sistemin ortak noktasıdır. İki standart aynı üst yapıyı paylaştığından entegre kurulabilir.",
      "## Özet",
      liste(
        "ISO 22301, kesintilere karşı iş sürekliliği yönetim sistemi standardıdır.",
        "Temel girdi, kritik faaliyetleri ve kurtarma hedeflerini belirleyen iş etki analizidir.",
        "RTO faaliyetin ne kadar sürede başlatılacağını, RPO ne kadar veri kaybının kabul edilebileceğini gösterir.",
        "Planlar tatbikatlarla test edilmedikçe sistem etkili kabul edilmez.",
      ),
      `İş etki analizi, plan hazırlığı ve tatbikat programı için [ISO 22301 danışmanlığı](${H("iso-22301-danismanligi")}) sayfamızı, ekip eğitimi için [ISO 22301 iş sürekliliği eğitimi](${E("iso-22301-is-surekliligi-egitimi")}) programımızı inceleyebilirsiniz.`,
    ),
  },

  // 9 ---------------------------------------------------------------------
  {
    slug: "iso-37001-ve-iso-37301-farki",
    baslik: "ISO 37001 ile ISO 37301 Arasındaki Fark Nedir? Rüşvetle Mücadele ve Uyum Yönetim Sistemi",
    ozet:
      "ISO 37001 rüşvetle mücadeleye, ISO 37301 ise tüm uyum yükümlülüklerinin yönetimine odaklanır. İki standardın kapsamını, birlikte uygulanmasını ve kurulum adımlarını tabloyla karşılaştırıyoruz.",
    tarih: TARIH,
    kategori: "Danışmanlık",
    ilgiliHizmetler: ["iso-37001-danismanligi", "iso-37301-danismanligi"],
    icerik: p(
      "ISO 37001 yalnızca rüşvet riskini önlemeye, tespit etmeye ve rüşvete müdahale etmeye odaklanan Rüşvetle Mücadele Yönetim Sistemi standardıdır; ISO 37301 ise kuruluşun tabi olduğu tüm yasal ve gönüllü uyum yükümlülüklerini yöneten Uyum Yönetim Sistemi standardıdır. Kısacası ISO 37001 tek bir riske derinlemesine, ISO 37301 tüm uyum alanına geniş açıdan bakar. İki standart birbirini dışlamaz; çoğu kuruluşta birlikte uygulanır.",
      "## ISO 37001 ile ISO 37301 arasındaki fark nedir?",
      "| Konu | ISO 37001 | ISO 37301 |\n|---|---|---|\n| Odak | Rüşvet riski | Tüm uyum yükümlülükleri |\n| Örnek konular | Hediye ve ağırlama, bağış, aracılar, kamu ile ilişkiler | Rekabet hukuku, kişisel veriler, yaptırımlar, çevre, iş mevzuatı, rüşvet |\n| Özel unsurlar | İş ortağı ön incelemesi, rüşvetle mücadele fonksiyonu | Uyum yükümlülükleri envanteri, uyum fonksiyonu, uyum kültürü |\n| Önceki standart | Yok | ISO 19600 (kılavuz niteliğindeydi) yerini aldı |\n| Belgelendirme | Belgelendirilebilir | Belgelendirilebilir |",
      "## ISO 37001 neleri ister?",
      liste(
        "Rüşvet riski değerlendirmesi: hangi süreç, ülke, iş ortağı ve işlemlerde risk yüksek",
        "Rüşvetle mücadele politikası ve üst yönetimin açık taahhüdü",
        "Bağımsız yetkiye sahip rüşvetle mücadele uyum fonksiyonu",
        "İş ortakları ve riskli pozisyondaki çalışanlar için ön inceleme (durum tespiti)",
        "Hediye, ağırlama, bağış ve sponsorluk kuralları",
        "Finansal ve finansal olmayan kontroller",
        "Güvenli ihbar kanalı ve soruşturma süreci",
      ),
      "Türkiye'de rüşvet Türk Ceza Kanunu'nun 252. maddesi kapsamında suçtur; yurt dışında faaliyet gösteren kuruluşlar ise faaliyet gösterdikleri ülkelerin rüşvetle mücadele mevzuatına da tabi olabilir. ISO 37001, kuruluşun rüşveti önlemek için makul tedbirleri aldığını gösteren yapılandırılmış bir sistem sunar.",
      "## ISO 37301 neleri ister?",
      liste(
        "Uyum yükümlülüklerinin belirlenmesi ve envanterinin güncel tutulması",
        "Uyum riski değerlendirmesi",
        "Bağımsızlığı ve yetkisi tanımlanmış uyum fonksiyonu",
        "Uyum politikası, davranış kuralları ve uyum kültürü",
        "Eğitim, iletişim ve ihbar mekanizmaları",
        "Uyumsuzlukların ele alınması, izleme ve raporlama",
      ),
      "## Hangi standart hangi kuruluşa uygundur?",
      liste(
        "Kamu ihalelerine giren, yurt dışında aracılarla çalışan veya yüksek rüşvet riski taşıyan sektörlerdeki kuruluşlar: ISO 37001",
        "Çok sayıda düzenlemeye tabi, regüle sektörlerde faaliyet gösteren veya grup şirketlerinde uyum yapısı kurmak isteyen kuruluşlar: ISO 37301",
        "Hem kapsamlı uyum yapısı hem rüşvetle mücadelede belge isteyen kuruluşlar: iki standardın entegre uygulanması",
      ),
      "## ISO 37001 ve ISO 37301 birlikte uygulanabilir mi?",
      "Evet. İki standart aynı üst yapıyı kullanır ve uyum fonksiyonu, risk değerlendirmesi, eğitim, ihbar kanalı ve iç tetkik gibi unsurlar ortak yürütülebilir. Pratikte ISO 37301 çatı uyum sistemi olarak kurulur ve rüşvet riski ISO 37001'in ayrıntılı kontrolleriyle bu çatının içinde yönetilir.",
      "## Özet",
      liste(
        "ISO 37001 rüşvetle mücadeleye, ISO 37301 tüm uyum yükümlülüklerine odaklanır.",
        "ISO 37301, kılavuz niteliğindeki ISO 19600'ün yerini almıştır ve belgelendirilebilir.",
        "İş ortağı ön incelemesi ve ihbar kanalı ISO 37001'in ayırt edici unsurlarıdır.",
        "İki standart entegre uygulanabilir; ISO 37301 çatı, ISO 37001 ayrıntılı rüşvet kontrolleri sağlar.",
      ),
      `Sistem kurulumu için [ISO 37001 danışmanlığı](${H("iso-37001-danismanligi")}) ve [ISO 37301 danışmanlığı](${H("iso-37301-danismanligi")}) sayfalarımızı; ekip eğitimi için [ISO 37001 rüşvetle mücadele eğitimi](${E("iso-37001-rusvetle-mucadele-egitimi")}) ve [ISO 37301 uyum yönetim sistemi eğitimi](${E("iso-37301-uyum-yonetim-sistemi-egitimi")}) programlarımızı inceleyebilirsiniz.`,
    ),
  },
];

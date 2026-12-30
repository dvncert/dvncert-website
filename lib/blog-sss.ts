/**
 * DVN Cert - Blog yazılarına özel Sıkça Sorulan Sorular (slug bazlı).
 *
 * NEDEN AYRI DOSYA: Blog gövdesi (icerik) prod'da DB'den beslenir; ancak FAQ
 * yapısal verisi + görünür FAQ bloğu, DB şemasına dokunmadan build-zamanı
 * lib'ten okunabilsin diye burada slug'a göre tutulur. Blog detay sayfası
 * (app/blog/[slug]/page.tsx) bu haritadan okur: varsa görünür FAQ akordeonu
 * render eder VE FAQPage JSON-LD üretir. Google kuralı gereği şema, sayfada
 * GÖRÜNEN içerikle eşleşmelidir — bu yüzden ikisi de aynı kaynaktan gelir.
 *
 * Cevaplar düz metindir (markdown/link parse edilmez). Her yazı için 3-4 soru.
 */

export type BlogSSSorusu = { soru: string; cevap: string };

export const blogSSS: Record<string, BlogSSSorusu[]> = {
  // ---------- Akreditasyon seçimi ve denetimsiz belge ----------
  "turkak-ias-farki": [
    { soru: "TÜRKAK ISO belgesi verir mi?", cevap: "Hayır. TÜRKAK belgelendirme kuruluşlarını denetler ve akredite eder. ISO belgesini, TÜRKAK'ın akredite ettiği belgelendirme kuruluşu düzenler." },
    { soru: "TÜRKAK mı IAS mı tercih edilmeli?", cevap: "Belgeyi isteyen tarafın şartı belirler. Mevzuat TÜRKAK istiyorsa TÜRKAK gerekir. Yurt dışındaki müşteri için onun kabul ettiğini yazılı bildirdiği akreditasyon seçilir." },
    { soru: "IAS akreditasyonlu belge kamu ihalesinde geçer mi?", cevap: "Mal ve hizmet alımı ihalelerinde kabul edilebilir, ancak kuruluşun akreditasyonunun ve belgenin geçerliliğinin TÜRKAK'tan alınan bir yazıyla teyit edilmesi gerekir. Teyit yazısı bir yıl kullanılabilir." },
    { soru: "ISO belgesinin akreditasyonu nereden sorgulanır?", cevap: "Belgelendirme kuruluşu, belgede adı yazan akreditasyon kurumunun kendi sitesinde aranır ve kapsamında ilgili standardın bulunduğu kontrol edilir. Belgenin kendisi IAF CertSearch veri tabanında sorgulanabilir." },
  ],
  "ucuz-iso-belgesi-gecerli-mi": [
    { soru: "Akreditasyonsuz ISO belgesi geçerli mi?", cevap: "Akreditasyon istenen ihale, resmî başvuru ve müşteri onaylarında kabul edilmez. Bunların dışında belgenin değeri karşı tarafın kabul etmesine bağlıdır." },
    { soru: "Denetim yapılmadan ISO belgesi alınır mı?", cevap: "Kurallara uygun biçimde alınamaz. Belgelendirme, iki aşamalı denetimden ve denetimi yapmayan bir kişinin kararından sonra tamamlanır." },
    { soru: "Akreditasyonsuz belge sahte belge midir?", cevap: "Hayır. Akreditasyonsuz belgeyi gerçek bir kuruluş düzenler, ancak o kuruluşu denetleyen bir akreditasyon kurumu yoktur. Sahte belgede kuruluş, belge numarası veya akreditasyon logosu gerçek değildir." },
    { soru: "Ucuz ISO belgesi teklifi nasıl anlaşılır?", cevap: "Denetimden söz edilmemesi, aynı gün belge vaadi, akreditasyon kurumunun adının yazılmaması ve faaliyetle ilgisi olmayan standartların pakete eklenmesi başlıca uyarı işaretleridir." },
  ],
  // ---------- Otomotiv temel araçlar ----------
  "fmea-nedir": [
    { soru: "FMEA'nın açılımı nedir?", cevap: "Failure Mode and Effects Analysis ifadesinin kısaltmasıdır. Türkçede Hata Türleri ve Etkileri Analizi olarak kullanılır." },
    { soru: "RPN artık kullanılmıyor mu?", cevap: "AIAG & VDA el kitabı RPN yerine eylem önceliğini kullanır. Eski biçimi isteyen müşteriler ve otomotiv dışındaki sektörler RPN kullanmayı sürdürebilir." },
    { soru: "DFMEA ile PFMEA arasındaki fark nedir?", cevap: "DFMEA ürün tasarımından, PFMEA üretim prosesinden doğabilecek hataları inceler. PFMEA'da tasarımın doğru olduğu kabul edilir ve üretimin bu tasarımı bozma yolları aranır." },
    { soru: "FMEA'yı tek kişi hazırlayabilir mi?", cevap: "Hayır. FMEA üretim, kalite, mühendislik ve bakım gibi bölümlerin birlikte çalışmasını gerektirir. Tek kişinin hazırladığı FMEA sahadaki gerçek riskleri kaçırır." },
  ],
  "spc-nedir": [
    { soru: "SPC'nin açılımı nedir?", cevap: "Statistical Process Control ifadesinin kısaltmasıdır. Türkçede İstatistiksel Proses Kontrol olarak kullanılır." },
    { soru: "Cpk ile Ppk arasındaki fark nedir?", cevap: "2026 AIAG & VDA kitabına göre Cpk kararlılığı gösterilmiş, Ppk ise kararlılığı henüz gösterilmemiş proseste kullanılır. Eski kitapta fark, kullanılan standart sapmadan geliyordu." },
    { soru: "Cpk değeri Cp'den büyük olabilir mi?", cevap: "Hayır. Cpk en fazla Cp'ye eşit olabilir. Eşitlik, ortalama toleransın tam ortasındayken görülür." },
    { soru: "SPC her ölçü için gerekli mi?", cevap: "Hayır. SPC öncelikle müşterinin veya FMEA'nın özel saydığı karakteristiklerde uygulanır. Diğer ölçüler kontrol planındaki yöntemle izlenir." },
  ],
  "msa-nedir": [
    { soru: "MSA'nın açılımı nedir?", cevap: "Measurement Systems Analysis ifadesinin kısaltmasıdır. Türkçede Ölçüm Sistemleri Analizi olarak kullanılır." },
    { soru: "Gage R&R ile MSA aynı şey mi?", cevap: "Hayır. Gage R&R, MSA'nın bir parçasıdır ve tekrarlanabilirlik ile tekrar üretilebilirliği inceler. MSA ayrıca sapma, doğrusallık ve kararlılığı da kapsar." },
    { soru: "Kalibrasyonu yapılan alete MSA gerekir mi?", cevap: "Evet. Kalibrasyon aletin doğruluğunu gösterir, operatörün ve ölçüm koşullarının etkisini göstermez." },
    { soru: "ndc kaç olmalı?", cevap: "Genel kabul ölçütü 5 veya üzeridir. Daha düşük değer, ölçüm sisteminin parçalar arasındaki farkı yeterince ayırt edemediğini gösterir." },
  ],
  "apqp-nedir": [
    { soru: "APQP'nin açılımı nedir?", cevap: "Advanced Product Quality Planning ifadesinin kısaltmasıdır. Türkçede İleri Ürün Kalite Planlaması olarak kullanılır." },
    { soru: "APQP ile PPAP aynı şey mi?", cevap: "Hayır. APQP ürünün ve prosesin geliştirilme sürecidir; PPAP ise bu sürecin dördüncü aşamasında müşteriye sunulan onay dosyasıdır." },
    { soru: "APQP'nin güncel baskısı hangisidir?", cevap: "Mart 2024 tarihli 3. baskıdır. Kontrol planı aynı tarihte ayrı bir el kitabı olarak yayımlanmıştır." },
    { soru: "Tasarım sorumluluğu olmayan firma APQP uygular mı?", cevap: "Evet. Tasarım FMEA gibi tasarıma ait çıktılar müşteride kalır, proses tasarımı, doğrulama ve devreye alma çalışmaları tedarikçi tarafından yürütülür." },
  ],
  "ppap-nedir": [
    { soru: "PSW nedir?", cevap: "Part Submission Warrant, yani parça sunum onay formudur. PPAP dosyasını özetler ve tedarikçinin parçanın şartlara uygun olduğuna dair imzalı beyanını içerir." },
    { soru: "PPAP seviyesini kim belirler?", cevap: "Müşteri belirler. Müşteri bir seviye bildirmediyse varsayılan olarak seviye 3 uygulanır." },
    { soru: "PPAP onayı olmadan sevkiyat yapılabilir mi?", cevap: "Hayır. Seri sevkiyat için müşterinin onayı veya geçici onayı gerekir." },
    { soru: "PPAP yalnızca otomotivde mi kullanılır?", cevap: "Hayır. Otomotiv için geliştirilmiştir ama seri üretim yapan başka sektörlerde de müşteri isteğiyle uygulanabilir." },
  ],
  // ---------- Danışmanlık kümesi (2026-12-22) ----------
  "danismanlik-ve-belgelendirme-farki": [
    {
      soru: "Danışmanlık ile belgelendirme arasındaki fark nedir?",
      cevap:
        "Danışmanlık yönetim sistemini kuruluşla birlikte kurar ve işletir; belgelendirme ise kurulmuş sistemin standarda uygunluğunu bağımsız bir belgelendirme kuruluşunun tetkikle doğrulamasıdır. Danışman çözüm önerir, belgelendirme tetkikçisi çözüm önermez, yalnızca değerlendirir.",
    },
    {
      soru: "Belge almak için danışmanlık zorunlu mu?",
      cevap:
        "Hayır. Danışmanlık zorunlu değildir; sistemi kendi ekibiyle kurabilen kuruluşlar doğrudan belgelendirmeye başvurabilir. Danışmanlık genellikle deneyimli ekip olmadığında, belge tarihi baskısı olduğunda veya IATF 16949 gibi kapsamlı standartlarda tercih edilir.",
    },
    {
      soru: "Aynı kuruluş hem danışmanlık hem belgelendirme yapabilir mi?",
      cevap:
        "Aynı müşteri için hayır. ISO/IEC 17021-1, belgelendirme kuruluşunun belgelendirdiği kuruluşa yönetim sistemi danışmanlığı vermesini tarafsızlık ihlali sayar. Danışmanlık alan kuruluş, belgelendirme için danışmanından bağımsız bir belgelendirme kuruluşuna başvurur.",
    },
    {
      soru: "Danışmanlık belge almayı garanti eder mi?",
      cevap:
        "Hayır. Danışmanlık sistemi denetime hazırlar; belgelendirme kararını her zaman bağımsız belgelendirme kuruluşu verir. Belge garantisi veren teklifler tarafsızlık ilkesine aykırıdır.",
    },
  ],
  "iatf-16949-danismanligi-sureci": [
    {
      soru: "IATF 16949 danışmanlığı neleri kapsar?",
      cevap:
        "Boşluk analizi, müşteri özel şartlarının sisteme yansıtılması, otomotiv proses yaklaşımı, APQP, PPAP, FMEA, MSA ve SPC gibi temel araçların uygulanması, ürün güvenliği süreci, sistem-proses-ürün iç tetkikleri ve belgelendirme tetkikine hazırlığı kapsar.",
    },
    {
      soru: "IATF 16949 ile ISO 9001 arasındaki fark nedir?",
      cevap:
        "IATF 16949, ISO 9001 ile birlikte uygulanan ve otomotive özgü ek şartlar getiren standarttır. Müşteri özel şartları, temel kalite araçları, ürün güvenliği ve proses ile ürün tetkikleri ISO 9001'de bulunmayan başlıca farklardır.",
    },
    {
      soru: "Müşteri özel şartları (CSR) nedir?",
      cevap:
        "Her otomotiv müşterisinin tedarikçilerinden IATF 16949'a ek olarak istediği kendi şartlarıdır; PPAP seviyesi, değişiklik bildirimi ve yeniden yeterlilik testleri gibi konuları içerir. Belgelendirme tetkikinde bu şartların sisteme yansıtıldığı kontrol edilir.",
    },
    {
      soru: "IATF 16949 belgesini kim verir?",
      cevap:
        "IATF 16949 belgelendirmesi yalnızca International Automotive Task Force tarafından tanınan belgelendirme kuruluşlarınca yapılabilir. Danışmanlık sistemi hazırlar, belgelendirme kararı bağımsız belgelendirme kuruluşuna aittir.",
    },
  ],
  "iso-27701-nedir-kvkk-iliskisi": [
    {
      soru: "ISO 27701 nedir?",
      cevap:
        "ISO/IEC 27701, kişisel verilerin korunması için Kişisel Bilgi Yönetim Sistemi şartlarını tanımlayan standarttır. Veri sorumlusu ve veri işleyen rolleri için ayrı kontroller içerir ve KVKK ile GDPR uyumunu sistematik hale getirir.",
    },
    {
      soru: "ISO 27701 için ISO 27001 belgesi gerekli mi?",
      cevap:
        "2019 baskısı ISO/IEC 27001'in uzantısı olarak tasarlandığı için onunla birlikte uygulanıyordu. Güncel baskı kendi başına uygulanabilen bir yönetim sistemi olarak yapılandırılmıştır; yine de bilgi güvenliği altyapısı olan kuruluşlarda iki sistem entegre yürütülür.",
    },
    {
      soru: "ISO 27701 KVKK uyumu sağlar mı?",
      cevap:
        "Tek başına KVKK uyumu anlamına gelmez; ancak aydınlatma, veri sahibi hakları, güvenlik tedbirleri, aktarım ve saklama-imha gibi yükümlülükleri izlenebilir bir sisteme bağlar. Hukuki uyum değerlendirmesi güncel mevzuat ve Kurul kararlarına göre ayrıca yapılmalıdır.",
    },
  ],
  "iso-42001-nedir-yapay-zeka-yonetim-sistemi": [
    {
      soru: "ISO 42001 nedir?",
      cevap:
        "ISO/IEC 42001, yapay zekâ sistemlerini geliştiren, sağlayan veya kullanan kuruluşlar için Yapay Zekâ Yönetim Sistemi şartlarını tanımlayan ve belgelendirilebilir ilk yönetim sistemi standardıdır.",
    },
    {
      soru: "ISO 42001 sadece yapay zekâ geliştiren şirketler için mi?",
      cevap:
        "Hayır. Sohbet botu, işe alım tarama aracı, görüntü işleme veya üretken yapay zekâ araçları kullanan her kuruluş ISO/IEC 42001'i uygulayabilir. Standart yapay zekâ kullanımını envanter, risk ve etki değerlendirmesi ile kontrollere bağlar.",
    },
    {
      soru: "ISO 42001 AB Yapay Zekâ Yasası'na uyum sağlar mı?",
      cevap:
        "Tek başına yasal uyum anlamına gelmez. Ancak yasanın istediği risk yönetimi, dokümantasyon, şeffaflık ve insan gözetimi süreçlerini kurumsal bir sisteme bağladığı için uyum çalışmalarını kolaylaştırır.",
    },
  ],
  "skdm-cbam-ihracatcilari-nasil-etkiler": [
    {
      soru: "SKDM (CBAM) nedir?",
      cevap:
        "Sınırda Karbon Düzenleme Mekanizması, AB'ye ithal edilen çimento, demir-çelik, alüminyum, gübre, elektrik ve hidrojen gibi ürünlerin üretiminden kaynaklanan gömülü emisyonlara karbon maliyeti uygulayan AB düzenlemesidir. Kesin dönem 1 Ocak 2026 itibarıyla başlamıştır.",
    },
    {
      soru: "SKDM yükümlülüğü ihracatçıya mı ait?",
      cevap:
        "Hukuki yükümlülük AB'deki ithalatçıya, yani SKDM beyan sahibine aittir. Ancak ürün bazında emisyon verisini yalnızca üretici sağlayabildiği için Türk ihracatçıları bu veriyi hesaplayıp doğrulamaya hazır şekilde paylaşmak durumundadır.",
    },
    {
      soru: "Emisyon verisi verilmezse ne olur?",
      cevap:
        "İthalatçı AB'nin belirlediği varsayılan değerleri kullanmak zorunda kalabilir. Varsayılan değerler temkinli belirlendiği için verimli üretim yapan tesislerde gerçek veriye göre daha yüksek maliyet doğurabilir.",
    },
    {
      soru: "Gömülü emisyon nasıl hesaplanır?",
      cevap:
        "Üretim sürecindeki doğrudan emisyonlar ve belirli durumlarda tüketilen elektrikten kaynaklanan dolaylı emisyonlar, AB'nin SKDM metodolojisine göre hesaplanıp ürün miktarına bölünür; sonuç genellikle ton ürün başına ton CO2 eşdeğeri olarak ifade edilir.",
    },
  ],
  "karbon-ayak-izi-nasil-hesaplanir-iso-14064-iso-14067": [
    {
      soru: "Karbon ayak izi nasıl hesaplanır?",
      cevap:
        "Faaliyet verileri (yakıt, elektrik, nakliye, satın alma, atık) uygun emisyon faktörleriyle çarpılarak sera gazı emisyonları CO2 eşdeğeri cinsinden hesaplanır. Kurumsal hesap ISO 14064-1, ürün hesabı ISO 14067 standardına göre yapılır.",
    },
    {
      soru: "ISO 14064-1 ile ISO 14067 farkı nedir?",
      cevap:
        "ISO 14064-1 bir kuruluşun yıllık sera gazı envanterini ton CO2e olarak hesaplar; ISO 14067 ise tek bir ürünün yaşam döngüsü boyunca oluşturduğu emisyonu ürün birimi başına hesaplar.",
    },
    {
      soru: "Karbon ayak izi için sertifika alınır mı?",
      cevap:
        "Yönetim sistemi belgesi gibi bir sertifika düzenlenmez. Kurumsal envanter ISO 14064-3'e göre bağımsız doğrulama kuruluşunca incelenir ve sonunda doğrulama beyanı yayımlanır.",
    },
    {
      soru: "Kapsam 1, 2 ve 3 nedir?",
      cevap:
        "Kapsam 1 kuruluşun doğrudan emisyonlarını, kapsam 2 satın alınan elektrik ve ısıdan kaynaklanan dolaylı emisyonları, kapsam 3 ise tedarik zinciri, nakliye ve ürün kullanımı gibi diğer dolaylı emisyonları ifade eder. ISO 14064-1'in altı kategorisi bu kapsamlarla eşleştirilebilir.",
    },
  ],
  "tsrs-surdurulebilirlik-raporlamasi-nedir": [
    {
      soru: "TSRS nedir?",
      cevap:
        "Türkiye Sürdürülebilirlik Raporlama Standartları, KGK tarafından yayımlanan ve IFRS S1 ile IFRS S2 ile uyumlu standartlardır. TSRS 1 genel sürdürülebilirlik açıklamalarını, TSRS 2 iklimle ilgili açıklamaları düzenler.",
    },
    {
      soru: "TSRS raporlaması kimler için zorunlu?",
      cevap:
        "Kapsam KGK kararlarıyla belirlenir ve aktif toplamı, net satış hasılatı, çalışan sayısı gibi ölçütlere ve kuruluşun niteliğine göre tanımlanır. Ölçütler güncellenebildiği için KGK'nın güncel kararı kontrol edilmelidir.",
    },
    {
      soru: "TSRS raporları denetlenir mi?",
      cevap:
        "Evet. Raporlama yükümlülüğü olan kuruluşların sürdürülebilirlik raporları KGK düzenlemeleri çerçevesinde bağımsız denetçilerin güvence denetimine tabidir.",
    },
    {
      soru: "Finansal önemlilik ne demektir?",
      cevap:
        "Bir sürdürülebilirlik bilgisinin ihmal edilmesi veya hatalı sunulması halinde yatırımcı kararlarını etkileyip etkilemeyeceğinin esas alınmasıdır. TSRS raporu, sürdürülebilirlik konularının kuruluşun finansal durumuna etkisine odaklanır.",
    },
  ],
  "iso-22301-is-surekliligi-nedir": [
    {
      soru: "ISO 22301 nedir?",
      cevap:
        "ISO 22301, kuruluşların kesintilere hazırlıklı olmasını ve kritik faaliyetlerini kabul edilebilir sürede yeniden başlatabilmesini sağlayan İş Sürekliliği Yönetim Sistemi standardıdır.",
    },
    {
      soru: "RTO ve RPO nedir?",
      cevap:
        "RTO, kesintiden sonra bir faaliyetin yeniden başlatılması gereken hedef süredir. RPO ise kaybedilmesi kabul edilebilir azami veri miktarını zaman olarak ifade eder. Her iki değer iş etki analiziyle belirlenir.",
    },
    {
      soru: "İş etki analizi neden önemlidir?",
      cevap:
        "Hangi faaliyetlerin kritik olduğunu, kesintinin zamanla ne tür etkiler doğuracağını ve faaliyetlerin hangi kaynaklara bağlı olduğunu ortaya koyar. İş sürekliliği stratejileri ve planları bu analize dayanır.",
    },
    {
      soru: "İş sürekliliği planı ile acil durum planı aynı mı?",
      cevap:
        "Hayır. Acil durum planı olayın ilk anlarında can ve mal güvenliğini korumaya odaklanır; iş sürekliliği planı ise kritik faaliyetlerin sürdürülmesini veya yeniden başlatılmasını hedefler.",
    },
  ],
  "iso-37001-ve-iso-37301-farki": [
    {
      soru: "ISO 37001 ile ISO 37301 farkı nedir?",
      cevap:
        "ISO 37001 yalnızca rüşvet riskine odaklanan rüşvetle mücadele yönetim sistemi standardıdır; ISO 37301 ise rüşvet dahil kuruluşun tüm yasal ve gönüllü uyum yükümlülüklerini yöneten uyum yönetim sistemi standardıdır.",
    },
    {
      soru: "ISO 37301 ile ISO 19600 arasındaki ilişki nedir?",
      cevap:
        "ISO 37301, kılavuz niteliğindeki ISO 19600'ün yerini almıştır. ISO 19600 belgelendirilemezken ISO 37301 şart içeren ve belgelendirilebilir bir standarttır.",
    },
    {
      soru: "ISO 37001 ve ISO 37301 birlikte uygulanabilir mi?",
      cevap:
        "Evet. İki standart aynı üst yapıyı kullanır; uyum fonksiyonu, risk değerlendirmesi, eğitim, ihbar kanalı ve iç tetkik ortak yürütülebilir. Pratikte ISO 37301 çatı sistem olur, rüşvet riski ISO 37001 kontrolleriyle yönetilir.",
    },
    {
      soru: "ISO 37001'de iş ortağı ön incelemesi nedir?",
      cevap:
        "Rüşvet riski taşıyan iş ortakları, aracılar ve riskli pozisyondaki çalışanlar hakkında ilişki kurulmadan önce yapılan durum tespitidir. Kuruluşun rüşvet riskini makul ölçüde değerlendirdiğini gösterir.",
    },
  ],
  // ---------- Akreditasyon bilgilendirme yazıları (DVN Cert adına iddia içermez) ----------
  "turkak-akreditasyonu-nedir": [
    {
      soru: "TÜRKAK akreditasyonu nedir?",
      cevap:
        "TÜRKAK akreditasyonu, bir belgelendirme kuruluşunun, muayene kuruluşunun veya laboratuvarın ilgili uluslararası standarda göre yetkin ve tarafsız çalıştığının Türk Akreditasyon Kurumu tarafından değerlendirilip resmi olarak tanınmasıdır. Yönetim sistemi belgelendirme kuruluşları ISO/IEC 17021-1 standardına göre akredite edilir.",
    },
    {
      soru: "Akreditasyon ile belgelendirme arasındaki fark nedir?",
      cevap:
        "Akreditasyon belgelendirme kuruluşunu değerlendirir ve akreditasyon kurumu tarafından yapılır; belgelendirme ise işletmenin yönetim sistemini değerlendirir ve belgelendirme kuruluşu tarafından yapılır. TÜRKAK işletmelere ISO 9001 gibi belgeler vermez.",
    },
    {
      soru: "ISO belgesi için akreditasyon zorunlu mu?",
      cevap:
        "Genel bir zorunluluk yoktur, ancak bazı alanlarda mevzuat akredite belge ister. Örneğin enerji verimliliği yönetmeliği, yükümlü işletmelerin ISO 50001 belgesini TÜRKAK tarafından akredite edilmiş kuruluşlardan almasını şart koşar. Bazı enerji lisansı sahipleri ve e-Fatura özel entegratörleri için de ISO 27001 belgesinde TÜRKAK akreditasyonu aranır. Bunların dışında ihale veya müşteri şartnameleri akredite belge isteyebilir. Ayrıca kamu ihalelerinde, istenen yönetim sistemi belgelerinin TÜRKAK tarafından akredite edilmiş kuruluşlardan alınmış olması genellikle aranır.",
    },
    {
      soru: "Bir belgelendirme kuruluşunun akreditasyonu nasıl doğrulanır?",
      cevap:
        "Akreditasyon kurumunun kamuya açık akredite kuruluşlar listesinden; akreditasyon numarası, akredite olunan standartlar, kapsam ve güncel durum kontrol edilerek doğrulanır. Tek bir belgenin geçerliliği ise belgeyi düzenleyen kuruluşun sorgulama sisteminden doğrulanır.",
    },
  ],
  "akreditasyon-markasi-kullanimi": [
    {
      soru: "Belgelendirme logosu ile akreditasyon markası aynı şey mi?",
      cevap:
        "Hayır. Belgelendirme logosu belgeyi veren belgelendirme kuruluşuna, akreditasyon markası ise o kuruluşu akredite eden akreditasyon kurumuna aittir. Akreditasyon markası belgeli kuruluş tarafından tek başına kullanılamaz.",
    },
    {
      soru: "ISO 9001 logosu ürün üzerinde kullanılabilir mi?",
      cevap:
        "Hayır. Yönetim sistemi belgesine ait logo ve marka ürün, ürün ambalajı, etiket, deney veya muayene raporu üzerinde kullanılamaz; çünkü yönetim sistemi belgesi ürünü değil kuruluşun süreçlerini belgelendirir. Bu kural ISO/IEC 17021-1 standardından gelir.",
    },
    {
      soru: "Belge askıya alınırsa logo kullanılmaya devam edilebilir mi?",
      cevap:
        "Hayır. Belge askıya alındığında veya geri çekildiğinde logo ve marka kullanımı derhal durdurulmalı, web sitesi, katalog ve teklif dosyalarındaki atıflar kaldırılmalıdır. Kapsam daraltıldığında kullanım kalan kapsamla sınırlanır.",
    },
  ],
  "belgelendirme-kurulusu-secerken-nelere-dikkat-edilmeli": [
    {
      soru: "Belgelendirme kuruluşu seçerken nelere dikkat edilmeli?",
      cevap:
        "Belgeyi sunacağınız tarafın şartları, kuruluşun tarafsızlığı, danışmanlık vermemesi, faaliyet alanınızda yetkin tetkikçisinin bulunması, belgelendirme kararının tetkik ekibinden bağımsız verilmesi, belgelerin kamuya açık sorgulanabilmesi, kurallara uygun tetkik süresi ve net bir gözetim takvimi başlıca ölçütlerdir.",
    },
    {
      soru: "Belgelendirme kuruluşu danışmanlık verebilir mi?",
      cevap:
        "Hayır. ISO/IEC 17021-1 gereği belgelendirme kuruluşu, belgelendireceği kuruluşa yönetim sisteminin kurulması için danışmanlık veremez. Danışmanlık firması ise belgelendirme ücretini teklifine ekleyebilir, ancak belgeyi bağımsız bir belgelendirme kuruluşu vermeli ve bu kuruluşun adı müşteriye açıkça söylenmelidir.",
    },
    {
      soru: "En ucuz belgelendirme teklifi seçilmeli mi?",
      cevap:
        "Fiyat tek başına doğru bir ölçüt değildir. Tetkik süresi çalışan sayısı, faaliyetin karmaşıklığı ve saha sayısına göre kurallarla hesaplandığından, belirgin biçimde düşük bir teklif eksik tetkik süresine işaret edebilir. Teklifler adam-gün sayısıyla birlikte karşılaştırılmalıdır.",
    },
  ],
  // ---------- Bayi, franchise ve denetim firması seçimi kümesi ----------
  "bayi-denetimi-kontrol-listesi": [
    {
      soru: "Bayi denetimi kontrol listesi nedir?",
      cevap:
        "Bayi denetimi kontrol listesi, bir markanın bayilerini, yetkili satıcılarını ve yetkili servislerini aynı ölçütlerle değerlendirmek için kullandığı yapılandırılmış soru listesidir. Sözleşme yükümlülükleri, görsel kimlik, satış ve servis süreçleri, garanti, orijinal parça kullanımı, İSG ve yasal belgeler gibi başlıkları kapsar.",
    },
    {
      soru: "Bayi denetiminde puanlama nasıl yapılır?",
      cevap:
        "Her başlığa önemine göre ağırlık verilir, sorular uygun, kısmen uygun ve uygun değil olarak puanlanır ve sonuç 100 üzerinden bayi puanına dönüştürülür. Sözleşmenin esaslı şartlarına veya güvenliğe ilişkin sorular kritik olarak işaretlenir; kritik bir uygunsuzluk toplam puandan bağımsız olarak takip denetimini tetikler.",
    },
    {
      soru: "Bayi denetim formu ile şube denetim formu aynı mıdır?",
      cevap:
        "Hayır. Şube formu ağırlıklı olarak operasyon, hijyen ve müşteri karşılama standartlarına odaklanır. Bayi formu bunlara ek olarak bayi sözleşmesindeki yetki bölgesi, asgari stok, eğitim şartları, garanti işlemleri ve orijinal parça kullanımı gibi ticari ve teknik yükümlülükleri sorgular.",
    },
    {
      soru: "Bayi denetimi kontrol listesi ne sıklıkla güncellenmeli?",
      cevap:
        "En az yılda bir kez ve marka standartları, bayi sözleşmesi veya mevzuat değiştiğinde gözden geçirilmelidir. Tekrarlayan uygunsuzluk görülen alanlarda soru sayısı ve ağırlık artırılır.",
    },
  ],
  "franchise-denetimi-nedir": [
    {
      soru: "Franchise denetimi nedir?",
      cevap:
        "Franchise denetimi, franchise veren markanın, franchise alanın işlettiği noktada operasyon el kitabına, franchise sözleşmesine, görsel kimlik ve ürün standartlarına, hijyen ve güvenlik kurallarına uyumu yerinde değerlendirmesidir. İkinci taraf bir denetimdir ve sonucunda puanlanmış bir denetim raporu düzenlenir.",
    },
    {
      soru: "Franchise denetiminde neler kontrol edilir?",
      cevap:
        "Operasyon el kitabına uyum, görsel kimlik, ürün standartları, onaylı tedarikçi kullanımı, hijyen ve gıda güvenliği, iş sağlığı ve güvenliği, personel eğitimi ve franchise sözleşmesindeki yükümlülükler kontrol edilir.",
    },
    {
      soru: "Franchise denetimi ile bayi denetimi arasındaki fark nedir?",
      cevap:
        "Franchise noktası markanın tüm iş sistemini, görsel kimliğini ve operasyon el kitabını kullanır; denetim bu el kitabına ve franchise sözleşmesine odaklanır. Bayi ise markanın ürünlerini satan veya servisini veren bağımsız bir işletmedir; bayi denetimi sözleşme yükümlülüklerine, satış ve servis süreçlerine, garanti ve orijinal parça kullanımına odaklanır.",
    },
    {
      soru: "Franchise denetimi habersiz yapılabilir mi?",
      cevap:
        "Evet, franchise sözleşmesi denetim hakkı tanıyorsa habersiz denetim yapılabilir; noktanın olağan işleyişini en doğru gösteren yöntem budur. Kayıt incelemesi ağırlıklı denetimlerde önceden bildirim tercih edilebilir.",
    },
  ],
  "tedarikci-denetim-firmasi-nasil-secilir": [
    {
      soru: "Tedarikçi denetim firması seçerken nelere dikkat edilmeli?",
      cevap:
        "Tarafsızlık ve çıkar çatışması yönetimi, denetçi yetkinliği, sektör deneyimi, kontrol listesinin sizin şartlarınıza göre uyarlanabilmesi, kanıta dayalı ve puanlanmış rapor kalitesi, online takip imkânı, coğrafi kapsama alanı ve gizlilik taahhüdü değerlendirilmelidir.",
    },
    {
      soru: "Tedarikçi denetimini dışarıdan yaptırmanın avantajı nedir?",
      cevap:
        "Bağımsız bir denetim firması, denetlenen tarafla ticari ilişkisi olmadığı için tarafsız değerlendirme yapar, aynı kontrol listesini tüm tedarikçi, şube veya bayi ağına tutarlı biçimde uygular ve kendi ekibinizin kapasite ve coğrafi erişim sınırlarını ortadan kaldırır.",
    },
    {
      soru: "Denetim firmasından teklif alırken ne sorulmalı?",
      cevap:
        "Denetçi kadrosu ve sektör deneyimi, kontrol listesinin birlikte hazırlanıp hazırlanamayacağı, anonim bir örnek rapor, bulgu ve düzeltici faaliyet takibinin nasıl yapıldığı, denetimlerin online izlenip izlenemeyeceği ve ücretin neye göre belirlendiği sorulmalıdır.",
    },
    {
      soru: "Denetim firmasını yalnızca fiyata göre seçmek doğru mu?",
      cevap:
        "Hayır. Kanıtsız, puanlaması belirsiz veya takibi yapılmayan ucuz bir denetim, uygunsuzlukların kapanmasını sağlamaz ve satın alma kararlarına güvenilir veri üretmez. Değerlendirme denetim günü ücreti yerine kapanan uygunsuzluk ve azalan şikâyet gibi sonuçlar üzerinden yapılmalıdır.",
    },
  ],
  // ---------- Tedarikçi (ikinci taraf) denetimi soru-cevap kümesi ----------
  "tedarikci-denetim-yonetimi-yazilimi": [
    {
      soru: "Tedarikçi denetim yönetimi yazılımı nedir?",
      cevap:
        "Tedarikçi denetim yönetimi yazılımı, ikinci taraf denetimlerin planlanması, denetçi ataması, soru listeleri, bulgular, uygunsuzluk takibi ve rapor onayı gibi tüm adımlarının tek bir online sistemden yürütülmesini sağlayan yazılımdır. Denetim bilgileri e-posta ve Excel dosyaları arasında dağılmak yerine tek yerde toplanır.",
    },
    {
      soru: "DBYS nedir?",
      cevap:
        "DBYS (Denetim ve Belgelendirme Yönetim Sistemi), DVN Cert'in denetimleri online yönettiği sistemdir. Tedarikçi denetimlerinde denetim planlaması, denetçi ataması, soru listeleri üzerinden kanıtlarıyla birlikte bulgu kaydı, uygunsuzluk takibi, hakediş takibi ve denetim raporlarının müşteri ve denetim kuruluşu tarafından online onaylanması DBYS üzerinden yapılır.",
    },
    {
      soru: "Tedarikçi denetim raporu online onaylanabilir mi?",
      cevap:
        "Evet. DVN Cert'in yürüttüğü tedarikçi denetimlerinde rapor DBYS'de hazırlanır ve müşteri ile denetim kuruluşu tarafından sistem üzerinden online onaylanır. Onaylanan rapor ve bağlı bulgular kayıt altına alınır.",
    },
    {
      soru: "Denetim yazılımı denetçinin yerini tutar mı?",
      cevap:
        "Hayır. Yazılım denetimin planlanmasını, kaydını ve takibini kolaylaştırır; kanıtı sahada toplayan ve değerlendiren yine yetkin ve bağımsız bir denetçidir.",
    },
  ],
  "birinci-ikinci-ucuncu-taraf-denetim-farki": [
    {
      soru: "İkinci taraf denetim nedir?",
      cevap:
        "İkinci taraf denetim, bir kuruluşun tedarikçisini, fason üreticisini, alt yüklenicisini veya bayi ve şubelerini kendi belirlediği kriterlere göre denetlemesidir. En yaygın örneği tedarikçi denetimidir. Denetim müşteri kuruluş veya onun adına bağımsız bir denetim firması tarafından yapılır ve sonucunda sertifika değil denetim raporu düzenlenir.",
    },
    {
      soru: "Birinci, ikinci ve üçüncü taraf denetim arasındaki fark nedir?",
      cevap:
        "Birinci taraf denetimde kuruluş kendi sistemini denetler (iç denetim). İkinci taraf denetimde kuruluş tedarikçisini veya iş ortağını denetler (tedarikçi denetimi). Üçüncü taraf denetimde ise bağımsız bir belgelendirme kuruluşu denetim yapar ve olumlu sonuçta sertifika düzenler.",
    },
    {
      soru: "Belgelendirme denetimi kaçıncı taraf denetimdir?",
      cevap:
        "Belgelendirme denetimi üçüncü taraf denetimdir. Denetlenen kuruluşla ticari ilişkisi olmayan bağımsız bir belgelendirme kuruluşu tarafından, ISO 9001 gibi bir standardın şartlarına göre yapılır.",
    },
    {
      soru: "İkinci taraf denetimini bağımsız bir firma yapabilir mi?",
      cevap:
        "Evet. İkinci taraf denetim müşteri kuruluş adına yapılan denetimdir; kuruluşun kendi kalite veya satın alma ekibi yapabileceği gibi bağımsız bir denetim firmasına da yaptırılabilir. Bağımsız denetçi ticari ilişkiden kaynaklanan önyargıyı azaltır ve tedarikçiler arasında aynı ölçütlerle karşılaştırma sağlar.",
    },
  ],
  "iso-9001-tedarikci-denetimi-zorunlu-mu": [
    {
      soru: "ISO 9001'de tedarikçi denetimi zorunlu mu?",
      cevap:
        "Her tedarikçi için zorunlu değildir. ISO 9001 madde 8.4, dış tedarikçilerin değerlendirilmesini, seçilmesini, performanslarının izlenmesini ve kontrol edilmesini şart koşar; kontrolün türünü ise tedarikçinin ürün uygunluğu üzerindeki etkisine göre kuruluş belirler. Kritik tedarikçilerde bu kontrolün en güçlü yolu tedarikçi denetimidir.",
    },
    {
      soru: "ISO 9001 madde 8.4 nedir?",
      cevap:
        "ISO 9001 madde 8.4, dışarıdan sağlanan proses, ürün ve hizmetlerin kontrolünü düzenler. Dış tedarikçilerin değerlendirme ve seçim kriterlerinin belirlenmesini, kontrolün türü ve kapsamının riske göre tanımlanmasını ve şartların tedarikçiye açıkça iletilmesini ister.",
    },
    {
      soru: "Hangi tedarikçiler denetlenmelidir?",
      cevap:
        "Ürüne doğrudan giren hammadde ve parçaları sağlayan, fason üretim yapan veya ürün güvenliğini etkileyen kritik tedarikçiler öncelikli olarak denetlenmelidir. Düşük etkili tedarikçiler için belge incelemesi ve performans takibi genellikle yeterlidir.",
    },
  ],
  "tedarikci-denetim-raporu": [
    {
      soru: "Tedarikçi denetim raporunda neler bulunur?",
      cevap:
        "Rapor; tedarikçi ve denetim bilgilerini, kapsam ve kriterleri, yönetici özetini, bölüm bazında puanları, objektif kanıtlarıyla birlikte bulguları ve sınıflarını, olumlu yönleri, düzeltici faaliyet taleplerini ve onaylı, koşullu onaylı veya onaysız şeklindeki sonuç kararını içerir.",
    },
    {
      soru: "Majör ve minör uygunsuzluk arasındaki fark nedir?",
      cevap:
        "Majör uygunsuzluk ürün uygunluğunu veya müşteri güvenliğini doğrudan riske atan, sistematik bir eksikliktir ve hızlı düzeltici faaliyet ile doğrulama gerektirir. Minör uygunsuzluk ise tekil ve sistemi bozmayan bir eksikliktir; belirlenen sürede düzeltilmesi beklenir.",
    },
    {
      soru: "Tedarikçi denetiminde puanlama nasıl yapılır?",
      cevap:
        "Kontrol listesindeki her soru bir ölçekle (ör. 0-10) puanlanır, bölümler önemine göre ağırlıklandırılır ve genel başarı yüzdesi hesaplanır. Sonuç eşik değerlerle sınıflandırılır; tek bir majör uygunsuzluk ise yüksek puana rağmen sonucu koşullu onay veya onaysıza düşürebilir.",
    },
  ],
  "tedarikci-denetimi-sorulari": [
    {
      soru: "Tedarikçi denetiminde hangi sorular sorulur?",
      cevap:
        "Kalite yönetimi, üretim ve proses kontrolü, izlenebilirlik, ölçüm ve kalibrasyon, uygun olmayan ürün, satın alma ve alt tedarikçiler, depolama ve sevkiyat ile iş sağlığı, güvenliği ve çevre başlıklarında; her yanıtın kayıt veya sahada gözlemle kanıtlanmasını isteyen açık uçlu sorular sorulur.",
    },
    {
      soru: "Tedarikçi denetiminde sorular nasıl sorulmalı?",
      cevap:
        "Evet/hayır soruları yerine \"nasıl yapıyorsunuz, gösterir misiniz?\" kalıbıyla açık uçlu sorulmalı, incelenecek kayıt ve partileri denetçi seçmeli ve yönetimin anlattıkları sahadaki uygulama ve operatör görüşmeleriyle karşılaştırılmalıdır.",
    },
    {
      soru: "Tedarikçi denetim soru listesi her sektörde aynı mı?",
      cevap:
        "Hayır. Temel başlıklar ortaktır; ancak gıdada hijyen ve gıda güvenliği, otomotivde proses yeterliliği ve PPAP, tekstilde sosyal uygunluk ve kimyasal yönetimi gibi sektöre özgü sorular eklenmeli ve liste sözleşme şartlarına göre uyarlanmalıdır.",
    },
  ],
  "fason-uretici-denetimi": [
    {
      soru: "Fason üretici denetimi nedir?",
      cevap:
        "Fason üretici denetimi, ürününüzü sizin adınıza veya markanızla üreten firmanın üretim koşullarını, kalite kontrolünü, izlenebilirliğini, şartnameye uyumunu ve yasal uyumunu yerinde değerlendiren ikinci taraf denetimidir.",
    },
    {
      soru: "Fason üretimde ürün sorumluluğu kimdedir?",
      cevap:
        "Üretim fason firmada yapılsa da ürün sizin markanızı taşıdığı için kalite, güvenlik ve itibar sorumluluğu büyük ölçüde marka sahibinde kalır. Bu nedenle fason üreticinin şartlarınızı uyguladığının yerinde doğrulanması önemlidir.",
    },
    {
      soru: "Fason üretici ne sıklıkla denetlenmelidir?",
      cevap:
        "İlk sipariş öncesinde onay denetimi, ardından risk ve performansa göre genellikle yılda bir periyodik denetim yapılır. Kalite şikâyeti, geri çağırma, tesis veya proses değişikliği gibi durumlarda ek denetim planlanır.",
    },
  ],
  "uzaktan-tedarikci-denetimi": [
    {
      soru: "Uzaktan tedarikçi denetimi geçerli midir?",
      cevap:
        "Evet. İkinci taraf denetimlerinde yöntemi müşteri kuruluş belirler; ISO 19011:2018 de uzaktan tetkik yöntemlerine ilişkin rehberlik içerir. Ancak saha gözlemi gerektiren durumlarda uzaktan denetim tek başına yeterli değildir.",
    },
    {
      soru: "Uzaktan denetim hangi durumlarda yeterli olmaz?",
      cevap:
        "Yeni ve kritik bir tedarikçinin ilk onayında, ciddi bir kalite şikâyeti sonrasında ve gıda, ilaç, otomotiv gibi yüksek riskli üretimlerde; üretim, hijyen ve depolama koşullarının doğrudan gözlemlenmesi gerektiği için yerinde denetim önerilir.",
    },
    {
      soru: "Karma (hibrit) tedarikçi denetimi nedir?",
      cevap:
        "Doküman incelemesi ve yönetim görüşmelerinin uzaktan, saha gözleminin ise kısa bir yerinde ziyaretle yapıldığı denetim yöntemidir. Seyahat süresini azaltırken saha gözlemini korur.",
    },
  ],
  // ---------- Taraf denetimleri kümesi ----------
  "tedarikci-denetimi-nedir": [
    {
      soru: "Tedarikçi denetimi ile belgelendirme denetimi arasındaki fark nedir?",
      cevap:
        "Tedarikçi denetimi, bir kuruluşun kendi tedarikçisini veya iş ortağını kendi belirlediği kriterlere göre denetlemesidir ve sertifika ile sonuçlanmaz. Belgelendirme denetimi ise bağımsız ve tarafsız bir belgelendirme kuruluşunun standart şartlarına göre yaptığı, sertifika ile sonuçlanan denetimdir.",
    },
    {
      soru: "Tedarikçi denetimi ile 2. taraf denetimi aynı şey mi?",
      cevap:
        "Evet. Tedarikçi denetimi, denetim literatüründe 2. taraf (ikinci taraf) denetimi olarak geçer; kuruluşun mal veya hizmet aldığı tedarikçileri değerlendirmesini ifade eder. Aynı yaklaşım fason üretici, bayi ve şube denetimlerinde de uygulanır.",
    },
    {
      soru: "ISO belgesi olan tedarikçinin ayrıca denetlenmesi gerekir mi?",
      cevap:
        "Kritik tedarikçilerde çoğu zaman evet. ISO belgesi tedarikçinin yönetim sisteminin standarda uygun olduğunu gösterir; ancak sizin ürününüze ve sözleşmenize özgü şartları karşıladığını garanti etmez. Tedarikçi denetimi bu özel şartları yerinde doğrular.",
    },
    {
      soru: "Tedarikçi denetimi sonunda sertifika verilir mi?",
      cevap:
        "Hayır. Tedarikçi denetimi bir belgelendirme faaliyeti değildir; sonucunda ISO sertifikası düzenlenmez. Denetim, bulguları ve iyileştirme önerilerini içeren bir rapor ile sonuçlanır; bu rapor tedarikçi onayı ve performans değerlendirmesinde kullanılır.",
    },
  ],
  "tedarikci-denetimi-nasil-yapilir": [
    {
      soru: "Tedarikçi denetimi hangi adımlardan oluşur?",
      cevap:
        "Tedarikçi denetimi genellikle planlama ve kriterlerin belirlenmesi, saha (veya uzaktan) denetiminin yürütülmesi, bulguların raporlanması ve düzeltici faaliyetlerin takibi adımlarından oluşur. Kapsam ve kontrol listesi, denetimi talep eden kuruluşun beklentilerine göre şekillenir.",
    },
    {
      soru: "Tedarikçi denetimi yerinde mi yoksa uzaktan mı yapılır?",
      cevap:
        "Her ikisi de mümkündür. Saha koşullarının, üretim süreçlerinin ve fiziksel kontrollerin değerlendirilmesi gereken durumlarda yerinde denetim tercih edilir; doküman ve kayıt incelemesinin öne çıktığı durumlarda uzaktan (online) denetim uygulanabilir. Sıklıkla ikisi birlikte, karma bir yaklaşımla yürütülür.",
    },
    {
      soru: "Tedarikçi denetimi ne kadar sürer?",
      cevap:
        "Süre; tedarikçinin büyüklüğüne, faaliyet alanına, denetim kapsamına ve lokasyon sayısına göre değişir. Tek bir tedarikçi için saha denetimi çoğu zaman bir ile birkaç gün arasında tamamlanır; raporlama ve düzeltici faaliyet takibi ise sonraki günlere yayılır.",
    },
  ],
  "sube-magaza-denetimi-rehberi": [
    {
      soru: "Şube denetimi ile gizli müşteri (mystery shopper) arasındaki fark nedir?",
      cevap:
        "Gizli müşteri, kimliğini gizleyen bir değerlendiricinin müşteri deneyimini ölçmesidir. Şube denetimi ise kimliği açık bir denetçinin; marka standartları, hijyen, stok, güvenlik ve operasyonel süreçleri belirlenmiş kriterlere göre sistematik biçimde değerlendirmesidir. İkisi birbirini tamamlayabilir.",
    },
    {
      soru: "Bayi ve franchise işletmeleri şube denetimi kapsamına girer mi?",
      cevap:
        "Evet. Zincir mağazaların yanı sıra bayi, franchise ve yetkili servis ağları da şube denetimi kapsamında değerlendirilebilir. Bu denetimler, marka standartlarının farklı işletmeler arasında tutarlı biçimde uygulandığını doğrulamayı amaçlar.",
    },
    {
      soru: "Şube denetiminde neler değerlendirilir?",
      cevap:
        "Marka ve hizmet standartlarına uyum, hijyen ve temizlik, ürün/stok yönetimi, görsel düzen (merchandising), personel uygulamaları, iş sağlığı ve güvenliği ile müşteri deneyimi tipik değerlendirme başlıklarıdır. Kriterler, işletmeye özel bir kontrol listesiyle önceden belirlenir.",
    },
  ],
  "sube-denetimi-kontrol-listesi": [
    {
      soru: "Şube denetimi kontrol listesinde hangi başlıklar olmalı?",
      cevap:
        "Dış görünüm ve giriş, mağaza düzeni ve görsel marka uyumu, hijyen ve gıda güvenliği, stok-depo ve kasa işlemleri, iş sağlığı ve güvenliği, personel ve müşteri deneyimi ile yasal-idari gereklilikler temel başlıklardır. Liste, markanın kendi standartlarına göre özelleştirilmelidir.",
    },
    {
      soru: "Mağaza denetim formu nasıl puanlanır?",
      cevap:
        "Maddeler genellikle uygun / kısmen uygun / uygun değil şeklinde değerlendirilir ve 100 üzerinden şube puanı hesaplanır. Gıda güvenliği veya yangın güvenliği gibi kritik maddelere daha yüksek ağırlık verilmesi, hatta tek başına kritik uygunsuzluk sayılması önerilir.",
    },
    {
      soru: "Şube denetim formu ne sıklıkla güncellenmeli?",
      cevap:
        "Kontrol listesi en az yılda bir kez ve marka standartlarında, mevzuatta veya mağaza formatlarında değişiklik olduğunda gözden geçirilmelidir. Güncelleme sonrasında puanların önceki dönemlerle karşılaştırılabilirliği de dikkate alınmalıdır.",
    },
  ],
  "vda-6-3-nedir": [
    {
      soru: "VDA 6.3 nedir?",
      cevap:
        "VDA 6.3, Alman Otomotiv Sanayii Birliği (VDA) tarafından yayımlanan proses denetimi standardıdır. Ürün geliştirmeden seri üretime ve müşteri hizmetlerine kadar prosesleri standart bir soru kataloğu ve puanlama sistemiyle risk temelli olarak değerlendirir.",
    },
    {
      soru: "VDA 6.3 ile IATF 16949 arasındaki fark nedir?",
      cevap:
        "IATF 16949 otomotiv kalite yönetim sistemi standardıdır ve belgelendirme ile sonuçlanır. VDA 6.3 ise bir proses denetimi yöntemidir; sonucunda sertifika değil, puanlı bir rapor ve A/B/C sınıflandırması çıkar. Pek çok OEM, IATF 16949'un gerektirdiği üretim prosesi denetimlerinin VDA 6.3 yöntemiyle yapılmasını ister.",
    },
    {
      soru: "VDA 6.3 denetiminde A, B ve C ne anlama gelir?",
      cevap:
        "Toplam uygunluk %90 ve üzerindeyse A (uygun), %80 ile %90 arasındaysa B (koşullu uygun), %80'in altındaysa C (uygun değil) olarak sınıflandırılır. Tek tek soruların veya süreç elemanlarının düşük puan alması, toplam puandan bağımsız olarak sınıflandırmayı düşürebilir.",
    },
    {
      soru: "VDA 6.3 hangi süreç elemanlarından oluşur?",
      cevap:
        "P1 potansiyel analizi, P2 proje yönetimi, P3 ürün ve proses geliştirmenin planlanması, P4 ürün ve proses geliştirmenin gerçekleştirilmesi, P5 tedarikçi yönetimi, P6 proses analizi/üretim ve P7 müşteri desteği, müşteri memnuniyeti ve servis olmak üzere yedi süreç elemanından oluşur.",
    },
  ],
  // ---------- ISO belgelendirme kümesi ----------
  "iso-14001-2026-degisiklikler-ve-gecis": [
    {
      soru: "ISO 14001:2026 ne zaman yayımlandı?",
      cevap:
        "ISO 14001:2026, 15 Nisan 2026 tarihinde yayımlanmış ve ISO 14001:2015'in yerini almıştır. Yeni sürüm, 2024 yılında yayımlanan iklim değişikliği tadilini de içermekte ve ISO'nun güncel uyumlaştırılmış yapısıyla hizalanmaktadır.",
    },
    {
      soru: "ISO 14001:2026 geçiş süresi ne kadar?",
      cevap:
        "Geçiş süresi, standardın yayımından itibaren üç yıl olarak öngörülmüştür. Bu takvime göre ISO 14001:2015'e göre düzenlenmiş sertifikalar Nisan 2029'da geçerliliğini yitirir. Geçiş kurallarının bağlayıcı kaynağı, ISO tarafından yayımlanan standart metni ve ilgili uluslararası geçiş dokümanlarıdır.",
    },
    {
      soru: "ISO 14001:2015 belgem geçiş süresi içinde geçerli mi?",
      cevap:
        "Evet. Gözetim tetkikleri zamanında yapıldığı ve sistem sürdürüldüğü sürece ISO 14001:2015 sertifikaları geçiş süresi boyunca geçerliliğini korur. Geçiş süresinin sonuna kadar geçiş tetkiki tamamlanmazsa belge geçerliliğini yitirir.",
    },
    {
      soru: "ISO 14001:2026 geçiş tetkiki ayrı bir denetim mi?",
      cevap:
        "Geçiş tetkiki, planlı bir gözetim veya yeniden belgelendirme tetkikiyle birlikte yürütülebileceği gibi ayrı bir tetkik olarak da yapılabilir. Her iki durumda da yeni şartların karşılandığını doğrulamak için ek tetkik süresi ayrılır ve sonuç bağımsız bir belgelendirme kararıyla sonuçlandırılır.",
    },
  ],
  // ---------- "ISO ... belgesi" kümesi (belge odaklı; süreç yazılarını tamamlar) ----------
  "iso-9001-belgesi": [
    {
      soru: "ISO 9001 belgesi kaç yıl geçerlidir?",
      cevap:
        "ISO 9001 belgesinin geçerlilik süresi üç yıldır. Bu süre boyunca planlanan aralıklarla gözetim tetkikleri yapılır; üçüncü yılın sonunda yeniden belgelendirme tetkiki gerçekleştirilerek belge yenilenir.",
    },
    {
      soru: "ISO 9001 belgesi ürünün kalitesini belgelendirir mi?",
      cevap:
        "Hayır. ISO 9001 bir yönetim sistemi belgesidir; kuruluşun süreçlerini tanımlı ve izlenebilir biçimde yönettiğini gösterir. Tek tek ürünlerin teknik uygunluğunu belgelendirmez ve bu nedenle belge ile marka, ürün üzerinde veya ürün uygunluğunu çağrıştıracak şekilde kullanılamaz.",
    },
    {
      soru: "ISO 9001 belgesinin gerçek olup olmadığı nasıl anlaşılır?",
      cevap:
        "Belge, düzenleyen belgelendirme kuruluşunun sorgulama sistemi üzerinden teyit edilir. DVN Cert belgeleri sertifika sorgulama sayfasından sorgulanabilir.",
    },
    ],
  "iso-45001-belgesi": [
    {
      soru: "ISO 45001 belgesi yasal İSG yükümlülüklerinin yerine geçer mi?",
      cevap:
        "Hayır. Belge, iş sağlığı ve güvenliği mevzuatından doğan yükümlülüklerin yerine geçmez. Standart, kuruluşun uymakla yükümlü olduğu yasal şartları belirlemesini ve uyumu izlemesini şart koşar; mevzuata uyum sorumluluğu her durumda kuruluşa aittir.",
    },
    {
      soru: "ISO 45001 belgesini hangi kuruluşlar alabilir?",
      cevap:
        "Standart sektör ve ölçek ayrımı yapmaz; çalışanı olan her kuruluş başvurabilir. Küçük kuruluşlarda sistem daha az dokümantasyonla yürütülebilir, ancak tehlike tanımlama, risk değerlendirme ve çalışan katılımı şartlarında ölçeğe bağlı istisna tanınmaz.",
    },
    {
      soru: "ISO 45001 belgesi iş kazası yaşanmayacağını garanti eder mi?",
      cevap:
        "Hayır. Belge, İSG risklerini yönetmek için kurulan sistemin standart şartlarını karşıladığını gösterir; tek tek olayların yaşanmayacağını taahhüt etmez. Sistemin etkinliği, kuruluşun uygulamasına ve sürekli iyileştirmesine bağlıdır.",
    },
    {
      soru: "ISO 45001 belgesi ISO 9001 ile birlikte alınabilir mi?",
      cevap:
        "Evet. Standartlar ortak bir üst yapıyı paylaştığı için tek bir entegre yönetim sistemi altında ve birleşik bir tetkik programıyla belgelendirilebilir; bu yaklaşım toplam tetkik süresini ve tekrar eden faaliyetleri azaltır.",
    },
  ],
  "iso-14001-belgesi": [
    {
      soru: "ISO 14001 belgesi çevresel performansın iyi olduğunu mu gösterir?",
      cevap:
        "Belge, çevresel performansın belirli bir seviyede olduğunu değil; bu performansı yönetecek sistemin kurulduğunu ve uygulandığını gösterir. Standart, çevre boyutlarının belirlenmesini, yasal şartlara uyumun izlenmesini ve performansın ölçülmesini şart koşar.",
    },
    {
      soru: "ISO 14001:2026'ya geçmezsem mevcut belgem ne olur?",
      cevap:
        "Geçiş süresi sonunda önceki sürüme göre düzenlenmiş belgeler geçerliliğini yitirir. Kuruluşların bu süre içinde geçiş tetkikini tamamlayarak belgelerini yeni sürüme taşıması gerekir; geçiş tetkiki planlı bir gözetim veya yeniden belgelendirme tetkikiyle birlikte de yürütülebilir.",
    },
    {
      soru: "ISO 14001 belgesi kaç yıl geçerlidir?",
      cevap:
        "Belgenin geçerlilik süresi üç yıldır. Bu süre boyunca gözetim tetkikleri yapılır; üçüncü yılın sonunda yeniden belgelendirme tetkiki gerçekleştirilir.",
    },
    {
      soru: "Belgede yer almayan bir şubemiz için belgeye atıf yapabilir miyim?",
      cevap:
        "Hayır. Belge yalnızca kapsamda tanımlı faaliyet, ürün, hizmet ve lokasyonlar için geçerlidir; kapsam dışındaki bölüm, bağlı kuruluş veya iştiraklerde belgeye ve belgelendirme markasına atıf yapılamaz.",
    },
  ],
  "iso-50001-belgesi": [
    {
      soru: "ISO 50001 belgesi zorunlu mudur?",
      cevap:
        "ISO 50001 her kuruluş için zorunlu değildir. Ancak enerji verimliliği yönetmeliği, enerji yöneticisi görevlendirmekle yükümlü işletme ve binalar ile enerji yönetim birimi kurmakla yükümlü organize sanayi bölgeleri ve endüstriyel işletmelerden bu sistemi kurup belgelendirmelerini ister. Sanayide sınır yıllık 1.000 TEP enerji tüketimidir. Bu belgelendirme TÜRKAK tarafından akredite edilmiş kuruluşlar aracılığıyla yapılır.",
    },
    {
      soru: "ISO 50001 tetkik süresi neye göre belirlenir?",
      cevap:
        "Tetkik süresi ISO 50003 standardının kuralları çerçevesinde hesaplanır. Kuruluşun toplam enerji tüketimi, enerji kaynaklarının çeşitliliği, önemli enerji kullanım alanlarının sayısı ve saha sayısı gibi kriterler dikkate alınır.",
    },
    {
      soru: "ISO 50001 belgesi için enerji tüketiminin azalmış olması şart mı?",
      cevap:
        "Standart, enerji performansının sürekli iyileştirilmesini şart koşar ve tetkikte enerji verilerinin toplanması, performans göstergelerinin izlenmesi ile iyileşmenin kanıtlanabilir olması değerlendirilir. Belirli bir tasarruf yüzdesi standartta tanımlanmaz.",
    },
    {
      soru: "ISO 50001 belgesi diğer yönetim sistemleriyle birlikte belgelendirilebilir mi?",
      cevap:
        "Evet. ISO 50001; ISO 9001 ve ISO 14001 ile ortak bir yapıyı paylaşır ve entegre bir yönetim sistemi altında birleşik tetkik programıyla belgelendirilebilir.",
    },
  ],
  "iso-9001-kobiler-icin": [
    {
      soru: "ISO 9001 için asgari çalışan sayısı şartı var mı?",
      cevap:
        "Hayır. ISO 9001 standardı kuruluş büyüklüğüne, cirosuna veya sektörüne dair bir asgari şart içermez. Standart, her ölçekteki kuruluşun kendi yapısına uyarlayabileceği bir kalite yönetim sistemi çerçevesi sunar; farklılık, sistemin dokümantasyon düzeyinde ve rol dağılımında ortaya çıkar.",
    },
    {
      soru: "KOBİ'lerde tetkik süresi daha mı kısa olur?",
      cevap:
        "Genellikle evet. Tetkik süresi; çalışan sayısı, süreç karmaşıklığı, faaliyet gösterilen alan sayısı ve risk düzeyi gibi kriterlere göre hesaplanır. Bu nedenle küçük ölçekli bir kuruluşun tetkik süresi, benzer kapsamdaki büyük bir kuruluşa kıyasla daha kısa olur.",
    },
    {
      soru: "Küçük bir işletmede iç tetkik ve yönetimin gözden geçirmesi zorunlu mu?",
      cevap:
        "Evet. Standart, iç tetkik ve yönetimin gözden geçirmesi şartlarında kuruluş büyüklüğüne göre istisna tanımaz. Küçük ölçekli kuruluşlarda bu faaliyetler daha az kişi tarafından ve daha kısa sürede yürütülebilir; ancak faaliyetin kendisi atlanamaz.",
    },
    {
      soru: "Belgelendirme kuruluşu KOBİ'ye sistemin kurulmasında yardımcı olabilir mi?",
      cevap:
        "Hayır. ISO/IEC 17021-1 gereği belgelendirme kuruluşları, belgelendirdikleri kuruluşlara yönetim sisteminin nasıl kurulacağına dair danışmanlık veremez. Sistemin kurulması kuruluşun sorumluluğundadır; belgelendirme kuruluşunun rolü bağımsız ve tarafsız tetkiktir.",
    },
  ],
  "iso-9001-belgelendirme-nedir-nasil-alinir": [
    {
      soru: "ISO 9001 belgesi nasıl alınır?",
      cevap:
        "ISO 9001 belgesi; bağımsız bir belgelendirme kuruluşuna başvuru, Aşama 1 (doküman ve hazırlık incelemesi) ve Aşama 2 (yerinde belgelendirme denetimi) adımlarının ardından, tetkik ekibinden bağımsız bir belgelendirme kararıyla düzenlenir. Öncesinde kuruluşun kalite yönetim sistemini kurup uygulamaya alması gerekir.",
    },
    {
      soru: "ISO 9001 belgesi almak için danışmanlık şart mı?",
      cevap:
        "Hayır, danışmanlık zorunlu değildir. Kuruluş sistemini kendi iç kaynaklarıyla da kurabilir. Tarafsızlık ilkesi gereği belgelendirme kuruluşu, belge verdiği kuruluşa danışmanlık sunamaz; danışmanlık ihtiyacı varsa bağımsız danışmanlardan alınmalıdır.",
    },
    {
      soru: "ISO 9001 belgesi kaç yıl geçerlidir?",
      cevap:
        "ISO 9001 sertifikasının geçerlilik süresi 3 yıldır. Bu süre boyunca her yıl gözetim tetkiki yapılır; üçüncü yılın sonunda yeniden belgelendirme tetkikiyle belge yenilenir.",
    },
  ],
  "gozetim-tetkiki-nedir": [
    {
      soru: "Gözetim tetkiki ne sıklıkla yapılır?",
      cevap:
        "Gözetim tetkikleri, sertifikanın 3 yıllık geçerlilik süresi boyunca genellikle yılda bir kez, belgelendirme tarihinden itibaren 12'şer aylık dönemlerde yapılır. Üçüncü yılın sonunda ise gözetim yerine daha kapsamlı bir yeniden belgelendirme tetkiki gerçekleştirilir.",
    },
    {
      soru: "Gözetim tetkiki ile ilk belgelendirme tetkiki arasındaki fark nedir?",
      cevap:
        "İlk belgelendirme tetkiki (Aşama 1 ve Aşama 2), sistemin tüm maddelerini kapsamlı biçimde değerlendirir. Gözetim tetkiki ise daha dar kapsamlıdır; sistemin sürdürüldüğünü ve önceki bulguların kapatıldığını örnekleme yoluyla doğrulamaya odaklanır.",
    },
    {
      soru: "Gözetim tetkiki yapılmazsa ne olur?",
      cevap:
        "Gözetim tetkikinin zamanında yapılmaması veya erişim sağlanamaması, belgenin askıya alınmasına ya da iptaline yol açabilir. Bu tetkikler, belgenin geçerliliğinin sürmesi için bir ön koşuldur.",
    },
  ],
  "iso-belgesi-gecerlilik-ve-yenileme": [
    {
      soru: "ISO belgesi kaç yılda bir yenilenir?",
      cevap:
        "ISO sertifikaları 3 yıl geçerlidir ve üçüncü yılın sonunda yeniden belgelendirme tetkikiyle yenilenir. Geçerlilik süresi boyunca her yıl gözetim tetkiki yapılarak sistemin sürekliliği doğrulanır.",
    },
    {
      soru: "ISO belgesi hangi durumlarda askıya alınır veya iptal edilir?",
      cevap:
        "Gözetim tetkiklerinin zamanında yapılmaması, uygunsuzlukların belirlenen sürede giderilmemesi, yönetim sisteminin sürdürülmemesi veya belgenin yanıltıcı biçimde kullanılması belgenin askıya alınmasına yol açabilir. Askı süresince gerekli faaliyetler tamamlanmazsa belge iptal edilir.",
    },
    {
      soru: "Süresi dolan ISO belgesi nasıl yenilenir?",
      cevap:
        "Geçerlilik süresi dolmadan önce, ilk belgelendirmeye benzer kapsamda bir yeniden belgelendirme tetkiki planlanır. Sistemin son üç yıldaki performansı ve standardın güncel şartlarına uyumu değerlendirilir; olumlu sonuçta belge 3 yıl daha uzatılır.",
    },
  ],

  // ---------- Belgelendirme süreci, standartlar ve tedarikçi rehberleri ----------
  "cok-sahali-belgelendirme": [
    {
      soru: "Çok sahalı belgelendirme nedir?",
      cevap:
        "Çok sahalı belgelendirme, merkezi olarak yönetilen ve ortak bir yönetim sistemine sahip birden fazla lokasyonun tek bir sözleşme ve tek bir sertifika kapsamında değerlendirilmesidir. Her saha ayrı ayrı denetlenmez; tetkik ekibi örnekleme yöntemiyle sahaların bir kısmını ziyaret eder.",
    },
    {
      soru: "Çok sahalı belgelendirmede her şube denetlenir mi?",
      cevap:
        "Her tetkikte her şube denetlenmez. Her tetkik döneminde örnekleme ile farklı bir saha grubu ziyaret edilir; böylece belgenin geçerlilik süresi boyunca sahaların tamamı zaman içinde örnekleme kapsamına girer.",
    },
    {
      soru: "Çok sahalı belgelendirme için şartlar nelerdir?",
      cevap:
        "Tüm sahaların aynı yönetim sistemi, politika ve prosedürler altında çalışması ve merkezi bir yönetim tarafından denetlenmesi gerekir. İç tetkik programı tüm sahaları kapsamalı, iç tetkik ve yönetim gözden geçirme merkezi olarak planlanmalıdır. Merkezi kontrolün olmadığı sahalar ayrı ayrı belgelendirilir.",
    },
    {
      soru: "Çok sahalı belgelendirme ile şube denetimi aynı şey mi?",
      cevap:
        "Hayır. Çok sahalı belgelendirme, bağımsız bir belgelendirme kuruluşunun şubeleri üçüncü taraf olarak denetleyip tek bir ISO sertifikası düzenlemesidir. Şube ve mağaza denetimi ise markanın kendi kriterleriyle yapılan ikinci taraf denetimdir ve sonucunda sertifika değil denetim raporu sunulur.",
    },
  ],
  "belgelendirme-karari-nasil-verilir": [
    {
      soru: "ISO belgelendirme kararını kim verir?",
      cevap:
        "Belgelendirme kararını, o tetkike katılmamış ve tetkik ekibinden bağımsız bir karar verici verir. ISO/IEC 17021-1 standardı, tarafsızlığı korumak için tetkiki yürüten kişinin sertifika kararını tek başına vermesine izin vermez.",
    },
    {
      soru: "Belgelendirme kararında neler değerlendirilir?",
      cevap:
        "Karar verici; tetkik bulgularının standarda uygun değerlendirilip değerlendirilmediğini, uygunsuzlukların kapatılıp kapatılmadığını, tetkik ekibinin yetkinliğini ve kapsam ifadesinin tetkik edilen faaliyetlerle tutarlılığını inceler. Gerekirse ek bilgi veya açıklama talep edebilir.",
    },
    {
      soru: "Belgelendirme kararı olumsuz olursa ne olur?",
      cevap:
        "Bulgular yeterince kapatılmamışsa veya kanıtlar yetersizse karar verici ek bilgi isteyebilir, sertifikayı reddedebilir ya da mevcut bir belgeyi askıya alabilir. Karar olumluysa sertifika düzenlenir veya mevcut belgenin geçerliliği sürdürülür.",
    },
  ],
  "iso-9001-ve-iso-14001-farki": [
    {
      soru: "ISO 9001 ile ISO 14001 arasındaki fark nedir?",
      cevap:
        "ISO 9001 kalite yönetim sistemi standardıdır ve ürün/hizmet kalitesine, müşteri memnuniyetine ve süreç kontrolüne odaklanır. ISO 14001 ise çevre yönetim sistemi standardıdır ve çevresel etkilerin yönetimine, çevre mevzuatına uyuma ve çevresel performansın iyileştirilmesine odaklanır.",
    },
    {
      soru: "ISO 9001 ve ISO 14001 birlikte alınabilir mi?",
      cevap:
        "Evet. İki standart da Annex SL ortak üst yapısını kullandığı için tek bir entegre yönetim sistemi çatısı altında birleştirilebilir ve tek bir denetim programıyla belgelendirilebilir.",
    },
    {
      soru: "ISO 9001 ve ISO 14001'in ortak yönleri nelerdir?",
      cevap:
        "Her iki standart da kuruluşun bağlamı, liderlik, planlama, destek, operasyon, performans değerlendirme ve iyileştirme başlıklarını aynı sırayla içerir. Bu sayede doküman yönetimi, iç tetkik ve yönetim gözden geçirme gibi süreçler tek elden yürütülebilir.",
    },
  ],
  "belgelendirme-kapsami-nasil-belirlenir": [
    {
      soru: "Belgelendirme kapsamı nedir?",
      cevap:
        "Belgelendirme kapsamı, bir yönetim sistemi sertifikasının hangi faaliyet, ürün, hizmet, lokasyon ve süreçleri içerdiğini tanımlayan ve sertifika üzerinde yer alan resmi ifadedir. Belgenin geçerli olduğu sınırları netleştirir.",
    },
    {
      soru: "Belgelendirme kapsamını kim belirler?",
      cevap:
        "Kapsam başvuru aşamasında kuruluş tarafından tanımlanır ve belgelendirme kuruluşu tarafından aşama 1 tetkikinde gözden geçirilir. Kapsamın standardın şartlarına ve kuruluşun fiilen yürüttüğü faaliyetlere uygun olmadığı görülürse netleştirme istenir.",
    },
    {
      soru: "ISO sertifikasının kapsamı sonradan değiştirilebilir mi?",
      cevap:
        "Evet. Faaliyet alanı genişler veya daralırsa kapsam güncellemesi talep edilebilir; belgelendirme kuruluşu değişikliğin etkisine göre ek denetim gerekip gerekmediğine karar verir. Kapsam değişikliği sertifikanın geçerlilik süresini etkilemez, yalnızca belge üzerinde güncellenir.",
    },
  ],
  "iso-45001-belgelendirme-is-sagligi-guvenligi": [
    {
      soru: "ISO 45001 nedir?",
      cevap:
        "ISO 45001:2018, kuruluşların çalışanları ve işyerinde etkilenen diğer kişiler için güvenli ve sağlıklı çalışma koşulları sağlamasına yönelik şartları belirleyen iş sağlığı ve güvenliği yönetim sistemi standardıdır. Risk temelli ve çalışan katılımını esas alan bir yaklaşım sunar.",
    },
    {
      soru: "ISO 45001 belgesi ne işe yarar?",
      cevap:
        "ISO 45001 belgesi, iş kazası ve meslek hastalığı risklerinin sistematik olarak yönetildiğini ve yasal İSG yükümlülüklerine uyulduğunu gösterir. İhale ve tedarikçi şartlarında İSG performansını belgelemeye, kaza kaynaklı maliyet ve iş gücü kayıplarını azaltmaya yardımcı olur.",
    },
    {
      soru: "ISO 45001 belgelendirme süreci nasıl işler?",
      cevap:
        "Süreç; başvuru, aşama 1 (hazırlık) tetkiki, aşama 2 (saha) tetkiki, uygunsuzlukların kapatılması ve bağımsız belgelendirme kararı adımlarından oluşur. Belge geçerliliği boyunca yıllık gözetim tetkikleriyle sistemin sürdürüldüğü doğrulanır.",
    },
  ],
  "iso-14001-belgelendirme-cevre-yonetim-sistemi": [
    {
      soru: "ISO 14001 belgesi nedir?",
      cevap:
        "ISO 14001 belgesi, bir kuruluşun ISO 14001 çevre yönetim sistemi standardına göre çevresel etkilerini kontrol altına aldığını ve çevresel performansını sürekli iyileştirdiğini gösteren sertifikadır. Bağımsız bir belgelendirme kuruluşunun tetkiki sonucunda verilir.",
    },
    {
      soru: "ISO 14001 belgesinin faydaları nelerdir?",
      cevap:
        "Çevre mevzuatına uyumu göstermeyi ve yaptırım riskini azaltmayı sağlar; enerji, su ve hammadde kullanımını iyileştirerek maliyetleri düşürür. Ayrıca atık ve emisyonların sistematik yönetimini, kurumsal itibarı ve ihale ile ihracattaki çevresel gerekliliklerin karşılanmasını destekler.",
    },
    {
      soru: "ISO 14001 belgelendirme nasıl yapılır?",
      cevap:
        "Belgelendirme; başvuru, aşama 1 ve aşama 2 tetkikleri, uygunsuzlukların kapatılması ve bağımsız belgelendirme kararı ile ilerler. Belge geçerliliği boyunca yıllık gözetim tetkikleri yapılır.",
    },
  ],
  "ic-denetci-ic-tetkikci-egitimi-nedir": [
    {
      soru: "İç denetçi eğitimi nedir?",
      cevap:
        "İç denetçi (iç tetkikçi) eğitimi, kuruluşun kendi yönetim sistemini planlı aralıklarla ve tarafsız biçimde denetleyecek kişilere gerekli yetkinliği kazandıran eğitimdir. Standart şartlarının yorumlanması, ISO 19011 tetkik prensipleri, tetkik planlama, delil toplama ve raporlama konularını kapsar.",
    },
    {
      soru: "İç denetçi eğitimine kimler katılmalı?",
      cevap:
        "Yönetim temsilcileri, kalite, İSG ve çevre sorumluları, süreç sahipleri ve iç tetkik ekibinde görev alacak tüm çalışanlar bu eğitimden yararlanır.",
    },
    {
      soru: "İç tetkik ile belgelendirme denetimi arasındaki fark nedir?",
      cevap:
        "İç tetkik, kuruluşun kendi sistemini kendi ekibiyle değerlendirdiği birinci taraf denetimdir. Belgelendirme denetimi ise bağımsız bir belgelendirme kuruluşunun yaptığı üçüncü taraf denetimdir. İç tetkik, belgelendirme denetiminden önce sistemin sağlığını gösteren en önemli araçtır.",
    },
    {
      soru: "İç tetkikçi kendi bölümünü denetleyebilir mi?",
      cevap:
        "Hayır, tarafsızlığın korunması için iç tetkikçiler doğrudan sorumlu oldukları alanı tetkik etmeyecek şekilde görevlendirilir.",
    },
  ],
  "iso-50001-belgelendirme-enerji-yonetim-sistemi": [
    {
      soru: "ISO 50001 nedir?",
      cevap:
        "ISO 50001:2018, bir kuruluşun enerji kullanımını ve tüketimini yönetmesi, enerji performansını izlemesi ve sürekli iyileştirmesi için gereken şartları belirleyen enerji yönetim sistemi standardıdır.",
    },
    {
      soru: "ISO 50001 belgesinin faydaları nelerdir?",
      cevap:
        "Enerji maliyetlerini ölçülebilir biçimde düşürmeyi ve enerji verimliliğini kurumsal bir sürece dönüştürmeyi sağlar. Sera gazı emisyonlarının azaltılmasını, yasal ve müşteri kaynaklı enerji gerekliliklerinin karşılanmasını ve sürdürülebilirlik ile ESG hedeflerini destekler.",
    },
    {
      soru: "Enerji performans göstergesi (EnPI) nedir?",
      cevap:
        "Enerji performans göstergeleri (EnPI), kuruluşun enerji performansını ölçmek için kullandığı göstergelerdir. Enerji temel çizgisi (baseline) ile birlikte ISO 50001 sisteminin ölçüm omurgasını oluşturur ve belgelendirmede bu verilerin izlenebilirliği özellikle önemlidir.",
    },
  ],
  "tekstil-tedarikci-denetimi": [
    {
      soru: "Tekstil tedarikçi denetimi nedir?",
      cevap:
        "Tekstil tedarikçi denetimi; konfeksiyon, dokuma, örme, boya-apre veya fason üreticilerin kalite, sosyal uygunluk ve çevre kriterlerine uygunluğunu değerlendiren ikinci taraf denetimdir. Marka ve perakendeciler fason üretim ağlarını kontrol etmek için yaygın olarak kullanır.",
    },
    {
      soru: "Tekstil tedarikçi denetiminde neler kontrol edilir?",
      cevap:
        "Dikiş, ölçü, renk ve aksesuar kalitesi, üretim ve kalite kontrol noktaları ile AQL örneklemeli son ürün kontrolü değerlendirilir. Bunlara ek olarak çalışma saatleri, ücret, çocuk işçi ve zorla çalıştırma yasakları gibi sosyal uygunluk başlıkları ile kimyasal, atık su ve atık yönetimi incelenir.",
    },
    {
      soru: "Tekstil ihracatında sosyal uygunluk denetimi neden önemli?",
      cevap:
        "Avrupa ve global alıcılar, tedarik zincirlerinde insan hakları ve etik iş uygulamalarını giderek daha sıkı şart koşuyor. Sosyal uygunluk gereklilikleri karşılanmadığında siparişler iptal olabilir; bu nedenle bağımsız denetim ihracat sürekliliği için kritiktir.",
    },
  ],
  "otomotiv-tedarikci-denetimi": [
    {
      soru: "Otomotiv tedarikçi denetimi nedir?",
      cevap:
        "Otomotiv tedarikçi denetimi, bir OEM'in veya Tier 1/Tier 2 tedarikçinin alt tedarikçilerini kalite, proses yeterliliği ve teslim güvenilirliği açısından değerlendirdiği ikinci taraf denetimdir. Amaç seri üretimde tutarlı kaliteyi ve sıfır hata hedefini güvence altına almaktır.",
    },
    {
      soru: "Otomotiv tedarikçi denetiminde hangi konular değerlendirilir?",
      cevap:
        "APQP ve proje yönetimi, PPAP dokümantasyonu, FMEA ile risk analizi, proses kontrol planları ve SPC, izlenebilirlik ile uygunsuz ürün yönetimi ve ölçüm sistemleri analizi (MSA) başlıca değerlendirme konularıdır.",
    },
    {
      soru: "Otomotiv tedarikçi denetiminde VDA 6.3 kullanılır mı?",
      cevap:
        "Evet. VDA 6.3, Alman otomotiv endüstrisinin geliştirdiği risk temelli bir proses denetimi yöntemidir; ürün geliştirmeden seri üretime kadar prosesleri değerlendirir ve otomotiv tedarikçi denetimlerinde yaygın bir referanstır.",
    },
  ],
  "gida-tedarikci-denetimi": [
    {
      soru: "Gıda tedarikçi denetimi nedir?",
      cevap:
        "Gıda tedarikçi denetimi, bir gıda işletmesinin hammadde, katkı, ambalaj veya fason üretim tedarikçilerini gıda güvenliği, hijyen ve yasal gerekliliklere uygunluk açısından değerlendirdiği ikinci taraf denetimdir. Sonucunda sertifika değil, ayrıntılı bir tedarikçi denetim raporu sunulur.",
    },
    {
      soru: "Gıda tedarikçi denetiminde neler kontrol edilir?",
      cevap:
        "HACCP planı ve kritik kontrol noktaları, personel hijyeni ve sanitasyon, haşere kontrolü, alerjen yönetimi ve çapraz bulaşma önlemleri incelenir. Hammadde kabul, depolama ve soğuk zincir koşulları ile izlenebilirlik ve geri çağırma hazırlığı da değerlendirilir.",
    },
    {
      soru: "Gıda tedarikçi denetiminde hangi standartlar referans alınır?",
      cevap:
        "ISO 22000, FSSC 22000, BRCGS ve IFS Food ile Codex Alimentarius ilkeleri ve ulusal gıda mevzuatı sık kullanılan referanslardır. Denetim, kuruluşun kendi belirlediği kriterlerle birlikte bu standartların gereklilikleri doğrultusunda yürütülür.",
    },
  ],
  "tedarikci-denetimi-kontrol-listesi": [
    {
      soru: "Tedarikçi denetimi kontrol listesinde neler olmalı?",
      cevap:
        "Tipik bir kontrol listesi; kalite yönetimi, üretim ve süreç kontrolü, iş sağlığı ve güvenliği ile çevre, sosyal uygunluk ve etik, dokümantasyon ve izlenebilirlik başlıklarını içerir. Liste kuruluşun kendi gereksinimlerine göre uyarlanmalıdır.",
    },
    {
      soru: "Tedarikçi denetim kontrol listesi nasıl puanlanır?",
      cevap:
        "Her başlık genellikle uygun, kısmen uygun, uygun değil şeklinde veya sayısal bir puanla değerlendirilir. Bulgular kritik, majör ve minör olarak önem derecesine göre sınıflandırılır; böylece tedarikçiler karşılaştırılabilir ve önceliklendirilmiş bir iyileştirme planı oluşturulabilir.",
    },
    {
      soru: "Tedarikçi denetiminde kontrol listesi neden kullanılır?",
      cevap:
        "Kontrol listesi, ikinci taraf denetimin her tedarikçide aynı kriterlerle ve aynı titizlikle yapılmasını sağlar. Bulguların puanlanması ve tedarikçilerin nesnel biçimde karşılaştırılması için yapılandırılmış bir liste gerekir.",
    },
  ],
  "tedarikci-degerlendirme-kriterleri": [
    {
      soru: "Tedarikçi değerlendirme kriterleri nelerdir?",
      cevap:
        "Başlıca kriterler; kalite yönetim sistemi ve ürün kalitesi, teslim performansı, fiyat ve toplam sahip olma maliyeti, kapasite ve finansal istikrar, yasal, çevresel ve sosyal uygunluk ile ISO 9001 gibi sertifikalar ve referanslardır.",
    },
    {
      soru: "Tedarikçi değerlendirme ne zaman yapılır?",
      cevap:
        "Tedarikçi değerlendirme hem yeni tedarikçi seçiminde onay öncesi ön yeterlilik olarak hem de onaylı tedarikçilerin performansını izlemek için onay sonrası düzenli olarak yapılır.",
    },
    {
      soru: "Tedarikçi değerlendirme ile tedarikçi denetimi arasındaki fark nedir?",
      cevap:
        "Tedarikçi değerlendirme büyük ölçüde verilere ve tedarikçi beyanına dayanır. Tedarikçi denetimi ise bu bilgileri yerinde ve kanıta dayalı olarak doğrulayan ikinci taraf denetimdir; bu yüzden sağlam bir değerlendirme sürecinin en güçlü bileşenidir.",
    },
  ],
  "tedarik-zinciri-risk-yonetimi": [
    {
      soru: "Tedarik zinciri riski nedir?",
      cevap:
        "Tedarik zinciri riski, bir tedarikçiden veya iş ortağından kaynaklanan ve kaliteyi, teslimatı, maliyeti veya itibarı olumsuz etkileyebilecek belirsizliklerdir. Bu riskler tek bir tedarikçide başlayıp tüm zincire yayılabilir.",
    },
    {
      soru: "Tedarik zinciri riskleri nelerdir?",
      cevap:
        "Başlıca riskler; uygunsuz ürün ve izlenebilirlik eksikliği gibi kalite riskleri, teslim gecikmesi ve finansal sorunlar gibi süreklilik riskleri, yasal ve sosyal gerekliliklere uymama gibi uygunluk riskleri ve tedarikçi kaynaklı etik veya çevresel sorunlardan doğan itibar riskleridir.",
    },
    {
      soru: "Risk temelli tedarikçi denetimi nedir?",
      cevap:
        "Risk temelli tedarikçi denetimi, denetim sıklığını ve kapsamını tedarikçinin risk seviyesine göre belirleme yaklaşımıdır. Kritik, yüksek hacimli veya geçmişinde uygunsuzluk bulunan tedarikçiler daha sık ve derinlemesine denetlenir.",
    },
  ],
  "entegre-yonetim-sistemi-nedir": [
    {
      soru: "Entegre yönetim sistemi nedir?",
      cevap:
        "Entegre yönetim sistemi (EYS), ISO 9001, ISO 14001 ve ISO 45001 gibi standartların ortak gerekliliklerini tek bir yönetim yapısında birleştiren yaklaşımdır. Doküman yönetimi, risk değerlendirmesi, iç tetkik ve yönetim gözden geçirme gibi ortak süreçler tek elden yürütülür.",
    },
    {
      soru: "Entegre yönetim sisteminin avantajları nelerdir?",
      cevap:
        "Birden fazla standart tek bir bütünleşik denetimle belgelendirilebilir; tekrar eden dokümantasyon azalır ve denetim ile yönetim maliyeti düşer. Ayrıca departmanlar arası tutarlılık artar ve riskler bütünsel olarak ele alınır.",
    },
    {
      soru: "Hangi ISO standartları entegre edilebilir?",
      cevap:
        "En yaygın entegrasyon ISO 9001, ISO 14001 ve ISO 45001 üçlüsüdür. Enerji yoğun kuruluşlar buna ISO 50001 enerji yönetim sistemini de ekleyebilir. Annex SL ortak üst yapısı bu entegrasyonu kolaylaştırır.",
    },
  ],
  "belgelendirme-denetimine-hazirlik": [
    {
      soru: "Aşama 1 ve aşama 2 tetkiki arasındaki fark nedir?",
      cevap:
        "Aşama 1 tetkikinde yönetim sistemi dokümantasyonu ve genel hazırlık durumu değerlendirilir ve aşama 2 planlanır. Aşama 2 ise sistemin sahada nasıl uygulandığının görüşmeler, kayıt incelemesi ve yerinde gözlemle kapsamlı olarak değerlendirildiği ana belgelendirme tetkikidir.",
    },
    {
      soru: "ISO belgelendirme denetimine nasıl hazırlanılır?",
      cevap:
        "Politika, hedef ve prosedürler güncel tutulmalı, en az bir tam iç tetkik ve yönetim gözden geçirme toplantısı tamamlanmalıdır. Düzeltici faaliyet kayıtları ve yasal uyum kayıtları hazır bulundurulmalı, çalışanların kendi süreç ve sorumluluklarına hâkim olduğundan emin olunmalıdır.",
    },
    {
      soru: "Belgelendirme denetiminde en sık hangi uygunsuzluklar çıkar?",
      cevap:
        "En sık görülenler; eksik veya güncellenmemiş kayıtlar, iç tetkik veya yönetim gözden geçirmesinin yapılmamış olması, düzeltici faaliyetlerin etkinliğinin gösterilememesi ve risk ve fırsatların yeterince ele alınmamasıdır.",
    },
  ],
};

/** Bir blog slug'ına ait curated SSS'i getirir (yoksa boş dizi). */
export function blogSSSGetir(slug: string): BlogSSSorusu[] {
  return blogSSS[slug] ?? [];
}

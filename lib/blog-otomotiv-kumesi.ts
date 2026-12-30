/**
 * DVN Cert - Otomotiv temel araçlar kümesi (APQP, PPAP).
 *
 * IATF 16949 danışmanlığı sayfasını destekler. FAQ'ları lib/blog-sss.ts'te, kısa arama
 * başlıkları lib/blog-seo.ts'te, resmî kaynakları lib/blog-kaynaklar.ts'tedir.
 * Yayımlanan yazı DB'ye kopyalanır; sonraki düzeltmeler admin panelinden yapılır.
 */

import type { BlogYazisi } from "./blog";

const p = (...bloklar: string[]) => bloklar.join("\n\n");

export const otomotivKumesi: BlogYazisi[] = [
  {
    slug: "apqp-nedir",
    baslik: "APQP Nedir? 5 Aşaması, Çıktıları ve 3. Baskı Değişiklikleri",
    ozet:
      "APQP, yeni ürün ve prosesin seri üretime planlı şekilde alınmasını sağlayan yöntemdir. Beş aşamasını, çıktılarını, 3. baskıda değişenleri ve FMEA ile kontrol planı bağlantısını anlatıyoruz.",
    tarih: "2026-12-30",
    kategori: "Danışmanlık",
    gorsel: "/gorseller/hizmetler/iso-9001-2026-gecis-danismanligi.webp",
    gorselAlt: "Beyaz tahtada proje planı hazırlayan mühendis",
    ilgiliHizmetler: ["iatf-16949-danismanligi", "iso-9001-danismanligi"],
    icerik: p(
      "APQP (Advanced Product Quality Planning, İleri Ürün Kalite Planlaması), otomotivde yeni bir ürünün veya prosesin müşteri şartlarına uygun şekilde seri üretime alınmasını sağlayan aşamalı planlama yöntemidir. Amaç, kalite sorunlarını seri üretimde yakalamak yerine tasarım ve proses geliştirme sırasında önlemektir. Yöntemin el kitabı AIAG (Automotive Industry Action Group) tarafından yayımlanır; güncel baskı Mart 2024 tarihli 3. baskıdır.",
      "## APQP'nin 5 aşaması nelerdir?",
      "APQP; planlama, ürün tasarımı, proses tasarımı, doğrulama ve geri bildirim olmak üzere beş aşamadan oluşur. Aşamalar sırayla başlar ama birbirinin bitmesini beklemez, kısmen iç içe yürür.",
      "| Aşama | Yanıtlanan soru | Başlıca çıktılar |\n|---|---|---|\n| 1. Programın planlanması ve tanımlanması | Müşteri ne istiyor? | Tasarım, kalite ve güvenilirlik hedefleri, ön malzeme listesi, ön proses akışı, özel karakteristiklerin ilk listesi |\n| 2. Ürün tasarımı ve geliştirme | Ürün istenen işlevi görecek mi? | Tasarım FMEA, teknik resim ve şartnameler, tasarım doğrulama, prototip kontrol planı |\n| 3. Proses tasarımı ve geliştirme | Bu ürünü istikrarlı biçimde üretebilir miyiz? | Proses akış şeması, yerleşim planı, proses FMEA, ön seri kontrol planı, iş talimatları |\n| 4. Ürün ve prosesin doğrulanması | Seri koşullarda çalışıyor mu? | Deneme üretimi, ölçüm sistemi analizi, ön proses yeterliliği, seri üretim kontrol planı, PPAP |\n| 5. Geri bildirim, değerlendirme ve düzeltici faaliyet | Ne öğrendik? | Değişkenliğin azaltılması, müşteri memnuniyeti, teslimat performansı, öğrenilmiş dersler |",
      "Tasarım sorumluluğu müşterideyse ikinci aşamadaki tasarım FMEA gibi çalışmaları müşteri yürütür. Tedarikçi yine de üretilebilirlik değerlendirmesi yapar ve tasarımdan gelen özel karakteristikleri kendi prosesine taşır.",
      "## APQP 3. baskıda neler değişti?",
      "En görünür değişiklik, kontrol planının APQP el kitabından çıkarılıp ayrı bir kitap olmasıdır. Kontrol Planı 1. baskısı da Mart 2024'te yayımlanmıştır. AIAG'nin duyurduğu başlıca yenilikler şunlardır:",
      "- Tedarikçi seçimi ve satın alma (sourcing) için yeni bölüm\n- Değişiklik yönetimi\n- APQP program metrikleri\n- Risk değerlendirme ve azaltma planları\n- Kapılı yönetim (gated management): bir sonraki aşamaya geçmeden önce onay noktası\n- Parça izlenebilirliği ve yenilenen kontrol listeleri\n- Kontrol planında \"Safe Launch\" (güvenli devreye alma) şartı",
      "Hangi baskının ne zaman uygulanacağını müşteri belirler. Projeye başlamadan önce müşteri özel şartlarında istenen baskıyı kontrol edin.",
      "## APQP ekibinde kimler olmalı?",
      "APQP bir kalite departmanı işi değil, çok disiplinli bir ekip çalışmasıdır. Ekipte en az tasarım veya mühendislik, üretim, kalite, satın alma, bakım ve lojistik temsil edilmelidir. Müşteri temsilcisi ve kritik alt tedarikçiler de gerektiğinde katılır.",
      "Ekibin bir proje sorumlusu olmalıdır. Her çıktının sahibi ve bitiş tarihi yazılı değilse APQP, dosya toplama işine dönüşür.",
      "## APQP, FMEA ve kontrol planı birbirine nasıl bağlanır?",
      "Bağlantı özel karakteristikler üzerinden kurulur: müşterinin veya tasarımın kritik saydığı özellik önce FMEA'da analiz edilir, sonra kontrol planında izlenir. Örnek bir zincir şöyle işler:",
      "1. Teknik resimde bir delik çapı özel karakteristik olarak işaretlenir.\n2. Proses akış şemasında bu çapın hangi operasyonda oluştuğu gösterilir.\n3. Proses FMEA'da çapın ölçü dışı kalma nedenleri ve önlemleri yazılır.\n4. Kontrol planında ölçüm yöntemi, sıklığı ve ölçü dışı durumda yapılacak iş belirlenir.\n5. Kullanılan ölçüm aletinin yeterliliği MSA ile, prosesin kararlılığı SPC ile gösterilir.\n6. Operatör talimatı kontrol planıyla aynı bilgiyi verir.",
      "Denetimlerde ilk bakılan yer bu zincirdir. Akış şemasındaki operasyon numarası FMEA'da ve kontrol planında farklıysa belgelerin ayrı ayrı hazırlandığı hemen anlaşılır.",
      "## APQP'de en sık yapılan hatalar nelerdir?",
      "En sık hata, APQP belgelerinin proje boyunca değil, müşteri istediğinde geriye dönük hazırlanmasıdır. Diğer yaygın hatalar:",
      "- Başka parçanın FMEA'sını kopyalayıp yalnızca parça numarasını değiştirmek\n- Aşama onaylarını imzalamak ama açık maddeleri takip etmemek\n- Alt tedarikçilerin hazırlığını izlememek\n- Ön seri kontrol planı ile seri üretim kontrol planını aynı tutmak\n- Müşteri özel şartlarını proje sonunda okumak\n- Öğrenilmiş dersleri bir sonraki projeye aktarmamak",
      "## APQP zorunlu mu?",
      "IATF 16949 uygulayan bir kuruluşun ürün ve proses geliştirmeyi planlı ve çok disiplinli yürütmesi zorunludur. Bunun APQP ile yapılması ise çoğunlukla müşteri özel şartlarından gelir. Alman üreticilerle çalışan firmalardan APQP yerine VDA'nın yeni parça olgunluk güvencesi yaklaşımı istenebilir. Hangi yöntemin geçerli olduğunu müşteri sözleşmesi ve özel şartları belirler.",
      "Otomotiv dışında da APQP mantığı kullanılabilir. Yeni ürünü seri üretime alan makine, beyaz eşya veya savunma tedarikçileri aynı aşamaları sadeleştirerek uygulayabilir.",
      "## APQP'ye nereden başlanır?",
      "Başlangıç noktası, devam eden bir projeyi seçip beş aşamanın çıktılarını eldeki belgelerle karşılaştırmaktır. Eksikler görüldükten sonra şirketin kendi aşama listesi, sorumluları ve onay noktaları yazılır.",
      "Proje sonunda müşteriye sunulan onay dosyasını [PPAP nedir](/blog/ppap-nedir) yazımızda anlattık. Sistem kurulumu için [IATF 16949 danışmanlığı](/hizmetler/iatf-16949-danismanligi), ekip yetkinliği için [APQP, PPAP ve kontrol planı eğitimi](/egitimler/apqp-ppap-kontrol-plani-egitimi) ve [FMEA eğitimi](/egitimler/fmea-egitimi) sayfalarımızı inceleyebilirsiniz.",
    ),
  },
  {
    slug: "ppap-nedir",
    baslik: "PPAP Nedir? 18 Belge, 5 Seviye ve Kabul Ölçütleri",
    ozet:
      "PPAP, otomotivde seri sevkiyattan önce müşteriden alınan parça onayıdır. 18 belgeyi, 5 sunum seviyesini, kabul ölçütlerini ve dosyaların neden reddedildiğini tablolarla anlatıyoruz.",
    tarih: "2026-12-30",
    kategori: "Danışmanlık",
    gorsel: "/gorseller/hizmetler/iso-9001-danismanligi.webp",
    gorselAlt: "Dijital kumpasla ölçülen metal parça",
    ilgiliHizmetler: ["iatf-16949-danismanligi", "iso-9001-danismanligi"],
    icerik: p(
      "PPAP (Production Part Approval Process, Üretim Parçası Onay Süreci), tedarikçinin müşteri şartlarını doğru anladığını ve parçayı seri üretim koşullarında, teklif edilen hızda sürekli olarak üretebildiğini kanıtlayan onay sürecidir. Tedarikçi bir belge ve numune dosyası hazırlar, müşteri onaylamadan seri sevkiyat başlamaz. El kitabını AIAG yayımlar; yürürlükteki baskı 4. baskıdır.",
      "## PPAP ne zaman yapılır?",
      "PPAP; yeni parçada, tasarım değişikliğinde ve üretim koşullarını etkileyen değişikliklerde yapılır. Başlıca durumlar şunlardır:",
      "- Müşteriye ilk kez verilecek yeni parça\n- Teknik resim, şartname veya malzeme değişikliği\n- Daha önce reddedilen bir uygunsuzluğun giderilmesi\n- Yeni, değiştirilmiş veya yenilenmiş kalıp ve takım\n- Üretimin başka hatta veya tesise taşınması\n- Alt tedarikçi veya ısıl işlem, kaplama gibi dış proses değişikliği\n- 12 ay veya daha uzun süre kullanılmayan takımla yeniden üretime başlanması",
      "Bu değişikliklerin bir kısmında önce müşteriye bildirim yapılır, yeni PPAP gerekip gerekmediğine müşteri karar verir. Emin olmadığınız durumda üretimden önce müşteriye yazılı olarak sorun.",
      "## PPAP dosyasındaki 18 belge nelerdir?",
      "PPAP dosyası 18 başlıktan oluşur. Her parçada hepsi gerekmez: örneğin görünüm onayı yalnızca görünüm şartı olan parçalarda istenir.",
      "| No | Belge | Ne gösterir? |\n|---|---|---|\n| 1 | Tasarım kayıtları | Güncel teknik resim ve şartnameler |\n| 2 | Onaylı mühendislik değişiklikleri | Resme henüz işlenmemiş onaylı değişiklikler |\n| 3 | Müşteri mühendislik onayı | İstenmişse müşterinin teknik onayı |\n| 4 | Tasarım FMEA | Tasarım riskleri (tasarım sorumluluğu tedarikçideyse) |\n| 5 | Proses akış şeması | Girişten sevkiyata üretim adımları |\n| 6 | Proses FMEA | Üretim riskleri ve önlemleri |\n| 7 | Kontrol planı | Neyin, nasıl ve ne sıklıkta kontrol edildiği |\n| 8 | Ölçüm sistemi analizi (MSA) | Ölçümlerin güvenilir olduğu |\n| 9 | Boyutsal sonuçlar | Resimdeki ölçülerin sağlandığı |\n| 10 | Malzeme ve performans testleri | Malzeme ve işlev şartlarının sağlandığı |\n| 11 | Ön proses çalışmaları | Özel karakteristiklerde proses yeterliliği |\n| 12 | Laboratuvar yeterlilik belgeleri | Testi yapan laboratuvarın yetkinliği |\n| 13 | Görünüm onay raporu | Renk, doku ve yüzey onayı |\n| 14 | Numune parçalar | Müşterinin istediği sayıda üretim parçası |\n| 15 | Referans (master) numune | Tedarikçide saklanan onaylı örnek |\n| 16 | Kontrol aparatları | Parçaya özel mastar ve fikstürler |\n| 17 | Müşteri özel şartları | Müşterinin ek isteklerinin karşılandığı |\n| 18 | Parça sunum onay formu (PSW) | Dosyanın özeti ve tedarikçinin imzalı beyanı |",
      "## PPAP seviyeleri nelerdir?",
      "PPAP'ın beş sunum seviyesi vardır ve seviyeyi tedarikçi değil müşteri belirler. Müşteri başka bir seviye bildirmediyse varsayılan seviye 3'tür.",
      "| Seviye | Müşteriye sunulan |\n|---|---|\n| 1 | Yalnızca PSW (istenmişse görünüm onay raporu da) |\n| 2 | PSW, numune parçalar ve sınırlı destek verisi |\n| 3 | PSW, numune parçalar ve eksiksiz destek verisi |\n| 4 | PSW ve müşterinin tanımladığı diğer belgeler |\n| 5 | PSW, numune parçalar ve eksiksiz verinin tedarikçinin tesisinde incelenmesi |",
      "Seviye, yapılacak işi değil gönderilecek belgeyi değiştirir. Seviye 1 istense bile ilgili çalışmalar yapılır ve kayıtları tedarikçide hazır tutulur.",
      "## PPAP için kaç parça üretilmelidir?",
      "PPAP parçaları, müşteri farklı bir miktar belirtmedikçe 1 ila 8 saatlik ve art arda en az 300 parçalık bir üretimden alınır. Bu üretim gerçek seri koşullarda yapılır: aynı hat, aynı takım, aynı malzeme, aynı operatörler ve teklif edilen üretim hızı kullanılır.",
      "Çok gözlü kalıplarda ve paralel hatlarda her göz ve her hat ayrıca ölçülür. Laboratuvarda veya prototip takımla üretilen parçalar PPAP için geçerli sayılmaz.",
      "## PPAP'ta Ppk değeri kaç olmalı?",
      "Müşteri farklı bir değer istemedikçe özel karakteristiklerde endeksin 1,67'nin üzerinde olması beklenir. AIAG'nin 4. baskıdaki kabul ölçütü şöyledir:",
      "| Sonuç | Anlamı |\n|---|---|\n| 1,67'den büyük | Kabul ölçütü karşılanır |\n| 1,33 ile 1,67 arası | Kabul edilebilir olabilir, müşteriyle görüşülür |\n| 1,33'ten küçük | Kabul ölçütü karşılanmaz, düzeltme ve ek kontrol planlanır |",
      "Bu değerler kararlı ve normal dağılan prosesler için anlamlıdır. Proses kararsızsa önce nedeni bulunur, yeterlilik sonra hesaplanır.",
      "## Müşteri PPAP dosyasını nasıl sonuçlandırır?",
      "Müşteri üç karardan birini verir: onay, geçici onay veya ret.",
      "- Onay: Parça bütün şartları karşılar, seri sevkiyat başlayabilir.\n- Geçici onay: Sınırlı süre veya miktar için sevkiyata izin verilir. Tedarikçi bir aksiyon planıyla eksikleri kapatır ve dosyayı yeniden sunar.\n- Ret: Parça veya dosya şartları karşılamaz. Düzeltilip yeniden onaylanmadan sevkiyat yapılamaz.",
      "PPAP kayıtları, parça aktif olduğu sürece ve ardından bir takvim yılı daha saklanır. Müşteri özel şartı daha uzun bir süre isteyebilir.",
      "## PPAP ile APQP arasındaki fark nedir?",
      "APQP ürünün geliştirilme süreci, PPAP ise bu sürecin sonunda alınan müşteri onayıdır. APQP düzgün yürütüldüyse PPAP dosyasının büyük bölümü proje boyunca kendiliğinden oluşur.",
      "| Konu | APQP | PPAP |\n|---|---|---|\n| Nedir? | Planlama ve geliştirme süreci | Onay süreci ve dosyası |\n| Ne zaman? | Projenin başından seri üretim sonrasına kadar | Seri sevkiyattan önce |\n| Kim karar verir? | Proje ekibi, aşama onaylarıyla | Müşteri |\n| Sonuç | Hazır ürün ve proses | Onaylı PSW |",
      "Beş aşamanın tamamını [APQP nedir](/blog/apqp-nedir) yazımızda anlattık.",
      "## PPAP dosyaları neden reddedilir?",
      "En sık neden, belgelerin birbiriyle uyuşmamasıdır. Dosyayı göndermeden önce şunları kontrol edin:",
      "- PSW'deki parça numarası ve resim revizyonu, teknik resimle aynı mı?\n- Akış şeması, FMEA ve kontrol planındaki operasyon numaraları aynı mı?\n- Resimdeki her ölçü için boyutsal sonuç var mı?\n- Bütün özel karakteristiklerde yeterlilik ve MSA çalışması yapılmış mı?\n- Malzeme sertifikaları ve test raporları güncel mi?\n- Alt tedarikçilerin onayları tamam mı?\n- Müşterinin kendi formu isteniyorsa o form mu kullanılmış?\n- PSW yetkili kişi tarafından imzalanmış mı?",
      "## PPAP hazırlığında destek nasıl alınır?",
      "DVN Cert, PPAP hazırlığını IATF 16949 danışmanlığı kapsamında ekibinizle birlikte yürütür: müşteri şartları okunur, eksik çalışmalar belirlenir ve dosyanın kendi içinde tutarlılığı kontrol edilir. Onay kararı her zaman müşterinizindir.",
      "Ayrıntı için [IATF 16949 danışmanlığı](/hizmetler/iatf-16949-danismanligi), ekip eğitimi için [APQP, PPAP ve kontrol planı eğitimi](/egitimler/apqp-ppap-kontrol-plani-egitimi) ile [SPC ve MSA eğitimi](/egitimler/spc-msa-egitimi) sayfalarımıza bakabilirsiniz.",
    ),
  },
];

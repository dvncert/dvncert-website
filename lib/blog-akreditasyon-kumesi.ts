/**
 * DVN Cert - Akreditasyon seçimi ve denetimsiz belge kümesi.
 *
 * DVN Cert için akreditasyon iddiası içermez, firma adı verilmez. FAQ'ları lib/blog-sss.ts'te,
 * kısa arama başlıkları lib/blog-seo.ts'te, kaynakları lib/blog-kaynaklar.ts'tedir.
 * Yayımlanan yazı DB'ye kopyalanır; sonraki düzeltmeler admin panelinden yapılır.
 */

import type { BlogYazisi } from "./blog";

const p = (...bloklar: string[]) => bloklar.join("\n\n");

export const akreditasyonKumesi: BlogYazisi[] = [
  {
    slug: "turkak-ias-farki",
    baslik: "TÜRKAK mı IAS mı? ISO Belgesinde Akreditasyon Nasıl Seçilir?",
    ozet:
      "TÜRKAK ve IAS belgelendirme kuruluşlarını denetleyen akreditasyon kurumlarıdır. Farklarını, ihale, ihracat ve yasal zorunlulukta hangisinin seçileceğini ve belgenin nasıl kontrol edileceğini tablolarla anlatıyoruz.",
    tarih: "2026-12-31",
    kategori: "Belgelendirme Süreci",
    gorsel: "/gorseller/hizmetler/sistem-belgelendirme.webp",
    gorselAlt: "Akreditasyon seçeneklerini belgeler üzerinde görüşen iş insanları",
    ilgiliHizmetler: ["sistem-belgelendirme", "danismanlik"],
    icerik: p(
      "TÜRKAK ve IAS, ISO belgesi veren kuruluşları denetleyen akreditasyon kurumlarıdır, firmalara ISO belgesi vermezler. TÜRKAK Türkiye'nin ulusal akreditasyon kurumudur, IAS ise ABD merkezlidir. Hangisini seçeceğinizi belgeyi isteyen taraf belirler: mevzuat TÜRKAK diyorsa TÜRKAK gerekir, müşteriniz yabancıysa onun kabul ettiği akreditasyona bakılır.",
      "## TÜRKAK nedir?",
      "TÜRKAK (Türk Akreditasyon Kurumu), Türkiye'deki belgelendirme kuruluşlarının, laboratuvarların ve muayene kuruluşlarının yeterliliğini denetleyen kamu kurumudur. Bir belgenin TÜRKAK akreditasyonlu olması, belgeyi veren kuruluşun o standartta TÜRKAK tarafından denetlendiğini gösterir.",
      "Günlük dilde \"TÜRKAK belgesi\" denir, ancak belgeyi TÜRKAK düzenlemez. Belgeyi, TÜRKAK'ın akredite ettiği belgelendirme kuruluşu düzenler.",
      "## IAS nedir?",
      "IAS (International Accreditation Service), 1975'ten beri hizmet veren ABD merkezli bir akreditasyon kurumudur. [Kendi açıklamasına göre](https://www.iasonline.org/?page_id=2) kalite, çevre, iş güvenliği, bilgi güvenliği, enerji, gıda güvenliği ve tıbbi cihaz yönetim sistemlerinde uluslararası tanıma anlaşmasına taraftır.",
      "Bu tanıma anlaşması uzun süre Uluslararası Akreditasyon Forumu (IAF) tarafından yürütüldü. IAF, 1 Ocak 2026'da laboratuvar alanındaki ILAC ile birleşerek Global Accreditation Cooperation adını aldı. Belgelerde ve mevzuatta IAF adını görmeye devam edebilirsiniz.",
      "## TÜRKAK ile IAS arasındaki fark nedir?",
      "İkisi de belgelendirme kuruluşlarını denetler. Fark, bulundukları ülke ve belgenin Türkiye'de nerede kabul edildiğidir.",
      "| Konu | TÜRKAK | IAS |\n|---|---|---|\n| Ülke | Türkiye | ABD |\n| Niteliği | Ulusal akreditasyon kurumu, kamu kurumu | Kâr amacı gütmeyen kuruluş |\n| Firmaya ISO belgesi verir mi? | Hayır | Hayır |\n| Türkiye'de mal ve hizmet alımı ihaleleri | TÜRKAK markalı belgede ayrıca teyit zorunlu değil | TÜRKAK'tan teyit yazısı gerekir |\n| Mevzuatın açıkça TÜRKAK istediği işler | Uygun | Yeterli olmaz |\n| Yurt dışındaki müşteri | Müşterinin şartına bakılır | Müşterinin şartına bakılır |",
      "## TÜRKAK mı IAS mı tercih etmeliyim?",
      "Önce belgeyi kimin istediğine bakın, sonra o tarafın yazılı şartını okuyun. Çoğu durumda karar şu tablodan çıkar:",
      "| Belgeyi neden istiyorsunuz? | Uygun seçim |\n|---|---|\n| Enerji mevzuatındaki ISO 50001 yükümlülüğü | TÜRKAK |\n| ISO 27001 isteyen lisans veya yetki başvurusu | Mevzuatta yazan akreditasyon, bazı alanlarda yalnızca TÜRKAK |\n| Kamu ihalesi | TÜRKAK veya teyit yazısı alınabilen, tanıma anlaşmasına taraf bir akreditasyon |\n| Türkiye'deki özel bir müşteri | Müşterinin tedarikçi şartnamesinde yazan |\n| Yurt dışındaki müşteri | Müşterinin kabul ettiğini yazılı bildirdiği akreditasyon |\n| Dışarıdan bir talep yok, amaç şirket içi düzen | İleride ihale veya ihracat düşünüyorsanız TÜRKAK ya da tanıma anlaşmasına taraf başka bir akreditasyon |",
      "Zorunluluğun kimleri kapsadığını [ISO 50001 danışmanlığı](/hizmetler/iso-50001-danismanligi) ve [ISO 27001 danışmanlığı](/hizmetler/iso-27001-danismanligi) sayfalarımızda tabloyla açıkladık.",
      "## Kamu ihalesinde IAS akreditasyonlu belge kabul edilir mi?",
      "Kabul edilebilir, ancak TÜRKAK'tan alınmış bir teyit yazısı gerekir. [Mal Alımı İhaleleri Uygulama Yönetmeliği](https://www.lexpera.com.tr/mevzuat/yonetmelikler/mal-alimi-ihaleleri-uygulama-yonetmeligi-2009-27159-1-2) madde 42, kalite ve çevre yönetim sistemi belgelerinde iki yolu kabul eder: TÜRKAK'ın akredite ettiği kuruluşun belgesi veya IAF tanıma anlaşmasındaki bir ulusal akreditasyon kurumunun akredite ettiği kuruluşun belgesi. [Hizmet alımı yönetmeliğinde](https://herpoz.com/mevzuat/hizmet-alimi-ihaleleri-uygulama-yonetmeligi/madde-42/pdf) de aynı kural vardır.",
      "İkinci yolda, hem kuruluşun akreditasyonunun hem de belgenin geçerli olduğu TÜRKAK yazısıyla teyit edilir. Yazı bir yıl kullanılabilir. TÜRKAK Akreditasyon Markası taşıyan belgelerde teyit zorunlu değildir. Teklif vermeden önce ihale şartnamesini mutlaka okuyun.",
      "## Belgelendirme kuruluşunun Türkiye'de kurulu olması neden önemli?",
      "TÜRKAK, Türkiye'de kurulu belgelendirme kuruluşlarını akredite etme yetkisinin kendisinde olduğunu belirtir. [2 Mart 2026 tarihli duyurusunda](https://turkak.org.tr/duyurular/kamuoyuna-onemli-duyuru-yetkisiz-yapilarca-verilen-gecersiz-belgeler) bunun dışındaki girişimlerin kanuna aykırı olduğunu ve belgelerin ihalede sorun çıkarabileceğini açıklamıştır.",
      "Yabancı akreditasyonlu bir teklif aldığınızda belgeyi düzenleyecek kuruluşun hangi ülkede kurulu olduğunu sorun. Belgeyi Türkiye'de bir ihalede veya resmî başvuruda kullanacaksanız, sözleşmeden önce ilgili idareden yazılı görüş alın.",
      "## UAF, DAkkS ve UKAS nedir?",
      "Bunlar da başka ülkelerdeki akreditasyon kurumlarıdır. DAkkS Almanya'nın, UKAS Birleşik Krallık'ın ulusal akreditasyon kurumudur. UAF ise ABD merkezlidir.",
      "Hepsinde aynı üç soru sorulur: Kurum tanıma anlaşmasına taraf mı? Taraf olduğu alan sizin standardınızı kapsıyor mu? Belgeyi isteyen taraf bu akreditasyonu kabul ediyor mu? Kapsam standarda göre değişir. Bir kuruluş ISO 9001'de akredite olup ISO 27001'de olmayabilir.",
      "## Belgenin akreditasyonu nasıl kontrol edilir?",
      "Belgeyi veren kuruluşun akreditasyonu ve belgenin kendisi ayrı ayrı kontrol edilir. Sırayla şunları yapın:",
      "- Belgenin üzerindeki akreditasyon kurumunu ve akreditasyon numarasını bulun\n- Belgelendirme kuruluşunu o kurumun kendi sitesinde arayın, TÜRKAK için [turkak.org.tr](https://turkak.org.tr), IAS için [iasonline.org](https://www.iasonline.org/services/management-systems-certification-bodies)\n- Akreditasyonun geçerli olduğunu ve sizin standardınızı kapsadığını kontrol edin\n- Belge numarasını veya firma adını [IAF CertSearch](https://www.iafcertsearch.org/) veri tabanında sorgulayın\n- Kayıt bulamazsanız belgelendirme kuruluşundan ve akreditasyon kurumundan yazılı teyit isteyin",
      "TÜRKAK Belge Doğrulama Sistemi (TBDS) kalibrasyon sertifikaları için kurulmuştur. ISO 9001 gibi yönetim sistemi belgesini orada bulamamanız tek başına belgenin geçersiz olduğunu göstermez.",
      "## DVN Cert akreditasyon seçiminde nasıl yardımcı olur?",
      "DVN Cert, teklif aşamasında belgeyi kime sunacağınızı ve hangi akreditasyona ihtiyaç duyduğunuzu sorar. Şartnameniz veya müşterinizin yazısı varsa birlikte incelenir. Seçim sizin ihtiyacınıza göre yapılır. Ucuz belge tekliflerinde nelere bakacağınızı [ucuz ISO belgesi geçerli mi](/blog/ucuz-iso-belgesi-gecerli-mi) yazımızda anlattık. Sorularınız için [bizimle iletişime geçebilirsiniz](/iletisim).",
    ),
  },
  {
    slug: "ucuz-iso-belgesi-gecerli-mi",
    baslik: "Ucuz ISO Belgesi Geçerli mi? Denetimsiz Belgenin Riskleri",
    ozet:
      "Denetim yapılmadan ve akreditasyonsuz verilen ucuz ISO belgesinin nerede kabul edilmediğini, alan firmanın neyle karşılaşabileceğini ve ödeme yapmadan önce sorulacak soruları anlatıyoruz.",
    tarih: "2026-12-31",
    kategori: "Belgelendirme Süreci",
    gorsel: "/gorseller/hizmetler/iso-37001.webp",
    gorselAlt: "Masada belge üzerindeki bilgileri birlikte kontrol eden iki kişi",
    ilgiliHizmetler: ["sistem-belgelendirme", "danismanlik"],
    icerik: p(
      "Denetim yapılmadan, akreditasyonu olmayan bir kuruluştan birkaç bin liraya alınan ISO belgesi kamu ihalesinde kabul edilmez, büyük müşterilerin kontrolünden de çoğu zaman geçmez. Birden fazla belgeyi çok düşük fiyata ve denetimsiz sunan tekliflerde aldığınız şey çoğunlukla yalnızca basılı bir kâğıttır.",
      "## Ucuz ISO belgesi neden bu kadar ucuz?",
      "Fiyatı düşüren şey genellikle denetimin hiç yapılmaması veya göstermelik yapılmasıdır. Kurallara uygun bir belgelendirmede denetçi çalışır, kayıtlar incelenir ve belge üç yıl boyunca her yıl kontrol edilir. Bu işlerin bir maliyeti vardır.",
      "| Aşama | Kurallara uygun belgelendirme | Denetimsiz belge satışı |\n|---|---|---|\n| Başvuru | Çalışan sayısı, adres, faaliyet ve kapsam incelenir | Vergi levhası istenir |\n| Denetim | İki aşamalı yapılır, süresi kurallara göre hesaplanır | Yapılmaz veya bir telefon görüşmesiyle geçilir |\n| Karar | Denetimi yapmayan bir kişi karar verir | Ödeme yapılınca belge gönderilir |\n| Sonraki yıllar | Her yıl gözetim denetimi yapılır | Her yıl yeniden ücret istenir, kontrol yapılmaz |\n| Sorgulama | Belge ve akreditasyon bağımsız kaynaktan sorgulanır | Yalnızca satıcının kendi sitesinde görünür |",
      "Düşük fiyat tek başına geçersizlik kanıtı değildir. Küçük bir firmanın denetimi kısa sürer, birden fazla standart birlikte denetlenince maliyet azalır. Belirleyici olan, denetimin gerçekten yapılması ve akreditasyonun doğrulanabilmesidir.",
      "## On ISO belgesi birkaç bin liraya alınabilir mi?",
      "Kurallara uygun biçimde alınamaz. On ayrı standart, on ayrı şart listesinin firmanızda uygulanması ve denetlenmesi demektir. Denetim süresi [çalışan sayısı ve faaliyete göre hesaplanır](/blog/tetkik-suresi-nasil-hesaplanir), belgelendirme kuruluşu bunu keyfine göre sıfırlayamaz.",
      "Faaliyetinizle ilgisi olmayan standartların pakete eklenmesi de uyarı işaretidir. Gıda üretmeyen bir firmaya ISO 22000 veya tıbbi cihazla ilgisi olmayan bir firmaya ISO 13485 belgesi verilmesi, kimsenin firmanızı incelemediğini gösterir.",
      "## Akreditasyonsuz ISO belgesi geçerli mi?",
      "Akreditasyon istenen hiçbir yerde geçerli kabul edilmez. ISO belgesi almak için akreditasyon genel bir yasal şart olmadığından belge kendiliğinden yasa dışı sayılmaz. Ancak belgeyi veren kuruluşu denetleyen bağımsız bir kurum yoktur ve belgenin değeri karşı tarafın kabul etmesine bağlıdır.",
      "| Kullanım yeri | Akreditasyonsuz belge |\n|---|---|\n| Belge istenen mal ve hizmet alımı ihaleleri | Kabul edilmez |\n| Enerji mevzuatındaki ISO 50001 yükümlülüğü | Kabul edilmez, TÜRKAK akreditasyonu gerekir |\n| Büyük sanayi firmalarının tedarikçi onayı | Müşterinin şartına bağlıdır, akreditasyon isteniyorsa kabul edilmez |\n| İhracat müşterisi | Müşterinin şartına bağlıdır, akreditasyon isteniyorsa kabul edilmez |\n| Şirket içi düzen | Kullanılabilir, dışarıya karşı kanıt değeri zayıftır |",
      "İhale kuralı [Mal Alımı İhaleleri Uygulama Yönetmeliği](https://www.lexpera.com.tr/mevzuat/yonetmelikler/mal-alimi-ihaleleri-uygulama-yonetmeligi-2009-27159-1-2) madde 42'de yazar. Akreditasyonu geri çekilmiş kuruluşların belgeleri de belirli durumlarda kabul edilmez.",
      "## Akreditasyonsuz belge ile sahte belge aynı şey mi?",
      "Hayır, aynı şey değildir. Akreditasyonsuz belgeyi gerçek bir kuruluş düzenler, fakat o kuruluşu denetleyen bir akreditasyon kurumu yoktur. Sahte belgede ise kuruluş, belge numarası veya akreditasyon logosu gerçek değildir.",
      "İkisinin arasında bir durum daha vardır: Kuruluş gerçekten akreditedir, ancak sizin standardınızda değildir. Bu nedenle logoya değil, akreditasyonun kapsamına bakılır.",
      "## Denetimsiz belge alan firma neyle karşılaşır?",
      "Sorun çoğu zaman belge ilk kez gerçekten kontrol edildiğinde ortaya çıkar. En sık karşılaşılabilecek durumlar şunlardır:",
      "- İhale dosyasındaki belgenin kabul edilmemesi ve teklifin değerlendirme dışı kalması\n- Müşterinin belgeyi sorgulayıp kayıt bulamaması ve güvenin zarar görmesi\n- Müşteri denetiminde sistemin aslında kurulmadığının görülmesi\n- Belgelendirme ücretinin ikinci kez, bu defa kısa sürede ve baskı altında ödenmesi\n- Satıcıya ulaşılamaması, belgenin güncellenememesi\n- Belge gerçeğe aykırıysa resmî başvuruda kullanan firmanın da sorumlu tutulabilmesi",
      "## Belge satan bir teklif nasıl anlaşılır?",
      "Denetimden hiç söz etmeyen teklif en açık işarettir. Şu ifadelerle karşılaşırsanız ödeme yapmadan önce durun:",
      "- \"Denetim yok, evrak yeterli\" veya \"aynı gün belge\"\n- \"Belge garantili\", oysa karar ancak denetimden sonra verilebilir\n- \"Uluslararası geçerli\" denmesi, fakat akreditasyon kurumunun adının yazılmaması\n- Akreditasyon kurumu olarak tanıma anlaşmasında yer almayan, bilinmeyen bir isim verilmesi\n- Belgeyi düzenleyecek kuruluşun adının ödemeden önce söylenmemesi\n- Faaliyetinizle ilgisi olmayan standartların pakete eklenmesi",
      "## Ödeme yapmadan önce hangi sorular sorulmalı?",
      "Aşağıdaki soruların yanıtını yazılı isteyin. Belgeyi düzgün düzenleyen bir kuruluş bunları kolayca yanıtlar.",
      "| Soru | Beklenen yanıt |\n|---|---|\n| Belgeyi hangi kuruluş düzenleyecek? | Açık unvan ve ülke |\n| Kuruluşu hangi kurum akredite ediyor? | Kurum adı ve akreditasyon numarası |\n| Akreditasyon benim standardımı kapsıyor mu? | Kapsam listesinin bağlantısı |\n| Denetim kaç gün sürecek, kim yapacak? | Gün sayısı ve denetçi bilgisi |\n| Sonraki yılların gözetim ücreti ne kadar? | Teklifte yazılı tutar |\n| Belgeyi nereden sorgulayabilirim? | Satıcıdan bağımsız bir kaynak |",
      "Kuruluşun adını akreditasyon kurumunun kendi sitesinde siz de arayın. Kontrol adımlarını ve hangi akreditasyonun size uygun olduğunu [TÜRKAK mı IAS mı](/blog/turkak-ias-farki) yazımızda tablolarla açıkladık.",
      "## Elimde böyle bir belge varsa ne yapmalıyım?",
      "Önce belgenin akreditasyonunu kontrol edin, sonuç alana kadar ihale veya müşteri dosyasında kullanmayın. Akreditasyon yoksa sıfırdan başlamanız gerekmeyebilir. Firmanızda gerçekten uygulanan prosedürler ve kayıtlar yeni çalışmada kullanılabilir.",
      "Ardından eksikler belirlenir, sistem kurulur, iç tetkik yapılır ve ihtiyacınız olan akreditasyonla belgelendirmeye başvurulur. DVN Cert mevcut belgenizi ve dokümanlarınızı inceleyerek size hangi adımların kaldığını gösterebilir. Bunun için [danışmanlık sayfamıza](/hizmetler/danismanlik) bakabilir veya [bizimle iletişime geçebilirsiniz](/iletisim).",
    ),
  },
];

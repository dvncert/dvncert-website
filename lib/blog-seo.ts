/**
 * DVN Cert - Blog yazıları için arama sonucu başlıkları (slug bazlı).
 *
 * Sayfadaki H1 (baslik) uzun ve açıklayıcı kalabilir; Google ~60 karakterden
 * sonrasını keser. Bu harita yalnızca <title> / og:title için kısa başlık verir.
 * Yoksa baslik kullanılır. blog-sss.ts ile aynı nedenle DB yerine burada tutulur.
 */

export const blogSeoBasliklari: Record<string, string> = {
  "turkak-ias-farki": "TÜRKAK mı IAS mı? ISO Belgesinde Akreditasyon Seçimi",
  "ucuz-iso-belgesi-gecerli-mi": "Ucuz ISO Belgesi Geçerli mi? Denetimsiz Belge Riskleri",
  "fmea-nedir": "FMEA Nedir? 7 Adım, AP ve PFMEA Örneği",
  "spc-nedir": "SPC Nedir? Kontrol Kartları, Cp ve Cpk Hesabı",
  "msa-nedir": "MSA Nedir? Gage R&R ve Kabul Ölçütleri",
  "apqp-nedir": "APQP Nedir? 5 Aşama ve 3. Baskı Değişiklikleri",
  "ppap-nedir": "PPAP Nedir? 18 Belge ve 5 Sunum Seviyesi",
  "danismanlik-ve-belgelendirme-farki": "Danışmanlık ile Belgelendirme Farkı Nedir? (Tablolu)",
  "iatf-16949-danismanligi-sureci": "IATF 16949 Danışmanlığı: Adımlar, CSR ve Temel Araçlar",
  "iso-27701-nedir-kvkk-iliskisi": "ISO 27701 Nedir? KVKK ile İlişkisi ve Kontroller",
  "iso-42001-nedir-yapay-zeka-yonetim-sistemi": "ISO 42001 Nedir? Yapay Zekâ Yönetim Sistemi",
  "skdm-cbam-ihracatcilari-nasil-etkiler": "SKDM (CBAM) Nedir? Türk İhracatçılara Etkisi",
  "karbon-ayak-izi-nasil-hesaplanir-iso-14064-iso-14067": "Karbon Ayak İzi Nasıl Hesaplanır? ISO 14064-1 ve 14067",
  "tsrs-surdurulebilirlik-raporlamasi-nedir": "TSRS Nedir? Sürdürülebilirlik Raporlama Rehberi",
  "iso-22301-is-surekliligi-nedir": "ISO 22301 Nedir? İş Etki Analizi, RTO ve RPO",
  "iso-37001-ve-iso-37301-farki": "ISO 37001 ile ISO 37301 Farkı Nedir? (Tablolu)",
  "turkak-akreditasyonu-nedir": "TÜRKAK Akreditasyonu Nedir? Belgelendirmeden Farkı",
  "akreditasyon-markasi-kullanimi": "Akreditasyon Markası ve Logo Kullanım Kuralları",
  "belgelendirme-kurulusu-secerken-nelere-dikkat-edilmeli":
    "Belgelendirme Kuruluşu Nasıl Seçilir? 8 Ölçüt",
  "bayi-denetimi-kontrol-listesi": "Bayi Denetimi Kontrol Listesi: Bayi Denetim Formu",
  "franchise-denetimi-nedir": "Franchise Denetimi Nedir? Kapsam ve Süreç",
  "tedarikci-denetim-firmasi-nasil-secilir": "Tedarikçi Denetim Firması Nasıl Seçilir? 8 Kriter",
  "tedarikci-denetim-yonetimi-yazilimi": "Tedarikçi Denetim Yönetimi Yazılımı ile Online Takip",
  "birinci-ikinci-ucuncu-taraf-denetim-farki": "Birinci, İkinci ve Üçüncü Taraf Denetim Farkı (Tablolu)",
  "iso-9001-tedarikci-denetimi-zorunlu-mu": "ISO 9001'de Tedarikçi Denetimi Zorunlu mu? (Madde 8.4)",
  "tedarikci-denetim-raporu": "Tedarikçi Denetim Raporu Nasıl Hazırlanır? Örnek Yapı",
  "tedarikci-denetimi-sorulari": "Tedarikçi Denetiminde Sorulacak Sorular: Örnek Liste",
  "sube-denetimi-kontrol-listesi": "Şube Denetimi Kontrol Listesi: Mağaza Denetim Formu",
  "uzaktan-tedarikci-denetimi": "Uzaktan (Online) Tedarikçi Denetimi Nasıl Yapılır?",
  "iso-9001-belgesi": "ISO 9001 Belgesi Nedir? Geçerlilik ve Doğrulama",
  "iso-9001-kobiler-icin": "KOBİ'ler İçin ISO 9001: Küçük İşletmede Belgelendirme",
  "cok-sahali-belgelendirme": "Çok Sahalı Belgelendirme Nedir? Örnekleme Nasıl İşler?",
  "gozetim-tetkiki-nedir": "Gözetim Tetkiki Nedir? Yıllık Denetimde Neye Bakılır?",
  "tedarikci-denetimi-kontrol-listesi": "Tedarikçi Denetimi Kontrol Listesi (Checklist)",
  "belgelendirme-denetimine-hazirlik": "Belgelendirme Denetimine Hazırlık: Aşama 1 ve Aşama 2",
  "fason-uretici-denetimi": "Fason Üretici ve Alt Yüklenici Denetimi Nasıl Yapılır?",
  "belgelendirme-karari-nasil-verilir": "Belgelendirme Kararı Nasıl Verilir? Bağımsız Karar Süreci",
  "tekstil-tedarikci-denetimi": "Tekstil Tedarikçi Denetimi: Kalite ve Sosyal Uygunluk",
  "iso-belgesi-gecerlilik-ve-yenileme": "ISO Belgesi Kaç Yılda Bir Yenilenir? Gözetim ve Yenileme",
  "vda-6-3-nedir": "VDA 6.3 Nedir? Proses Denetimi ve IATF 16949 Farkı",
  "iso-45001-belgelendirme-is-sagligi-guvenligi": "ISO 45001 Belgelendirme: İSG Yönetim Sistemi",
  "iso-14001-2026-degisiklikler-ve-gecis": "ISO 14001:2026 Yayımlandı: Ne Değişti, Geçiş Süresi?",
};

/** Yazının arama sonucu başlığı (kısa başlık yoksa asıl başlık). */
export function blogSeoBaslik(slug: string, baslik: string): string {
  return blogSeoBasliklari[slug] ?? baslik;
}

/**
 * Blog yazıları için arama sonucu açıklamaları (slug bazlı). Özet (ozet) liste
 * kartlarında ve DB'de olduğu gibi kalır; Google ~160 karakterden sonrasını
 * kestiği için uzun özetlerin yerine meta açıklamada bu kısa metin kullanılır.
 */
export const blogSeoAciklamalari: Record<string, string> = {
  "turkak-ias-farki": "TÜRKAK ve IAS nedir, farkı ne, hangisini seçmelisiniz? İhale, ihracat ve yasal zorunluluk için tablo, teyit yazısı kuralı ve belge kontrol adımları.",
  "ucuz-iso-belgesi-gecerli-mi": "Denetimsiz ve akreditasyonsuz ucuz ISO belgesi nerede geçmez, firma neyle karşılaşır? Uyarı işaretleri ve ödemeden önce sorulacak 6 soru.",
  "fmea-nedir": "FMEA nedir, DFMEA ve PFMEA farkı ne? AIAG & VDA'nın 7 adımı, eylem önceliği (AP) ile RPN farkı ve örnek bir PFMEA satırı.",
  "spc-nedir": "SPC nedir, hangi kontrol kartı ne zaman kullanılır? Cp ve Cpk hesabı örnekle, 2026 AIAG & VDA SPC el kitabında değişenler tabloyla.",
  "msa-nedir": "MSA nedir, kalibrasyondan farkı ne? Gage R&R adımları, %GRR ve ndc kabul ölçütleri, geçer-geçmez mastarlarda uygulama.",
  "apqp-nedir": "APQP nedir, 5 aşaması ve çıktıları nelerdir? 3. baskı değişiklikleri, FMEA ve kontrol planı bağlantısı ile en sık yapılan hatalar.",
  "ppap-nedir": "PPAP nedir, ne zaman yapılır? 18 belgenin listesi, 5 sunum seviyesi, 300 parça kuralı, Ppk ölçütleri ve ret nedenleri tablolarla.",
  "danismanlik-ve-belgelendirme-farki": "Danışmanlık sistemi kurar, belgelendirme uygunluğu bağımsız olarak doğrular. İki hizmetin farkı, sırası ve tarafsızlık kuralı karşılaştırma tablosuyla.",
  "iatf-16949-danismanligi-sureci": "IATF 16949 danışmanlığı hangi adımlarla ilerler? Boşluk analizi, müşteri özel şartları, APQP, PPAP, FMEA, MSA, SPC ve ISO 9001 farkı.",
  "iso-22301-is-surekliligi-nedir": "ISO 22301 nedir? İş sürekliliği yönetim sistemi şartları, iş etki analizi, RTO ve RPO kavramları, plan türleri ve tatbikatlar.",
  "iso-27701-nedir-kvkk-iliskisi": "ISO/IEC 27701 nedir? ISO 27001 ile ilişkisi, KVKK ve GDPR uyumuna katkısı, veri sorumlusu ve veri işleyen için kontroller.",
  "iso-37001-ve-iso-37301-farki": "ISO 37001 rüşvetle mücadeleye, ISO 37301 tüm uyum yükümlülüklerine odaklanır. İki standardın kapsamı, farkı ve birlikte uygulanması tabloda.",
  "iso-42001-nedir-yapay-zeka-yonetim-sistemi": "ISO/IEC 42001 nedir? Yapay zekâ yönetim sisteminin kapsamı, risk ve etki değerlendirmesi, AB Yapay Zekâ Yasası ile bağlantısı.",
  "karbon-ayak-izi-nasil-hesaplanir-iso-14064-iso-14067": "Karbon ayak izi nasıl hesaplanır? Kurumsal hesap için ISO 14064-1, ürün için ISO 14067: emisyon kategorileri, adımlar, doğrulama ve farklar.",
  "skdm-cbam-ihracatcilari-nasil-etkiler": "SKDM (CBAM) Türk ihracatçıları nasıl etkiler? Kapsamdaki sektörler, ithalatçı ile ihracatçının rolü ve emisyon verisi için hazırlık adımları.",
  "tsrs-surdurulebilirlik-raporlamasi-nedir": "TSRS nedir? KGK'nın IFRS S1 ve S2 ile uyumlu sürdürülebilirlik standartları: TSRS 1 ve TSRS 2 içeriği, güvence denetimi ve hazırlık adımları.",
  "bayi-denetimi-kontrol-listesi":
    "Bayi denetim formunda olması gereken başlıklar: sözleşme yükümlülükleri, showroom, satış, servis, garanti, orijinal parça ve puanlama. Örnek tabloyla.",
  "franchise-denetimi-nedir":
    "Franchise denetimi, franchise noktasının operasyon el kitabına ve sözleşmeye uyumunun bağımsız doğrulanmasıdır. Kapsamı, süreci ve şube/bayi farkı.",
  "tedarikci-denetim-firmasi-nasil-secilir":
    "Tedarikçi, şube veya bayi denetimi için denetim firması seçerken tarafsızlık, denetçi yetkinliği, rapor kalitesi ve online takip gibi 8 kritere bakın.",
  "tedarikci-denetim-yonetimi-yazilimi":
    "Tedarikçi denetimlerini planlama, denetçi ataması, bulgu, uygunsuzluk ve rapor onayıyla tek online sistemden yönetin. DBYS ile nasıl işlediğini anlatıyoruz.",
  "iso-9001-belgesi":
    "ISO 9001 belgesi neyi gösterir, üzerinde hangi bilgiler yer alır, kaç yıl geçerlidir ve nasıl doğrulanır? Belgenin ayırt edici özelliklerini açıklıyoruz.",
  "iso-9001-ve-iso-14001-farki":
    "ISO 9001 kalite, ISO 14001 çevre yönetim sistemi standardıdır. Odak noktalarını, ortak yönlerini ve birlikte yürütülme imkânını karşılaştırıyoruz.",
  "iso-45001-belgelendirme-is-sagligi-guvenligi":
    "ISO 45001 belgelendirme, İSG yönetim sisteminizin bağımsız bir kuruluşça doğrulanmasıdır. Kapsamını, faydalarını ve belgelendirme sürecini anlatıyoruz.",
  "gida-tedarikci-denetimi":
    "Gıda tedarikçi denetimi; hammadde, ambalaj ve fason üreticilerin gıda güvenliği, hijyen ve izlenebilirlik uyumunu doğrular. Kapsamını anlatıyoruz.",
  "otomotiv-tedarikci-denetimi":
    "Otomotiv tedarikçi denetiminin IATF 16949, VDA 6.3 proses denetimi, PPAP ve APQP gibi temel başlıklarını ve sıfır hata beklentisini açıklıyoruz.",
  "entegre-yonetim-sistemi-nedir":
    "Entegre yönetim sistemi, birden fazla ISO standardını tek çatıda birleştirir: tek denetim, daha az maliyet ve daha güçlü bir yönetim yapısı sağlar.",
  "belgelendirme-denetimine-hazirlik":
    "ISO belgelendirme denetimi Aşama 1 ve Aşama 2'den oluşur. Tetkike hazırlıkta yapılması gerekenleri ve sık görülen uygunsuzlukları derledik.",
  "iso-belgesi-gecerlilik-ve-yenileme":
    "ISO sertifikaları 3 yıl geçerlidir; bu sürede yıllık gözetim, üçüncü yılda yeniden belgelendirme tetkiki yapılır. Sürecin nasıl işlediğini açıklıyoruz.",
};

/** Yazının meta açıklaması (kısa açıklama yoksa özet). */
export function blogSeoAciklama(slug: string, ozet: string): string {
  return blogSeoAciklamalari[slug] ?? ozet;
}

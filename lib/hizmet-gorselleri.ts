/**
 * Hizmet sayfalarının fotoğrafları: dosya adı slug ile aynıdır
 * (public/gorseller/hizmetler/<slug>.webp), burada alt metinleri durur.
 * Admin panelinden sayfaya kapak yüklenirse o kullanılır.
 * Yeni hizmet eklerken: 1600x900 webp dosyasını koyup buraya satır ekleyin.
 */
export type HizmetGorseli = { src: string; alt: string };

const ALT: Record<string, string> = {
  // Danışmanlık
  danismanlik: "Toplantı masasında belgeleri birlikte inceleyen üç kişilik ekip",
  "iso-9001-danismanligi": "Dijital kumpasla ölçülen metal parça",
  "iso-9001-2026-gecis-danismanligi": "Beyaz tahtada geçiş planı hazırlayan kişi",
  "iso-14001-danismanligi": "Atık su arıtma tesisinin havadan görünümü",
  "iso-45001-danismanligi": "Raflara dizilmiş koruyucu baretler",
  "iso-50001-danismanligi": "Elektrik panosunda ölçüm yapan teknisyen",
  "iatf-16949-danismanligi": "Otomotiv üretim hattında robot kollar ve araç gövdesi",
  "iso-27001-danismanligi": "Sunucu kabininde ağ donanımı ve kablolar",
  "iso-22000-danismanligi": "Gıda üretim tesisinde bone ve maskeyle çalışan personel",
  "iso-13485-danismanligi": "Cihazlarla donatılmış tıbbi laboratuvar",
  "entegre-yonetim-sistemi-danismanligi": "Rafta yan yana duran kırmızı klasörler",
  "iso-27701-danismanligi": "Klavye üzerinde kilitli asma kilit",
  "iso-22301-danismanligi": "Tesis kontrol odası",
  "iso-37001-danismanligi": "Ofis görüşmesinde sözleşme metnini gösteren yönetici",
  "iso-37301-danismanligi": "Masada mevzuat kitapları ve açık not defteri",
  "iso-42001-danismanligi": "Ekranda yazılım kodu",
  "karbon-ayak-izi-danismanligi": "Sanayi tesisinin bacasından yükselen duman",
  "skdm-cbam-danismanligi": "Çelik üretim tesisinin içi",
  "tsrs-surdurulebilirlik-raporlama-danismanligi": "Tablet üzerinde rapor grafiklerini inceleyen kişi",
  "as9100-danismanligi": "Bakım hangarında uçak motoru",
  // Ürün belgelendirme
  "ce-belgesi-danismanligi": "Kontrol paneliyle birlikte endüstriyel üretim makinesi",
  "makine-ce-belgesi": "Metal parça işleyen CNC tezgâhı",
  "alcak-gerilim-lvd-ce-belgesi": "Sigortaların dizili olduğu alçak gerilim panosu",
  "emc-ce-belgesi": "Cımbızla devre kartına yerleştirilen elektronik bileşen",
  "radyo-ekipmanlari-red-ce-belgesi": "Antenli kablosuz ağ yönlendiricisi",
  "kkd-ce-belgesi": "Baret, koruyucu eldiven ve maske",
  "basincli-ekipman-ce-belgesi": "Vanalı basınçlı boru hattı",
  "gaz-yakan-cihaz-ce-belgesi": "Yanan gazlı ocak gözleri",
  "tibbi-cihaz-ce-belgesi": "Hasta başı monitörü",
  "oyuncak-ce-belgesi": "Tekerlekli ahşap oyuncaklar",
  "asansor-ce-belgesi": "Bina içinde yan yana asansör kapıları",
  "atex-ce-belgesi": "Petrokimya tesisinin kuleleri ve bacaları",
  "yapi-malzemeleri-ce-belgesi": "Şantiyede inşaat demiri donatısı",
  "ukca-isareti-danismanligi": "Londra iş merkezinin silueti",
  "eac-belgesi-danismanligi": "Tarlaların arasındaki yolda ilerleyen yük kamyonu",
  // Uluslararası belgeler
  "uluslararasi-belgeler": "Konteyner limanında ihracat yükleri",
  "brcgs-danismanligi": "Üretim hattında dizili kapaklı gıda kavanozları",
  "ifs-food-danismanligi": "Paketli gıda raflarının bulunduğu market koridoru",
  "globalgap-danismanligi": "Serada yetişen sebzeler",
  "helal-belgesi-danismanligi": "Zeytin ve kahvaltılıkların bulunduğu sofra",
  "smeta-sedex-danismanligi": "Tekstil atölyesinde çalışan personel",
  "bsci-danismanligi": "Dikiş makinesinde ceket diken konfeksiyon çalışanı",
  "fsc-belgesi-danismanligi": "Orman kenarında istiflenmiş tomruklar",
  "tekstil-belgeleri": "Yuvarlak örgü makinelerinin bulunduğu tekstil fabrikası",
  "gots-danismanligi": "Tarlada açmış pamuk kozası",
  "ocs-danismanligi": "Rafa dizilmiş ham pamuk ipliği bobinleri",
  "grs-rcs-danismanligi": "Geri dönüşüm için balyalanmış plastik şişeler",
  "oeko-tex-danismanligi": "Mavi ve beyaz tonlarda katlanmış kumaşlar",
  // Sistem belgelendirme
  "sistem-belgelendirme": "Toplantıda belgeleri değerlendiren üç kişi",
  "iso-9001": "Üretim hattında parçayı kontrol eden kalite çalışanı",
  "iso-14001": "Arıtma tesisinin yuvarlak çökeltme havuzları",
  "iso-45001": "Yan yana duran sarı koruyucu baretler",
  "iso-50001": "Yeşil arazide rüzgâr türbinleri",
  "iso-27001": "Veri merkezinde sunucu koridoru",
  "iso-27701": "Karanlıkta ışıklı bilgisayar klavyesi",
  "iso-27017": "Veri merkezinde sıralı sunucu kabinleri",
  "iso-27018": "Sunucuya bağlı mavi ağ kabloları",
  "iso-20000-1": "Birden fazla ekranla çalışan bilgi teknolojileri uzmanı",
  "iso-42001": "Ekran başında birlikte çalışan yazılım ekibi",
  "iso-22301": "Endüstriyel tesis kumanda panelleri",
  "iso-22000": "Eldivenle meyve ayıklayan gıda üretim çalışanları",
  "iso-13485": "Laboratuvarda sıralı mikroskoplar",
  "iso-37001": "Masada sözleşme metnini inceleyen iki kişi",
  "iso-37301": "Kütüphane raflarında ciltli mevzuat kitapları",
  "iso-10002": "Kulaklıkla çalışan müşteri hizmetleri temsilcileri",
  "iso-14064-1-kurumsal-karbon-ayak-izi": "Duman çıkan fabrika bacası",
  "iso-14067-urun-karbon-ayak-izi": "Depo raflarında kolilenmiş ürünler",
  "iso-14046-su-ayak-izi": "Su yüzeyine düşen damla",
  // Taraf denetimleri
  "ikinci-taraf-denetim": "Depoda elinde not panosuyla çalışanla görüşen denetçi",
  "tedarikci-denetimi": "Üretim sahasında kayıtları tablet üzerinden inceleyen baretli iki kişi",
  "sube-denetimi": "Mağazada tablet ile kontrol yapan kişi",
  "bayi-denetimi": "Araçların sergilendiği bayi salonu",
};

/** Hizmet sayfası olmayan (blog) kart bağlantıları */
const BLOG: Record<string, HizmetGorseli> = {
  "/blog/fason-uretici-denetimi": { src: "/gorseller/blog/fason-uretici-denetimi.webp", alt: "Makinelerin bulunduğu üretim atölyesi" },
  "/blog/franchise-denetimi-nedir": { src: "/gorseller/blog/sube-magaza-denetimi-rehberi.webp", alt: "Ürünlerin sergilendiği mağaza içi" },
  "/blog/uzaktan-tedarikci-denetimi": { src: "/gorseller/blog/uzaktan-tedarikci-denetimi.webp", alt: "Bilgisayarda görüntülü görüşme yapan kişi" },
};

export function hizmetGorseli(slug: string): HizmetGorseli | undefined {
  return ALT[slug] ? { src: `/gorseller/hizmetler/${slug}.webp`, alt: ALT[slug] } : undefined;
}

/** Kart bağlantısından (ör. "/hizmetler/iso-9001") fotoğraf bulur. */
export function baglantiGorseli(href: string): HizmetGorseli | undefined {
  return BLOG[href] ?? (href.startsWith("/hizmetler/") ? hizmetGorseli(href.slice("/hizmetler/".length)) : undefined);
}

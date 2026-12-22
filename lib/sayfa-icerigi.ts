/**
 * Statik sayfaların düzenlenebilir alan haritası ve public erişim helper'ı.
 *
 * Her sayfa için hangi alanların (anahtar) düzenlenebilir olduğu burada tanımlı;
 * varsayılan içerik de burada — admin panelinden override edilmedikçe bu kullanılır.
 *
 * Yeni bir sayfayı düzenlenebilir yapmak için SAYFA_ICERIK'e bir kayıt ekleyip
 * ilgili public sayfada `sayfaIcerigiGetir(yol)` çağırıp varsayılana fallback yap.
 */

import { isNotNull } from "drizzle-orm";
import { db } from "./db";
import { onbellekli } from "./onbellek";
import { sayfaBloklari, sayfaSeo } from "./db/schema";
import { siteConfig } from "./site-config";
import { isoIcerikler, type IsoIcerik, type IsoKart } from "./iso-icerik";
import { hizmetGetir, type Hizmet, type SurecAdimi } from "./hizmetler";

export type AlanTipi = "input" | "textarea" | "textarea-uzun";

export type Alan = {
  anahtar: string;
  etiket: string;
  tip: AlanTipi;
  varsayilan: string;
  /** Alan altındaki yardım metni — opsiyonel. */
  yardim?: string;
};

export type SayfaIcerikTanim = {
  ad: string;
  alanlar: Alan[];
  /** Bu sayfa için admin'den kapak görseli yüklenebilir mi? */
  kapak?: boolean;
};

/** ISO sayfaları için ortak alan üretici — lib/iso-icerik.ts'teki statik veriyi varsayılan olarak alır. */
function isoAlanlari(def: IsoIcerik): Alan[] {
  return [
    {
      anahtar: "nedir",
      etiket: `"${def.stdAd} Belgesi Nedir?" — paragraflar`,
      tip: "textarea-uzun",
      varsayilan: def.nedirParagraflar.join("\n\n"),
      yardim: "Her paragrafı boş bir satırla ayırın.",
    },
    { anahtar: "bolum2-baslik", etiket: "İlkeler/Unsurlar — bölüm başlığı", tip: "input", varsayilan: def.bolum2Baslik },
    { anahtar: "bolum2-giris", etiket: "İlkeler/Unsurlar — giriş paragrafı", tip: "textarea", varsayilan: def.bolum2Giris },
    {
      anahtar: "bolum2-kartlar",
      etiket: "İlkeler/Unsurlar — kart listesi",
      tip: "textarea-uzun",
      varsayilan: def.bolum2Kartlar.map((k) => `## ${k.baslik}\n${k.metin}`).join("\n\n"),
      yardim: "Her kart için: '## Başlık' satırı, ardından kart metni. Kartları boş satırla ayırın.",
    },
    { anahtar: "faydalar-giris", etiket: "Faydalar — giriş paragrafı", tip: "textarea", varsayilan: def.faydalarGiris },
    {
      anahtar: "ic-faydalar",
      etiket: "Kuruluş içi faydalar — her satır 1 madde",
      tip: "textarea-uzun",
      varsayilan: def.icFaydalar.join("\n"),
      yardim: "Her satır = 1 madde. Etiket-açıklama biçimi için 'Etiket: açıklama' yazabilirsiniz.",
    },
    {
      anahtar: "pazar-faydalar",
      etiket: "Pazar/dış faydalar — her satır 1 madde",
      tip: "textarea-uzun",
      varsayilan: def.pazarFaydalar.join("\n"),
      yardim: "Her satır = 1 madde. Etiket-açıklama biçimi için 'Etiket: açıklama' yazabilirsiniz.",
    },
    { anahtar: "faydalar-kapanis", etiket: "Faydalar — kapanış paragrafı", tip: "textarea", varsayilan: def.faydalarKapanis },
  ];
}

const isoSayfaTanimlari: Record<string, SayfaIcerikTanim> = Object.fromEntries(
  Object.values(isoIcerikler).map((def) => [
    `/hizmetler/${def.slug}`,
    { ad: `${def.stdKod} ${def.sistemAdiBuyuk}`, alanlar: isoAlanlari(def) },
  ]),
);

/** Hizmet detay sayfaları (/hizmetler/[slug]) için alan üretici. */
function hizmetAlanlari(h: Hizmet): Alan[] {
  const alanlar: Alan[] = [
    { anahtar: "kisa-aciklama", etiket: "Üst kısa açıklama (sayfa başlığı altında)", tip: "textarea", varsayilan: h.kisaAciklama },
    {
      anahtar: "giris",
      etiket: "Giriş paragrafları (boş satırla ayır)",
      tip: "textarea-uzun",
      varsayilan: h.giris,
      yardim: "Paragrafları boş satırla ayırın.",
    },
    {
      anahtar: "faydalar",
      etiket: "Kazanımlar / faydalar (her satır 1 madde)",
      tip: "textarea-uzun",
      varsayilan: h.faydalar.join("\n"),
    },
    {
      anahtar: "surec-kartlari",
      etiket: "Süreç adımları ('## Başlık' formatı)",
      tip: "textarea-uzun",
      varsayilan: (h.surec ?? []).map((s) => `## ${s.baslik}\n${s.aciklama}`).join("\n\n"),
      yardim: "Her adım için: '## Başlık' satırı, ardından açıklama. Adımları boş satırla ayırın.",
    },
  ];
  if (h.sss && h.sss.length > 0) {
    alanlar.push({
      anahtar: "sss",
      etiket: "Sıkça sorulan sorular ('## Soru' formatı)",
      tip: "textarea-uzun",
      varsayilan: h.sss.map((s) => `## ${s.soru}\n${s.cevap}`).join("\n\n"),
      yardim:
        "Her soru için: '## Soru' satırı, ardından cevabı. Soruları boş satırla ayırın. Google'da zengin sonuç (SSS) olarak görünebilir.",
    });
  }
  return alanlar;
}

const hizmetSayfaTanimlari: Record<string, SayfaIcerikTanim> = Object.fromEntries(
  (["sistem-belgelendirme", "tedarikci-denetimi"] as const)
    .map((slug) => hizmetGetir(slug))
    .filter((h): h is Hizmet => Boolean(h))
    .map((h) => [`/hizmetler/${h.slug}`, { ad: h.baslik, alanlar: hizmetAlanlari(h) }]),
);

/** Hakkımızda giriş paragrafı: 2011'den bu yana edinilen deneyim vurgusu (GEO: ilk cümle doğrudan yanıt). */
const HAKKIMIZDA_GIRIS =
  "DVN Cert, 2011 yılından bu yana danışmanlık, eğitim ve belgelendirme süreçlerinde edindiği deneyimle kuruluşlara yönetim sistemi danışmanlığı, belgelendirme, ikinci taraf denetim ve eğitim hizmetleri sunan İstanbul merkezli bir kuruluştur. Bu süreçte otomotivde IATF 16949 dahil, kalite, çevre, iş sağlığı ve güvenliği, enerji, bilgi güvenliği, gıda güvenliği ve diğer tüm yönetim sistemi standartlarında farklı sektörlerden kuruluşların sistemlerini kurma, uygulama ve belgelendirme denetimine hazırlanma aşamalarında yer aldık; sahada gördüğümüz eksikleri ve işleyen çözümleri bugünkü hizmet yaklaşımımıza dönüştürdük. Danışmanlıkta dokümantasyonu sahadaki işleyişe uydurmayı, eğitimlerde uygulanabilir bilgiyi, tedarikçi, şube, franchise ve bayi denetimlerinde ise açık kriterleri ve izlenebilir kayıtları esas alırız. Eğitim programlarımızı tamamlayan katılımcılara DVN Cert eğitim sertifikası düzenlenir.";

export const SAYFA_ICERIK: Record<string, SayfaIcerikTanim> = {
  "/hakkimizda": {
    ad: "Hakkımızda",
    alanlar: [
      { anahtar: "giris-etiket", etiket: "Giriş — üst etiket", tip: "input", varsayilan: "BİZ KİMİZ" },
      { anahtar: "giris-baslik", etiket: "Giriş — başlık", tip: "input", varsayilan: "2011'den bu yana danışmanlık, eğitim ve belgelendirme süreçlerinde edinilen deneyim" },
      { anahtar: "giris-metin", etiket: "Giriş — paragraf", tip: "textarea-uzun", varsayilan: HAKKIMIZDA_GIRIS },
      { anahtar: "misyon", etiket: "Misyonumuz metni", tip: "textarea", varsayilan: "Kuruluşların yönetim sistemlerini uluslararası standartlara uygun biçimde kurmalarına, sahada çalışır hale getirmelerine ve sürdürmelerine destek olmak; danışmanlık, eğitim, belgelendirme ve denetim hizmetlerini açık kriterler ve izlenebilir kayıtlarla sunmak." },
      { anahtar: "vizyon", etiket: "Vizyonumuz metni", tip: "textarea", varsayilan: "Gündemdeki yeni standartları ve sektörel gereklilikleri hizmetlerimize katarak, yönetim sistemleri ve denetim alanında kuruluşların uzun soluklu çözüm ortağı olmak." },
      { anahtar: "degerler-baslik", etiket: "Değerler bölümü — başlık", tip: "input", varsayilan: "Çalışma kültürümüzü şekillendiren ilkeler" },
      { anahtar: "deger-1-baslik", etiket: "1. değer — başlık", tip: "input", varsayilan: "Tarafsızlık ve Etik" },
      { anahtar: "deger-1-metin", etiket: "1. değer — açıklama", tip: "textarea", varsayilan: "Danışmanlıkta, denetimde ve eğitimde aynı açık kriterleri uygularız. Bulguları olduğu gibi raporlar, kararlarımızı ticari baskılardan bağımsız tutarız." },
      { anahtar: "deger-2-baslik", etiket: "2. değer — başlık", tip: "input", varsayilan: "Şeffaflık" },
      { anahtar: "deger-2-metin", etiket: "2. değer — açıklama", tip: "textarea", varsayilan: "Süreçlerimizin her adımı izlenebilir ve açıktır. Müşterilerimiz denetim sürecinin tamamını net biçimde takip edebilir." },
      { anahtar: "deger-3-baslik", etiket: "3. değer — başlık", tip: "input", varsayilan: "Uzmanlık" },
      { anahtar: "deger-3-metin", etiket: "3. değer — açıklama", tip: "textarea", varsayilan: "2011'den bu yana danışmanlık, eğitim ve belgelendirme süreçlerinde edindiğimiz deneyimi, sektör bilgisi yüksek uzman ve denetçi kadromuzla her projeye taşırız." },
      { anahtar: "deger-4-baslik", etiket: "4. değer — başlık", tip: "input", varsayilan: "Gizlilik" },
      { anahtar: "deger-4-metin", etiket: "4. değer — açıklama", tip: "textarea", varsayilan: "Danışmanlık ve denetim süreçlerinde edindiğimiz tüm bilgileri gizlilik ilkeleri ve yasal yükümlülüklere uygun olarak korur, üçüncü taraflarla paylaşmayız." },
      { anahtar: "deger-5-baslik", etiket: "5. değer — başlık", tip: "input", varsayilan: "Sürekli İyileştirme" },
      { anahtar: "deger-5-metin", etiket: "5. değer — açıklama", tip: "textarea", varsayilan: "Kendi süreçlerimizi de denetlediğimiz kuruluşlar gibi sürekli geliştirir, hizmet kalitemizi her gün bir adım ileriye taşırız." },
      { anahtar: "deger-6-baslik", etiket: "6. değer — başlık", tip: "input", varsayilan: "Güvenilirlik" },
      { anahtar: "deger-6-metin", etiket: "6. değer — açıklama", tip: "textarea", varsayilan: "Söz verdiğimiz kapsamı ve takvimi yazılı olarak netleştirir, süreci kayıtlarla izlenebilir biçimde yürütürüz. Kuruluşların müşterileri ve paydaşları nezdindeki güvenilirliğini güçlendiririz." },
      { anahtar: "cta-baslik", etiket: "Alt CTA — başlık", tip: "input", varsayilan: "Danışmanlık, eğitim ve belgelendirme ihtiyacınızı konuşalım" },
      { anahtar: "cta-metin", etiket: "Alt CTA — alt metin", tip: "input", varsayilan: "Uzman ekibimiz kuruluşunuza en uygun çözümü birlikte planlamak için hazır." },
    ],
  },
  "/politika-ve-beyanlar": {
    ad: "Politika ve Beyanlar",
    alanlar: [
      { anahtar: "pol-1-baslik", etiket: "1. politika — başlık", tip: "input", varsayilan: "Tarafsızlık ve Bağımsızlık Beyanı" },
      { anahtar: "pol-1-metin", etiket: "1. politika — metin", tip: "textarea", varsayilan: "Belgelendirme faaliyetlerimizi; bağımsızlık, tarafsızlık, gizlilik ve dürüstlük esaslarına dayanarak, ilgili tüm taraflara eşit mesafede durarak ve kararlarımızı etkileyebilecek her türlü siyasi, ticari ve mali baskıdan bağımsız olarak yürütürüz. Belgelendirdiğimiz kuruluşlara danışmanlık vermez ve hiçbir kuruluşa iç tetkik önermez veya sağlamayız; şirket ortaklarımızın ortak olduğu ya da ticari ilişkisi bulunduğu kuruluşların belgelendirmesini yapmayız. Potansiyel çıkar çatışmalarını analiz eder; son iki yılda ilgili kuruluşla ticari ilişkisi veya danışmanlığı bulunan personeli, üst yönetim dahil, o belgelendirme sürecinde görevlendirmeyiz. Tüm belgelendirme faaliyetlerimiz Tarafsızlığı Koruma Komitesi'nin denetimine açıktır; belgelendirme kararları denetimi yapanlardan farklı, bağımsız kişilerce alınır ve ücret ödenmesi belgelendirmeye hak kazanıldığı anlamına gelmez." },
      { anahtar: "pol-2-baslik", etiket: "2. politika — başlık", tip: "input", varsayilan: "Kalite Politikası" },
      { anahtar: "pol-2-metin", etiket: "2. politika — metin", tip: "textarea", varsayilan: "Müşteri memnuniyetinden ödün vermeden; hızlı, dürüst ve etik ilkelere bağlı biçimde, uygun maliyetlerle kuruluşlara katma değer sağlayan denetimler yapmayı ilke ediniriz. Denetçi ve teknik uzmanlarımızı ISO/IEC 17021-1, 17021-2, 17021-3, 17021-10, ISO 19011 ve ISO 50003 standartlarının öngördüğü eğitim, deneyim ve yeterlilik seviyelerine göre atar; personelimizi sürekli eğitimlerle geliştiririz. Sektördeki gelişmeleri ve belgelendirme kapsamımızdaki yasal ve mevzuat şartlarını takip ederek faaliyetlerimizi güncel bilgilerle yürütür ve sürekli iyileştiririz." },
      { anahtar: "pol-3-baslik", etiket: "3. politika — başlık", tip: "input", varsayilan: "Gizlilik Politikası" },
      { anahtar: "pol-3-metin", etiket: "3. politika — metin", tip: "textarea", varsayilan: "Denetim ve belgelendirme sürecinde edindiğimiz tüm bilgileri gizli tutar; yasal zorunluluklar dışında üçüncü taraflarla paylaşmayız. Bilgi güvenliği önlemlerimizi yürürlükteki mevzuata uygun olarak uygularız." },
      { anahtar: "pol-4-baslik", etiket: "4. politika — başlık", tip: "input", varsayilan: "Şikayet ve İtirazların Değerlendirilmesi" },
      { anahtar: "pol-4-metin", etiket: "4. politika — metin", tip: "textarea", varsayilan: "Belgelendirme kararlarımıza yönelik itirazlar ve hizmetlerimize ilişkin şikayetler; tarafsız, adil ve gizlilik esasına dayalı bir süreçle ele alınır. Her başvuru kayıt altına alınır ve sonucu başvurana bildirilir." },
      { anahtar: "pol-5-baslik", etiket: "5. politika — başlık", tip: "input", varsayilan: "Ayrım Gözetmeme" },
      { anahtar: "pol-5-metin", etiket: "5. politika — metin", tip: "textarea", varsayilan: "Belgelendirme hizmetlerimize erişim; başvuran kuruluşun büyüklüğü, üyeliği veya halihazırda belgelendirilmiş kuruluş sayısı gibi koşullara bağlı tutulmadan, eşit ve ayrımcılık yapılmaksızın sağlanır." },
      { anahtar: "pol-6-baslik", etiket: "6. politika — başlık", tip: "input", varsayilan: "Belge Kullanımı ve Marka" },
      { anahtar: "pol-6-metin", etiket: "6. politika — metin", tip: "textarea", varsayilan: "Belgelendirilen kuruluşların sertifika ve marka/logolarımızı yalnızca kapsam dahilinde ve yanıltıcı olmayacak biçimde kullanmasını bekleriz. Hatalı kullanım durumunda gerekli düzeltici işlemler uygulanır." },
    ],
  },
  ...isoSayfaTanimlari,
  ...hizmetSayfaTanimlari,
  // NOT: Eğitim kartları ve detay sayfaları artık lib/egitimler.ts'ten beslenir.
  // Burada yalnızca hub giriş metinleri düzenlenebilir. Tüm eğitimler GENEL
  // KATILIMA AÇIKTIR; kurum bazlı eğitim metni eklenmemelidir.
  "/egitimler": {
    ad: "Eğitimler",
    alanlar: [
      { anahtar: "giris-etiket", etiket: "Giriş — üst etiket", tip: "input", varsayilan: "ISO YÖNETİM SİSTEMLERİ EĞİTİM PROGRAMLARI" },
      { anahtar: "giris-baslik", etiket: "Giriş — başlık", tip: "input", varsayilan: "Yönetim sistemi bilgi seviyenizi artırın" },
      {
        anahtar: "giris-metin",
        etiket: "Giriş — paragraf",
        tip: "textarea-uzun",
        varsayilan:
          "DVN Cert olarak, uluslararası belgelendirme deneyimimizden edindiğimiz bilgi birikimini profesyonel eğitim programlarımızla paylaşıyoruz. Tüm eğitimlerimiz çevrim içi veya yüz yüze düzenlenir ve genel katılıma açıktır; bireysel olarak kayıt olabilirsiniz.",
      },
    ],
  },
  "/kariyer": {
    ad: "Kariyer",
    kapak: true,
    alanlar: [
      { anahtar: "kapak-etiket", etiket: "Kapak görseli üstündeki etiket", tip: "input", varsayilan: "Ekibimize katılın" },

      { anahtar: "neden-etiket", etiket: "Neden DVN Cert — üst etiket", tip: "input", varsayilan: "NEDEN DVN CERT?" },
      { anahtar: "neden-baslik", etiket: "Neden DVN Cert — başlık", tip: "input", varsayilan: "Kariyerinizi güçlü temeller üzerine kurun" },
      {
        anahtar: "neden-kartlari",
        etiket: "Neden DVN Cert — kartlar ('## Başlık' formatı)",
        tip: "textarea-uzun",
        varsayilan:
          "## Uzmanlaşma\nISO yönetim sistemleri ve denetim alanında derinleşin, sektörün en güncel uygulamalarıyla çalışın.\n\n## Sürekli Gelişim\nDüzenli eğitim ve yeterlilik programlarıyla yetkinliklerinizi sürekli geliştirin.\n\n## Bağımsız Kültür\nTarafsızlık ve dürüstlüğün esas olduğu, etik değerlere bağlı bir çalışma ortamı.",
        yardim: "Her kart için: '## Başlık' satırı, ardından açıklama. Kartları boş satırla ayırın. İkonlar sırayla otomatik atanır.",
      },

      { anahtar: "basvuru-etiket", etiket: "Başvuru bölümü — üst etiket", tip: "input", varsayilan: "BAŞVURU" },
      { anahtar: "basvuru-baslik", etiket: "Başvuru bölümü — başlık", tip: "input", varsayilan: "Size uygun başvuru yolunu seçin" },

      { anahtar: "denetci-etiket", etiket: "Denetçi kartı — üst etiket", tip: "input", varsayilan: "DENETİM KADROSU" },
      { anahtar: "denetci-baslik", etiket: "Denetçi kartı — başlık", tip: "input", varsayilan: "Denetçi ve Teknik Uzman" },
      {
        anahtar: "denetci-aciklama",
        etiket: "Denetçi kartı — açıklama",
        tip: "textarea",
        varsayilan:
          "Saha denetimlerinde ve teknik değerlendirmelerde görev alacak denetçi ve teknik uzmanları aramaktayız. Başvurular online sistemimiz (DBYS) üzerinden alınır.",
      },
      {
        anahtar: "denetci-nitelikler",
        etiket: "Denetçi kartı — aranan nitelikler (her satır 1 madde)",
        tip: "textarea-uzun",
        varsayilan:
          "İlgili mühendislik veya teknik alanlarda sektör deneyimi\nISO 9001, 14001, 45001 veya 50001 standartlarına hâkimiyet\nBaş denetçi / denetçi eğitimi tercih sebebidir\nDenetimler için seyahat edebilme esnekliği",
        yardim: "Her satır = 1 madde.",
      },
      {
        anahtar: "denetci-dbys-url",
        etiket: "Denetçi 'Başvur' butonu — DBYS başvuru linki",
        tip: "input",
        varsayilan: siteConfig.kariyer.denetciBasvuruUrl,
        yardim: "DBYS başvuru sayfasının tam adresi (https://...). Boş bırakılırsa buton info@dvncert.com'a e-posta açar.",
      },
      { anahtar: "denetci-buton", etiket: "Denetçi kartı — buton metni", tip: "input", varsayilan: "Başvur" },
      {
        anahtar: "denetci-not",
        etiket: "Denetçi kartı — buton altı not",
        tip: "textarea",
        varsayilan: "Bilgileriniz atamanız gerçekleşmediği sürece kullanılmaz ve ilgili taraflarla paylaşılmaz.",
        yardim: "Buton altında küçük puntoyla görünür. Boş bırakılırsa hiç gösterilmez.",
      },

      { anahtar: "idari-etiket", etiket: "İdari kart — üst etiket", tip: "input", varsayilan: "İDARİ VE OFİS" },
      { anahtar: "idari-baslik", etiket: "İdari kart — başlık", tip: "input", varsayilan: "İdari ve Ofis Pozisyonları" },
      {
        anahtar: "idari-aciklama",
        etiket: "İdari kart — açıklama",
        tip: "textarea",
        varsayilan:
          "Belgelendirme süreçlerinin işleyişinde görev alacak takım arkadaşları arıyoruz. Aşağıdaki pozisyonlar için başvuru formunu doldurabilirsiniz.",
      },
      {
        anahtar: "idari-pozisyonlar",
        etiket: "İdari pozisyon listesi (her satır 1 pozisyon)",
        tip: "textarea-uzun",
        varsayilan: siteConfig.kariyer.idariPozisyonlar.join("\n"),
        yardim: "Her satır = 1 pozisyon. Bu liste hem kartta hem başvuru formundaki açılır menüde görünür.",
      },

      { anahtar: "form-baslik", etiket: "Başvuru formu — başlık", tip: "input", varsayilan: "İdari pozisyon başvurusu" },
      {
        anahtar: "form-aciklama",
        etiket: "Başvuru formu — açıklama",
        tip: "textarea",
        varsayilan: "Denetçi ve teknik uzman başvuruları için lütfen yukarıdaki denetim kadrosu bölümünü kullanın.",
      },
    ],
  },
};

// ---------- Erişim katmanı ----------

const sayfaIcerikleri = onbellekli<Record<string, Record<string, string>>>("sayfaIcerikleri", ["sayfa-icerik"], async () => {
  const rows = await db.select({ yol: sayfaBloklari.yol, anahtar: sayfaBloklari.anahtar, deger: sayfaBloklari.deger }).from(sayfaBloklari);
  const sonuc: Record<string, Record<string, string>> = {};
  for (const r of rows) (sonuc[r.yol] ??= {})[r.anahtar] = r.deger;
  return sonuc;
}, () => ({}));

/** Admin kaydedince updateTag('sayfa-icerik') ile temizlenir. */
export async function sayfaIcerigiGetir(yol: string): Promise<Record<string, string>> {
  return (await sayfaIcerikleri())[yol] ?? {};
}

/** Verilen sayfa + alan için: önce DB'deki override, yoksa kod'daki varsayılan. */
export function alanDegeri(icerik: Record<string, string>, yol: string, anahtar: string): string {
  const dbDeger = icerik[anahtar];
  if (dbDeger && dbDeger.trim()) return dbDeger;
  const alan = SAYFA_ICERIK[yol]?.alanlar.find((a) => a.anahtar === anahtar);
  return alan?.varsayilan ?? "";
}

// ---------- ISO sayfaları için DB-aware getirme ----------

/** "## Başlık\nMetin..." formatından IsoKart[] dizisi üretir. */
function kartlariCozumle(metin: string): IsoKart[] {
  if (!metin.trim()) return [];
  const bloklar = metin.split(/\n\s*\n/).filter((b) => b.trim());
  return bloklar.map((b) => {
    const satirlar = b.split("\n");
    const baslikSatiri = satirlar[0] ?? "";
    const baslik = baslikSatiri.replace(/^##\s*/, "").trim();
    const metinKismi = satirlar.slice(1).join("\n").trim();
    return { baslik, metin: metinKismi };
  });
}

/** Çok satırlı metni satır-bazlı maddelere çevirir; boşları atar. */
function maddeleriCozumle(metin: string): string[] {
  return metin
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Süreç kartları formatından SurecAdimi[] üretir (kartlariCozumle ile aynı format). */
function surecCozumle(metin: string): SurecAdimi[] {
  return kartlariCozumle(metin).map((k) => ({ baslik: k.baslik, aciklama: k.metin }));
}

/**
 * Bir hizmet sayfasının (/hizmetler/[slug]) statik + DB override içeriklerinin
 * birleşmiş halini döner. lib/hizmetler.ts'teki Hizmet shape'inde, sadece
 * düzenlenebilir alanlar override edilmiş olur.
 */
export async function hizmetIcerikGetirDB(slug: string): Promise<Hizmet | undefined> {
  const def = hizmetGetir(slug);
  if (!def) return undefined;
  const yol = `/hizmetler/${slug}`;
  // Yalnızca admin'de tanımlı sayfalar için override uygula
  if (!SAYFA_ICERIK[yol]) return def;

  const icerik = await sayfaIcerigiGetir(yol);
  const al = (k: string) => alanDegeri(icerik, yol, k);

  const sonuc: Hizmet = {
    ...def,
    kisaAciklama: al("kisa-aciklama"),
    giris: al("giris"),
    faydalar: maddeleriCozumle(al("faydalar")),
    surec: surecCozumle(al("surec-kartlari")),
  };
  if (def.sss) {
    sonuc.sss = kartlariCozumle(al("sss")).map((k) => ({ soru: k.baslik, cevap: k.metin }));
  }
  return sonuc;
}

/** Eğitimler sayfasındaki kart başlığından ikon anahtarına çevrim. */
export function egitimIkonu(baslik: string): string {
  const b = baslik.toLowerCase();
  if (b.includes("9001")) return "kalite";
  if (b.includes("14001")) return "cevre";
  if (b.includes("45001")) return "isg";
  if (b.includes("50001")) return "enerji";
  return "egitim";
}

/**
 * Bir ISO sayfasının statik + DB override içeriklerinin birleşmiş halini döner.
 * IsoStandartSayfasi bileşeni bunu kullanır.
 */
export async function isoIcerikGetirDB(slug: string): Promise<IsoIcerik | undefined> {
  const def = isoIcerikler[slug];
  if (!def) return undefined;
  const yol = `/hizmetler/${slug}`;
  const icerik = await sayfaIcerigiGetir(yol);
  const al = (k: string) => alanDegeri(icerik, yol, k);

  const nedirHam = al("nedir");
  const kartlarHam = al("bolum2-kartlar");
  const icHam = al("ic-faydalar");
  const pazarHam = al("pazar-faydalar");

  return {
    ...def,
    nedirParagraflar: nedirHam
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
    bolum2Baslik: al("bolum2-baslik"),
    bolum2Giris: al("bolum2-giris"),
    bolum2Kartlar: kartlariCozumle(kartlarHam),
    faydalarGiris: al("faydalar-giris"),
    icFaydalar: maddeleriCozumle(icHam),
    pazarFaydalar: maddeleriCozumle(pazarHam),
    faydalarKapanis: al("faydalar-kapanis"),
  };
}

// ---------- Kariyer sayfası için DB-aware getirme ----------

export type KariyerIcerik = {
  kapakEtiket: string;
  nedenEtiket: string;
  nedenBaslik: string;
  nedenKartlari: IsoKart[];
  basvuruEtiket: string;
  basvuruBaslik: string;
  denetciEtiket: string;
  denetciBaslik: string;
  denetciAciklama: string;
  denetciNitelikler: string[];
  denetciDbysUrl: string;
  denetciButon: string;
  denetciNot: string;
  idariEtiket: string;
  idariBaslik: string;
  idariAciklama: string;
  idariPozisyonlar: string[];
  formBaslik: string;
  formAciklama: string;
};

/** /kariyer sayfasının statik + DB override içeriklerinin birleşmiş hali. */
export async function kariyerIcerikGetirDB(): Promise<KariyerIcerik> {
  const yol = "/kariyer";
  const icerik = await sayfaIcerigiGetir(yol);
  const al = (k: string) => alanDegeri(icerik, yol, k);

  return {
    kapakEtiket: al("kapak-etiket"),
    nedenEtiket: al("neden-etiket"),
    nedenBaslik: al("neden-baslik"),
    nedenKartlari: kartlariCozumle(al("neden-kartlari")),
    basvuruEtiket: al("basvuru-etiket"),
    basvuruBaslik: al("basvuru-baslik"),
    denetciEtiket: al("denetci-etiket"),
    denetciBaslik: al("denetci-baslik"),
    denetciAciklama: al("denetci-aciklama"),
    denetciNitelikler: maddeleriCozumle(al("denetci-nitelikler")),
    // URL alanı varsayılanı "" olabilir; alanDegeri boşsa varsayılana düşer → yine "".
    denetciDbysUrl: (icerik["denetci-dbys-url"] ?? siteConfig.kariyer.denetciBasvuruUrl).trim(),
    denetciButon: al("denetci-buton"),
    denetciNot: al("denetci-not"),
    idariEtiket: al("idari-etiket"),
    idariBaslik: al("idari-baslik"),
    idariAciklama: al("idari-aciklama"),
    idariPozisyonlar: maddeleriCozumle(al("idari-pozisyonlar")),
    formBaslik: al("form-baslik"),
    formAciklama: al("form-aciklama"),
  };
}

// ---------- Sayfa kapak görseli (admin'den yüklenir) ----------

const sayfaKapaklari = onbellekli<Record<string, string>>("sayfaKapaklari", ["sayfa-kapak"], async () => {
  const rows = await db
    .select({ yol: sayfaSeo.yol, guncellenme: sayfaSeo.guncellenme })
    .from(sayfaSeo)
    .where(isNotNull(sayfaSeo.kapakVeri));
  return Object.fromEntries(rows.map((r) => [r.yol, `/api/gorsel/sayfa-kapak/${encodeURIComponent(r.yol)}?v=${new Date(r.guncellenme).getTime()}`]));
}, () => ({}));

/**
 * Verilen sayfa için admin'den yüklenmiş kapak görselinin src'sini döner
 * (cache-buster query'li), yoksa null. Kaydedince updateTag('sayfa-kapak') ile temizlenir.
 */
export async function sayfaKapakGetir(yol: string): Promise<string | null> {
  return (await sayfaKapaklari())[yol] ?? null;
}

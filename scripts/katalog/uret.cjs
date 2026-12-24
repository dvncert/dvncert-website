/**
 * Dijital hizmet kataloğu (A4 PDF). Çalıştırma: node scripts/katalog/uret.cjs
 * Metinler sitedeki hizmet sayfalarıyla uyumlu tutulur; belgeyi kimin düzenlediği, akreditasyon,
 * süre ve fiyat yazılmaz. Çıktı: public/dokumanlar/dvn-cert-hizmet-katalogu.pdf
 */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process"), { pathToFileURL } = require("url");
const sharp = require("sharp"), QRCode = require("qrcode");
const KOK = path.join(__dirname, "../.."), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "katalog-"));
const CIKTI = path.join(KOK, "public/dokumanlar/dvn-cert-hizmet-katalogu.pdf");
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const SITE = "https://www.dvncert.com", h = (s) => `${SITE}/hizmetler/${s}`, basvuru = (t) => `${SITE}/basvuru${t ? `?tur=${t}` : ""}`;

const isler = [];
/** Fotoğrafı kullanılacağı boyuta küçültür (mm). */
const foto = (yol, en, boy, konum = "centre") => {
  const ad = `${yol.replace(/\W+/g, "-")}-${en}x${boy}.jpg`;
  isler.push(sharp(path.join(KOK, "public/gorseller", yol + ".webp")).resize(Math.round(en * 7.2), Math.round(boy * 7.2), { fit: "cover", position: konum }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(TMP, ad)));
  return `<img src="${ad}" style="width:${en}mm;height:${boy}mm" alt="">`;
};
const liste = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const satirlar = (l) => `<div class="satirlar">${l.map(([ad, acik, slug]) => `<a href="${h(slug)}"><b>${ad}</b><span>${acik}</span></a>`).join("")}</div>`;
const adimlar = (l) => `<ol class="adimlar">${l.map(([b, a]) => `<li><b>${b}</b><span>${a}</span></li>`).join("")}</ol>`;
let no = 1;
const sayfa = (bolum, ic, sinif = "") => `<section class="s ${sinif}">${ic}<footer><a href="${SITE}">www.dvncert.com</a><span>${bolum}</span><b>${++no}</b></footer></section>`;
const bas = (b, g) => `<h2>${b}</h2><p class="giris">${g}</p>`;
const cagri = (m, t, d) => `<div class="cagri"><p>${m}</p><a class="dugme" href="${basvuru(t)}">${d}</a></div>`;

(async () => {
  const qr = await QRCode.toString(basvuru(), { type: "svg", margin: 0, color: { dark: "#243A6E", light: "#ffffff" } });
  fs.copyFileSync(path.join(KOK, "public/logo.png"), path.join(TMP, "logo.png"));
  const icindekiler = [["ISO sistem belgelendirme", 3], ["ISO danışmanlığı ve sürüm geçişi", 5], ["CE işareti ve ürün belgelendirme", 6], ["Uluslararası belgeler", 8], ["İkinci taraf denetim", 9], ["Eğitimler", 10], ["Sektörünüze göre belgeler", 11], ["Başvuru ve iletişim", 12]];

  const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>DVN CERT Hizmet Kataloğu</title>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=block&subset=latin-ext" rel="stylesheet">
<style>
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}
:root{--l:#243A6E;--t:#EF7F1A;--m:#2B3448;--g:#5B6579;--c:#D9DEE8;--z:#F3F5F9}
body{font:400 10.5pt/1.5 Manrope,sans-serif;color:var(--m);-webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:inherit;text-decoration:none}img{display:block;object-fit:cover}
.s{width:210mm;height:297mm;position:relative;overflow:hidden;padding:20mm 18mm 0;page-break-after:always}
.s:last-child{page-break-after:auto}
footer{position:absolute;left:18mm;right:18mm;bottom:10mm;display:flex;gap:6mm;font-size:8.5pt;color:var(--g);border-top:.3mm solid var(--c);padding-top:3mm}
footer a{color:var(--l);font-weight:700}footer span{margin-left:auto}footer b{color:var(--l);min-width:6mm;text-align:right}
h2{font-size:27pt;line-height:1.15;font-weight:800;color:var(--l);letter-spacing:-.02em;max-width:150mm;text-wrap:balance}
h3{font-size:13.5pt;line-height:1.3;font-weight:800;color:var(--l);margin-bottom:2mm}
.giris{font-size:12pt;line-height:1.55;margin:5mm 0 8mm;max-width:160mm}
ul{list-style:none}li{position:relative}ul li{padding-left:5mm;margin-bottom:1.6mm}ul li:before{content:"";position:absolute;left:0;top:2.1mm;width:2mm;height:2mm;background:var(--t)}
.tam{margin:-20mm -18mm 11mm}
.iki{display:grid;grid-template-columns:1fr 1fr;gap:8mm 8mm}
.kart h3{margin:4mm 0 1.2mm}.kart h3 a{border-bottom:.4mm solid var(--t)}
.satirlar a{display:grid;grid-template-columns:56mm 1fr;gap:5mm;padding:2.75mm 0;border-top:.3mm solid var(--c)}.satirlar a:last-child{border-bottom:.3mm solid var(--c)}.satirlar b{color:var(--l)}
.adimlar{list-style:none;counter-reset:a;display:grid;grid-template-columns:repeat(4,1fr);gap:6mm}
.adimlar li{counter-increment:a;border-top:.9mm solid var(--t);padding-top:3mm;font-size:9.8pt;line-height:1.45}.adimlar li:before{content:counter(a);font-size:17pt;font-weight:800;color:var(--l);line-height:1;display:block;margin-bottom:2mm}.adimlar b{display:block;color:var(--l);font-size:10.8pt;margin-bottom:1mm;line-height:1.3}
.kutu{background:var(--l);color:#fff;padding:7mm 8mm}.kutu h3{color:#fff}.kutu a{border-bottom:.3mm solid #fff}
.acik{background:var(--z);padding:7mm 8mm}
.cagri{position:absolute;left:18mm;right:18mm;bottom:24mm;display:flex;align-items:center;justify-content:space-between;gap:8mm;background:var(--z);padding:5mm 6mm}.cagri p{font-weight:600;color:var(--l)}
.dugme{background:var(--t);color:#1B2A50;font-weight:800;padding:3mm 6mm;white-space:nowrap}
table{border-collapse:collapse;width:100%;font-size:10pt;line-height:1.4}th{text-align:left;background:var(--l);color:#fff;padding:3mm 3.5mm;font-weight:700}td{padding:3.1mm 3.5mm;border-bottom:.3mm solid var(--c);vertical-align:top}td:first-child{font-weight:700;color:var(--l);width:40mm}
/* Kapak */
.kapak{padding:0}.kapak .ust{padding:20mm 18mm 0}.kapak h1{font-size:50pt;line-height:1.04;font-weight:800;color:var(--l);letter-spacing:-.03em;margin:27mm 0 7mm}.kapak p{font-size:14pt;line-height:1.5;max-width:140mm}
.kapak .foto{position:absolute;left:0;bottom:22mm}.kapak .serit{position:absolute;left:0;right:0;bottom:0;height:22mm;background:var(--l);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 18mm;font-weight:600}.kapak .foto:after{content:"";position:absolute;left:18mm;top:-1.5mm;width:42mm;height:3mm;background:var(--t)}
.rakam{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm;margin:0 0 9mm}.rakam b{display:block;font-size:25pt;line-height:1.1;font-weight:800;color:var(--l)}.rakam span{color:var(--g)}
.ic a{display:flex;justify-content:space-between;padding:2.4mm 0;border-bottom:.3mm solid var(--c);font-weight:600;color:var(--l)}.ic a b{color:var(--t);filter:brightness(.72)}
</style></head><body>

<section class="s kapak"><div class="ust"><img src="logo.png" style="width:52mm;height:auto" alt="DVN CERT">
<h1>Hizmet Kataloğu</h1><p>ISO sistem belgelendirme, CE işareti ve ürün belgelendirme, danışmanlık, denetim ve eğitim hizmetleri</p></div>
<div class="foto">${foto("hizmetler/ce-belgesi-danismanligi", 210, 128)}</div>
<div class="serit"><a href="${SITE}">www.dvncert.com</a><a href="mailto:info@dvncert.com">info@dvncert.com</a><a href="tel:+905300448037">+90 530 044 80 37</a></div></section>

${sayfa("Kuruluşumuz", `<div class="tam">${foto("hizmetler/danismanlik", 210, 74)}</div>
${bas("Sahaya dayalı belgelendirme ve danışmanlık", "DVN CERT, 2011 yılından bu yana danışmanlık, eğitim ve belgelendirme alanında edinilen deneyimle kuruluşların yönetim sistemlerini kurmasına, ürünlerini mevzuata uygun hale getirmesine ve tedarik zincirini denetlemesine destek verir.")}
<div class="rakam"><div><b>300+</b><span>müşteri</span></div><div><b>2.000+</b><span>denetim</span></div><div><b>20+</b><span>sektörde deneyim</span></div><div><b>10+</b><span>yıllık denetim deneyimi</span></div></div>
<div class="iki"><div><h3>Çalışma yaklaşımımız</h3>${liste(["Standart, kuruluşunuzun gerçek iş akışına uyarlanır.", "Gereksiz doküman yerine sahada kullanılan, sade bir kayıt düzeni kurulur.", "Birden fazla standart tek bir entegre sistemde yürütülür.", "Bilgileriniz gizlilik ilkesiyle korunur."])}</div>
<div class="ic"><h3>İçindekiler</h3>${icindekiler.map(([a, n]) => `<a href="#s${n}">${a}<b>${n}</b></a>`).join("")}</div></div>`)}

${sayfa("ISO sistem belgelendirme", `<i id="s3"></i>${bas("ISO sistem belgelendirme", "ISO yönetim sistemi belgesi, kuruluşunuzun kalite, çevre, iş güvenliği veya enerji konularını uluslararası bir standarda göre yönettiğini gösterir. Müşteri onaylarında, ihalelerde ve ihracatta en sık istenen belgeler bunlardır.")}
<div class="iki">${[
    ["iso-9001", "ISO 9001 Kalite", "Süreçleri tanımlar, hataları erken yakalar ve müşteri memnuniyetini ölçülebilir hale getirir. Her sektöre ve ölçeğe uygulanır."],
    ["iso-14001", "ISO 14001 Çevre", "Atık, emisyon ve kaynak kullanımı gibi çevresel etkileri ve yasal yükümlülükleri sistemli biçimde yönetir."],
    ["iso-45001", "ISO 45001 İş Sağlığı ve Güvenliği", "İş kazalarını ve meslek hastalıklarını önlemek için riskleri belirler, çalışanların katılımını sağlar."],
    ["iso-50001", "ISO 50001 Enerji", "Enerji tüketimini izler, performansı iyileştirir ve enerji maliyetlerinin kontrolüne yardımcı olur."],
  ].map(([s, b, a]) => `<div class="kart">${foto("hizmetler/" + s, 83, 47)}<h3><a href="${h(s)}">${b}</a></h3><p>${a}</p></div>`).join("")}</div>
${cagri("Bu standartlar tek bir entegre sistemde birlikte ele alınabilir.", "sistem", "ISO için başvuru")}`)}

${sayfa("ISO sistem belgelendirme", `${bas("Sektöre ve konuya özel ISO standartları", "Bilgi güvenliğinden gıdaya, iş sürekliliğinden karbon ayak izine kadar faaliyetinize uygun standardı birlikte belirleriz.")}
${satirlar([
    ["ISO 27001", "Bilgi güvenliği yönetim sistemi", "iso-27001"], ["ISO 27701", "Kişisel verilerin yönetimi", "iso-27701"], ["ISO 27017 ve ISO 27018", "Bulut hizmetlerinde bilgi güvenliği ve kişisel veri kontrolleri", "iso-27017"],
    ["ISO 20000-1", "Bilişim hizmetlerinin yönetimi", "iso-20000-1"], ["ISO 42001", "Yapay zekâ yönetim sistemi", "iso-42001"], ["ISO 22000", "Gıda zincirindeki kuruluşlar için gıda güvenliği", "iso-22000"], ["ISO 13485", "Tıbbi cihaz kalite yönetim sistemi", "iso-13485"],
    ["ISO 22301", "Deprem, siber saldırı ve tedarik kesintisine karşı iş sürekliliği", "iso-22301"], ["ISO 37001", "Rüşvetle mücadele yönetim sistemi", "iso-37001"], ["ISO 37301", "Yasal ve etik yükümlülükler için uyum yönetimi", "iso-37301"], ["ISO 10002", "Müşteri şikâyetlerinin yönetimi", "iso-10002"],
    ["ISO 14064-1", "Kurumsal karbon ayak izi doğrulama", "iso-14064-1-kurumsal-karbon-ayak-izi"], ["ISO 14067", "Ürün karbon ayak izi doğrulama", "iso-14067-urun-karbon-ayak-izi"], ["ISO 14046", "Su ayak izi doğrulama", "iso-14046-su-ayak-izi"],
  ])}
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin-top:9mm">${foto("hizmetler/iso-22000", 54, 36)}${foto("hizmetler/iso-27001-danismanligi", 54, 36)}${foto("hizmetler/iso-13485-danismanligi", 54, 36)}</div>`)}

${sayfa("ISO danışmanlığı", `<i id="s5"></i>${bas("ISO danışmanlığı ve sürüm geçişi", "Sistemi ilk kez kuracak kuruluşlara baştan sona, belgesi olan kuruluşlara ise yenileme ve sürüm geçişinde destek veririz.")}
${adimlar([["Ön değerlendirme", "Mevcut işleyişiniz standartla karşılaştırılır, eksikler ve iş planı çıkarılır."], ["Sistem kurulumu", "Süreçler, sorumluluklar ve kayıt düzeni kuruluşunuza göre oluşturulur."], ["Uygulama ve eğitim", "Sistem sahada çalıştırılır, ekiplere eğitim verilir."], ["Denetime hazırlık", "İç tetkik ve yönetimin gözden geçirmesi yapılır, bulgular kapatılır."]])}
<div class="kutu" style="margin:10mm 0"><h3>ISO 9001 belgeniz varsa: 2026 sürümüne geçiş</h3><p>ISO 9001:2026, 16 Eylül 2026'da yayımlandı. ISO 9001:2015 belgesi olan kuruluşların geçişi <b>30&nbsp;Eylül&nbsp;2029</b>'a kadar tamamlaması gerekir. Sistemin baştan kurulması gerekmez; çalışma değişen maddelere ve bunların kayıtlarına odaklanır. <a href="${h("iso-9001-2026-gecis-danismanligi")}">Geçiş danışmanlığı</a></p></div>
<h3>Diğer danışmanlık alanları</h3>
${satirlar([["IATF 16949", "Otomotiv tedarik zinciri için kalite yönetimi ve core tools uygulamaları", "iatf-16949-danismanligi"], ["AS9100", "Havacılık, uzay ve savunma tedarikçileri için kalite yönetimi", "as9100-danismanligi"], ["Karbon ayak izi", "ISO 14064-1 ve ISO 14067'ye göre hesaplama ve raporlama", "karbon-ayak-izi-danismanligi"], ["SKDM (CBAM)", "AB'ye ihracatta gömülü emisyonların hesaplanması", "skdm-cbam-danismanligi"], ["TSRS", "Sürdürülebilirlik raporlaması ve güvence denetimine hazırlık", "tsrs-surdurulebilirlik-raporlama-danismanligi"]])}
${cagri("Hangi standardın uygun olduğundan emin değilseniz formda belirtin.", "danismanlik", "Danışmanlık başvurusu")}`)}

${sayfa("CE işareti", `<i id="s6"></i><div class="tam">${foto("hizmetler/makine-ce-belgesi", 210, 70)}</div>
${bas("CE işareti", "CE işareti, ürünün ilgili mevzuatın güvenlik, sağlık ve çevre şartlarını karşıladığını gösterir. Kapsama giren bir ürün, CE işareti olmadan Avrupa Birliği ve Türkiye pazarına sunulamaz.")}
${adimlar([["Mevzuatın belirlenmesi", "Ürünün hangi yönetmeliklere ve standartlara girdiği netleştirilir."], ["Risk değerlendirmesi", "Tehlikeler belirlenir, gerekli testler planlanır."], ["Teknik dosya", "Çizimler, hesaplar, test sonuçları ve kılavuz bir araya getirilir."], ["Beyan ve işaretleme", "AB uygunluk beyanı hazırlanır, CE işareti kurallara uygun iliştirilir."]])}
<p style="margin:7mm 0">Bazı ürün gruplarında onaylanmış kuruluş değerlendirmesi gerekir. Bu durumda başvuru dosyanızı hazırlar, değerlendirme boyunca destek veririz.</p>
<div class="kutu"><h3>Makine üreticileri için: 20 Ocak 2027</h3><p>Makine Emniyeti Yönetmeliği'nin (2023/1230/AB) temel hükümleri 20 Ocak 2027'de yürürlüğe girer. Bu tarihten sonra piyasaya arz edilen makinelerin teknik dosyası ve uygunluk beyanı yeni yönetmeliğe göre hazırlanır. <a href="${h("makine-ce-belgesi")}">Ayrıntılı bilgi</a></p></div>`)}

${sayfa("Ürün belgelendirme", `${bas("Ürün gruplarına göre CE, UKCA ve EAC", "Bir ürün aynı anda birden fazla yönetmeliğe girebilir. Örneğin elektrikli bir makinede makine ve EMC şartları birlikte değerlendirilir.")}
${satirlar([
    ["Makine", "Makineler, emniyet aksamları ve kısmen tamamlanmış makineler", "makine-ce-belgesi"], ["Alçak gerilim (LVD)", "50-1000 V AC ve 75-1500 V DC ile çalışan elektrikli ürünler", "alcak-gerilim-lvd-ce-belgesi"], ["EMC", "Elektrikli ve elektronik ürünlerde elektromanyetik uyumluluk", "emc-ce-belgesi"], ["Telsiz ekipmanları (RED)", "Wi-Fi, Bluetooth ve GSM içeren ürünler", "radyo-ekipmanlari-red-ce-belgesi"], ["Kişisel koruyucu donanım", "Eldiven, baret, maske, iş ayakkabısı, emniyet kemeri", "kkd-ce-belgesi"], ["Basınçlı ekipman (PED)", "0,5 bar üzerinde çalışan kap, boru ve aksesuarlar", "basincli-ekipman-ce-belgesi"], ["Gaz yakan cihazlar", "Ocak, kombi, şofben, ısıtıcı ve brülörler", "gaz-yakan-cihaz-ce-belgesi"], ["Tıbbi cihaz (MDR)", "Sınıflandırma ve teknik dokümantasyon", "tibbi-cihaz-ce-belgesi"], ["Yapı malzemeleri (CPR)", "Performans beyanı ve fabrika üretim kontrolü", "yapi-malzemeleri-ce-belgesi"], ["Asansör", "Asansörler ve asansör güvenlik aksamları", "asansor-ce-belgesi"], ["ATEX", "Patlayıcı ortamda kullanılan ekipmanlar", "atex-ce-belgesi"], ["Oyuncak", "14 yaşından küçük çocuklara yönelik oyuncaklar", "oyuncak-ce-belgesi"],
  ])}
<div class="iki" style="margin-top:8mm"><div><h3><a href="${h("ukca-isareti-danismanligi")}">UKCA: Birleşik Krallık</a></h3><p>CE işaretinin yeterli olup olmadığı belirlenir, gerekiyorsa UKCA dosyası hazırlanır.</p></div><div><h3><a href="${h("eac-belgesi-danismanligi")}">EAC: Avrasya Ekonomik Birliği</a></h3><p>Rusya, Kazakistan, Belarus, Ermenistan ve Kırgızistan'a ihracat için hazırlık yapılır.</p></div></div>
${cagri("Ürününüzün teknik özelliklerini formda paylaşın, kapsamı belirleyelim.", "urun", "CE için başvuru")}`)}

${sayfa("Uluslararası belgeler", `<i id="s8"></i>${bas("Uluslararası belgeler", "Yurt dışındaki alıcılar ve zincir mağazalar, ISO ve CE dışında sektöre özel belgeler isteyebilir. Alıcınızın talebine uygun belgenin seçilmesine ve denetime hazırlanmanıza destek veririz.")}
<div class="iki">${[
    ["brcgs-danismanligi", "Gıda ve tarım", [["BRCGS Food Safety", "brcgs-danismanligi"], ["IFS Food", "ifs-food-danismanligi"], ["GLOBALG.A.P.", "globalgap-danismanligi"], ["Helal", "helal-belgesi-danismanligi"]]],
    ["ocs-danismanligi", "Tekstil", [["GOTS ve OCS: organik lif", "gots-danismanligi"], ["GRS ve RCS: geri dönüştürülmüş içerik", "grs-rcs-danismanligi"], ["OEKO-TEX: zararlı madde kontrolü", "oeko-tex-danismanligi"]]],
    ["bsci-danismanligi", "Sosyal uygunluk", [["SMETA (Sedex) denetimine hazırlık", "smeta-sedex-danismanligi"], ["amfori BSCI denetimine hazırlık", "bsci-danismanligi"]]],
    ["fsc-belgesi-danismanligi", "Orman ürünleri", [["FSC gözetim zinciri: kâğıt, ambalaj, matbaa, mobilya ve ahşap", "fsc-belgesi-danismanligi"]]],
  ].map(([f, b, l]) => `<div class="kart">${foto("hizmetler/" + f, 83, 47)}<h3>${b}</h3>${liste(l.map(([a, s]) => `<a href="${h(s)}">${a}</a>`))}</div>`).join("")}</div>`)}

${sayfa("İkinci taraf denetim", `<i id="s9"></i><div class="tam">${foto("hizmetler/tedarikci-denetimi", 210, 84, "top")}</div>
${bas("İkinci taraf denetim", "Tedarikçilerinizi, şubelerinizi ve bayilerinizi sizin adınıza, sizin kriterlerinize göre yerinde denetleriz. Denetim sonunda sertifika değil, puanlanmış bir rapor sunulur.")}
${satirlar([["Tedarikçi denetimi", "Tedarikçi, fason üretici ve alt yüklenicilerin kalite, çevre, iş güvenliği ve sözleşme şartlarına uygunluğu", "tedarikci-denetimi"], ["Şube ve mağaza denetimi", "Marka standartları, hizmet kalitesi, hijyen ve operasyon kuralları", "sube-denetimi"], ["Bayi denetimi", "Bayi sözleşmesi, showroom standartları, satış ve servis kalitesi", "bayi-denetimi"]])}
<div class="acik" style="margin-top:9mm"><h3>Size sağladıkları</h3>${liste(["Tüm noktaların aynı kontrol listesi ve puanlamayla karşılaştırılması", "Sapmaların kanıta dayalı olarak ortaya konması", "Tedarikçi seçimi, sözleşme ve iyileştirme kararları için nesnel veri"])}</div>
${cagri("Bu aşamada denetlenecek firmaların adını paylaşmanız gerekmez.", "denetim", "Denetim başvurusu")}`)}

${sayfa("Eğitimler", `<i id="s10"></i><div class="tam">${foto("sayfalar/egitimler", 210, 70)}</div>
${bas("Eğitimler", "Temel bilgilendirmeden baş denetçi seviyesine kadar eğitimler, kuruluşunuzda yüz yüze veya canlı çevrim içi verilir. Katılımcılara DVN CERT eğitim sertifikası düzenlenir.")}
<div class="iki"><div><h3>Yönetim sistemleri</h3>${liste(["ISO 9001, 14001, 45001 ve 50001: temel, iç tetkikçi ve baş denetçi", "ISO 27001 ve ISO 22000: temel ve iç tetkikçi", "ISO 19011 tetkik eğitimi", "ISO 22301, 37001, 37301 ve 10002", "Entegre yönetim sistemi", "ISO/IEC 42001 yapay zekâ yönetim sistemi"])}</div>
<div><h3>Kalite, üretim ve sürdürülebilirlik</h3>${liste(["IATF 16949, APQP, PPAP ve VDA 6.3", "FMEA, SPC, MSA ve 8D problem çözme", "Yalın üretim, 5S, Kaizen ve Six Sigma", "HACCP", "Karbon ve su ayak izi, enerji verimliliği", "İş süreçlerinde yapay zekâ uygulamaları"])}</div></div>
${cagri(`Tüm eğitimlerin içeriği: <a href="${SITE}/egitimler">www.dvncert.com/egitimler</a>`, "egitim", "Eğitim başvurusu")}`)}

${sayfa("Sektörünüze göre belgeler", `<i id="s11"></i>${bas("Sektörünüze göre belgeler", "Aşağıdaki tablo sık değerlendirilen belgeleri gösterir. Kesin liste; ürününüze, sattığınız pazara ve müşterilerinizin şartlarına göre belirlenir.")}
<table><thead><tr><th>Sektör</th><th>ISO standartları</th><th>Ürün ve pazar belgeleri</th></tr></thead><tbody>${[
    ["Makine imalatı", "ISO 9001, 14001, 45001", "Makine CE, EMC, LVD; ihracatta UKCA ve EAC"], ["Metal işleme", "ISO 9001, 14001, 45001, 50001", "Ürüne göre CE (yapı malzemeleri, basınçlı ekipman); SKDM"], ["Elektrik ve elektronik", "ISO 9001, 14001, 27001", "LVD, EMC ve kablosuz ürünlerde RED kapsamında CE"], ["Plastik ve ambalaj", "ISO 9001, 14001; gıda ambalajında ISO 22000", "GRS ve RCS, kâğıt ambalajda FSC"], ["Gıda üretimi", "ISO 22000, 9001, 14001", "BRCGS, IFS Food, Helal"], ["Tekstil ve hazır giyim", "ISO 9001, 14001, 45001", "GOTS, GRS, OEKO-TEX; SMETA ve BSCI"], ["Yapı malzemeleri", "ISO 9001, 14001, 45001", "Yapı malzemeleri (CPR) kapsamında CE"], ["Mobilya ve ahşap", "ISO 9001, 14001, 45001", "FSC; çocuk oyuncaklarında CE"], ["Otomotiv yan sanayi", "ISO 9001, 14001, 45001", "IATF 16949"], ["Tıbbi cihaz", "ISO 13485, 9001", "Tıbbi cihaz (MDR) kapsamında CE"], ["Yazılım ve bilişim", "ISO 27001, 27701, 20000-1, 42001", "Kablosuz donanımda RED kapsamında CE"], ["Hizmet ve ticaret", "ISO 9001, 10002, 27001, 22301", "Şube ve bayi denetimi"],
  ].map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`)}

${sayfa("Başvuru ve iletişim", `<i id="s12"></i>${bas("Teklif için başvuru formunu doldurun", "Teklifiniz, formda verdiğiniz bilgilere göre kuruluşunuza özel hazırlanır. Resmî evrak yüklemeniz bu aşamada gerekmez.")}
<ol class="adimlar" style="grid-template-columns:repeat(3,1fr)"><li><b>Formu doldurun</b><span>Hizmet türünü, istediğiniz belgeleri, faaliyetinizi ve adreslerinizi yazın.</span></li><li><b>Teklifinizi alın</b><span>Bilgilerinizi inceler, gerekirse sizi arar ve teklifimizi e-postayla iletiriz.</span></li><li><b>Çalışmaya başlayalım</b><span>Teklifi onayladığınızda evrak listesi ve çalışma planı paylaşılır.</span></li></ol>
<div class="kutu" style="display:flex;gap:10mm;align-items:center;margin:11mm 0;padding:10mm"><div style="background:#fff;padding:4mm;width:44mm;height:44mm;flex:none"><a href="${basvuru()}" style="border:0">${qr}</a></div><div><h3 style="font-size:17pt">Başvuru formu</h3><p style="margin-bottom:6mm">Karekodu telefonunuzla okutun veya aşağıdaki düğmeye basın.</p><a class="dugme" style="border:0" href="${basvuru()}">www.dvncert.com/basvuru</a></div></div>
<div class="iki"><div><h3>İletişim</h3><p><a href="tel:+905300448037">+90 530 044 80 37</a><br><a href="mailto:info@dvncert.com">info@dvncert.com</a><br><a href="${SITE}">www.dvncert.com</a></p></div><div><h3>Adres</h3><p>DVN CERT Belgelendirme Hizmetleri Ltd. Şti.<br>Güzelyalı Mah. Eyüp Sultan Cad. No:32/A<br>Devran Apt. Pendik / İstanbul</p></div></div>
<img src="logo.png" style="width:44mm;height:auto;margin-top:16mm" alt="DVN CERT">`)}
</body></html>`;
  await Promise.all(isler);
  const sayfaYolu = path.join(TMP, "katalog.html");
  fs.writeFileSync(sayfaYolu, html);
  fs.mkdirSync(path.dirname(CIKTI), { recursive: true });
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--user-data-dir=${path.join(TMP, "p")}`, "--virtual-time-budget=15000", `--print-to-pdf=${CIKTI}`, pathToFileURL(sayfaYolu).href], { stdio: "ignore", timeout: 60000 });
  console.log(CIKTI, Math.round(fs.statSync(CIKTI).size / 1024) + " KB");
  fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 5 });
})();

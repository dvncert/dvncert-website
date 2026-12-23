import { BASVURU_STANDARTLARI } from "./basvuru-standartlari";

export const DANISMANLIK_GRUPLARI: { baslik: string; konular: readonly (readonly [string, string])[] }[] = [
  { baslik: "Sistem Belgelendirme", konular: [
    // İlk altı ortak standart; diğerleri bu listede kendi açıklamasıyla yer alır.
    ...BASVURU_STANDARTLARI.slice(0, 6),
    ["ISO 9001:2026 geçişi", "2015 sürümünden yeni sürüme geçiş hazırlığı"],
    ["IATF 16949", "Otomotiv kalite yönetimi"],
    ["AS9100", "Havacılık, uzay ve savunma kalite yönetimi"],
    ["ISO 13485", "Tıbbi cihazlarda kalite yönetimi"],
    ["ISO 22301", "İş sürekliliği yönetimi"],
    ["Entegre yönetim sistemi", "Birden fazla standardın birlikte uygulanması"],
    ["İç tetkik ve denetime hazırlık", "Mevcut durum ve eksiklerin belirlenmesi"],
  ] },
  { baslik: "Yönetim Danışmanlığı", konular: [
    ["Kurumsallaşma", "Organizasyon yapısı, görev ve sorumluluklar"],
    ["Stratejik planlama", "Hedefler ve yol haritası"],
    ["Süreç yönetimi", "İş akışları ve süreçlerin iyileştirilmesi"],
    ["Performans yönetimi", "Performans göstergeleri (KPI) ve hedef takibi"],
    ["Risk yönetimi", "Risklerin ve fırsatların değerlendirilmesi"],
    ["İnsan kaynakları", "Yetkinlik, eğitim ve gelişim planları"],
  ] },
  { baslik: "Yalın Üretim ve Verimlilik", konular: [
    ["Yalın üretim", "İsrafın azaltılması ve üretim akışının iyileştirilmesi"],
    ["5S", "Çalışma alanlarının düzenlenmesi"],
    ["Kaizen", "Sürekli iyileştirme çalışmaları"],
    ["Değer akış haritalama", "Bekleme süreleri ve darboğazlar (VSM)"],
    ["SMED", "Kalıp ve ürün değişim sürelerinin kısaltılması"],
    ["TPM ve OEE", "Bakım yönetimi ve ekipman verimliliği"],
    ["Üretim planlama", "Kapasite, hat dengeleme ve stok yönetimi"],
    ["Altı Sigma", "Hata ve süreç değişkenliğinin azaltılması"],
  ] },
  { baslik: "Kalite ve Tedarikçi Geliştirme", konular: [
    ["APQP ve PPAP", "Ürün kalite planlaması ve üretim parçası onayı"],
    ["FMEA", "Olası hataların ve etkilerinin analizi"],
    ["SPC ve MSA", "İstatistiksel proses kontrolü ve ölçüm sistemleri"],
    ["8D ve kök neden analizi", "Tekrarlayan sorunların giderilmesi"],
    ["VDA 6.3", "Proses denetimine hazırlık"],
    ["Tedarikçi geliştirme", "Tedarikçi seçimi, değerlendirmesi ve iyileştirme"],
  ] },
  { baslik: "Ürün Güvenliği ve CE", konular: [
    ["CE teknik dosyası", "Ürün dokümanlarının hazırlanması"],
    ["Makine risk değerlendirmesi", "Tehlikelerin belirlenmesi ve önlemler"],
    ["UKCA işareti", "Birleşik Krallık pazarı için uygunluk"],
    ["EAC belgesi", "Avrasya Ekonomik Birliği pazarı için uygunluk"],
    ["Ürün uygunluk planlaması", "Standartlar, testler ve teknik gereklilikler"],
  ] },
  { baslik: "Gıda ve Sosyal Uygunluk Belgeleri", konular: [
    ["BRCGS", "Gıda üretiminde ürün güvenliği"],
    ["IFS Food", "Gıda üretiminde ürün ve proses değerlendirmesi"],
    ["GLOBALG.A.P.", "Tarımsal üretim ve üretici grupları"],
    ["Helal belgesi", "Helal üretim şartları ve denetime hazırlık"],
    ["SMETA (Sedex)", "Sosyal uygunluk denetimi"],
    ["amfori BSCI", "Sosyal uygunluk denetimi"],
    ["FSC gözetim zinciri", "Kâğıt, ambalaj, mobilya ve ahşap ürünler"],
  ] },
  { baslik: "Tekstil Belgeleri", konular: [
    ["GOTS", "Organik tekstil üretimi"],
    ["OCS", "Organik içerik doğrulaması"],
    ["GRS ve RCS", "Geri dönüştürülmüş içerik"],
    ["OEKO-TEX", "Zararlı madde testi ve üretim tesisi"],
  ] },
  { baslik: "Sürdürülebilirlik ve Enerji", konular: [
    ["Kurumsal karbon ayak izi", "ISO 14064-1 sera gazı envanteri"],
    ["Ürün karbon ayak izi", "ISO 14067 ürün bazlı hesaplama"],
    ["Su ayak izi", "Su kullanımı ve çevresel etkiler"],
    ["Enerji verimliliği", "Tüketim analizi ve tasarruf olanakları"],
    ["Sürdürülebilirlik raporlaması", "Veri toplama ve raporlama hazırlığı"],
  ] },
  { baslik: "Diğer ihtiyaçlar", konular: [
    ["Diğer", "İhtiyacınızı aşağıdaki alanda açıklayabilirsiniz."],
    ["Birlikte belirleyelim", "Hangi danışmanlığı seçeceğimden emin değilim."],
  ] },
];

const konular = new Set(DANISMANLIK_GRUPLARI.flatMap(grup => grup.konular.map(([ad]) => ad)));
export function danismanlikKonusu(deger: string) {
  const liste = deger.split(", ");
  return liste.length <= konular.size && liste.length === new Set(liste).size && liste.every(ad => konular.has(ad));
}

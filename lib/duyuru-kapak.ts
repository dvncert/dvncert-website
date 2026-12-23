import type { Duyuru } from "./duyurular";

/**
 * Kapak görseli yüklenmemiş duyurular için konuya uygun fotoğraf (site arşivi, Unsplash lisansı).
 * Yönetim panelinden görsel yüklenirse o kullanılır. Akreditasyon bilgilendirmesine bilerek fotoğraf verilmez.
 */
const KAPAKLAR: Record<string, { src: string; alt: string }> = {
  "iso-37001-2025-gecis-son-tarih": { src: "/gorseller/blog/iso-9001-belgelendirme-nedir-nasil-alinir.webp", alt: "Sözleşme masasında el sıkışan iki iş insanı" },
  "iso-9001-2026-gecis-sureci": { src: "/gorseller/egitimler/iso-9001-temel-egitimi.webp", alt: "Dijital kumpasla parça ölçümü yapılan kalite kontrol çalışması" },
  "iso-14001-2026-gecis-takvimi": { src: "/gorseller/blog/iso-14001-2026-degisiklikler-ve-gecis.webp", alt: "Çimenlerin arasında yükselen yeşil fidan" },
  "iso-14001-2026-yayimlandi": { src: "/gorseller/blog/iso-14001-belgelendirme-cevre-yonetim-sistemi.webp", alt: "Gün ışığında yeşil ağaç yaprakları" },
  "iso-9001-ic-denetci-egitimi": { src: "/gorseller/egitimler/iso-19011-tetkik-egitimi.webp", alt: "Toplantı salonunda ekran karşısında yürütülen eğitim" },
  "sertifika-dogrulama-sistemi-yenilendi": { src: "/gorseller/sayfalar/sikayet.webp", alt: "Dizüstü bilgisayarda çevrim içi sorgulama yapan kişi" },
};

export function kapakEkle(d: Duyuru): Duyuru {
  const k = d.gorsel ? undefined : KAPAKLAR[d.slug];
  return k ? { ...d, gorsel: k.src, gorselAlt: k.alt } : d;
}

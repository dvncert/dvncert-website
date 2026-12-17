export const SEKTORLER = [
  ["İnşaat", "Konut inşaatı ve bina tadilatı"],
  ["Gıda", "Ekmek ve unlu mamuller"],
  ["Makine ve metal", "Alüminyum kapı ve pencere"],
  ["Tekstil", "İş kıyafetleri ve koruyucu tekstil ürünleri"],
  ["Yazılım ve bilişim", "Mobil uygulamalar ve stok takip yazılımları"],
  ["Lojistik ve taşımacılık", "Yurt içi yük taşımacılığı ve depolama"],
  ["Sağlık", "Evde bakım ve hasta destek hizmetleri"],
  ["Hizmet", "Ofis temizliği ve bina yönetimi"],
  ["Diğer", "Kuruluşunuzun sunduğu ürün veya hizmetler"],
] as const;

export const FAALIYETLER = [
  ["Tasarım / geliştirme", "tasarımı ve geliştirilmesi"],
  ["Üretim / imalat", "üretimi"],
  ["Satış / pazarlama", "satışı"],
  ["İthalat / ihracat", "ithalatı ve ihracatı"],
  ["Montaj / kurulum", "montajı"],
  ["Bakım / onarım", "bakımı ve onarımı"],
  ["Hizmet sunumu", "hizmetleri"],
  ["Danışmanlık", "danışmanlığı"],
  ["Diğer", ""],
] as const;

export function gecerliSecim(deger: string, liste: readonly (readonly [string, string])[]) {
  const adlar = deger?.split(", ") ?? [];
  return adlar.length > 0 && new Set(adlar).size === adlar.length &&
    adlar.every(ad => liste.some(([etiket]) => etiket === ad));
}

export function kapsamOnerisi(metin: string, faaliyet: string) {
  const secim = faaliyet.split(", ");
  const adlar = FAALIYETLER.filter(([ad]) => secim.includes(ad)).map(([, ad]) => ad).filter(Boolean);
  const konu = metin.trim().replace(/\s+/g, " ").replace(/[.]+$/, "");
  if (!konu || !adlar.length) return metin;
  const baslik = konu.charAt(0).toLocaleUpperCase("tr-TR") + konu.slice(1);
  const urun = baslik.replace(/ (üretiyoruz|imal ediyoruz|satıyoruz|üretiyor)(?:[ ,].*)?$/iu, "");
  // Serbest anlatımı koru. Sadece kısa ürün adlarına seçilen işlemleri ekle.
  if (secim.includes("Hizmet sunumu") || secim.includes("Diğer") ||
      /[.!?]|(yoruz|maktadır|mekteyiz|ması|mesi|liği|lığı|leri|ları|imi|ımı|şı|tu|tı)$/iu.test(urun)) {
    return baslik + ".";
  }
  const son = adlar.pop();
  return urun + " " + (adlar.length ? adlar.join(", ") + " ve " : "") + son + ".";
}

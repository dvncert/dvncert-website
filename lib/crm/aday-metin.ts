import { siteConfig } from "@/lib/site-config";

/** Saf yardımcılar: hem araştırma ajanı hem tarayıcıdaki form kullanır. */
const TR: Record<string, string> = { ı: "i", ğ: "g", ü: "u", ş: "s", ö: "o", ç: "c", â: "a", î: "i", û: "u" };
/** Karşılaştırma biçimi: küçük harf, Türkçe karaktersiz, yalnızca harf ve rakam. */
export const sade = (m: string) => m.toLocaleLowerCase("tr-TR").replace(/[ığüşöçâîû]/g, (h) => TR[h]).replace(/[^a-z0-9]+/g, " ").trim();

const EKLER = new Set("a s as ltd sti limited anonim sirketi sirket san sanayi sanayii tic ticaret ve ith ihr ithalat ihracat paz pazarlama inc co".split(" "));
/** Ünvanın ayırt edici kısmı; şirket türü ekleri atılır. */
export const unvanOzu = (unvan: string) => sade(unvan).split(" ").filter((k) => !EKLER.has(k)).join(" ");

/** Metindeki kelimelerin ne kadarı kaynakta geçiyor (0-1). */
export function ortusme(metin: string, kaynak: string): number {
  const var_ = new Set(sade(kaynak).split(" "));
  const kelimeler = [...new Set(sade(metin).split(" "))].filter((k) => k.length > 2 || /\d/.test(k));
  return kelimeler.length ? kelimeler.filter((k) => var_.has(k)).length / kelimeler.length : 0;
}

/** Adres sayfada aynen yazıyor mu? "info [at] firma.com" yazımı da kabul edilir. */
export function epostaGeciyor(email: string, kaynak: string): boolean {
  const metin = kaynak.toLowerCase().replace(/\s*[[({]\s*(?:at|et)\s*[\])}]\s*/g, "@").replace(/%40/g, "@");
  const i = metin.indexOf(email.toLowerCase());
  return i >= 0 && !/[a-z0-9._%+-]/.test(metin[i - 1] ?? " ") && !/^(?:[a-z0-9-]|\.[a-z0-9])/.test(metin.slice(i + email.length, i + email.length + 2));
}

export function alanAdi(web: string): string | null {
  try {
    const u = new URL(/^https?:\/\//i.test(web) ? web : `https://${web}`);
    const ad = u.hostname.toLowerCase().replace(/^www\./, "");
    return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(ad) ? ad : null;
  } catch {
    return null;
  }
}

/** Her tanıtım e-postasının sonuna eklenir; pencerede değiştirilemez. */
export const ADAY_ALTLIK = [
  `${siteConfig.ticariUnvan}\n${siteConfig.adresTamMetin}\n${siteConfig.telefonGorunen} · ${siteConfig.email}\n${siteConfig.url}`,
  "Adresiniz internet sitenizde yayımladığınız iletişim bilgilerinden alınmıştır. Bu konuda yeniden ileti almak istemiyorsanız bu e-postayı \"İstemiyorum\" yazarak yanıtlamanız yeterlidir; adresinize bir daha yazılmaz.",
].join("\n\n");

export const gmailBaglantisi = (alici: string, konu: string, metin: string) =>
  `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to: alici, su: konu, body: `${metin}\n\n${ADAY_ALTLIK}` })}`;

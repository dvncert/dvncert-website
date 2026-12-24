import { lookup } from "node:dns/promises";
import { sade } from "./aday-metin";

/**
 * Yapay zekâ kullanmayan firma taraması: firmanın kendi sitesindeki birkaç sayfayı okur; ünvan, adres, e-posta,
 * telefon, ürün ve belgeleri yazım kalıplarından çıkarır. Öneriler sektöre ve ürün adlarına bağlı sabit kurallardır.
 * Sonuç, ajanın bulgusuyla aynı biçimdedir ve aynı doğrulamadan (aday-arastirma.ts > dogrula) geçer.
 */
export type Sayfa = { url: string; metin: string };
type HamSayfa = Sayfa & { html: string };

const TARAYICI = "Mozilla/5.0 (compatible; FirmaTarama/1.0)";
const EN_COK_SAYFA = 7;
const EN_COK_BAYT = 2_000_000;

// ---------- Sayfa okuma ----------
const OZEL_IP = /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1?$|::ffff:|f[cd]|fe80)/i;
async function disAdres(ad: string): Promise<boolean> {
  const l = await lookup(ad, { all: true });
  return l.length > 0 && l.every((x) => !OZEL_IP.test(x.address));
}
const ozAd = (h: string) => h.toLowerCase().replace(/^www\./, "");

/** Yalnızca firmanın kendi alan adında kalır; yönlendirmeyi kendisi izler. */
async function indir(adres: string, alan: string, tur: RegExp): Promise<{ url: string; govde: string } | null> {
  let url = new URL(adres);
  for (let i = 0; i < 5; i++) {
    if (!/^https?:$/.test(url.protocol) || url.port || ozAd(url.hostname) !== alan || !(await disAdres(url.hostname))) return null;
    const r = await fetch(url, { redirect: "manual", headers: { "user-agent": TARAYICI, accept: "text/html,text/plain", "accept-language": "tr" }, signal: AbortSignal.timeout(9000) });
    const yeni = r.status >= 300 && r.status < 400 ? r.headers.get("location") : null;
    if (yeni) {
      await r.body?.cancel();
      url = new URL(yeni, url);
      continue;
    }
    const icerik = r.headers.get("content-type") ?? "";
    if (!r.ok || !tur.test(icerik) || !r.body) {
      await r.body?.cancel();
      return null;
    }
    const parcalar: Uint8Array[] = [];
    let boy = 0;
    for await (const p of r.body as unknown as AsyncIterable<Uint8Array>) {
      parcalar.push(p);
      if ((boy += p.length) > EN_COK_BAYT) break;
    }
    const ham = Buffer.concat(parcalar);
    const kod = (icerik.match(/charset=["']?([\w-]+)/i) ?? ham.subarray(0, 3000).toString("latin1").match(/charset=["']?([\w-]+)/i))?.[1] ?? "utf-8";
    let govde: string;
    try {
      govde = new TextDecoder(kod).decode(ham);
    } catch {
      govde = ham.toString("utf8");
    }
    return { url: url.href, govde };
  }
  return null;
}

/** robots.txt'te herkese (*) kapatılan yollar okunmaz. */
export function robotsYasak(metin: string): (yol: string) => boolean {
  const kurallar: { izin: boolean; yol: string }[] = [];
  let bizim = false, oncekiAjan = false;
  for (const s of metin.split(/\r?\n/)) {
    const m = s.replace(/#.*/, "").match(/^\s*(user-agent|allow|disallow)\s*:\s*(.*?)\s*$/i);
    if (!m) continue;
    const ad = m[1].toLowerCase();
    if (ad === "user-agent") {
      bizim = (oncekiAjan && bizim) || m[2] === "*";
      oncekiAjan = true;
      continue;
    }
    oncekiAjan = false;
    if (bizim && m[2]) kurallar.push({ izin: ad === "allow", yol: m[2] });
  }
  const uyar = (k: string, yol: string) => new RegExp(`^${k.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\$(?!$)/g, "\\$")}`).test(yol);
  return (yol) => {
    const son = kurallar.filter((k) => uyar(k.yol, yol)).sort((a, b) => b.yol.length - a.yol.length || Number(b.izin) - Number(a.izin))[0];
    return Boolean(son && !son.izin);
  };
}

const VARLIK: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", uuml: "ü", Uuml: "Ü", ouml: "ö", Ouml: "Ö", ccedil: "ç", Ccedil: "Ç", scedil: "ş", Scedil: "Ş", gbreve: "ğ", Gbreve: "Ğ", inodot: "ı", imath: "ı", Idot: "İ", acirc: "â", icirc: "î", ucirc: "û", ndash: "-", mdash: "-", rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', bull: "•", middot: "·", copy: "©", reg: "®", trade: "™", hellip: "…" };
const coz = (m: string) => m.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (t, x, d, a) => {
  if (a) return VARLIK[a] ?? t;
  const n = x ? parseInt(x, 16) : Number(d);
  return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : " ";
});
const duz = (m: string) => coz(m.replace(/<[^>]*>/g, " ")).replace(/[\s\u00a0\u200b-\u200d\ufeff]+/g, " ").trim();
const nitelik = (etiket: string, ad: string) => coz(etiket.match(new RegExp(`\\s${ad}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"))?.slice(1).find((x) => x !== undefined) ?? "");
/** Cloudflare'in gizlediği e-posta adresi. */
const cfCoz = (k: string) => (k.match(/../g) ?? []).slice(1).map((x) => String.fromCharCode(parseInt(x, 16) ^ parseInt(k.slice(0, 2), 16))).join("");

export function metneCevir(html: string): string {
  const temiz = html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<[^>]*data-cfemail=["']([\da-f]+)["'][^>]*>[^<]*/gi, (_, k) => ` ${cfCoz(k)} `)
    .replace(/<a\b[^>]*href=["']mailto:([^"'?]+)[^>]*>/gi, (t, e) => `${t} ${e} `)
    // Belge görsellerinin adı ve açıklaması da metne girer.
    .replace(/<img\b[^>]*>/gi, (t) => {
      const ad = `${nitelik(t, "alt")} ${nitelik(t, "title")} ${(nitelik(t, "data-src") || nitelik(t, "src")).startsWith("data:") ? "" : (nitelik(t, "data-src") || nitelik(t, "src")).split("/").pop()?.replace(/\.\w+$|[-_]/g, " ") ?? ""}`;
      return BELGE_IZI.test(ad) ? `\n${ad}\n` : " ";
    });
  return temiz.replace(/<(?:br|\/?(?:p|div|li|ul|ol|tr|td|th|h[1-6]|section|footer|header|address|article|table|nav|option|dd|dt|title))\b[^>]*>/gi, "\n").split("\n").map(duz).filter(Boolean).join("\n");
}

const ONCELIK: [RegExp, number][] = [[/iletisim|contact|bize ulas/, 0], [/kalite|belge|sertifika|certificate|quality/, 1], [/hakkimizda|kurumsal|about|biz kimiz/, 2], [/urun|product|uretim|imalat/, 3]];
type Baglanti = { url: string; ad: string; oncelik: number };
function baglantilar(s: HamSayfa, alan: string): Baglanti[] {
  const l: Baglanti[] = [];
  for (const m of s.html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)) {
    const href = nitelik(` ${m[1]}`, "href");
    if (!href || /^(#|mailto:|tel:|javascript:|whatsapp:)/i.test(href)) continue;
    try {
      const u = new URL(href, s.url);
      u.hash = "";
      if (ozAd(u.hostname) !== alan || /\.(pdf|jpe?g|png|webp|gif|zip|rar|docx?|xlsx?|mp4)$/i.test(u.pathname)) continue;
      const ad = duz(m[2]), iz = sade(`${decodeURIComponent(u.pathname)} ${ad}`);
      l.push({ url: u.href, ad, oncelik: ONCELIK.find(([k]) => k.test(iz))?.[1] ?? 9 });
    } catch {}
  }
  return l;
}

export async function siteOku(web: string, alan: string): Promise<{ sayfalar: Sayfa[]; ham: HamSayfa[]; linkler: Baglanti[] }> {
  const bos = { sayfalar: [], ham: [], linkler: [] };
  const dene = async (u: string, tur = /text\/html|xhtml/i) => {
    try {
      return await indir(u, alan, tur);
    } catch {
      return null;
    }
  };
  const robots = await dene(new URL("/robots.txt", web).href, /text\/plain/i);
  const yasak = robotsYasak(robots?.govde ?? "");
  if (yasak("/")) return bos;
  const ana = (await dene(web)) ?? (await dene(web.replace("https://", "https://www."))) ?? (await dene(web.replace("https:", "http:")));
  if (!ana) return bos;
  const cevir = (x: { url: string; govde: string }): HamSayfa => ({ url: x.url, html: x.govde, metin: metneCevir(x.govde) });
  const ilk = cevir(ana);
  const linkler = baglantilar(ilk, alan);
  const gorulen = new Set([ana.url.replace(/\/$/, "")]);
  const secilen: string[] = [];
  const kota = [2, 2, 1, 1];
  for (const b of [...linkler].sort((x, y) => x.oncelik - y.oncelik || x.url.length - y.url.length)) {
    const u = b.url.replace(/\/$/, "");
    if (b.oncelik > 3 || !kota[b.oncelik] || gorulen.has(u) || yasak(new URL(b.url).pathname)) continue;
    gorulen.add(u);
    kota[b.oncelik]--;
    secilen.push(b.url);
  }
  const digerleri = (await Promise.all(secilen.slice(0, EN_COK_SAYFA - 1).map((u) => dene(u)))).filter((x) => x !== null).map(cevir);
  const ham = [ilk, ...digerleri];
  return { ham, linkler: [...linkler, ...digerleri.flatMap((s) => baglantilar(s, alan))], sayfalar: ham.map(({ url, metin }) => ({ url, metin })) };
}

// ---------- Bilgileri çıkarma ----------
const BELGE_IZI = /\b(iso|iatf|haccp|tse|tsek|brcgs?|gots|oeko|helal|halal|fsc|grs|sertifika|certificate|belge)/i;
const ISO_NO = "9001|14001|45001|50001|27001|27701|22000|13485|22301|37001|37301|10002|42001|20000-1|14064-1|14067|14046|3834|17025";
const BELGE_KALIP: [RegExp, (m: RegExpMatchArray) => string][] = [
  [new RegExp(`\\bISO[\\s/_-]*(?:IEC|EN)?[\\s:_-]*(${ISO_NO})(?!\\d)(?:\\s*[:\\-]\\s*(20[012]\\d))?`, "gi"), (m) => `ISO ${m[1]}${m[2] ? `:${m[2]}` : ""}`],
  [/\bIATF[\s_-]*16949/gi, () => "IATF 16949"], [/\bAS[\s_-]*9100/g, () => "AS 9100"], [/\bBRC(?:GS)?\b/g, () => "BRCGS"], [/\bGOTS\b/g, () => "GOTS"], [/\bOEKO[\s-]*TEX/gi, () => "OEKO-TEX"], [/\bFSC\b/g, () => "FSC"], [/\b(?:helal|halal)\s+(?:belge|sertifika|certificate)/gi, () => "Helal"], [/\bTSEK?\s+(?:belge|sertifika)/gi, () => "TSE"],
];

export const ILLER = "Adana,Adıyaman,Afyonkarahisar,Afyon,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kırıkkale,Kırklareli,Kırşehir,Kilis,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak".split(",");
const IL_KALIP = new RegExp(`(?<![a-z])(${ILLER.map((i) => sade(i)).join("|")})(?![a-z])`, "g");
const ADRES_IZI = /(?<![a-z])(mah|mahallesi|mh|cad|caddesi|cd|sok|sokak|sokagi|sk|bulvari|blv|bulv|osb|o s b|organize sanayi|sanayi sitesi|san sit|no|km|blok|kat|yolu|mevkii)(?![a-z])/g;
/** Konumu koruyan sadeleştirme: harf sayısı değişmez. */
const esBoy = (m: string) => [...m.toLocaleLowerCase("tr-TR").replace(/i̇/g, "i")].map((h) => sade(h) || " ").join("");

export function adresBul(sayfalar: Sayfa[]): string {
  let en = "", enPuan = 0;
  for (const s of sayfalar) {
    const satir = s.metin.split("\n");
    for (let i = 0; i < satir.length; i++) {
      for (let n = 1; n <= 4 && i + n <= satir.length; n++) {
        const parca = satir.slice(i, i + n);
        if (parca.some((x) => x.length > 260)) break;
        let m = parca.join(" ").replace(/^.*?\b(?:adres(?:imiz|i)?|address|fabrika|merkez|factory|head office)\s*[:\-]\s*/i, "").replace(/^(?:.*harita\S*(?:\s+(?:ayrı|aç|göster|git))*|adres(?:imiz)?)\s+/i, "").trim();
        const kes = m.search(/\b(?:tel(?:efon)?|phone|faks|fax|gsm|e-?posta|e-?mail|mail|whatsapp|web)\b\s*[:.]?|\+?\s?90[\s(]|\(?0\s?\(?[2-5]\d\d\)?[\s.-]?\d{3}|\S+@\S+/i);
        if (kes >= 0) m = m.slice(0, kes);
        const e = esBoy(m);
        if (e.length !== m.length || m.length < 25) continue;
        const il = [...e.matchAll(IL_KALIP)].at(-1);
        if (!il) continue;
        const son = il.index + il[0].length;
        const ulke = e.slice(son).match(/^[\s]*(turkiye|turkey|tr)(?![a-z])/);
        m = m.slice(0, son + (ulke?.[0].length ?? 0)).replace(/^[\s,;:.|•·-]+/, "");
        const izler = new Set([...esBoy(m).matchAll(ADRES_IZI)].map((x) => x[1])).size + (/(?<!\d)\d{5}(?!\d)/.test(m) ? 1 : 0);
        if (izler < 2 || !/\d/.test(m) || m.length > 200 || /[©<>="]|copyright|all rights|tüm hakları/i.test(m)) continue;
        const puan = izler * 10 - n * 3 - m.length / 40;
        if (puan > enPuan) [en, enPuan] = [m, puan];
      }
    }
  }
  return en;
}

const EK = String.raw`(?:[Aa]\.?\s?[Şş]\.?|A\.?S\.|[Aa]nonim\s+[Şş]irketi|ANONİM\s+ŞİRKETİ|[Ll]td\.?\s*[Şş][Tt][İi]\.?|LTD\.?\s*ŞT[İI]\.?|[Ll]imited\s+[Şş]irketi|LİMİTED\s+ŞİRKETİ)(?![\p{L}])`;
const UNVAN_KALIP = new RegExp(String.raw`((?:[\p{Lu}&][\p{L}\d&.'-]*[\s,]+(?:ve\s+)?){1,14}?)(${EK})`, "gu");
export function unvanBul(sayfalar: Sayfa[], alan: string, yedek: string): string {
  const kok = sade(alan.split(".")[0]).replace(/ /g, "");
  const sayac = new Map<string, number>();
  for (const s of sayfalar) for (const satir of s.metin.split("\n")) {
    for (const m of satir.matchAll(UNVAN_KALIP)) {
      const ad = `${m[1]}${m[2]}`.replace(/^(?:Copyright|Tüm Hakları|Firma|Ünvanı?|Ticari|Unvan|Hakkımızda|Adres)[\s:.]+/i, "").replace(/\s+/g, " ").trim();
      const ilk = sade(ad).split(" ");
      // Referans listesindeki başka firmaların ünvanı alınmaz: ad, alan adıyla ilişkili olmalı.
      if (ad.length < 10 || ad.length > 160 || !(kok.includes(ilk[0]) && ilk[0].length > 2) && !ilk.slice(0, 3).join("").startsWith(kok.slice(0, 5))) continue;
      sayac.set(ad, (sayac.get(ad) ?? 0) + 1);
    }
  }
  return [...sayac].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)[0]?.[0] ?? yedek;
}

const ORTAK = /@(gmail|hotmail|outlook|yahoo|yandex|icloud|windowslive|mynet|superonline|ttmail)\./;
const GENEL = ["info", "bilgi", "iletisim", "satis", "sales", "export", "ihracat", "contact", "mail", "ofis", "office"];
export function epostaBul(sayfalar: Sayfa[], alan: string): string {
  const l = new Set(sayfalar.flatMap((s) => s.metin.toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g) ?? []).map((e) => e.replace(/\.$/, "")));
  const puan = (e: string) => {
    const [ad, ev] = e.split("@"), g = GENEL.indexOf(ad);
    return (ev === alan ? 100 : ORTAK.test(e) ? 40 : -100) + (g >= 0 ? 30 - g : 0) - (/(kvkk|kariyer|ik|hr|muhasebe|noreply|destek|webmaster|fatura)/.test(ad) ? 60 : 0);
  };
  return [...l].filter((e) => puan(e) > 0 && !/\.(png|jpe?g|webp|gif|svg)$|ornek|example|sentry|firma\.com/.test(e)).sort((a, b) => puan(b) - puan(a))[0] ?? "";
}

export const telefonBul = (sayfalar: Sayfa[]): string => {
  for (const s of sayfalar) {
    const m = s.metin.match(/(?:\+?\s?90|(?<!\d)0)[\s(-]*[2-5]\d{2}[\s).-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}(?!\d)/);
    if (m) return m[0].replace(/\s+/g, " ").replace(/^[\s-]+/, "").trim();
  }
  return "";
};

export function belgeBul(sayfalar: Sayfa[]): { ad: string; kaynak: string }[] {
  const l = new Map<string, { ad: string; kaynak: string }>();
  for (const s of sayfalar) for (const [k, adla] of BELGE_KALIP) for (const m of s.metin.matchAll(k)) {
    const ad = adla(m), kok = ad.split(":")[0], var_ = l.get(kok);
    if (!var_ || (ad.length > var_.ad.length)) l.set(kok, { ad, kaynak: s.url });
  }
  return [...l.values()].slice(0, 12);
}

const URUN_DEGIL = /^(urun\w*|products?|tum .*|kategori\w*|detay\w*|incele\w*|devami\w*|daha fazla.*|anasayfa|ana sayfa|home|katalog\w*|sepet\w*|teklif.*|iletisim|hakkimizda|kurumsal|uretim|imalat|hizmet\w*|referans\w*|galeri|blog|haber\w*|english|turkce|en|tr|ileri|geri|goruntule|yeni urun\w*|urun grup\w*|.*oku|.*tikla\w*|markalar\w*|kampanya\w*|giris.*|uye.*|.*galeri.*|.*parkuru|.*kabiliyet.*|.*kapasite.*|see .*|view .*|all .*|read .*|.*detay.*|.*incele.*|.*goz atin.*|diger .*|geri.*|teknik destek|ihale .*|.*basladik|.*firmamiz.*|.*nedir|fason uretim|.*\d+ (parca|urun|product)s?|tumu|.*katalog\w*|.*surec\w*|gizlilik.*|.*politika\w*|.*kvkk.*)$/;
export function urunBul(linkler: Baglanti[]): string[] {
  const l = new Map<string, string>();
  for (const b of linkler) {
    const yol = sade(decodeURIComponent(new URL(b.url).pathname)), ad = b.ad.replace(/^(?:[\s\d.\-•»›]|mm |gr |cm |lt )+|[\s:»›]+$/gi, ""), s = sade(ad);
    if (!/(^| )(urun|urunler\w*|urunlerimiz|product|products|kategori|uretim|imalat)( |$)/.test(yol) || ad.length < 4 || ad.length > 40 || URUN_DEGIL.test(s) || /\d{3,}|[|{}<>₺$→↗?!…&;]|[^\p{Script=Latin}\d\s.,()/+'"-]/u.test(ad) || /\s\S$/.test(ad)) continue;
    if (![...l.keys()].some((x) => s.startsWith(x) || x.startsWith(s))) l.set(s, /[a-zçğıöşü]/.test(ad) ? ad : ad.toLocaleLowerCase("tr-TR").replace(/^./, (h) => h.toLocaleUpperCase("tr-TR")));
    if (l.size >= 6) break;
  }
  return [...l.values()];
}

// ---------- Öneri kuralları ----------
export const SEKTOR_KURALI: Record<string, { iso: string[]; ce?: string; diger?: string[] }> = {
  "Makine imalatı": { iso: ["iso-9001", "iso-45001"], ce: "makine-ce-belgesi" },
  "Metal işleme ve metal eşya": { iso: ["iso-9001", "iso-14001", "iso-45001"] },
  "Plastik ve kauçuk ürünleri": { iso: ["iso-9001", "iso-14001", "iso-45001"] },
  "Elektrik ve elektronik ekipman": { iso: ["iso-9001", "iso-14001"], ce: "alcak-gerilim-lvd-ce-belgesi" },
  "Gıda üretimi": { iso: ["iso-22000", "iso-9001"], diger: ["helal-belgesi-danismanligi", "brcgs-danismanligi"] },
  "Tekstil ve hazır giyim": { iso: ["iso-9001", "iso-14001"], diger: ["oeko-tex-danismanligi", "gots-danismanligi"] },
  "Yapı malzemeleri": { iso: ["iso-9001", "iso-14001"], ce: "yapi-malzemeleri-ce-belgesi" },
  "Mobilya ve ahşap ürünleri": { iso: ["iso-9001", "iso-14001"], diger: ["fsc-belgesi-danismanligi"] },
  "Ambalaj ve kâğıt": { iso: ["iso-9001", "iso-14001"], diger: ["fsc-belgesi-danismanligi"] },
  "Otomotiv yan sanayi": { iso: ["iatf-16949-danismanligi", "iso-9001", "iso-14001"] },
  "Kimya, boya ve kozmetik": { iso: ["iso-9001", "iso-14001", "iso-45001"] },
  "Tıbbi cihaz": { iso: ["iso-13485", "iso-9001"], ce: "tibbi-cihaz-ce-belgesi" },
};
/** Ürün adlarında geçen sözcük → ilgili CE belgesi. */
const URUN_CE: [RegExp, string][] = [
  [/asansor/, "asansor-ce-belgesi"], [/(basincli kap|kompresor|hidrofor|buhar kazan|boyler|genlesme tank)/, "basincli-ekipman-ce-belgesi"], [/(kombi|sofben|brulor|gazli ocak|dogalgaz|dogal gaz)/, "gaz-yakan-cihaz-ce-belgesi"],
  [/(is eldiven|baret|is ayakkabi|emniyet kemer|koruyucu maske|is guvenligi ekipman)/, "kkd-ce-belgesi"], [/oyuncak/, "oyuncak-ce-belgesi"], [/(ex proof|exproof|atex)/, "atex-ce-belgesi"],
  [/(makineleri|makinesi|makinalari|makinasi|konveyor|vinc|hidrolik pres)/, "makine-ce-belgesi"], [/(pano|aydinlatma|led|trafo|jenerator|elektronik|guc kaynag)/, "alcak-gerilim-lvd-ce-belgesi"],
];
const NEDEN: Record<string, string> = {
  "iso-9001": "Üretim ve satış süreçlerinin tanımlı ve izlenebilir yürütülmesi, müşteri onaylarında aranan koşullara hazırlık sağlar.",
  "iso-9001-2026-gecis-danismanligi": "Sitesinde ISO 9001 belgesi görünüyor; 2015 sürümünden geçiş 30 Eylül 2029'a kadar tamamlanmalıdır.",
  "iso-50001": "Üretimde enerji tüketiminin izlenmesi ve iyileştirilmesi için değerlendirilebilir.",
  "iso-27001": "Müşteri, tasarım ve üretim bilgilerinin korunması için değerlendirilebilir.",
  "iso-14001": "Üretimden kaynaklanan atık, emisyon ve kaynak kullanımının düzenli yönetilmesine yardımcı olur.",
  "iso-45001": "Üretim sahasındaki iş sağlığı ve güvenliği risklerinin sistemli biçimde yönetilmesini destekler.",
  "iso-22000": "Gıda üretimindeki tehlikelerin kontrolü ve zincir mağaza taleplerine hazırlık için uygundur.",
  "iso-13485": "Tıbbi cihaz üretiminde kalite yönetiminin sektöre özgü şartlarını karşılamaya yöneliktir.",
  "iatf-16949-danismanligi": "Otomotiv üreticilerine doğrudan parça veren tedarikçilerden istenen kalite yönetim standardıdır.",
  "helal-belgesi-danismanligi": "Yurt içi ve ihracat pazarlarında helal ürün talep eden alıcılar için değerlendirilebilir.",
  "brcgs-danismanligi": "Yurt dışındaki perakende zincirlerine satış yapan gıda üreticilerinden istenebilir.",
  "oeko-tex-danismanligi": "Tekstil ürünlerinde zararlı madde kontrolünü göstermek isteyen üreticiler için uygundur.",
  "gots-danismanligi": "Organik lif içeren tekstil ürünlerinde alıcıların istediği belgelerdendir.",
  "fsc-belgesi-danismanligi": "Kâğıt ve ahşap hammaddede izlenebilirlik isteyen alıcılar için değerlendirilebilir.",
};
const CE_NEDEN = "Ürün kapsama giriyorsa risk değerlendirmesi, teknik dosya ve AB uygunluk beyanı hazırlanır.";

/** Sitede görünen belgeler yeniden önerilmez; ISO 9001 varsa yeni sürüme geçiş önerilir. */
export function oneriBul(sektor: string | null, urunler: string, belgeler: { ad: string }[]): { slug: string; neden: string }[] {
  const var_ = (slug: string) => belgeler.some((b) => b.ad.replace(/:.*/, "").includes(slug.match(/\d{4,5}/)?.[0] ?? "yok"));
  const gecis = belgeler.some((b) => b.ad.startsWith("ISO 9001")) && !belgeler.some((b) => b.ad === "ISO 9001:2026");
  const k = SEKTOR_KURALI[sektor ?? ""] ?? { iso: ["iso-9001", "iso-14001", "iso-45001"] };
  const ce = [...new Set([...(k.ce ? [k.ce] : []), ...URUN_CE.filter(([x]) => x.test(sade(urunler))).map(([, s]) => s)])].slice(0, 2);
  const iso = [...new Set([...k.iso, "iso-14001", "iso-45001", "iso-50001", "iso-27001"])].filter((s) => !var_(s));
  return [...(gecis ? ["iso-9001-2026-gecis-danismanligi"] : []), ...iso].slice(0, Math.min(3, 4 - Math.max(ce.length, k.diger ? 1 : 0))).concat(ce, k.diger ?? []).slice(0, 4).map((slug) => ({ slug, neden: NEDEN[slug] ?? CE_NEDEN }));
}

/** Bir firmanın sitesini okur, bulguyu ve okunan sayfaları döndürür. */
export async function tara(f: { unvan: string; web: string; alanAdi: string; sektor: string | null }) {
  const { sayfalar, linkler } = await siteOku(f.web, f.alanAdi);
  const hepsi = sade(sayfalar.map((s) => s.metin).join("\n"));
  const urunler = urunBul(linkler);
  const belgeler = belgeBul(sayfalar);
  const unvan = unvanBul(sayfalar, f.alanAdi, f.unvan);
  const baslik = sade(`${unvan} ${sayfalar[0]?.metin.split("\n")[0] ?? ""}`);
  return {
    sayfalar,
    bulgu: {
      unvan,
      adres: adresBul(sayfalar),
      email: epostaBul(sayfalar, f.alanAdi),
      telefon: telefonBul(sayfalar),
      urunler: urunler.length > 1 ? urunler.join(", ") : (f.sektor ?? ""),
      uretici: /(uret|imalat|fabrika|manufactur)/.test(hepsi) && !(/danismanlik/.test(baslik) && !/(makin|metal|imalat|sanayi)/.test(baslik)) && !/(belgelendirme|organize sanayi bolgesi$|kooperatif|birligi|dernegi|gumruk|nakliyat|lojistik|sigorta|emlak|otel|restoran)/.test(baslik),
      belgeler,
      oneriler: oneriBul(f.sektor, urunler.join(" "), belgeler),
    },
  };
}

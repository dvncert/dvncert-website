/**
 * Site haritasındaki adresleri IndexNow'a bildirir (Bing ve IndexNow kullanan diğer arama motorları).
 * Yayından sonra elle çalıştırılır: npm run indexnow            → tüm adresler
 *                                   npm run indexnow -- /yol    → yalnızca verilen yollar
 */
const SITE = "https://www.dvncert.com";
const ANAHTAR = "892c3144ef80a6f5c35884318ea23147";

async function main() {
  const yollar = process.argv.slice(2);
  const adresler = yollar.length
    ? yollar.map((y) => new URL(y, SITE).href)
    : [...(await (await fetch(`${SITE}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const yanit = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE).host, key: ANAHTAR, keyLocation: `${SITE}/${ANAHTAR}.txt`, urlList: adresler }),
  });
  console.log(`${adresler.length} adres bildirildi, yanıt: ${yanit.status}`);
  if (!yanit.ok) process.exitCode = 1;
}

main();

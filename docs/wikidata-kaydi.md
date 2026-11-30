# Wikidata kaydı — DVN Cert

Amaç: Google Bilgi Grafiği ve yapay zekâ yanıt motorlarının DVN Cert'i tek ve
doğrulanabilir bir varlık olarak tanıması. Kayıt açıldıktan sonra Q-numarası
`lib/site-config.ts` içine eklenir ve Organization şemasının `sameAs` alanına
`https://www.wikidata.org/wiki/Q…` olarak girer.

## Açmadan önce

- Wikidata'da "DVN Cert" adıyla bir kayıt olup olmadığını arayın (2026-11-30 itibarıyla bulunamadı).
- Kişisel değil kurumsal bir Wikidata hesabıyla açın (ör. "DVN Cert Kurumsal"); kullanıcı sayfasında
  kuruma bağlı olduğunuzu belirtin (çıkar çatışması beyanı Wikidata kuralıdır).
- Kayıt **tanıtım metni içermemeli**: yalnızca doğrulanabilir olgular.
- Kabul görmesi için en az bir **bağımsız, kamuya açık kaynak** gerekir. Ticaret Sicili Gazetesi ilanı
  kayıt sırasında referans olarak sizin tarafınızdan eklenir; içeriği bu dosyaya veya siteye aktarılmaz.
  Bu kaynak olmadan kayıt silinebilir.

## Etiket ve açıklamalar

| Dil | Etiket | Açıklama |
|---|---|---|
| tr | DVN Cert | İstanbul merkezli yönetim sistemi belgelendirme kuruluşu |
| en | DVN Cert | management system certification body based in Istanbul, Turkey |

Diğer adlar (alias): `DVN CERT Belgelendirme Hizmetleri Ltd. Şti.`, `DVN Cert Belgelendirme`, `Esse Belgelendirme` (önceki unvan)

## İfadeler (statements)

| Özellik | Değer | Not |
|---|---|---|
| P31 instance of | Q4830453 (business) | doğrulandı |
| P31 instance of | Q23891650 (certification organization) | doğrulandı |
| P17 country | Q43 (Turkey) | |
| P159 headquarters location | Q857056 (Pendik) | doğrulandı |
| P856 official website | https://www.dvncert.com | |
| P1448 official name | DVN CERT Belgelendirme Hizmetleri Ltd. Şti. (tr) — niteleyici P580 start time: 2024-12 | Aralık 2024'ten itibaren |
| P571 inception | 2011 | 2011'de Esse Belgelendirme unvanıyla faaliyete başladı |
| P1448 official name | Esse Belgelendirme (tr) — niteleyici P582 end time: 2024-12 | önceki unvan |
| P4264 LinkedIn company ID | dvncert | doğrulandı |
| P2003 Instagram username | dvncertification | doğrulandı |
| P2671 Google Knowledge Graph ID | /g/11yj4stvq1 | Haritalar kaydından |

Her ifadeye referans olarak `P854 reference URL` = ilgili resmî sayfa (web sitesi, sicil ilanı) ekleyin.

**Eklenmemeli:** akreditasyon (geri çekildi), müşteri sayısı/denetim sayısı gibi doğrulanamayan rakamlar,
"lider", "güvenilir" gibi nitelemeler.

## Kayıt açıldıktan sonra (sitede yapılacak)

1. `lib/site-config.ts` → `wikidataId: "Q…"` alanı ekle.
2. `lib/seo-schemas.ts` Organization `sameAs` listesine `https://www.wikidata.org/wiki/${wikidataId}` ekle.
3. Yayına al; Google'ın Bilgi Grafiği'ni güncellemesi birkaç hafta sürebilir.

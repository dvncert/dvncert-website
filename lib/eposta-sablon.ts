import { BANKA_BASLIGI } from "@/lib/crm/banka";
import { siteConfig } from "@/lib/site-config";

/** CRM e-postalarının gövdesi. Saf fonksiyonlar: gönderim penceresindeki önizleme de aynı şablonu kullanır. */
export type EpostaIcerigi = {
  baslik: string;
  /** Paragraf içindeki satır sonları korunur. */
  paragraflar: string[];
  satirlar?: [string, string][];
  buton?: { ad: string; url: string };
  altParagraflar?: string[];
  /** Firmamızın ödeme bilgileri; ayrı başlıkla en altta görünür. */
  banka?: [string, string][];
};

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const satirli = (s: string) => esc(s).replace(/\r?\n/g, "<br>");

/** Boş satırla ayrılmış düz metin → paragraflar. */
export const paragraflaraBol = (metin: string) => metin.split(/\r?\n\s*\r?\n/).map((x) => x.trim()).filter(Boolean);

export function epostaHtml(p: EpostaIcerigi): string {
  const yazi = "font-family:Arial,Helvetica,sans-serif";
  const par = (t: string, boy = 15) => `<p style="${yazi};font-size:${boy}px;line-height:1.65;color:#33414a;margin:0 0 16px">${satirli(t)}</p>`;
  const tabloYap = (hepsi: [string, string][] = []) => {
    const satirlar = hepsi.filter(([, v]) => v.trim());
    return satirlar.length
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #dfe7ea;border-radius:8px;border-collapse:separate;margin:4px 0 22px">${satirlar
          .map(([k, v], i) => {
            const cizgi = i ? "border-top:1px solid #e9eff1;" : "";
            return `<tr><td width="34%" style="${yazi};${cizgi}padding:10px 14px;font-size:13px;line-height:1.5;color:#64757e;vertical-align:top">${esc(k)}</td><td style="${yazi};${cizgi}padding:10px 14px;font-size:14px;line-height:1.5;color:#14252d;font-weight:bold;vertical-align:top">${satirli(v)}</td></tr>`;
          })
          .join("")}</table>`
      : "";
  };
  const banka = tabloYap(p.banka);
  const buton = p.buton
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px"><tr><td style="background:#155e6b;border-radius:8px"><a href="${esc(p.buton.url)}" style="${yazi};display:inline-block;padding:13px 26px;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none">${esc(p.buton.ad)}</a></td></tr></table>`
    : "";
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(p.baslik)}</title></head><body style="margin:0;padding:0;background:#eef3f5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3f5"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:12px">
<tr><td style="padding:24px 30px 18px;border-bottom:3px solid #f58220"><img src="${siteConfig.url}/logo.png" width="108" height="60" alt="DVN CERT" style="display:block;border:0"></td></tr>
<tr><td style="padding:26px 30px 10px"><h1 style="${yazi};font-size:20px;line-height:1.35;color:#155e6b;margin:0 0 18px">${esc(p.baslik)}</h1>
${p.paragraflar.map((x) => par(x)).join("")}${tabloYap(p.satirlar)}${buton}${(p.altParagraflar ?? []).map((x) => par(x, 13)).join("")}${banka && `<h2 style="${yazi};font-size:15px;line-height:1.4;color:#155e6b;margin:6px 0 10px">${BANKA_BASLIGI}</h2>${banka}`}</td></tr>
<tr><td style="${yazi};padding:18px 30px 24px;border-top:1px solid #e9eff1;font-size:12.5px;line-height:1.6;color:#64757e"><b style="color:#33414a">${esc(siteConfig.ticariUnvan)}</b><br>${esc(siteConfig.adresTamMetin)}<br>${esc(siteConfig.telefonGorunen)} · <a href="mailto:${esc(siteConfig.email)}" style="color:#155e6b;text-decoration:none">${esc(siteConfig.email)}</a> · <a href="${siteConfig.url}" style="color:#155e6b;text-decoration:none">www.dvncert.com</a></td></tr>
</table></td></tr></table></body></html>`;
}

export function epostaMetni(p: EpostaIcerigi): string {
  return [
    p.baslik,
    ...p.paragraflar,
    (p.satirlar ?? []).filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v}`).join("\n"),
    p.buton ? `${p.buton.ad}: ${p.buton.url}` : "",
    ...(p.altParagraflar ?? []),
    p.banka?.length ? [BANKA_BASLIGI, ...p.banka.map(([k, v]) => `${k}: ${v}`)].join("\n") : "",
    `${siteConfig.ticariUnvan}\n${siteConfig.telefonGorunen} · ${siteConfig.email}`,
  ].filter(Boolean).join("\n\n");
}

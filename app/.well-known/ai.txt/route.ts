import { siteConfig } from "@/lib/site-config";

/** /.well-known/ai.txt — yapay zekâ tarayıcılarına izin ve kaynak adresleri. Kapalı alanlar robots.txt'tedir. */
export const dynamic = "force-static";

export function GET() {
  const u = siteConfig.url;
  const metin = [
    `# ${siteConfig.ad}`,
    "User-agent: *",
    "Allow: /",
    `Robots: ${u}/robots.txt`,
    `Llms: ${u}/llms.txt`,
    `Sitemap: ${u}/sitemap.xml`,
    `Contact: ${siteConfig.email}`,
    "",
  ].join("\n");
  return new Response(metin, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

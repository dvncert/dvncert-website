import type { Metadata } from "next";

/** Telefonda ana ekrana eklenince görünen ad ve simge. Dosyalar /crm altında durmaz: oturum kontrolü simge isteğini girişe yönlendirirdi. */
export const CRM_SIMGESI: Metadata = {
  manifest: "/simge/crm.webmanifest",
  icons: { apple: { url: "/simge/crm-180.png", sizes: "180x180", type: "image/png" } },
  other: { "apple-mobile-web-app-title": "DVN CERT" },
};

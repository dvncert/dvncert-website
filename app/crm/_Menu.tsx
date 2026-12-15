"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  ["/crm", "Panel"],
  ["/crm/musteriler", "Müşteriler"],
  ["/crm/tedarikciler", "Tedarikçiler"],
  ["/crm/isler", "İşler ve belgeler"],
  ["/crm/gozetimler", "Gözetimler"],
  ["/crm/ayarlar", "Ayarlar"],
];

export default function Menu() {
  const yol = usePathname();
  return (
    <nav className="crm-menu" aria-label="CRM menüsü">
      {MENU.map(([href, ad]) => {
        const aktif = href === "/crm" ? yol === href : yol.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={aktif ? "page" : undefined}>
            {ad}
          </Link>
        );
      })}
    </nav>
  );
}

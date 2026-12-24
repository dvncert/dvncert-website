import Image from "next/image";
import Link from "next/link";
import { baglantiGorseli } from "@/lib/hizmet-gorselleri";
import HizmetIkon from "./HizmetIkon";

/** Üstünde fotoğraf olan hizmet kartı (hizmetler sayfası ve merkez sayfalar). */
export default function HizmetFotoKart({
  href,
  baslik,
  aciklama,
  etiket,
  ikon,
  seviye = "h3",
}: {
  href: string;
  baslik: string;
  aciklama: string;
  etiket?: string;
  ikon?: string;
  seviye?: "h2" | "h3";
}) {
  const gorsel = href === "/egitimler" ? { src: "/gorseller/ana-sayfa/egitim.webp" } : baglantiGorseli(href);
  const Baslik = seviye;
  return (
    <Link href={href} className="dvn-fk">
      {/* Kart başlığı konuyu söylediği için fotoğraf ekran okuyucuda tekrarlanmaz. */}
      <span className="dvn-fk-foto">
        {gorsel ? (
          <Image src={gorsel.src} alt="" fill sizes="(max-width: 560px) 100vw, (max-width: 1000px) 50vw, 420px" />
        ) : (
          <HizmetIkon ad={ikon ?? "denetim"} size={34} />
        )}
      </span>
      <span className="dvn-fk-ic">
        {etiket && <span className="dvn-fk-etiket">{etiket}</span>}
        <Baslik>{baslik}</Baslik>
        <span className="dvn-fk-metin">{aciklama}</span>
      </span>
    </Link>
  );
}

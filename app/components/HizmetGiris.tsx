import Image from "next/image";
import type { ReactNode } from "react";
import type { HizmetGorseli } from "@/lib/hizmet-gorselleri";

/** Hizmet sayfalarının giriş bölümü: solda metin, sağda konunun fotoğrafı. */
export default function HizmetGiris({ gorsel, kisa, children }: { gorsel?: HizmetGorseli; /** Metin kısaysa fotoğraf basık durur, metin ortalanır. */ kisa?: boolean; children: ReactNode }) {
  return (
    <div className={`dvn-hg${gorsel ? " dvn-hg--foto" : ""}${kisa ? " dvn-hg--kisa" : ""}`}>
      <div>{children}</div>
      {gorsel && (
        <div className="dvn-hg-foto">
          <Image src={gorsel.src} alt={gorsel.alt} fill sizes="(max-width: 900px) 100vw, 660px" />
        </div>
      )}
    </div>
  );
}

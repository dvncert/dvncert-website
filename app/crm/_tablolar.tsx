import Link from "next/link";
import { bakiyeAciklama, bugun, dbKurus, GOZETIM_DURUMLARI, gozetimAdi, gunFarki, IS_DURUMLARI, paraYaz, tarihYaz } from "@/lib/crm/hesap";
import type { gozetimListesi, isListesi } from "@/lib/crm/veri";

const RENK: Record<string, string> = {
  belgelendi: "crm-etiket-iyi",
  onaylandi: "crm-etiket-iyi",
  tamamlandi: "crm-etiket-iyi",
  acik: "crm-etiket-uyari",
  bildirildi: "crm-etiket-uyari",
  iptal: "crm-etiket-kotu",
  reddedildi: "crm-etiket-kotu",
};

export function Durum({ kod }: { kod: string }) {
  return <span className={`crm-etiket ${RENK[kod] ?? ""}`}>{IS_DURUMLARI[kod] ?? GOZETIM_DURUMLARI[kod] ?? kod}</span>;
}

export function Bakiye({ kurus }: { kurus: number }) {
  return (
    <>
      {paraYaz(Math.abs(kurus))}
      <small style={{ display: "block", color: kurus < 0 ? "#b91c1c" : "var(--dvn-gri-500)", fontWeight: 400, fontSize: 12 }}>{bakiyeAciklama(kurus)}</small>
    </>
  );
}

export function Kalan({ tarih }: { tarih: string }) {
  const g = gunFarki(bugun(), tarih);
  const metin = g < 0 ? `${-g} gün geçti` : g === 0 ? "Bugün" : `${g} gün`;
  return <span className={`crm-etiket ${g <= 30 ? "crm-etiket-kotu" : g <= 90 ? "crm-etiket-uyari" : ""}`}>{metin}</span>;
}

export function IsTablosu({ satirlar, bos }: { satirlar: Awaited<ReturnType<typeof isListesi>>; bos: string }) {
  if (!satirlar.length) return <p className="crm-bos">{bos}</p>;
  return (
    <div className="crm-tablo-kap">
      <table className="crm-tablo">
        <thead>
          <tr><th>Müşteri</th><th>Standart</th><th>Tedarikçi</th><th>Belge tarihi</th><th>Geçerlilik</th><th className="sayi">Satış (KDV hariç)</th><th>Durum</th></tr>
        </thead>
        <tbody>
          {satirlar.map(({ is, musteri, tedarikci }) => (
            <tr key={is.id}>
              <td><Link href={`/crm/isler/${is.id}`}>{musteri}</Link></td>
              <td>{[is.standart, is.akreditasyon].filter(Boolean).join(" · ")}</td>
              <td>{tedarikci ?? "—"}</td>
              <td>{tarihYaz(is.belgeTarihi)}</td>
              <td>{tarihYaz(is.gecerlilikTarihi)}</td>
              <td className="sayi">{paraYaz(dbKurus(is.satisFiyati))}</td>
              <td><Durum kod={is.durum} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function GozetimTablosu({ satirlar, bos = "" }: { satirlar: Awaited<ReturnType<typeof gozetimListesi>>; bos?: string }) {
  if (!satirlar.length) return <p className="crm-bos">{bos}</p>;
  return (
    <div className="crm-tablo-kap">
      <table className="crm-tablo">
        <thead>
          <tr><th>Müşteri</th><th>Standart</th><th>İşlem</th><th>Tarih</th><th>Kalan</th><th>Durum</th></tr>
        </thead>
        <tbody>
          {satirlar.map(({ g, is, musteri }) => (
            <tr key={g.id}>
              <td><Link href={`/crm/isler/${is.id}`}>{musteri.unvan}</Link></td>
              <td>{[is.standart, is.akreditasyon].filter(Boolean).join(" · ")}</td>
              <td>{gozetimAdi(g)}</td>
              <td>{tarihYaz(g.planlananTarih)}</td>
              <td>{g.durum === "tamamlandi" ? "—" : <Kalan tarih={g.planlananTarih} />}</td>
              <td><Durum kod={g.durum} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

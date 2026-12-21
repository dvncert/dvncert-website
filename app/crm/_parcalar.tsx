import Link from "next/link";
import {
  Award, BadgeCheck, BellRing, CalendarClock, CalendarX, CircleCheck, CircleX, FileClock, Cpu, GraduationCap, HardHat, Hourglass, Leaf, LockKeyhole, PackageCheck, PencilLine, Route, ThumbsDown, ThumbsUp,
  Utensils, Zap, type LucideIcon,
} from "lucide-react";
import { bakiyeAciklama, bugun, GOZETIM_DURUMLARI, gunFarki, IS_DURUMLARI, paraYaz } from "@/lib/crm/hesap";
import { TEKLIF_DURUMLARI, type TeklifTuru } from "@/lib/crm/teklif";

const DURUM: Record<string, [string, LucideIcon]> = {
  acik: ["uyari", Hourglass],
  belgelendi: ["iyi", Award],
  iptal: ["kotu", CircleX],
  bekliyor: ["", CalendarClock],
  bildirildi: ["bilgi", BellRing],
  onaylandi: ["iyi", ThumbsUp],
  reddedildi: ["kotu", ThumbsDown],
  tamamlandi: ["iyi", CircleCheck],
  birakildi: ["", CircleX],
  inceleme: ["bilgi", FileClock],
  evrak: ["uyari", Hourglass],
  taslak: ["", PencilLine],
  gonderildi: ["bilgi", Hourglass],
  suredoldu: ["uyari", CalendarX],
  islendi: ["iyi", CircleCheck],
};

export function Durum({ kod }: { kod: string }) {
  const [renk, I] = DURUM[kod] ?? ["", CalendarClock];
  return (
    <span className={`crm-etiket ${renk && `crm-etiket-${renk}`}`}>
      <I size={13} strokeWidth={2} aria-hidden />
      {IS_DURUMLARI[kod] ?? GOZETIM_DURUMLARI[kod] ?? TEKLIF_DURUMLARI[kod] ?? kod}
    </span>
  );
}

/** Standart ailesine göre ikon ve renk; aynı standart her ekranda aynı görünür. */
const STANDART: [RegExp, LucideIcon, string][] = [
  [/14001|14064|50001/, Leaf, "yesil"],
  [/45001|18001/, HardHat, "turuncu"],
  [/27001|27701|22301/, LockKeyhole, "mor"],
  [/22000|22716|HACCP|GMP|HELAL/i, Utensils, "sari"],
  [/20000|42001/, Cpu, "mavi"],
  [/CE\b|60204/, Zap, "mavi"],
  [/9001|13485|10002|16949/, Award, "teal"],
];
function standartBul(ad: string): [LucideIcon, string] {
  const s = STANDART.find(([d]) => d.test(ad));
  return s ? [s[1], s[2]] : [BadgeCheck, "teal"];
}

export function Std({ ad }: { ad: string }) {
  const [I, renk] = standartBul(ad);
  return <span className={`crm-std crm-t-${renk}`}><I size={13} strokeWidth={2} aria-hidden />{ad}</span>;
}

export function StdIkon({ ad, buyuk }: { ad: string; buyuk?: boolean }) {
  const [I, renk] = standartBul(ad);
  return <span className={`crm-ikon crm-t-${renk} ${buyuk ? "buyuk" : ""}`} aria-hidden><I size={buyuk ? 30 : 20} strokeWidth={1.75} /></span>;
}

export function Ikon({ ikon: I, renk = "teal" }: { ikon: LucideIcon; renk?: string }) {
  return <span className={`crm-ikon crm-t-${renk}`} aria-hidden><I size={20} strokeWidth={1.75} /></span>;
}

const TEKLIF_IKONLARI: Record<TeklifTuru, [LucideIcon, string]> = { sistem: [Award, "teal"], urun: [PackageCheck, "mavi"], egitim: [GraduationCap, "mor"], denetim: [BadgeCheck, "teal"], danismanlik: [Route, "turuncu"], gozetim: [CalendarClock, "sari"] };
export function TeklifIkon({ tur, buyuk }: { tur: TeklifTuru; buyuk?: boolean }) {
  const [I, renk] = TEKLIF_IKONLARI[tur];
  return <span className={`crm-ikon crm-t-${renk} ${buyuk ? "buyuk" : ""}`} aria-hidden><I size={buyuk ? 30 : 20} strokeWidth={1.75} /></span>;
}

const AVATAR = ["teal", "turuncu", "mor", "mavi", "yesil", "sari"];
/** Firma baş harfleri; renk kart numarasına bağlıdır. */
export function Avatar({ ad, id, buyuk }: { ad: string; id: number; buyuk?: boolean }) {
  const harf = ad.split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toLocaleUpperCase("tr-TR");
  return <span className={`crm-firma crm-t-${AVATAR[id % AVATAR.length]} ${buyuk ? "buyuk" : ""}`} aria-hidden>{harf}</span>;
}

export function Bakiye({ kurus }: { kurus: number }) {
  return (
    <>
      {paraYaz(Math.abs(kurus))}
      {kurus !== 0 && <small className={kurus < 0 ? "crm-borclu" : "crm-alacakli"}>{bakiyeAciklama(kurus)}</small>}
    </>
  );
}

/** Kalan süre: renkli gün sayısı ve 365 güne göre dolan çubuk. */
export function Kalan({ tarih }: { tarih: string }) {
  const g = gunFarki(bugun(), tarih);
  return (
    <span className={`crm-kalan crm-kalan-${g <= 30 ? "kotu" : g <= 90 ? "uyari" : "iyi"}`}>
      <b>{g < 0 ? `${-g} gün geçti` : g === 0 ? "Bugün" : `${g} gün`}</b>
      <i><i style={{ width: `${Math.min(100, Math.max(4, 100 - (g / 365) * 100))}%` }} /></i>
    </span>
  );
}

export function Kpi({ ad, deger, alt, ikon, href, renk }: { ad: string; deger: React.ReactNode; alt?: React.ReactNode; ikon: LucideIcon; href?: string; renk?: string }) {
  const ic = (
    <>
      <Ikon ikon={ikon} renk={renk} />
      <div>
        <span>{ad}</span>
        <strong>{deger}</strong>
        {alt && <small>{alt}</small>}
      </div>
    </>
  );
  return href ? <Link href={href}>{ic}</Link> : <div>{ic}</div>;
}

/** Oran halkası (evrak tamlığı gibi). */
export function Halka({ dolu, toplam, boy = 64 }: { dolu: number; toplam: number; boy?: number }) {
  const cevre = 2 * Math.PI * 26;
  const oran = toplam ? dolu / toplam : 0;
  return (
    <svg width={boy} height={boy} viewBox="0 0 64 64" role="img" aria-label={`${dolu} / ${toplam}`} className={oran === 1 ? "crm-halka tam" : "crm-halka"}>
      <circle cx="32" cy="32" r="26" />
      {oran > 0 && <circle cx="32" cy="32" r="26" strokeDasharray={`${cevre * oran} ${cevre}`} transform="rotate(-90 32 32)" />}
      <text x="32" y="37.5" textAnchor="middle">{dolu}/{toplam}</text>
    </svg>
  );
}

/** Klasör sekmeleri; seçim adreste (?sekme=) tutulur. */
export function Sekmeler({ yol, secili, sekmeler }: { yol: string; secili: string; sekmeler: { kod: string; ad: string; ikon: LucideIcon; rozet?: string | number }[] }) {
  return (
    <nav className="crm-sekmeler" aria-label="Kayıt sekmeleri">
      {sekmeler.map(({ kod, ad, ikon: I, rozet }) => (
        <Link key={kod} href={`${yol}?sekme=${kod}`} scroll={false} aria-current={kod === secili ? "page" : undefined}>
          <I size={16} strokeWidth={1.75} aria-hidden />
          {ad}
          {rozet ? <b>{rozet}</b> : null}
        </Link>
      ))}
    </nav>
  );
}

export function Bilgiler({ satirlar }: { satirlar: [string, React.ReactNode, LucideIcon][] }) {
  return (
    <dl className="crm-bilgi">
      {satirlar.map(([a, v, I]) => (
        <div key={a}>
          <dt><I size={17} strokeWidth={1.75} aria-hidden />{a}</dt>
          <dd>{v || <span className="crm-soluk">Girilmedi</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Bos({ ikon: I, children }: { ikon: LucideIcon; children: React.ReactNode }) {
  return <div className="crm-bos"><span><I size={28} strokeWidth={1.5} aria-hidden /></span>{children}</div>;
}

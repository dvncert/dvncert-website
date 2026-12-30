"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlarmClock, Award, BellRing, Building2, CalendarClock, ChevronsLeft, FileX2, ChevronsRight, ExternalLink, FileSignature, Radar, Handshake, LayoutDashboard,
  LogOut, Menu as MenuIkon, ReceiptText, RefreshCw, Search, Settings2, Tags, UserRoundCheck, Wallet, type LucideIcon,
} from "lucide-react";

type Oge = { href: string; ad: string; ikon: LucideIcon; sayi?: "gozetim" | "acik" | "teklif" | "yazi" | "iptal" | "aday" };
const MENU: { baslik?: string; ogeler: Oge[] }[] = [
  { ogeler: [{ href: "/crm", ad: "Ana Sayfa", ikon: LayoutDashboard }] },
  { baslik: "Satış", ogeler: [{ href: "/crm/adaylar", ad: "Firma Araştırma", ikon: Radar, sayi: "aday" }, { href: "/crm/basvurular", ad: "Web Başvuruları", ikon: Building2 }, { href: "/crm/teklifler", ad: "Teklifler", ikon: FileSignature, sayi: "teklif" }, { href: "/crm/gozetim-yazilari", ad: "Gözetim Yazıları", ikon: AlarmClock, sayi: "yazi" }] },
  {
    baslik: "Kayıtlar",
    ogeler: [
      { href: "/crm/musteriler", ad: "Müşteriler", ikon: Building2 },
      { href: "/crm/tedarikciler", ad: "Tedarikçiler", ikon: Handshake },
      { href: "/crm/danismanlar", ad: "Danışmanlar", ikon: UserRoundCheck },
      { href: "/crm/urunler", ad: "Ürün ve Fiyatlar", ikon: Tags },
    ],
  },
  {
    baslik: "Belgelendirme",
    ogeler: [
      { href: "/crm/isler", ad: "İşler ve Belgeler", ikon: Award, sayi: "acik" },
      { href: "/crm/gozetimler", ad: "Gözetim Takibi", ikon: CalendarClock, sayi: "gozetim" },
      { href: "/crm/iptaller", ad: "İptal Bildirimleri", ikon: FileX2, sayi: "iptal" },
      { href: "/crm/standartlar", ad: "Standart Takibi", ikon: BellRing },
    ],
  },
  { baslik: "Finans", ogeler: [{ href: "/crm/faturalar", ad: "Faturalar", ikon: ReceiptText }, { href: "/crm/odemeler", ad: "Ödeme Hatırlatma", ikon: AlarmClock }, { href: "/crm/cari", ad: "Cari ve Muhasebe", ikon: Wallet }, { href: "/crm/parasut", ad: "Paraşüt", ikon: RefreshCw }] },
  { baslik: "Yönetim", ogeler: [{ href: "/crm/ayarlar", ad: "Ayarlar", ikon: Settings2 }] },
];

type Sonuc = { href: string; ad: string; kod: string; tur: string };

function Arama() {
  const [q, setQ] = useState("");
  const [sonuc, setSonuc] = useState<Sonuc[] | null>(null);
  const girdi = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        girdi.current?.focus();
      }
    };
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const iptal = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/crm/ara?q=${encodeURIComponent(q.trim())}`, { signal: iptal.signal });
        if (r.ok) setSonuc(await r.json());
      } catch {
        // yeni tuş vuruşu isteği iptal etti
      }
    }, 200);
    return () => {
      clearTimeout(t);
      iptal.abort();
    };
  }, [q]);

  const kapat = () => {
    setQ("");
    setSonuc(null);
  };
  return (
    <div className="crm-ara" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setSonuc(null)} onKeyDown={(e) => e.key === "Escape" && kapat()}>
      <Search size={16} strokeWidth={1.75} />
      <input ref={girdi} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Müşteri, teklif, belge no ara..." aria-label="CRM'de ara" />
      <kbd>Ctrl K</kbd>
      {sonuc && q.trim().length >= 2 && (
        <div className="crm-ara-sonuc">
          {sonuc.length === 0 && <p>Eşleşen kayıt yok.</p>}
          {sonuc.map((s) => (
            <Link key={s.href} href={s.href} onClick={kapat}>
              <span>{s.ad}</span>
              <small>{s.kod} · {s.tur}</small>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Kabuk({
  ad,
  email,
  selam,
  tarih,
  sayilar,
  cikis,
  children,
}: {
  ad: string;
  email: string;
  selam: string;
  tarih: string;
  sayilar: { gozetim: number; acik: number; teklif: number; yazi: number; iptal: number; aday: number };
  cikis: () => Promise<void>;
  children: React.ReactNode;
}) {
  const yol = usePathname();
  const [dar, setDar] = useState(false);
  const [mobil, setMobil] = useState(false);
  const basHarf = ad.split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toLocaleUpperCase("tr-TR");

  return (
    <div className={`crm-kabuk ${dar ? "crm-dar" : ""} ${mobil ? "crm-mobil-acik" : ""}`}>
      <button type="button" className="crm-perde" aria-label="Menüyü kapat" onClick={() => setMobil(false)} />
      <aside className="crm-yan">
        <Link href="/crm" className="crm-yan-logo" aria-label="CRM ana sayfa">
          <Image src="/logo.webp" alt="DVN Cert" width={180} height={99} priority style={{ height: dar ? 22 : 52, width: "auto" }} />
        </Link>
        <nav aria-label="CRM menüsü" onClick={() => setMobil(false)}>
          {MENU.map((g, i) => (
            <div key={i} style={{ display: "contents" }}>
              {g.baslik && <div className="crm-yan-baslik">{g.baslik}</div>}
              {g.ogeler.map(({ href, ad: etiket, ikon: Ikon, sayi }) => {
                const aktif = href === "/crm" ? yol === href : yol === href || yol.startsWith(`${href}/`);
                return (
                  <Link key={href} href={href} aria-current={aktif ? "page" : undefined} title={dar ? etiket : undefined}>
                    <Ikon size={18} strokeWidth={1.75} />
                    <span>{etiket}</span>
                    {sayi && sayilar[sayi] > 0 && <span className="crm-yan-sayi">{sayilar[sayi]}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="crm-yan-alt">
          <button type="button" onClick={() => setDar(!dar)} aria-label={dar ? "Menüyü genişlet" : "Menüyü daralt"}>
            {dar ? <ChevronsRight size={15} /> : <ChevronsLeft size={15} />}
            <span>Daralt</span>
          </button>
        </div>
      </aside>

      <div className="crm-sag">
        <header className="crm-ust">
          <button type="button" className="crm-menu-ac" aria-label="Menüyü aç" onClick={() => setMobil(true)}>
            <MenuIkon size={20} />
          </button>
          <div className="crm-selam">
            <strong>{selam}, {ad.split(" ")[0]}</strong>
            <span>{tarih}</span>
          </div>
          <Arama />
          <details className="crm-kullanici" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}>
            <summary>
              <span className="crm-avatar">{basHarf}</span>
              <div>
                <b>{ad}</b>
                <small>{email}</small>
              </div>
            </summary>
            <div className="crm-kullanici-menu">
              <Link href="/crm/ayarlar"><Settings2 size={16} strokeWidth={1.75} /> Ayarlar</Link>
              <Link href="/admin"><ExternalLink size={16} strokeWidth={1.75} /> Site yönetimi</Link>
              <form action={cikis}>
                <button type="submit" style={{ color: "var(--kotu)" }}><LogOut size={16} strokeWidth={1.75} /> Çıkış yap</button>
              </form>
            </div>
          </details>
        </header>
        <main className="crm-icerik">{children}</main>
        <footer className="crm-durum-cubugu">
          <span>DVN CERT CRM</span>
          <span>DVN CERT Belgelendirme Hizmetleri Ltd. Şti.</span>
        </footer>
      </div>
    </div>
  );
}

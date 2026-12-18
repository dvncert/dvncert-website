"use client";

import { useState } from "react";
import Link from "next/link";
import { ChartColumn, ChevronLeft, ChevronRight, Table2 } from "lucide-react";
import { ayEkle, AYLAR, ayYaz, paraTam } from "@/lib/crm/hesap";

/** Eksen üst sınırı ve adımı: 1/2/2,5/5 × 10^n. */
function eksen(enBuyuk: number): number[] {
  const ham = Math.max(enBuyuk, 100_000) / 4;
  const us = 10 ** Math.floor(Math.log10(ham));
  const adim = [1, 2, 2.5, 5, 10].map((x) => x * us).find((x) => x >= ham)!;
  return [0, 1, 2, 3, 4].map((i) => i * adim);
}
function kisa(kurus: number): string {
  const tl = kurus / 100;
  const yaz = (x: number) => x.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
  return tl >= 1e6 ? `${yaz(tl / 1e6)} mn` : tl >= 1000 ? `${yaz(tl / 1000)} bin` : yaz(tl);
}

/** 12 aylık, iki serili sütun grafik. Aynı veri tablo olarak da açılır. */
export function AylikGrafik({ baslik, veri, seriler, fark, topla = false }: { baslik: string; veri: { ay: string; a: number; b: number }[]; seriler: [string, string]; fark: string; /** Son sütun fark değil toplamdır. */ topla?: boolean }) {
  const [ust, setUst] = useState<number | null>(null);
  const [tablo, setTablo] = useState(false);
  const cizgi = eksen(Math.max(...veri.flatMap((v) => [v.a, v.b])));
  const tavan = cizgi[4];
  const sonuc = (v: { a: number; b: number }) => paraTam(topla ? v.a + v.b : v.a - v.b);
  return (
    <section className="crm-kart crm-grafik">
      <div className="crm-kart-ust">
        <h2>{baslik}</h2>
        <div className="crm-lejant">
          <span><i className="s1" />{seriler[0]}</span>
          <span><i className="s2" />{seriler[1]}</span>
          <button type="button" className="crm-ikon-btn" onClick={() => setTablo(!tablo)} aria-label={tablo ? "Grafik göster" : "Tablo göster"} title={tablo ? "Grafik" : "Tablo"}>
            {tablo ? <ChartColumn size={16} /> : <Table2 size={16} />}
          </button>
        </div>
      </div>
      {tablo ? (
        <div className="crm-tablo-kap">
          <table className="crm-tablo">
            <thead><tr><th>Ay</th><th className="sayi">{seriler[0]}</th><th className="sayi">{seriler[1]}</th><th className="sayi">{fark}</th></tr></thead>
            <tbody>
              {veri.map((v) => <tr key={v.ay}><td>{ayYaz(v.ay)}</td><td className="sayi">{paraTam(v.a)}</td><td className="sayi">{paraTam(v.b)}</td><td className="sayi">{sonuc(v)}</td></tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="crm-grafik-alan" onPointerLeave={() => setUst(null)}>
          <div className="crm-grafik-eksen">{cizgi.toReversed().map((c) => <span key={c}>{kisa(c)}</span>)}</div>
          <div className="crm-grafik-cizim">
            {cizgi.map((c) => <hr key={c} style={{ bottom: `${(c / tavan) * 100}%` }} />)}
            {veri.map((v, i) => (
              <button
                key={v.ay}
                type="button"
                className={ust === i ? "secili" : ""}
                onPointerEnter={() => setUst(i)}
                onFocus={() => setUst(i)}
                onBlur={() => setUst(null)}
                aria-label={`${ayYaz(v.ay)}: ${seriler[0]} ${paraTam(v.a)}, ${seriler[1]} ${paraTam(v.b)}`}
              >
                <i className="s1" style={{ height: `${(v.a / tavan) * 100}%` }} />
                <i className="s2" style={{ height: `${(v.b / tavan) * 100}%` }} />
                <span>{AYLAR[Number(v.ay.slice(5)) - 1].slice(0, 3)}</span>
              </button>
            ))}
            {ust !== null && (
              <div className="crm-ipucu" style={ust < 6 ? { left: `${((ust + 1) / 12) * 100}%` } : { right: `${((12 - ust) / 12) * 100}%` }}>
                <em>{ayYaz(veri[ust].ay)}</em>
                <div><i className="s1" /><b>{paraTam(veri[ust].a)}</b>{seriler[0]}</div>
                <div><i className="s2" /><b>{paraTam(veri[ust].b)}</b>{seriler[1]}</div>
                <div className="fark"><b>{sonuc(veri[ust])}</b>{fark}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/** Halka grafik. Sıfır olan dilim çizilmez; sayılar lejantta her zaman yazar. */
export function Dagilim({ baslik, dilimler, birim }: { baslik: string; dilimler: { ad: string; n: number; renk: string; href: string }[]; birim: string }) {
  const [ust, setUst] = useState<number | null>(null);
  const toplam = dilimler.reduce((t, d) => t + d.n, 0);
  const R = 58;
  const C = 2 * Math.PI * R;
  const dolu = dilimler.filter((d) => d.n > 0).length;
  const bosluk = dolu > 1 ? 3 : 0;
  const yaylar = dilimler.map((d, i) => ({ ...d, i, bas: dilimler.slice(0, i).reduce((t, x) => t + x.n, 0) })).filter((d) => d.n > 0);
  return (
    <section className="crm-kart">
      <div className="crm-kart-ust"><h2>{baslik}</h2></div>
      <div className="crm-dagilim">
        <svg viewBox="0 0 150 150" role="img" aria-label={dilimler.map((d) => `${d.ad}: ${d.n}`).join(", ")}>
          {toplam === 0 && <circle cx="75" cy="75" r={R} fill="none" stroke="#e8eef2" strokeWidth="17" />}
          {yaylar.map((d) => (
            <circle
              key={d.ad} cx="75" cy="75" r={R} fill="none" stroke={d.renk} strokeWidth={ust === d.i ? 21 : 17}
              strokeDasharray={`${(d.n / toplam) * C - bosluk} ${C}`} strokeDashoffset={-(d.bas / toplam) * C} transform="rotate(-90 75 75)"
              onPointerEnter={() => setUst(d.i)} onPointerLeave={() => setUst(null)}
            />
          ))}
          <text x="75" y="76" textAnchor="middle" className="n">{ust === null ? toplam : dilimler[ust].n}</text>
          <text x="75" y="94" textAnchor="middle" className="a">{ust === null ? birim : `%${Math.round((dilimler[ust].n / toplam) * 100)}`}</text>
        </svg>
        <div>
          {dilimler.map((d, i) => (
            <Link key={d.ad} href={d.href} onPointerEnter={() => setUst(i)} onPointerLeave={() => setUst(null)}>
              <i style={{ background: d.renk }} />{d.ad}<b>{d.n}</b>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export type Etkinlik = { tarih: string; ad: string; alt: string; href: string; yenileme: boolean };

/** Aylık gözetim takvimi; güne basınca o günün kayıtları listelenir. */
export function Takvim({ bugun, etkinlikler }: { bugun: string; etkinlikler: Etkinlik[] }) {
  const [ay, setAy] = useState(bugun.slice(0, 7));
  const [gun, setGun] = useState<string | null>(null);
  const [y, m] = ay.split("-").map(Number);
  const bosluk = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const gunSayisi = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const buAy = etkinlikler.filter((e) => e.tarih.startsWith(ay));
  const liste = gun ? buAy.filter((e) => e.tarih === gun) : buAy;
  const git = (n: number) => {
    setAy(ayEkle(ay, n));
    setGun(null);
  };
  return (
    <section className="crm-kart">
      <div className="crm-kart-ust">
        <h2>Gözetim takvimi</h2>
        <div className="crm-dugmeler">
          <button type="button" className="crm-ikon-btn" aria-label="Önceki ay" onClick={() => git(-1)}><ChevronLeft size={16} /></button>
          <b className="crm-takvim-ay">{ayYaz(ay)}</b>
          <button type="button" className="crm-ikon-btn" aria-label="Sonraki ay" onClick={() => git(1)}><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="crm-takvim">
        {["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"].map((g) => <em key={g}>{g}</em>)}
        {Array.from({ length: bosluk }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: gunSayisi }, (_, i) => {
          const t = `${ay}-${String(i + 1).padStart(2, "0")}`;
          const e = buAy.filter((x) => x.tarih === t);
          const sinif = [t === bugun && "bugun", e.length && (e.some((x) => x.yenileme) ? "yenileme" : "gozetim"), t === gun && "secili"].filter(Boolean).join(" ");
          return e.length ? (
            <button key={t} type="button" className={sinif} onClick={() => setGun(t === gun ? null : t)} aria-label={`${i + 1} ${ayYaz(ay)}: ${e.length} kayıt`}>{i + 1}</button>
          ) : (
            <span key={t} className={sinif}>{i + 1}</span>
          );
        })}
      </div>
      <div className="crm-lejant crm-takvim-lejant"><span><i className="s1" />Gözetim</span><span><i className="s2" />Yenileme</span></div>
      <div className="crm-takvim-liste">
        {liste.length === 0 && <p>Bu ay planlı gözetim yok.</p>}
        {liste.slice(0, 5).map((e) => (
          <Link key={e.href + e.tarih + e.alt} href={e.href}><b className={e.yenileme ? "yenileme" : ""}>{e.tarih.slice(8)}</b><span>{e.ad}<small>{e.alt}</small></span></Link>
        ))}
        {liste.length > 5 && <Link href="/crm/gozetimler" className="crm-bag">{liste.length - 5} kayıt daha</Link>}
      </div>
    </section>
  );
}

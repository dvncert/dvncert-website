import { BellRing, CalendarCheck, CircleAlert, ExternalLink, FilePen, ListChecks, Newspaper } from "lucide-react";
import { bugun, gunFarki, tarihYaz } from "@/lib/crm/hesap";
import { asamaAdi, calisiliyor, isoAdi, isoUrl, KOMITELER, oncelikliMi, revizyonlar, yururlukte } from "@/lib/crm/iso-standart";
import { isoSayfasi } from "@/lib/crm/iso-takip";
import { oturumGerekli } from "@/lib/crm/yetki";
import { Bos, Ikon, Kpi, Sekmeler } from "../_parcalar";

const SEKMELER = [
  { kod: "gelisme", ad: "Son gelişmeler", ikon: Newspaper },
  { kod: "revizyon", ad: "Süren revizyonlar", ikon: FilePen },
  { kod: "yururluk", ad: "Öncelikli standartlar", ikon: ListChecks },
  { kod: "diger", ad: "Diğer çalışmalar", ikon: BellRing },
];
const Dis = ({ url, children }: { url: string; children: React.ReactNode }) => <a href={url} target="_blank" rel="noopener noreferrer">{children} <ExternalLink size={13} aria-hidden /></a>;

function Tablo({ basliklar, satirlar }: { basliklar: string[]; satirlar: { id: string | number; h: React.ReactNode[] }[] }) {
  return (
    <div className="crm-tablo-kap">
      <table className="crm-tablo">
        <thead><tr>{basliklar.map((b) => <th key={b}>{b}</th>)}</tr></thead>
        <tbody>{satirlar.map((s) => <tr key={s.id}>{s.h.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default async function Standartlar({ searchParams }: { searchParams: Promise<{ sekme?: string }> }) {
  await oturumGerekli();
  const [{ sekme }, { durum, olaylar, hepsi }] = await Promise.all([searchParams, isoSayfasi()]);
  const secili = SEKMELER.find((s) => s.kod === sekme)?.kod ?? "gelisme";
  const rev = revizyonlar(hepsi), suren = rev.filter((r) => r.taslaklar.length);
  const oncelikli = hepsi.filter((k) => oncelikliMi(k.kod) && yururlukte(k.asama)).sort((a, b) => a.kod.localeCompare(b.kod, "en", { numeric: true }));
  const diger = hepsi.filter((k) => !oncelikliMi(k.kod) && calisiliyor(k.asama)).sort((a, b) => b.asama.localeCompare(a.asama));
  const son = olaylar.filter((o) => Math.abs(gunFarki(o.gun, bugun())) <= 30).length;
  const icerik = secili === "revizyon"
    ? { bos: "Süren revizyon yok.", basliklar: ["Standart", "Yürürlükteki sürüm", "Hazırlanan sürüm"], satirlar: rev.map((r) => ({ id: r.no, h: [<b key="a">ISO {r.no} {r.ad}</b>, r.mevcut || "-", r.taslaklar.length ? r.taslaklar.map((t) => <div key={t.kod}><Dis url={t.url}>{t.kod}</Dis>: {asamaAdi(t.asama)}</div>) : "Revizyon kararı alındı, taslak henüz yok"] })) }
    : secili === "yururluk"
      ? { bos: "Kayıt yok.", basliklar: ["Standart", "Yayım tarihi", "Durum"], satirlar: oncelikli.map((k) => ({ id: k.proje, h: [<Dis key="a" url={isoUrl(k.proje)}>{isoAdi(k)}</Dis>, tarihYaz(k.yayin), asamaAdi(k.asama)] })) }
      : secili === "diger"
        ? { bos: "Kayıt yok.", basliklar: ["Standart", "Konu", "Aşama"], satirlar: diger.map((k) => ({ id: k.proje, h: [<div key="a"><Dis url={isoUrl(k.proje)}>{k.kod}</Dis><br /><small lang="en">{k.baslik}</small></div>, KOMITELER[k.komite], asamaAdi(k.asama)] })) }
        : { bos: "Henüz kaydedilmiş bir gelişme yok.", basliklar: ["Tarih", "Kaynak veya standart", "Gelişme"], satirlar: olaylar.map((o) => ({ id: o.id, h: [tarihYaz(o.gun), <Dis key="a" url={o.url}>{o.baslik}</Dis>, <span key="b" style={{ whiteSpace: "pre-line" }}>{o.metin.replace(/\nTürkçe okumak için: .*/, "")}</span>] })) };
  return (
    <>
      <div className="crm-baslik"><div><Ikon ikon={BellRing} renk="mavi" /><div><h1>Standart Takibi</h1><p>ISO revizyonları, yeni standartlar ve geçiş duyuruları; özeti her sabah 08.15&apos;te e-postanıza gelir</p></div></div></div>
      <div className="crm-kpi">
        <Kpi ad="Son 30 gün" deger={son} alt="gelişme ve duyuru" ikon={Newspaper} renk="mavi" />
        <Kpi ad="Süren revizyon" deger={suren.length} alt="öncelikli standart" ikon={FilePen} renk="turuncu" />
        <Kpi ad="İzlenen kayıt" deger={hepsi.length} ikon={ListChecks} />
        <Kpi ad="Standart verisi" deger={durum ? tarihYaz(new Date(durum.veriTarihi).toISOString().slice(0, 10)) : "-"} alt={durum?.kontrol ? `Son kontrol ${durum.kontrol.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}` : "Henüz kontrol edilmedi"} ikon={CalendarCheck} renk="mor" />
      </div>
      {durum?.hata && <p className="crm-talep-uyari" style={{ marginTop: 16, whiteSpace: "pre-line" }}><CircleAlert size={16} /> <span>{durum.hata}</span></p>}
      <Sekmeler yol="/crm/standartlar" secili={secili} sekmeler={SEKMELER} />
      <section className="crm-kart crm-sekme-ic">{icerik.satirlar.length ? <Tablo basliklar={icerik.basliklar} satirlar={icerik.satirlar} /> : <Bos ikon={BellRing}>{icerik.bos}</Bos>}</section>
      <p className="crm-not">Standart bilgileri <a href="https://www.iso.org/open-data.html" target="_blank" rel="noopener noreferrer">ISO Open Data</a> (iso_deliverables_metadata, ODC-By v1.0) verisinden, Relaton kataloğu üzerinden alınır ve birkaç gün veya hafta geç gelebilir. Müşteriye bildirmeden önce ISO sayfasından doğrulayın.</p>
    </>
  );
}

export default function TeknikBelgeler({ belgeler }: { belgeler: { id: number; ad: string; urun: string | null }[] }) {
  if (!belgeler.length) return null;
  return <details style={{ margin: "12px 0" }}>
    <summary style={{ cursor: "pointer" }}>Teknik dokümanlar ({belgeler.length})</summary>
    {belgeler.map(b => <div key={b.id} style={{ marginTop: 8, overflowWrap: "anywhere" }}>
      {b.urun && <b>{b.urun} · </b>}<a className="crm-bag" href={`/api/teknik-dosya?id=${b.id}`} download>{b.ad}</a>
    </div>)}
  </details>;
}

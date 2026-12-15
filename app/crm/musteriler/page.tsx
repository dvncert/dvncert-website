import { CariListesi } from "../_cari";

export default async function Musteriler({ searchParams }: { searchParams: Promise<{ ara?: string }> }) {
  return <CariListesi tip="musteri" ara={(await searchParams).ara} />;
}

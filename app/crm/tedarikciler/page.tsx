import { CariListesi } from "../_cari";

export default async function Tedarikciler({ searchParams }: { searchParams: Promise<{ ara?: string }> }) {
  return <CariListesi tip="tedarikci" ara={(await searchParams).ara} />;
}

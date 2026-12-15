import { ArrowDownLeft, ArrowUpRight, FilePen, ReceiptText, ShoppingCart, type LucideIcon } from "lucide-react";
import type { HareketTuru } from "@/lib/crm/hesap";
import { Ikon } from "./_parcalar";

const TUR: Record<HareketTuru, [LucideIcon, string]> = {
  satis: [ReceiptText, "teal"],
  alis: [ShoppingCart, "turuncu"],
  tahsilat: [ArrowDownLeft, "yesil"],
  odeme: [ArrowUpRight, "kirmizi"],
  borc: [FilePen, "mavi"],
  alacak: [FilePen, "mor"],
};

export default function HareketIkonu({ tur }: { tur: string }) {
  const [I, renk] = TUR[tur as HareketTuru] ?? [FilePen, "mavi"];
  return <Ikon ikon={I} renk={renk} />;
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { crmCariler } from "@/lib/db/schema";
import { crmAyarlari } from "@/lib/crm/ayarlar";
import { faturaMusteriyeGonder } from "@/lib/crm/bildirim";
import { SENARYOLAR, type Senaryo } from "@/lib/crm/fatura";
import { disaridaKesildi, eksikFaturaBilgisi, faturalanacaklar, kesimBaslat, kesimdenVazgec, parasutHazir } from "@/lib/crm/fatura-kes";
import { gonderimOku } from "@/lib/crm/gonderim";
import { bugun, kurusDb, tarihGecerli } from "@/lib/crm/hesap";
import { gunEkle } from "@/lib/crm/veri";
import { yetkiKontrol } from "@/lib/crm/yetki";

function don(yol: string, kod: string): never {
  revalidatePath("/crm", "layout");
  redirect(`${yol}${yol.includes("?") ? "&" : "?"}m=${kod}&t=${Date.now()}`);
}
const s = (fd: FormData, ad: string, en = 200) => String(fd.get(ad) ?? "").replace(/\s+/g, " ").trim().slice(0, en);

/** Formdaki seçimi sunucudaki güncel kayıtlarla eşleştirir; tutar tarayıcıdan alınmaz. */
async function secilenler(fd: FormData) {
  const cariId = Number(fd.get("cariId")) || 0;
  const istenen = new Set(fd.getAll("kaynak").map(String));
  const kalemler = cariId ? (await faturalanacaklar(cariId)).filter((x) => istenen.has(x.kaynak)) : [];
  return { cariId, kalemler, eksiksiz: kalemler.length === istenen.size && istenen.size > 0 };
}

/** Hata metni döner; başarılıysa kesimin sayfasına yönlendirir. Fatura, o sayfada adım adım kesilir. */
export async function faturaKes(fd: FormData): Promise<{ hata: string }> {
  await yetkiKontrol();
  const { cariId, kalemler, eksiksiz } = await secilenler(fd);
  if (!eksiksiz) return { hata: "Seçilen kayıtlar değişmiş. Sayfayı yenileyip yeniden seçin." };
  if (!(await parasutHazir())) return { hata: "Paraşüt hesabı bağlı değil." };
  const [cari] = await db.select().from(crmCariler).where(eq(crmCariler.id, cariId));
  const eksik = cari ? eksikFaturaBilgisi(cari) : [];
  if (eksik.length) return { hata: `Kartta eksik bilgi var: ${eksik.join(", ")}.` };
  const matrah = kalemler.reduce((t, x) => t + x.tutar, 0);
  if (!matrah) return { hata: "Fatura tutarı 0 olamaz." };
  if (Number(fd.get("matrah")) !== matrah) return { hata: "Tutar, siz sayfadayken değişmiş. Sayfayı yenileyin." };
  if (new Set(kalemler.map((x) => x.kdvOrani)).size > 1) return { hata: "KDV oranı farklı kayıtlar aynı faturada kesilemez." };
  const tarih = s(fd, "tarih"), vade = s(fd, "vade"), il = s(fd, "il", 60), ilce = s(fd, "ilce", 60), aciklama = s(fd, "aciklama", 1000), senaryo = s(fd, "senaryo"), urunId = s(fd, "urunId", 30);
  if (!tarihGecerli(tarih) || tarih > bugun() || tarih < gunEkle(bugun(), -7)) return { hata: "Fatura tarihi bugün ya da son 7 gün içinde olmalıdır." };
  if (!tarihGecerli(vade) || vade < tarih) return { hata: "Vade, fatura tarihinden önce olamaz." };
  if (!il || !ilce) return { hata: "Fatura adresinin ilini ve ilçesini yazın." };
  if (!aciklama) return { hata: "Faturada yazacak açıklamayı girin." };
  if (urunId && !/^\d+$/.test(urunId)) return { hata: "Paraşüt'teki hizmeti yeniden seçin." };
  const olusturan = (await auth())?.user?.name?.slice(0, 160) ?? null;
  const id = await kesimBaslat(
    { cariId, tarih, vade, il, ilce, aciklama, matrah: kurusDb(matrah), kdvOrani: kalemler[0].kdvOrani, urunId: urunId || null, senaryo: Object.hasOwn(SENARYOLAR, senaryo) ? (senaryo as Senaryo) : "basic", olusturan },
    kalemler.map((x) => x.kaynak),
  );
  if (!id) return { hata: "Seçilen kayıtlar başka bir faturaya ayrılmış. Sayfayı yenileyin." };
  revalidatePath("/crm", "layout");
  redirect(`/crm/faturalar/${id}`);
}

/** Faturası muhasebede ya da Paraşüt'te elle kesilmiş kayıtları bekleyenler listesinden çıkarır. */
export async function faturaDisarida(fd: FormData) {
  await yetkiKontrol();
  const { kalemler, eksiksiz } = await secilenler(fd);
  if (eksiksiz) await disaridaKesildi(kalemler.map((x) => x.kaynak));
  don("/crm/faturalar", eksiksiz ? "kaydedildi" : "faturadegisti");
}

export async function faturadanVazgec(id: number): Promise<{ hata: string }> {
  await yetkiKontrol();
  const hata = await kesimdenVazgec(id);
  if (hata) return { hata };
  don("/crm/faturalar", "faturavazgec");
}

/** Fatura PDF'ini e-postayla gönderir. */
export async function faturaGonder(fd: FormData) {
  await yetkiKontrol();
  const geri = s(fd, "geri");
  const yol = /^\/crm\/(faturalar|cariler)\/\d+(\?sekme=faturalar)?$/.test(geri) ? geri : "/crm/faturalar";
  const g = gonderimOku(fd, (await crmAyarlari()).denemeEposta);
  if (typeof g === "string") don(yol, g);
  const ok = await faturaMusteriyeGonder(s(fd, "parasutId", 30), g);
  don(yol, !ok ? "gonderilemedi" : g.deneme ? "denemegitti" : "gonderildi");
}

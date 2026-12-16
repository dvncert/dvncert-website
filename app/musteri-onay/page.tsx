import type { Metadata } from "next";
import Image from "next/image";
import { and, desc, eq } from "drizzle-orm";
import { Award, Building2, CalendarClock, CircleCheck, Hash, Landmark, Target, ThumbsDown, ThumbsUp, TriangleAlert } from "lucide-react";
import { db } from "@/lib/db";
import { crmEvraklar } from "@/lib/db/schema";
import { tarihYaz } from "@/lib/crm/hesap";
import { cerezGozetimi } from "@/lib/crm/musteri-baglantisi";
import { siteConfig } from "@/lib/site-config";
import MusteriEvraklari from "../crm/_MusteriEvraklari";
import { Bilgiler, Bos, StdIkon } from "../crm/_parcalar";
import { inter } from "../crm/_yazi";
import { yanitla } from "./actions";
import "../crm/crm.css";

export const metadata: Metadata = {
  title: "Gözetim Bildirimi",
  robots: { index: false, follow: false },
};

function Logo() {
  return <Image src="/logo.webp" alt="DVN Cert" width={180} height={99} priority style={{ height: 52, width: "auto", display: "block", marginBottom: 22 }} />;
}

export default async function MusteriOnay() {
  const k = await cerezGozetimi();
  if (!k) {
    return (
      <div className={`crm-kap ${inter.className}`}><main className="crm-dis">
        <Logo />
        <section className="crm-kart">
          <Bos ikon={TriangleAlert}>
            <h1 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 6px" }}>Bağlantı açılamadı</h1>
            Lütfen size gönderilen e-postadaki bağlantıya yeniden tıklayın. Sorun sürerse {siteConfig.telefonGorunen} numarasından bize ulaşabilirsiniz.
          </Bos>
        </section>
      </main></div>
    );
  }
  const { g, is, musteri } = k;
  const yenileme = g.tur === "yenileme";
  // Müşteri yalnızca bu gözetim için kendi yüklediği dosyaların adını görür.
  const yuklenen = await db
    .select({ id: crmEvraklar.id, tur: crmEvraklar.tur, ad: crmEvraklar.ad, dosyaAdi: crmEvraklar.dosyaAdi })
    .from(crmEvraklar)
    .where(and(eq(crmEvraklar.gozetimId, g.id), eq(crmEvraklar.tamam, true)))
    .orderBy(desc(crmEvraklar.id));
  return (
    <div className={`crm-kap ${inter.className}`}><main className="crm-dis">
      <Logo />
      <section className="crm-kart">
        <div className="crm-kayit">
          <StdIkon ad={is.standart} buyuk />
          <div>
            <span className="crm-kod">{yenileme ? "Belge yenileme bildirimi" : "Gözetim bildirimi"}</span>
            <h1>{[is.standart, is.akreditasyon].filter(Boolean).join(" · ")}</h1>
            <p><span><Building2 size={14} /> {musteri.unvan}</span></p>
          </div>
        </div>
        <div className="crm-kart-ic" style={{ paddingTop: 0 }}>
          <Bilgiler
            satirlar={[
              [yenileme ? "Geçerlilik bitişi" : "Planlanan gözetim tarihi", tarihYaz(g.planlananTarih), CalendarClock],
              ["Belge no", is.belgeNo, Hash],
              ["Belgeyi düzenleyen kuruluş", is.belgeKurulusu, Landmark],
              ["Kapsam", is.kapsam, Target],
            ].filter((b) => b[1]) as React.ComponentProps<typeof Bilgiler>["satirlar"]}
          />
        </div>
      </section>

      {(g.durum === "bekliyor" || g.durum === "bildirildi") && (
        <form action={yanitla} className="crm-kart">
          <div className="crm-kart-ust"><h2 style={{ fontSize: 16 }}>{yenileme ? "Belgenizin yenilenmesini onaylıyor musunuz?" : "Gözetimin yapılmasını onaylıyor musunuz?"}</h2></div>
          <div className="crm-kart-ic">
            <label className="crm-etiketli">
              Notunuz (isteğe bağlı)
              <textarea name="not" rows={3} maxLength={1000} placeholder="Adres, kapsam veya çalışan sayısı değişikliği varsa yazabilirsiniz." className="crm-girdi" />
            </label>
            <div className="crm-dugmeler" style={{ marginTop: 14 }}>
              <button name="yanit" value="onay" className="crm-btn crm-btn-ana" style={{ padding: "12px 22px", fontSize: 14 }}><ThumbsUp size={17} /> Onaylıyorum</button>
              <button name="yanit" value="red" className="crm-btn" style={{ padding: "12px 22px", fontSize: 14 }}><ThumbsDown size={17} /> Onaylamıyorum</button>
            </div>
          </div>
        </form>
      )}

      {g.durum === "reddedildi" && (
        <section className="crm-kart"><Bos ikon={ThumbsDown}>Yanıtınız alındı: onaylanmadı. Kararınız değişirse {siteConfig.telefonGorunen} numarasından bize ulaşabilirsiniz.</Bos></section>
      )}
      {g.durum === "tamamlandi" && <section className="crm-kart"><Bos ikon={Award}>Bu işlem tamamlandı. Teşekkür ederiz.</Bos></section>}

      {g.durum === "onaylandi" && (
        <>
          <p className="crm-mesaj" style={{ margin: "0 0 16px" }}><CircleCheck size={20} /> Onayınız alındı. Şimdi güncel evraklarınızı yükleyebilirsiniz.</p>
          <MusteriEvraklari kip="gozetim" yuklenen={yuklenen} />
        </>
      )}
      <p className="crm-not">{siteConfig.ticariUnvan} · {siteConfig.telefonGorunen} · {siteConfig.email}</p>
    </main></div>
  );
}

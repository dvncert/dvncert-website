"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { formGonderAction } from "../actions/form-gonder";
import SpamKorumasi from "./SpamKorumasi";

/**
 * "Kayıt Oluştur" butonu + kısa kayıt penceresi (ad soyad, telefon, e-posta).
 * Eğitim tarihi kesinleştiğinde kişiye haber verilmesi için talep oluşturur;
 * talep admin panelindeki "Form Gönderileri" kutusuna (tip: egitim-kayit) düşer
 * ve info@dvncert.com'a e-postayla iletilir.
 *
 * - `egitim` verilirse pencere o eğitime bağlıdır (kart ve detay sayfası).
 * - `secenekler` verilirse kullanıcı eğitimi listeden seçer (eğitimler sayfası).
 * - Native <dialog>: Esc ile kapanır, odak pencere içinde kalır.
 * - Stiller globals.css içinde (.dvn-ehv*): kartlarda çok kez kullanıldığı için
 *   her örnekte tekrar basılmasın diye.
 */
export default function EgitimHaberVer({
  egitim,
  secenekler,
  gorunum = "birincil",
  etiket = "Kayıt Oluştur",
}: {
  egitim?: { ad: string; slug: string };
  secenekler?: { ad: string; slug: string }[];
  /** birincil: turuncu büyük buton · kart: eğitim kartı içi küçük buton */
  gorunum?: "birincil" | "kart";
  etiket?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [durum, setDurum] = useState<"bos" | "gonderiliyor" | "tamam" | "hata">("bos");

  function ac() {
    setDurum("bos");
    dialogRef.current?.showModal();
  }
  function kapat() {
    dialogRef.current?.close();
  }

  async function gonder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const secilenSlug = egitim?.slug ?? String(data.get("egitim") ?? "");
    const secilenAd =
      egitim?.ad ?? secenekler?.find((s) => s.slug === secilenSlug)?.ad ?? "Eğitim belirtilmedi";
    setDurum("gonderiliyor");
    const sonuc = await formGonderAction({
      tip: "egitim-kayit",
      ad: String(data.get("ad") ?? ""),
      telefon: String(data.get("telefon") ?? ""),
      email: String(data.get("email") ?? ""),
      konu: `Eğitim kaydı (haber ver): ${secilenAd}`,
      mesaj: `${secilenAd} eğitimi için kayıt oluşturuldu. Eğitim tarihi kesinleştiğinde kişiye haber verilecek.`,
      ekVeri: { egitim: secilenAd, slug: secilenSlug, talep: "haber-ver" },
      _honeypot: String(data.get("website") ?? ""),
      _ts: Number(data.get("_ts") ?? 0),
    });
    if (sonuc.ok) {
      setDurum("tamam");
      form.reset();
    } else {
      setDurum("hata");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={ac}
        className={gorunum === "kart" ? "dvn-ehv-kart-btn" : "dvn-btn-primary dvn-ehv-btn"}
      >
        <svg width={gorunum === "kart" ? 14 : 16} height={gorunum === "kart" ? 14 : 16} viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {etiket}
      </button>

      <dialog
        ref={dialogRef}
        className="dvn-ehv"
        aria-labelledby="dvn-ehv-baslik"
        onClick={(e) => {
          if (e.target === dialogRef.current) kapat(); // arka plana tıklayınca kapan
        }}
      >
        <div className="dvn-ehv-ic">
          <button type="button" className="dvn-ehv-kapat" onClick={kapat} aria-label="Kapat">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>

          {durum === "tamam" ? (
            <div className="dvn-ehv-tamam" role="status">
              <span className="dvn-ehv-tamam-ikon" aria-hidden>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h2>Kaydınız alındı</h2>
              <p>Eğitim tarihi kesinleştiğinde sizinle telefon veya e-posta ile iletişime geçeceğiz.</p>
              <button type="button" className="dvn-btn-primary dvn-ehv-btn" onClick={kapat}>
                Tamam
              </button>
            </div>
          ) : (
            <form onSubmit={gonder} className="dvn-ehv-form">
              <SpamKorumasi />
              <p className="dvn-ehv-etiket">EĞİTİM KAYDI</p>
              <h2 id="dvn-ehv-baslik">{egitim ? egitim.ad : "Eğitim tarihi belli olunca haber verelim"}</h2>
              <p className="dvn-ehv-aciklama">
                Bilgilerinizi bırakın; eğitim tarihi kesinleştiğinde size haber verelim ve kaydınızı tamamlayalım.
              </p>

              {!egitim && secenekler && secenekler.length > 0 && (
                <label>
                  <span>Eğitim *</span>
                  <select name="egitim" required defaultValue="">
                    <option value="" disabled>
                      Eğitim seçin
                    </option>
                    {secenekler.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.ad}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                <span>Ad Soyad *</span>
                <input name="ad" type="text" required autoComplete="name" placeholder="Adınız Soyadınız" />
              </label>
              <label>
                <span>Telefon *</span>
                <input name="telefon" type="tel" required autoComplete="tel" inputMode="tel" pattern="[0-9 +\(\)\-]{10,}" title="Geçerli bir telefon numarası girin" placeholder="05xx xxx xx xx" />
              </label>
              <label>
                <span>E-posta *</span>
                <input name="email" type="email" required autoComplete="email" placeholder="ornek@firma.com" />
              </label>
              <label className="dvn-ehv-kvkk">
                <input name="kvkk" type="checkbox" required />
                <span>
                  <Link href="/kvkk" target="_blank">KVKK Aydınlatma Metni</Link>&apos;ni okudum, kişisel verilerimin bu talep için işlenmesini kabul ediyorum.
                </span>
              </label>

              <button type="submit" className="dvn-btn-primary dvn-ehv-btn dvn-ehv-gonder" disabled={durum === "gonderiliyor"}>
                {durum === "gonderiliyor" ? "Gönderiliyor..." : "Kaydımı Oluştur"}
              </button>
              {durum === "hata" && (
                <p className="dvn-ehv-hata" role="alert">
                  Gönderilemedi. Lütfen tekrar deneyin veya {siteConfig.email} adresine yazın.
                </p>
              )}
            </form>
          )}
        </div>
      </dialog>

    </>
  );
}

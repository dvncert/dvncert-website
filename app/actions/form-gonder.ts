"use server";

import { FAALIYETLER, SEKTORLER, gecerliSecim } from "@/lib/basvuru-kapsami";
import { secilenStandartlar } from "@/lib/basvuru-standartlari";
import { createHash } from "node:crypto";
import { DOSYA_ADEDI, TOPLAM_LIMIT, type TeknikEk } from "@/lib/teknik-dosya";
import { danismanlikKonusu } from "@/lib/basvuru-danismanlik";
import { denetimGecerli } from "@/lib/basvuru-denetim";
import { EGITIM_BEKLENTILERI } from "@/lib/basvuru-egitim";
import { egitimler } from "@/lib/egitimler";
import { headers } from "next/headers";
import { and, eq, gte, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { basvuruDosyalari as dosya, formGonderileri } from "@/lib/db/schema";
import { iletisimEpostaGonder, kariyerEpostaGonder } from "@/lib/email";
import { istekAdresi } from "@/lib/istemci";
import { sifrele } from "@/lib/kripto";

export type FormGonderiPayload = {
  tip: "basvuru" | "iletisim" | "sikayet" | "kariyer" | "sertifika-dogrulama" | "egitim-kayit" | "bulten";
  teknikEkler?: TeknikEk[];
  egitimler?: string[];
  ad?: string;
  email?: string;
  telefon?: string;
  konu?: string;
  mesaj?: string;
  ekVeri?: Record<string, unknown>;
  /** Spam koruması — botlar dolduran gizli alan. Doluysa sessizce reddedilir. */
  _honeypot?: string;
  /** Spam koruması — formun mount olduğu Date.now() değeri. <2 saniyede gönderim reddedilir. */
  _ts?: number;
};

const TIPLER = new Set<string>(["basvuru", "iletisim", "sikayet", "kariyer", "sertifika-dogrulama", "egitim-kayit", "bulten"] satisfies FormGonderiPayload["tip"][]);

/** Bu uç dışarıya açıktır ve tarayıcı dışından da çağrılabilir: tür denetimi gövdede yapılır, uzunluklar sınırlanır. */
function metin(v: unknown, enFazla: number): string {
  return typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, enFazla) : "";
}
const tekSatir = (v: unknown, enFazla: number) => metin(v, enFazla).replace(/\s+/g, " ");

function ekVeriTemizle(v: unknown): Record<string, string> | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const l = Object.entries(v).slice(0, 11).map(([k, d]) => [tekSatir(k, 40), metin(d, 500)]);
  return l.length ? Object.fromEntries(l) : null;
}

/** Toplu gönderimde e-posta kotası tükenmesin: saatlik sınırdan sonra gönderiler yalnızca panele yazılır. */
const SAATLIK_EPOSTA = 60;
async function epostaSiniriDoldu(): Promise<boolean> {
  const [r] = await db.select({ c: sql<number>`count(*)::int` }).from(formGonderileri).where(gte(formGonderileri.olusturulma, new Date(Date.now() - 3_600_000)));
  return r.c > SAATLIK_EPOSTA;
}

/** Son N dakikada bu IP'den kaç gönderi yapıldığını sayar. */
async function ipGonderiSayisi(ip: string, dakika: number): Promise<number> {
  const eski = new Date(Date.now() - dakika * 60_000);
  try {
    const r = await db
      .select({ c: sql<number>`count(*)` })
      .from(formGonderileri)
      .where(and(eq(formGonderileri.ip, ip), gte(formGonderileri.olusturulma, eski)));
    return Number(r[0]?.c ?? 0);
  } catch {
    return 0;
  }
}

const SPAM_OK = { ok: true as const }; // bot'un başarılı sanması için sessizce ok dön

/**
 * Form gönderisini veritabanına yazar (admin panelinde gelen kutusunda görünür).
 * Spam koruması: honeypot, zaman damgası, IP-rate-limit.
 * Hata olursa { ok: false } döner.
 */
export async function formGonderAction(payload: FormGonderiPayload): Promise<{ ok: boolean }> {
  if (!payload || typeof payload !== "object" || !TIPLER.has(payload.tip)) return { ok: false };
  // 1) Honeypot: bot bu alanı doldurur, gerçek kullanıcı boş bırakır.
  if (metin(payload._honeypot, 10)) {
    return SPAM_OK;
  }

  // 2) Zaman kontrolü: gerçek kullanıcı en az 2 sn sürer doldurmak.
  if (payload._ts && Number.isFinite(payload._ts)) {
    const gecen = Date.now() - payload._ts;
    if (gecen < 2000) return SPAM_OK; // bot — sessizce yut
    if (gecen > 1000 * 60 * 60 * 6) return { ok: false }; // 6 saatten eski form — yeniden açsın
  }

  // 3) IP rate limit
  const ip = await istekAdresi();
  if ((await ipGonderiSayisi(ip, 10)) >= 5) return { ok: false }; // 10dk'da 5 gönderi limit

  const ua = (await headers()).get("user-agent")?.slice(0, 500);
  const form = {
    tip: payload.tip,
    ad: tekSatir(payload.ad, 200),
    email: tekSatir(payload.email, 255),
    telefon: tekSatir(payload.telefon, 60),
    konu: tekSatir(payload.konu, 300),
    mesaj: metin(payload.mesaj, 5000),
    ekVeri: ekVeriTemizle(payload.ekVeri),
  };

  const ekler = payload.teknikEkler ?? [];
  if (!Array.isArray(ekler) || ekler.length > DOSYA_ADEDI ||
      (ekler.length && (form.tip !== "basvuru" || form.ekVeri?.tur !== "urun")) ||
      ekler.some(x => !x || typeof x.anahtar !== "string" || !/^[a-f0-9]{64}$/.test(x.anahtar)) ||
      new Set(ekler.map(x => x.anahtar)).size !== ekler.length) return { ok: false };

  if (form.tip === "basvuru") {
    const e = form.ekVeri;
    if (e?.tur === "egitim") {
      const beklentiler = e.egitimBeklentisi ? e.egitimBeklentisi.split(", ") : [];
      if (beklentiler.some(ad => !EGITIM_BEKLENTILERI.includes(ad)) || new Set(beklentiler).size !== beklentiler.length) return { ok: false };
      const secilen = payload.egitimler;
      if (!Array.isArray(secilen) || !secilen.length || secilen.length > 40 || Number(e.calisan) > 10000 ||
          !["Yüz yüze", "Canlı çevrim içi", "Birlikte belirleyelim"].includes(e.ayrinti)) return { ok: false };
      const liste = egitimler.filter(x => secilen.includes(x.slug));
      if (liste.length !== secilen.length) return { ok: false };
      form.konu = liste.map(x => x.baslik).join(" · ");
      e.egitimKodlari = liste.map(x => x.slug).join("|");
    }
    if (e?.tur === "danismanlik") {
      const konu = tekSatir(payload.konu, 2000);
      if (!danismanlikKonusu(konu) || (konu.split(", ").includes("Diğer") && !e.kapsam)) return { ok: false };
      form.konu = konu;
    }
    if (e?.tur === "sistem" && secilenStandartlar(form.konu).join(", ") !== form.konu) return { ok: false };
    if (e?.tur === "denetim" && !denetimGecerli(form.konu, e)) return { ok: false };
    if (!e?.firma || !e.merkez || (!e.kapsam && e.tur !== "egitim" && e.tur !== "denetim" && e.tur !== "danismanlik" && !ekler.length) || !form.konu || !form.ad ||
        !/^\S+@\S+\.\S+$/.test(form.email) || form.telefon.replace(/\D/g, "").length < 10 ||
        !["sistem", "urun", "danismanlik", "egitim", "denetim"].includes(e.tur) ||
        (e.tur === "sistem" ? !gecerliSecim(e.sektor, SEKTORLER) || !gecerliSecim(e.faaliyet, FAALIYETLER) : !e.ayrinti) ||
        (["sistem","urun"].includes(e.tur) && !["TÜRKAK", "Yurt Dışı"].includes(e.akreditasyon)) ||
        (e.tur !== "denetim" && ((e.tur !== "urun" && !/^[1-9]\d{0,4}$/.test(e.calisan)) || !["Merkez", "Şube", "Merkez ve şube"].includes(e.yer) ||
        (e.yer !== "Merkez" && !e.sube))) || e.kvkk !== "Okudum") return { ok: false };
  }

  try {
    const kayit = {
      tip: form.tip,
      ad: form.ad || null,
      email: form.email || null,
      telefon: form.telefon || null,
      konu: form.konu || null,
      mesaj: form.mesaj || null,
      ekVeri: form.ekVeri,
      ip,
      userAgent: ua ?? null,
    };
    if (!ekler.length) {
      await db.insert(formGonderileri).values(kayit);
    } else {
      await db.transaction(async tx => {
        const [r] = await tx.insert(formGonderileri).values(kayit).returning({ id: formGonderileri.id });
        let toplam = 0;
        for (const ek of ekler) {
          const [satir] = await tx.update(dosya).set({ basvuruId: r.id, anahtar: null, urun: tekSatir(ek.urun, 120) || null })
            .where(and(eq(dosya.anahtar, createHash("sha256").update(ek.anahtar).digest("hex")),
              isNull(dosya.basvuruId), gte(dosya.tarih, new Date(Date.now() - 86400000))))
            .returning({ boyut: dosya.boyut });
          if (!satir) throw new Error("Geçersiz teknik ek");
          toplam += satir.boyut;
          if (toplam > TOPLAM_LIMIT) throw new Error("Dosya sınırı aşıldı");
        }
      });
      if (form.ekVeri) form.ekVeri.dokuman = ekler.length + " teknik doküman CRM’de görüntülenebilir.";
    }
  } catch {
    console.error("formGonderAction kaydedilemedi.");
    return { ok: false };
  }

  // Tüm form türlerini info@dvncert.com'a e-posta olarak ilet.
  // E-posta başarısız olsa bile gönderi DB'ye yazıldığı için { ok: true } döneriz.
  try {
    if (!(await epostaSiniriDoldu())) await iletisimEpostaGonder(form);
  } catch {
    console.error("Form kaydedildi ancak bildirim e-postası gönderilemedi.");
  }

  return { ok: true };
}

// ============ KARİYER BAŞVURUSU (dosya yüklemeli) ============

const KARIYER_MAKS_BAYT = 4 * 1024 * 1024; // 4MB (Vercel serverless gövde limiti ~4.5MB)
/** Uzantı → kaydedilecek tür ve dosyanın ilk baytları. Tarayıcının bildirdiği tür kullanılmaz: gönderen istediğini yazabilir. */
const ZIP = (b: Buffer) => b.subarray(0, 2).toString("latin1") === "PK";
const OLE = (b: Buffer) => b.subarray(0, 4).toString("hex") === "d0cf11e0";
const KARIYER_TURLERI: Record<string, [string, (b: Buffer) => boolean]> = {
  pdf: ["application/pdf", (b) => b.subarray(0, 1024).includes("%PDF-")],
  doc: ["application/msword", (b) => OLE(b) || ZIP(b) || b.subarray(0, 5).toString("latin1") === "{\\rtf"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ZIP],
  xls: ["application/vnd.ms-excel", (b) => OLE(b) || ZIP(b)],
  xlsx: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ZIP],
};

const fdStr = (fd: FormData, k: string, enFazla = 255) => tekSatir(fd.get(k), enFazla);

/**
 * İdari pozisyon kariyer başvurusu — CV dosyası (PDF/DOCX/XLSX) yüklemeli.
 * Dosya formGonderileri'ye bytea olarak yazılır; admin panelden indirilebilir
 * ve (Resend yapılandırılmışsa) info@dvncert.com'a ek olarak gönderilir.
 * Spam koruması iletişim formuyla aynıdır.
 */
export async function kariyerBasvuruGonderAction(
  formData: FormData,
): Promise<{ ok: boolean; hata?: string }> {
  // 1) Honeypot
  if (fdStr(formData, "website") !== "") return SPAM_OK;

  // 2) Zaman kontrolü
  const ts = Number(formData.get("_ts") ?? 0);
  if (ts && Number.isFinite(ts)) {
    const gecen = Date.now() - ts;
    if (gecen < 2000) return SPAM_OK;
    if (gecen > 1000 * 60 * 60 * 6) return { ok: false, hata: "Form süresi doldu, lütfen sayfayı yenileyip tekrar deneyin." };
  }

  // 3) IP rate limit
  const ip = await istekAdresi();
  if ((await ipGonderiSayisi(ip, 10)) >= 5) {
    return { ok: false, hata: "Çok fazla deneme. Lütfen birkaç dakika sonra tekrar deneyin." };
  }

  // 4) Dosya doğrulama (opsiyonel ama varsa geçerli olmalı)
  let dosya: { veri: Buffer; mime: string; ad: string } | undefined;
  const dosyaEntry = formData.get("cv");
  if (dosyaEntry instanceof File && dosyaEntry.size > 0) {
    if (dosyaEntry.size > KARIYER_MAKS_BAYT) {
      return { ok: false, hata: "Dosya boyutu 4 MB'ı aşamaz." };
    }
    const uzanti = (dosyaEntry.name.split(".").pop() ?? "").toLowerCase();
    const tur = Object.hasOwn(KARIYER_TURLERI, uzanti) ? KARIYER_TURLERI[uzanti] : null;
    const veri = Buffer.from(await dosyaEntry.arrayBuffer());
    if (!tur || !tur[1](veri)) {
      return { ok: false, hata: "Yalnızca PDF, Word (.doc/.docx) veya Excel (.xls/.xlsx) dosyaları yüklenebilir." };
    }
    dosya = { veri, mime: tur[0], ad: dosyaEntry.name.replace(/[\\/"\u0000-\u001f]/g, "_").slice(-200) };
  }

  const pozisyon = fdStr(formData, "pozisyon");
  const ad = fdStr(formData, "ad");
  const email = fdStr(formData, "email");
  const telefon = fdStr(formData, "telefon", 60);
  const mesaj = metin(formData.get("mesaj"), 5000);

  const ua = (await headers()).get("user-agent")?.slice(0, 500);

  try {
    await db.insert(formGonderileri).values({
      tip: "kariyer",
      ad: ad || null,
      email: email || null,
      telefon: telefon || null,
      konu: pozisyon || null,
      mesaj: mesaj || null,
      ekVeri: { pozisyon },
      // CV kişisel veridir — depoda şifrelenir (KVKK). E-posta eki için
      // aşağıda düz metin (dosya.veri) kullanılır; yalnızca DB'ye giden değer şifreli.
      dosyaVeri: dosya ? sifrele(dosya.veri) : null,
      dosyaMime: dosya?.mime ?? null,
      dosyaAdi: dosya?.ad ?? null,
      ip,
      userAgent: ua ?? null,
    });
  } catch (e) {
    console.error("kariyerBasvuruGonderAction DB hatası:", e);
    return { ok: false, hata: "Gönderilemedi. Lütfen tekrar deneyin." };
  }

  // E-posta (Resend yoksa sessizce atlanır).
  if (!(await epostaSiniriDoldu())) {
    await kariyerEpostaGonder({ ad, email, telefon, pozisyon, mesaj }, dosya ? { veri: dosya.veri, ad: dosya.ad } : undefined);
  }

  return { ok: true };
}

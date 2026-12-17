"use client";

import { SEKTORLER, FAALIYETLER } from "@/lib/basvuru-kapsami";
import { BASVURU_STANDARTLARI } from "@/lib/basvuru-standartlari";
import { DOSYA_ADEDI, DOSYA_LIMIT, TOPLAM_LIMIT, TEKNIK_TURLER, turUygun, type TeknikEk } from "@/lib/teknik-dosya";
import { DANISMANLIK_GRUPLARI } from "@/lib/basvuru-danismanlik";
import { DENETIM_TURLERI, DENETIM_YONTEMLERI, DENETIM_SIKLIKLARI, DENETIM_KRITERLERI, DENETIM_BEKLENTILERI } from "@/lib/basvuru-denetim";
import { EGITIM_BEKLENTILERI } from "@/lib/basvuru-egitim";
import Link from "next/link";
import { useState } from "react";
import { formGonderAction } from "../actions/form-gonder";
import s from "./form.module.css";

function SecimGrubu({ baslik, ad, liste, secim, degistir }: {
  baslik: string; ad: string; liste: readonly (readonly [string, string])[];
  secim: string[]; degistir: (v: string[]) => void;
}) {
  return <fieldset className={s.standartlar}>
    <legend>{baslik}</legend>
    <small>Bir veya birden fazla seçenek işaretleyebilirsiniz.</small>
    <div className={s.secimler}>
      {liste.map(([etiket], i) => <label key={etiket}>
        <input type="checkbox" name={ad} value={etiket} checked={secim.includes(etiket)}
          required={i === 0 && !secim.length}
          onChange={e => degistir(e.target.checked ? [...secim, etiket] : secim.filter(x => x !== etiket))} />
        {etiket}
      </label>)}
    </div>
  </fieldset>;
}

function FaaliyetSorulari() {
  const [sektor, sektorSec] = useState<string[]>([]);
  const [faaliyet, faaliyetSec] = useState<string[]>([]);
  const ornek = sektor.map(ad => SEKTORLER.find(([etiket]) => etiket === ad)?.[1]).filter(Boolean).join(" · ");
  return <>
    <SecimGrubu baslik="1. Hangi sektörlerde çalışıyorsunuz?" ad="sektor" liste={SEKTORLER} secim={sektor} degistir={sektorSec} />
    <SecimGrubu baslik="2. Hangi faaliyetleri yürütüyorsunuz?" ad="faaliyet" liste={FAALIYETLER} secim={faaliyet} degistir={faaliyetSec} />
    <label>3. Hangi ürünleri üretiyor veya hangi hizmetleri sunuyorsunuz?
      <textarea name="kapsam" required maxLength={500} aria-describedby="kapsam-yardim" placeholder={ornek ? "Örneğin " + ornek : "Ürün veya hizmetlerinizi kendi cümlelerinizle yazın."} />
    </label>
    <small id="kapsam-yardim">Kısaca anlatmanız yeterli. Uzmanlarımız belgelendirme kapsamını bu bilgilerle hazırlayıp onayınıza sunacak.</small>
  </>;
}

type KonuGrubu = { baslik: string; konular: readonly (readonly [string, string, string?])[] };
function KonuSecimi({ gruplar, egitim = false }: { gruplar: KonuGrubu[]; egitim?: boolean }) {
  const [secimler, sec] = useState<string[]>([]);
  const [acik, goster] = useState([0]);
  return <fieldset className={s.standartlar}>
    <legend>{egitim ? "Hangi eğitimlere katılmak istiyorsunuz?" : "Hangi konularda danışmanlık almak istiyorsunuz?"}</legend>
    <small>Birden fazla başlıktan seçim yapabilirsiniz.</small>
    {gruplar.map(({ baslik, konular }, i) => {
      const sayi = konular.filter(([ad]) => secimler.includes(ad)).length;
      const aktif = acik.includes(i);
      return <div key={baslik} className={s.grup}>
        <button type="button" aria-expanded={aktif} aria-controls={"grup-" + i}
          onClick={() => goster(aktif ? acik.filter(x => x !== i) : [...acik, i])}>
          <span>{baslik}{sayi > 0 && <small> · {sayi} seçildi</small>}</span><span aria-hidden>{aktif ? "−" : "+"}</span>
        </button>
        <div hidden={!aktif} id={"grup-" + i}>
          <div className={s.secimler}>
            {konular.map(([ad, bilgi, slug]) => <label key={ad}>
              <input type="checkbox" name={egitim ? "egitim" : "danismanlik"} value={slug ?? ad} disabled={egitim && secimler.length >= 40 && !secimler.includes(ad)} checked={secimler.includes(ad)}
                onChange={e => sec(e.target.checked ? [...secimler, ad] : secimler.filter(x => x !== ad))} />
              <span><b>{ad}</b>{bilgi}</span>
            </label>)}
          </div>
        </div>
      </div>;
    })}
    <p aria-live="polite">{secimler.length ? "Seçiminiz — " + secimler.join(", ") : "Lütfen en az bir konu seçin."}</p>
    {egitim ? <>
      <label>Eğitim yöntemi<select name="ayrinti"><option>Yüz yüze</option><option>Canlı çevrim içi</option><option>Birlikte belirleyelim</option></select></label>
      <fieldset className={s.standartlar}>
        <legend>Eğitimden beklentiniz nedir? (isteğe bağlı)</legend>
        <small>Birden fazla seçenek işaretleyebilirsiniz.</small>
        <div className={s.secimler}>
          {EGITIM_BEKLENTILERI.map(ad => <label key={ad}>
            <input type="checkbox" name="egitimBeklentisi" value={ad} />{ad}
          </label>)}
        </div>
      </fieldset>
      <label>Eğitimle ilgili ek notunuz (isteğe bağlı)<textarea name="kapsam" maxLength={500} placeholder="Varsa tercih ettiğiniz tarihleri veya katılımcıların deneyimini yazabilirsiniz." /></label>
    </> : <>
    <label>Öncelikle hangi konuda destek almak istiyorsunuz?{!secimler.includes("Diğer") && " (isteğe bağlı)"}
      <textarea name="kapsam" required={secimler.includes("Diğer")} maxLength={500} placeholder="Örneğin üretimdeki bekleme sürelerini azaltmak istiyoruz." />
    </label>
    <label>Tercih edilen çalışma şekli<select name="ayrinti"><option>Yerinde</option><option>Çevrim içi</option><option>Birlikte belirleyelim</option></select></label>
    </>}
  </fieldset>;
}

function DenetimSorulari() {
  const [konu, konuSec] = useState("");
  return <>
    <p>Bu aşamada denetlenecek kuruluşların adlarını veya adreslerini paylaşmanız gerekmez.</p>
    <label>Denetim türü<select name="konu" required value={konu} onChange={e => konuSec(e.target.value)}>
      <option value="">Denetim türünü seçin</option>
      {DENETIM_TURLERI.map(ad => <option key={ad}>{ad}</option>)}
    </select></label>
    <div className={s.iki}>
      <label>Denetlenecek nokta sayısı<input type="number" min={1} max={99999} required name="nokta" /></label>
      <label>Denetim sıklığı<select name="siklik">{DENETIM_SIKLIKLARI.map(ad => <option key={ad}>{ad}</option>)}</select></label>
      <label>Denetim yöntemi<select name="ayrinti">{DENETIM_YONTEMLERI.map(ad => <option key={ad}>{ad}</option>)}</select></label>
      <label>Tercih edilen dönem (isteğe bağlı)<input name="donem" maxLength={80} placeholder="Örneğin gelecek ay" /></label>
    </div>
    {[
      { ad: "kriter", baslik: "Hangi konuları inceleyelim?", liste: DENETIM_KRITERLERI },
      { ad: "beklenti", baslik: "Denetimden beklentiniz nedir?", liste: DENETIM_BEKLENTILERI },
    ].map(({ ad, baslik, liste }) => (
      <fieldset key={ad} className={s.standartlar}>
        <legend>{baslik}</legend>
        <small>Birden fazla seçenek işaretleyebilirsiniz.</small>
        <div className={s.secimler}>{liste.map(k => <label key={k}>
          <input name={ad} type="checkbox" value={k} />{k}
        </label>)}</div>
      </fieldset>
    ))}
    <label>Denetimle ilgili ek notunuz (isteğe bağlı)
      <textarea name="kapsam" maxLength={500} placeholder="Örneğin raporda her şubenin puanını ayrı ayrı görmek istiyoruz." />
    </label>
  </>;
}

export default function BasvuruFormu({ ilkTur = "", egitimler }: { ilkTur?: string; egitimler: KonuGrubu[] }) {
  const [dosyalar, dosyaSec] = useState<{ file: File; urun: string }[]>([]);
  const [uyari, uyar] = useState("");
  const [ilerleme, bildir] = useState("");
  const [anahtarlar] = useState(() => new WeakMap<File, string>());
  function ekle(liste: File[]) {
    const yeni = [...dosyalar];
    for (const file of liste) {
      if (!turUygun(file.name) || !file.size || file.size > DOSYA_LIMIT) {
        uyar(file.name + " eklenemedi. Dosya türünü ve boyutunu kontrol edin.");
        return;
      }
      if (!yeni.some(x => x.file.name === file.name && x.file.size === file.size && x.file.lastModified === file.lastModified))
        yeni.push({ file, urun: "" });
    }
    if (yeni.length > DOSYA_ADEDI || yeni.reduce((n,x) => n + x.file.size, 0) > TOPLAM_LIMIT) {
      uyar("Seçim eklenemedi. En fazla 20 dosya ve toplam 40 MB yükleyebilirsiniz.");
      return;
    }
    uyar("");
    dosyaSec(yeni);
  }
  const [standartlar, secStandart] = useState<string[]>([]);
  const [tur, turSec] = useState(ilkTur);
  const [ipucu, ac] = useState(false);
  const belge = tur === "sistem" || tur === "urun";
  const [yer, sec] = useState("Merkez");
  const [durum, ayarla] = useState("hazir");
  const [ts] = useState(() => Date.now());
  return <div className={s.alan}>
    {durum === "tamam" ? <section role="status"><h2>Başvurunuzu aldık</h2>
      <p>Ekibimiz bilgilerinizi inceleyerek teklifiniz için sizinle iletişime geçecek. Teklifinizi onayladıktan sonra resmî evraklarınızı size özel bağlantıdan yükleyebilirsiniz.</p>
      <Link href="/" className="dvn-btn-primary">Ana sayfaya dön</Link></section> :
    <form onSubmit={async e => {
      e.preventDefault();
      if (durum === "bekle") return;
      const fd = new FormData(e.currentTarget);
      const al = (k: string) => String(fd.get(k) ?? "").trim();
      if ((tur === "danismanlik" || tur === "egitim") && !fd.has(tur)) {
        ayarla("konu");
        e.currentTarget.querySelector<HTMLButtonElement>('[aria-controls="grup-0"]')?.focus();
        return;
      }
      if (tur === "urun" && !al("kapsam") && !dosyalar.length) {
        uyar("Teknik özellikleri yazın veya en az bir doküman ekleyin.");
        return;
      }
      ayarla("bekle");
      try {
        const teknikEkler: TeknikEk[] = [];
        if (tur === "urun") {
          uyar("");
          for (const [index, { file, urun }] of dosyalar.entries()) {
            bildir((index + 1) + " / " + dosyalar.length + " yükleniyor · " + file.name);
            let anahtar = anahtarlar.get(file);
            if (!anahtar) {
              const cevap = await fetch("/api/teknik-dosya", { method: "POST", body: file,
                headers: { "x-basvuru": "urun", "x-dosya": encodeURIComponent(file.name) } });
              const veri = await cevap.json();
              if (!cevap.ok || !veri.anahtar) {
                uyar(file.name + " — " + (veri.hata || "Dosya yüklenemedi."));
                ayarla("hazir");
                return;
              }
              anahtar = String(veri.anahtar);
              anahtarlar.set(file, anahtar);
            }
            teknikEkler.push({ anahtar, urun: urun.trim() });
          }
        }
        bildir("Başvuru kaydediliyor…");
        const r = await formGonderAction({ teknikEkler, egitimler: fd.getAll("egitim").map(String), tip: "basvuru", ad: al("ad"), email: al("email"), telefon: al("telefon"), konu: tur === "sistem" ? fd.getAll("standart").join(", ") : tur === "danismanlik" ? fd.getAll("danismanlik").join(", ") : al("konu"), mesaj: al("mesaj"),
          ekVeri: tur === "denetim" ? { tur, firma: al("firma"), merkez: al("merkez"), nokta: al("nokta"), siklik: al("siklik"), ayrinti: al("ayrinti"), donem: al("donem"), kriter: fd.getAll("kriter").join(", "), beklenti: fd.getAll("beklenti").join(", "), kapsam: al("kapsam"), kvkk: al("kvkk") } : { tur, firma: al("firma"), merkez: al("merkez"), yer: belge ? yer : "Merkez", sube: al("sube"), kapsam: al("kapsam"), calisan: al("calisan"), kvkk: al("kvkk"), akreditasyon: al("akreditasyon"), ...(tur === "sistem" ? { sektor: fd.getAll("sektor").join(", "), faaliyet: fd.getAll("faaliyet").join(", ") } : { ayrinti: al("ayrinti"), ...(tur === "egitim" && { egitimBeklentisi: fd.getAll("egitimBeklentisi").join(", ") }) }) },
          _honeypot: al("website"), _ts: ts });
        ayarla(r.ok ? "tamam" : "hata");
        if (r.ok) window.scrollTo({ top: 0 });
      } catch { ayarla("hata"); }
    }}>
      <fieldset className={s.govde} disabled={durum === "bekle"}>
      <input name="website" hidden autoComplete="off" />
      <fieldset><legend>01　Hangi hizmeti almak istiyorsunuz?</legend>
        <div className={s.secimler}>
          {Object.entries({ sistem: "Sistem Belgelendirme", urun: "Ürün Belgelendirme", danismanlik: "Danışmanlık", egitim: "Eğitim", denetim: "2. Taraf Denetimleri" }).map(([key, ad]) =>
            <label key={key}><input type="radio" name="tur" required checked={tur === key} value={key} onChange={() => { turSec(key); ac(false); ayarla("hazir"); }} />{ad}</label>)}
        </div>
        {!tur && <p>Başvuru alanlarını görmek için bir hizmet seçin.</p>}
        {tur && <div key={tur}>
          {tur === "sistem" && <>
            <fieldset className={s.standartlar}>
              <legend>Talep edilen standartlar</legend>
              <small>En az bir standart seçin. Birden fazla seçim yapabilirsiniz.</small>
              <div className={s.secimler}>
                {BASVURU_STANDARTLARI.map(([kod, ad], i) => (
                  <label key={kod}>
                    <input type="checkbox" name="standart" value={kod} checked={standartlar.includes(kod)}
                      required={i === 0 && !standartlar.length}
                      onChange={e => secStandart(e.target.checked ? [...standartlar, kod] : standartlar.filter(x => x !== kod))} />
                    <span><b>{kod}</b>{ad}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <FaaliyetSorulari />
          </>}
          {tur === "urun" && <>
            <label>Ürün adı<input name="konu" required maxLength={300} placeholder="Örneğin endüstriyel ambalaj makinesi" /></label>
            <label>Marka, model ve tip<input name="ayrinti" required maxLength={500} placeholder="Henüz belirlenmediyse belirtin" /></label>
            <label>Ürünün kullanım amacı ve teknik özellikleri
              <textarea name="kapsam" required={!dosyalar.length} maxLength={500} aria-describedby="teknik-not" placeholder="Ürünün ne amaçla kullanıldığını ve temel özelliklerini yazın." />
            </label>
            <p id="teknik-not">Dilerseniz bu alanı boş bırakıp teknik doküman yükleyebilirsiniz. Birden fazla ürün için dosyaları birlikte seçebilirsiniz.</p>
            <section className={s.dosyalar} aria-label="Teknik dokümanlar">
              <b>Teknik doküman ekle</b>
              <label className={s.dosyaSec}>
                <span>{dosyalar.length ? "Başka dosya ekle" : "Dosya seç"}</span>
                <input type="file" multiple accept={TEKNIK_TURLER.map(t => "." + t).join(",")} onChange={e => {
                  ekle(Array.from(e.target.files ?? []));
                  e.target.value = "";
                }} />
              </label>
              {!dosyalar.length && <small>Henüz dosya seçilmedi.</small>}
              <small>PDF, DOCX, XLSX, JPG, PNG veya WEBP · En fazla 20 dosya · Dosya başına 4 MB · Toplam 40 MB</small>
              {dosyalar.length > 0 && <p>{dosyalar.length} dosya seçildi · {(dosyalar.reduce((n,x) => n + x.file.size, 0) / 1048576).toFixed(1)} MB</p>}
              {dosyalar.map(({file, urun}, i) => <div key={i} className={s.dosya}>
                <strong>{i + 1}. {file.name}</strong>
                <button type="button" aria-label={file.name + " dosyasını kaldır"} onClick={() => { dosyaSec(dosyalar.filter((_, j) => j !== i)); uyar(""); }}>Kaldır</button>
                <input aria-label={file.name + " için ürün veya model"} maxLength={120} placeholder="İlgili ürün veya model (isteğe bağlı)" value={urun}
                  onChange={e => dosyaSec(dosyalar.map((x,j) => i === j ? { ...x, urun: e.target.value } : x))} />
              </div>)}
              {uyari && <p role="alert">{uyari}</p>}
            </section>
          </>}
          {tur === "denetim" && <DenetimSorulari />}
          {tur === "danismanlik" && <KonuSecimi gruplar={DANISMANLIK_GRUPLARI} />}
          {tur === "egitim" && <KonuSecimi gruplar={egitimler} egitim />}
          {tur !== "urun" && tur !== "denetim" && <label>{tur === "egitim" ? "Her eğitim için katılımcı sayısı" : "Kapsamdaki çalışan sayısı"}<input name="calisan" type="number" min={1} max={tur === "egitim" ? 10000 : 99999} required /></label>}
          {belge && <><p><b>Akreditasyon tercihi</b></p><div className={s.akreditasyon}>
            <label><input type="radio" name="akreditasyon" required value="TÜRKAK" /> TÜRKAK</label>
            <span className={s.ipucu} onPointerEnter={e => { if (e.pointerType === "mouse") ac(true); }} onPointerLeave={e => { if (e.pointerType === "mouse") ac(false); }}>
              <button type="button" aria-label="TÜRKAK tercih önerisi" aria-expanded={ipucu} aria-describedby="turkak" onClick={e => ac(e.detail === 0 || !ipucu || e.currentTarget.matches(":hover") && window.matchMedia("(hover:hover)").matches)} onFocus={e => { if (e.currentTarget.matches(":focus-visible")) ac(true); }} onBlur={() => ac(false)} onKeyDown={e => { if(e.key === "Escape") ac(false); }}>i</button>
              <span role="tooltip" id="turkak" data-acik={ipucu}>Kamu ihalelerine katılıyorsanız TÜRKAK’ı seçmenizi tavsiye ederiz.</span>
            </span>
            <label><input type="radio" name="akreditasyon" required value="Yurt Dışı" /> Yurt Dışı</label>
          </div></>}
        </div>}
      </fieldset>
      {tur && <>
      <fieldset><legend>02　{tur === "denetim" ? "Denetimi talep eden kuruluş" : "Kuruluş bilgileri"}</legend>
        <label>Ticari unvan<input name="firma" required maxLength={300} autoComplete="organization" placeholder="Vergi levhasındaki tam unvan" /></label>
        <label>Merkez adresi<textarea name="merkez" required maxLength={500} placeholder="Vergi levhasındaki açık adres, ilçe ve il" /></label>
        {belge && <><label>Belgelendirilecek yer<select value={yer} onChange={e => sec(e.target.value)}>
          <option>Merkez</option><option>Şube</option><option>Merkez ve şube</option>
        </select></label>
        {yer !== "Merkez" && <label>Belgelendirilecek şube adresleri<textarea name="sube" required maxLength={500} placeholder="Her şubenin açık adresini ayrı satıra yazın." /></label>}
        </>}
      </fieldset>
      <fieldset><legend>03　İletişim bilgileri</legend>
        <label>Yetkili adı ve soyadı<input name="ad" required maxLength={160} autoComplete="name" /></label>
        <div className={s.iki}><label>E-posta<input type="email" required name="email" maxLength={255} autoComplete="email" /></label>
        <label>Telefon<input type="tel" required name="telefon" minLength={10} maxLength={40} autoComplete="tel" /></label></div>
        <label>Eklemek istedikleriniz (isteğe bağlı)<textarea name="mesaj" maxLength={2000} /></label>
      </fieldset>
      <label className={s.onay}><input type="checkbox" name="kvkk" required value="Okudum" /><span><Link href="/kvkk" target="_blank">KVKK Aydınlatma Metni</Link>’ni okudum.</span></label>
      {durum === "hata" && <p role="alert">Başvuru kaydedilemedi. Telefon numaranızı ve zorunlu alanları kontrol edip tekrar deneyin.</p>}
      {durum === "bekle" && <p role="status">{ilerleme}</p>}
      {tur === "urun" && uyari && <p role="alert">{uyari}</p>}
      <button disabled={durum === "bekle"} className="dvn-btn-primary">{durum === "bekle" ? "Gönderiliyor…" : "Başvuruyu gönder"}</button>
      </>}
      </fieldset>
    </form>}
    <aside><h2>Başvurudan sonra</h2><p><b>Teklif hazırlığı</b>Ekibimiz faaliyet kapsamınızı ve adreslerinizi inceleyerek teklifinizi hazırlar.</p><p><b>Kararınız</b>E-posta veya WhatsApp bağlantısından teklifi inceleyip yanıtlayabilirsiniz.</p><p><b>Evrak kontrolü</b>Onayınızdan sonra güncel evraklarınızı yükleyin. {tur === "denetim" ? "Denetim kapsamını ve ziyaret takvimini birlikte netleştireceğiz." : "Merkez ve şube adreslerinizi ayrı ayrı inceleyeceğiz."}</p></aside>
  </div>;
}

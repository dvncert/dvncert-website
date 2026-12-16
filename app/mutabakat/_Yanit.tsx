"use client";

import { useActionState, useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { mutabakatYanitla } from "./actions";

export default function Yanit() {
  const [hata, action, bekliyor] = useActionState(mutabakatYanitla, "");
  const [yanit, setYanit] = useState("");
  const [f, setF] = useState({ adSoyad: "", gorev: "", aciklama: "" });
  const alan = (ad: keyof typeof f) => ({ name: ad, value: f[ad], onChange: (e: { target: { value: string } }) => setF({ ...f, [ad]: e.target.value }), className: "crm-girdi" });
  return (
    <form action={action} onReset={(e) => e.preventDefault()}>
      <fieldset className="crm-secenek">
        <legend>Ekstredeki bakiyeyle mutabık mısınız?</legend>
        <label><input type="radio" name="yanit" value="mutabik" required checked={yanit === "mutabik"} onChange={() => setYanit("mutabik")} /><ThumbsUp size={17} /> Mutabıkız</label>
        <label><input type="radio" name="yanit" value="degil" required checked={yanit === "degil"} onChange={() => setYanit("degil")} /><ThumbsDown size={17} /> Mutabık değiliz</label>
      </fieldset>
      <div className="crm-izgara">
        {yanit === "degil" && <label className="crm-tam">Açıklama: hangi kayıtlar farklı, sizin kayıtlarınızdaki bakiye nedir?<textarea {...alan("aciklama")} required rows={4} maxLength={2000} /></label>}
        <label>Adınız soyadınız<input {...alan("adSoyad")} required maxLength={160} autoComplete="name" /></label>
        <label>Göreviniz<input {...alan("gorev")} required maxLength={160} autoComplete="organization-title" /></label>
      </div>
      {hata && <p role="alert" className="crm-mesaj crm-mesaj-hata" style={{ margin: "0 0 14px" }}>{hata}</p>}
      <button disabled={bekliyor} className="crm-btn crm-btn-ana" style={{ padding: "12px 22px", fontSize: 14 }}>{bekliyor ? "Gönderiliyor" : "Yanıtımı gönder"}</button>
    </form>
  );
}

"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { telHref, whatsapp } from "@/lib/katalog";
import { api } from "@/lib/api";
import { SAATLER } from "@/lib/isletme";
import { useKatalog } from "./veri";

export function Iletisim() {
  const { ayarlar: a } = useKatalog();
  const [durum, setDurum] = useState<"bos" | "gidiyor" | "tamam">("bos");
  const [hata, setHata] = useState("");
  const [yedek, setYedek] = useState("");
  const harita = encodeURIComponent(a.adres);

  async function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setDurum("gidiyor"); setHata("");
    try {
      await api("mesaj-gonder", form);
      setDurum("tamam");
    } catch (h) {
      setHata((h as Error).message);
      setYedek(`Merhaba, ben ${form.get("ad")}. ${form.get("mesaj")}`);
      setDurum("bos");
    }
  }

  return (
    <div className="ilet">
      <div className="ilet-bilgi">
        <h1>Bize ulaşın</h1>
        <p className="giris">En hızlısı WhatsApp. Mutfağınızın ölçüsünü veya bir fotoğrafını gönderirseniz fiyatı daha çabuk konuşuruz.</p>
        <a className="dugme dugme-koyu" target="_blank" rel="noopener" href={whatsapp(a.telefon, "Merhaba, tezgah için bilgi almak istiyorum.")}>WhatsApp’tan yazın</a>
        <dl>
          <dt>Telefon</dt><dd><a href={telHref(a.telefon)}>{a.telefon}</a></dd>
          <dt>E-posta</dt><dd><a href={`mailto:${a.eposta}`}>{a.eposta}</a></dd>
          <dt>Adres</dt><dd>{a.adres}<br /><a target="_blank" rel="noopener" href={`https://www.google.com/maps/dir/?api=1&destination=${harita}`}>Yol tarifi alın</a></dd>
          <dt>Çalışma saatleri</dt><dd>{SAATLER.map((s) => <div key={s.gun}>{s.gun}: {s.saat}</div>)}</dd>
        </dl>
      </div>
      {durum === "tamam" ? (
        <div className="ilet-form tamam" role="status"><h2>Mesajınız bize ulaştı</h2><p>Bıraktığınız telefon veya e-postadan size döneceğiz.</p></div>
      ) : (
        <form className="ilet-form" onSubmit={gonder}>
          <h2>Mesaj bırakın</h2>
          <label>Adınız<input name="ad" required maxLength={80} autoComplete="name" /></label>
          <label>Telefon veya e-posta<input name="iletisim" required maxLength={120} /></label>
          <label>Mesajınız<textarea name="mesaj" required maxLength={2000} rows={5} /></label>
          <label className="tuzak" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          <p className="kvkk-not">Bilgilerinizi yalnızca size dönmek için kullanırız. <Link href="/kvkk/">KVKK aydınlatma metni</Link></p>
          {hata && <p className="hata" role="alert">{hata} <a target="_blank" rel="noopener" href={whatsapp(a.telefon, yedek)}>Mesajı WhatsApp’tan gönderin</a></p>}
          <button className="dugme dugme-sari" disabled={durum === "gidiyor"}>{durum === "gidiyor" ? "Gönderiliyor" : "Mesajı gönderin"}</button>
        </form>
      )}
      <iframe className="harita" title="Haritada yerimiz" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${harita}&output=embed`} />
    </div>
  );
}

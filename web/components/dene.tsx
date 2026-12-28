"use client";
import { useMemo, useState } from "react";
import { kucuk, tamAd, whatsapp, type Tas } from "@/lib/katalog";
import { useKatalog } from "./veri";
import { Ada } from "./ada";

const ONERI = ["Calacatta Veneto", "Marquina Tierra", "Verde Guatemala", "Aizano", "Mocca Mousse", "Teos", "Nocturne", "Hermes", "Rain Forest Brown", "Chida White", "Magnificent", "Alba Via", "New Imperial Red", "Blue Pearl"];

export function Dene() {
  const { taslar, markalar, ayarlar } = useKatalog();
  const secenek = useMemo(() => {
    const s = ONERI.map((ad) => taslar.find((t) => t.ad === ad)).filter((t): t is Tas => !!t);
    return s.length >= 6 ? s : taslar.slice(0, 14);
  }, [taslar]);
  const [id, setId] = useState<string | null>(null);
  const tas = secenek.find((t) => t.id === id) ?? secenek[0];
  if (!tas) return null;
  return (
    <section className="dene" id="dene">
      <div className="dene-yazi">
        <h2>Taşı tezgahta görün</h2>
        <p>Bir taş seçin, adayı sürükleyip çevirin. Aynı denemeyi koleksiyondaki bütün taşlarla yapabilirsiniz.</p>
        <div className="secim" role="group" aria-label="Taş seçin">
          {secenek.map((t) => (
            <button key={t.id} aria-pressed={t.id === tas.id} aria-label={tamAd(t)} title={t.ad} onClick={() => setId(t.id)}>
              <img src={kucuk(t.gorsel)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
        <div className="dene-ad" aria-live="polite">
          <strong>{tas.ad}</strong>
          <span>{markalar.find((m) => m.slug === tas.marka)?.ad} {tas.kod}</span>
        </div>
        <a className="dugme dugme-koyu" target="_blank" rel="noopener" href={whatsapp(ayarlar.telefon, `Merhaba, ${tamAd(tas)} taşı için fiyat almak istiyorum.`)}>
          Bu taş için fiyat sorun
        </a>
      </div>
      <Ada tas={tas} />
    </section>
  );
}

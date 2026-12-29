"use client";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { kucuk, type Marka, type Tas } from "@/lib/katalog";
import { tasAlt } from "@/lib/renk";
import { TONLAR } from "@/lib/ton";

const AZAMI = 8;
const sade = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");

/** Yazılan her kelime taşın adı, kodu, markası veya renginde geçmeli. Adı aranan metinle başlayanlar öne gelir. */
export function taslardaAra(taslar: Tas[], markalar: Marka[], sorgu: string) {
  const q = sade(sorgu.trim());
  if (!q) return taslar;
  const kelimeler = q.split(/\s+/);
  const sira = (t: Tas) => (sade(t.ad).startsWith(q) || t.kod.startsWith(q) ? 0 : sade(t.ad).includes(q) ? 1 : 2);
  return taslar
    .filter((t) => {
      const metin = sade([t.ad, t.kod, markalar.find((m) => m.slug === t.marka)?.ad, TONLAR.find((x) => x.id === t.ton)?.ad].join(" "));
      return kelimeler.every((k) => metin.includes(k));
    })
    .sort((a, b) => sira(a) - sira(b));
}

type Ozellik = { taslar: Tas[]; markalar: Marka[]; deger: string; degistir: (v: string) => void; sec: (id: string) => void; odakla?: boolean };

/** Yazdıkça görselli öneri açan arama kutusu. Öneriler sayfadaki filtreden bağımsız, bütün taşlardan gelir. */
export function Arama({ taslar, markalar, deger, degistir, sec, odakla }: Ozellik) {
  const id = useId();
  const [acik, setAcik] = useState(false);
  const [imlec, setImlec] = useState(-1);
  const sonuc = useMemo(() => (deger.trim() ? taslardaAra(taslar, markalar, deger).slice(0, AZAMI) : []), [taslar, markalar, deger]);
  const goster = acik && deger.trim() !== "";
  const git = (t: Tas) => { setAcik(false); setImlec(-1); sec(t.id); };
  const tasi = (i: number) => { setImlec(i); document.getElementById(`${id}-${i}`)?.scrollIntoView({ block: "nearest" }); };

  const tus = (e: KeyboardEvent) => {
    if (e.key === "Escape" && goster) { e.preventDefault(); setAcik(false); setImlec(-1); }
    else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && sonuc.length) {
      e.preventDefault();
      setAcik(true);
      const n = sonuc.length;
      tasi(e.key === "ArrowDown" ? (imlec + 1) % n : (imlec <= 0 ? n : imlec) - 1);
    } else if (e.key === "Enter" && goster && sonuc[imlec]) { e.preventDefault(); git(sonuc[imlec]); }
  };

  return (
    <div className="ara">
      <label className="gizli" htmlFor={id}>Taş adı, kodu, markası veya rengi arayın</label>
      <input
        id={id} type="search" autoFocus={odakla} placeholder="Ad, kod veya renk: Aizano, 4043" value={deger} autoComplete="off" spellCheck={false}
        role="combobox" aria-autocomplete="list" aria-expanded={goster && sonuc.length > 0} aria-controls={`${id}-liste`}
        aria-activedescendant={goster && sonuc[imlec] ? `${id}-${imlec}` : undefined}
        onChange={(e) => { degistir(e.target.value); setAcik(true); setImlec(-1); }}
        onClick={() => setAcik(true)} onBlur={() => setAcik(false)} onKeyDown={tus}
      />
      <div className="ara-liste" hidden={!goster} onPointerDown={(e) => { if (e.pointerType === "mouse") e.preventDefault(); }} onMouseDown={(e) => e.preventDefault()}>
        <ul id={`${id}-liste`} role="listbox" aria-label="Önerilen taşlar">
          {goster && sonuc.map((t, i) => {
            const marka = markalar.find((m) => m.slug === t.marka)?.ad;
            return (
              <li key={t.id} id={`${id}-${i}`} role="option" aria-selected={i === imlec} onClick={() => git(t)}>
                <img src={kucuk(t.gorsel)} alt={tasAlt(t, marka)} width={52} height={52} style={{ background: t.renk }} />
                <span><strong>{t.ad}</strong><small>{[marka, t.kod].filter(Boolean).join(" ")}</small></span>
              </li>
            );
          })}
        </ul>
        {goster && !sonuc.length && <p>Bu aramaya uyan taş yok.</p>}
      </div>
    </div>
  );
}

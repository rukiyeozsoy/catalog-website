"use client";
import { useEffect, useRef, useState } from "react";

export type Resim = { src: string; alt: string };

/** Dokununca tam ekran açılan fotoğraflar. Telefonun geri tuşu yalnızca büyük fotoğrafı kapatır. */
export function Galeri({ resimler }: { resimler: Resim[] }) {
  const [sira, setSira] = useState<number | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const acik = sira !== null;

  useEffect(() => {
    if (!acik) return;
    const d = ref.current!;
    d.showModal();
    document.documentElement.classList.add("kilit");
    const geri = () => setSira(null);
    addEventListener("popstate", geri);
    return () => { removeEventListener("popstate", geri); d.close(); document.documentElement.classList.remove("kilit"); };
  }, [acik]);

  const ac = (i: number) => { history.pushState({ ...history.state, buyuk: true }, ""); setSira(i); };
  const kapat = () => history.back();
  const gec = (yon: number) => setSira((s) => (s === null ? s : (s + yon + resimler.length) % resimler.length));
  const cok = resimler.length > 1;

  return (
    <>
      {resimler.map((r, i) => (
        <button key={r.src} type="button" className="foto" aria-label={`Büyütün: ${r.alt}`} onClick={() => ac(i)}><img src={r.src} alt={r.alt} loading="lazy" /></button>
      ))}
      {acik && (
        <dialog
          ref={ref} className="buyuk" aria-label="Fotoğraf"
          onCancel={(e) => { e.preventDefault(); kapat(); }}
          onClick={(e) => { if (e.target === e.currentTarget) kapat(); }}
          onKeyDown={(e) => { if (cok && e.key === "ArrowRight") gec(1); if (cok && e.key === "ArrowLeft") gec(-1); }}
        >
          <img src={resimler[sira].src} alt={resimler[sira].alt} />
          <div className="buyuk-alt">
            {cok && <button type="button" className="dugme dugme-cizgi" onClick={() => gec(-1)}>Önceki</button>}
            {cok && <button type="button" className="dugme dugme-cizgi" onClick={() => gec(1)}>Sonraki</button>}
            <button type="button" className="dugme dugme-sari" onClick={kapat}>Kapat</button>
          </div>
        </dialog>
      )}
    </>
  );
}

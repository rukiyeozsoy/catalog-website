"use client";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import type { Tas } from "@/lib/katalog";

const DOLAPLAR = [
  { ad: "Yeşil", renk: "#5f7a63" },
  { ad: "Beyaz", renk: "#e9ebe8" },
  { ad: "Antrasit", renk: "#3a3f41" },
  { ad: "Meşe", renk: "#b48c5c", ahsap: true },
];

/** Küçük taş görselini aynalayarak dikişsiz tekrar eden bir desene çevirir. */
function useDesen(src: string) {
  const [desen, setDesen] = useState<{ src: string; url: string } | null>(null);
  useEffect(() => {
    let iptal = false;
    const im = new Image();
    im.onload = () => {
      if (iptal) return;
      const k = Math.min(1, 512 / Math.max(im.width, im.height));
      const pay = 0.03; // kenar gölgeleri desende çizgi yapmasın
      const w = Math.round(im.width * k), h = Math.round(im.height * k);
      const c = document.createElement("canvas");
      c.width = w * 2; c.height = h * 2;
      const x = c.getContext("2d");
      if (!x) return;
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        x.setTransform(sx, 0, 0, sy, sx < 0 ? w * 2 : 0, sy < 0 ? h * 2 : 0);
        x.drawImage(im, im.width * pay, im.height * pay, im.width * (1 - 2 * pay), im.height * (1 - 2 * pay), 0, 0, w, h);
      }
      setDesen({ src, url: `url(${c.toDataURL("image/jpeg", 0.85)})` });
    };
    im.src = src;
    return () => { iptal = true; };
  }, [src]);
  return desen?.src === src ? desen.url : `url(${src})`;
}

const YUZLER = ["on", "arka", "sag", "sol", "ust"] as const;
type Kutu = { w: number; h: number; d: number; x?: number; y?: number; z?: number; tur: string; ust?: React.ReactNode; on?: React.ReactNode };

function Kup({ w, h, d, x = 0, y = 0, z = 0, tur, ust, on }: Kutu) {
  return (
    <div className={"kup kup-" + tur} style={{ "--w": w, "--h": h, "--d": d, "--x": x, "--y": y, "--z": z } as CSSProperties}>
      {YUZLER.map((f) => <div key={f} className={"yuz yuz-" + f}>{f === "ust" ? ust : f === "on" && on}</div>)}
    </div>
  );
}

/** Gövde, baza ve öne çıkan ayrı kapaklar. Zemin y=45, tezgahın altı y=-41. */
function Dolaplar({ w, yanPanel }: { w: number; yanPanel: boolean }) {
  const goz = w / 3, ara = 0.8;
  return (
    <>
      <Kup tur="govde" w={w} h={76} d={82} y={-3} />
      <Kup tur="baza" w={w} h={10} d={70} y={40} />
      {[-goz, 0, goz].map((x) => (
        <Fragment key={x}>
          <Kup tur="dolap ust-sira" w={goz - ara} h={21} d={2} x={x} y={-29} z={42} on={<span className="kulp-golge" />} />
          <Kup tur="dolap" w={goz - ara} h={52.7} d={2} x={x} y={8.65} z={42} on={<span className="kulp-golge" />} />
          <Kup tur="kulp" w={26} h={1.3} d={1.3} x={x} y={-34} z={45.4} />
          <Kup tur="kulp" w={26} h={1.3} d={1.3} x={x} y={-12.2} z={45.4} />
          <Kup tur="dolap ust-sira" w={goz - ara} h={74.5} d={2} x={x} y={-2.25} z={-42} />
        </Fragment>
      ))}
      {yanPanel && [-1, 1].map((s) => <Kup key={s} tur="dolap ust-sira" w={2} h={86} d={86} x={s * (w / 2 + 1)} y={2} />)}
    </>
  );
}

export function Ada({ tas }: { tas: Tas }) {
  const desen = useDesen(tas.gorsel);
  const [dolap, setDolap] = useState(DOLAPLAR[0]);
  const [selale, setSelale] = useState(true);
  const [aci, setAci] = useState(-32);
  const dokunuldu = useRef(false);
  const sahne = useRef<HTMLDivElement>(null);
  const surukle = useRef<{ x: number; aci: number } | null>(null);

  // Kullanıcı dokunana kadar, yalnızca ekrandayken yavaşça salınır.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, t0 = 0;
    const adim = (t: number) => {
      if (dokunuldu.current) return;
      t0 ||= t;
      setAci(-32 + Math.sin((t - t0) / 2600) * 20);
      raf = requestAnimationFrame(adim);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(adim);
    });
    io.observe(sahne.current!);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  // Düğme basılı tutuldukça döner; açı sınırsızdır.
  const donus = useRef(0);
  const birak = () => cancelAnimationFrame(donus.current);
  useEffect(() => () => cancelAnimationFrame(donus.current), []);
  const basili = (yon: number) => {
    dokunuldu.current = true;
    birak();
    let once = performance.now();
    const adim = (t: number) => {
      const gecen = Math.max(0, t - once);
      once = t;
      setAci((a) => a + yon * gecen * 0.09);
      donus.current = requestAnimationFrame(adim);
    };
    donus.current = requestAnimationFrame(adim);
  };
  const dondurDugmesi = (yon: number, ad: string, ok: string) => (
    <button
      type="button" className="dondur-dugme" aria-label={ad} title={ad}
      onPointerDown={(e) => { if (e.button === 0) { e.currentTarget.setPointerCapture(e.pointerId); basili(yon); } }}
      onPointerUp={birak} onPointerCancel={birak} onLostPointerCapture={birak} onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => { if (e.detail === 0) { dokunuldu.current = true; setAci((a) => a + yon * 15); } }} // klavye
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={ok} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
  return (
    <div className="ada-kap">
      <div
        ref={sahne}
        className="ada-sahne"
        role="img"
        aria-label={`${tas.ad} taşıyla kaplanmış mutfak adası`}
        onPointerDown={(e) => { dokunuldu.current = true; surukle.current = { x: e.clientX, aci }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (surukle.current) setAci(surukle.current.aci + (e.clientX - surukle.current.x) * 0.45); }}
        onPointerUp={() => { surukle.current = null; }}
        onPointerCancel={() => { surukle.current = null; }}
      >
        <div className={dolap.ahsap ? "ada ahsap" : "ada"} style={{ "--aci": `${aci}deg`, "--tas": desen, "--dolap": dolap.renk } as CSSProperties}>
          <div className="ada-golge" />
          <Dolaplar w={selale ? 229 : 226} yanPanel={!selale} />
          {selale && <><Kup tur="tas" w={5} h={86} d={100} x={-117.5} y={2} /><Kup tur="tas" w={5} h={86} d={100} x={117.5} y={2} /></>}
          <Kup tur="tas" w={240} h={5} d={100} y={-43.5} ust={<span className="eviye" />} />
          <Kup tur="metal" w={2.6} h={30} d={2.6} x={52} y={-61} z={-33} />
          <Kup tur="metal" w={2.6} h={2.6} d={22} x={52} y={-75} z={-23} />
        </div>
      </div>
      <div className="ada-ayar">
        <div className="dondur" role="group" aria-label="Adayı döndür">
          {dondurDugmesi(-1, "Sola döndür", "M4 5v5h5M4.6 10a8 8 0 1 1-.4 4.5")}
          <span>Döndür</span>
          {dondurDugmesi(1, "Sağa döndür", "M20 5v5h-5M19.4 10a8 8 0 1 0 .4 4.5")}
        </div>
        <fieldset>
          <legend>Dolap</legend>
          {DOLAPLAR.map((d) => (
            <button type="button" key={d.ad} className="dolap-renk" style={{ background: d.renk }} aria-label={d.ad} aria-pressed={dolap === d} title={d.ad} onClick={() => setDolap(d)} />
          ))}
        </fieldset>
        <label className="onay"><input type="checkbox" checked={selale} onChange={(e) => setSelale(e.target.checked)} /> Yan paneller de taş</label>
      </div>
    </div>
  );
}

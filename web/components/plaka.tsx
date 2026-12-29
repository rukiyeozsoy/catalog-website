"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

/** Damarsız zemin üstüne, dikişten dışa doğru açılan damarlı katman. Sol yarı sağın aynasıdır. */
const Yarim = ({ yon }: { yon: "sol" | "sag" }) => (
  <div className={`yarim yarim-${yon}`} aria-hidden="true">
    <img src="/plaka/zemin.webp" alt="" fetchPriority="high" />
    <img className="damar" src="/plaka/damar.webp" alt="" fetchPriority="high" />
  </div>
);

export function Plaka() {
  const kok = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = kok.current!;
    let bekle = 0, x = 0, y = 0;
    const guncelle = () => {
      bekle = 0;
      // Biraz kaydırınca kendiliğinden açılır, en üste dönünce kapanır. Aradaki boşluk titremeyi önler.
      if (scrollY > 24) el.setAttribute("data-acildi", "");
      else if (scrollY < 4) el.removeAttribute("data-acildi");
      if (x || y) { el.style.setProperty("--fx", `${x}px`); el.style.setProperty("--fy", `${y}px`); }
    };
    const iste = () => { bekle ||= requestAnimationFrame(guncelle); };
    const fare = (e: PointerEvent) => { if (e.pointerType !== "touch") { x = e.clientX; y = e.clientY; iste(); } };
    guncelle();
    addEventListener("scroll", iste, { passive: true });
    addEventListener("resize", iste);
    el.addEventListener("pointermove", fare);
    return () => {
      cancelAnimationFrame(bekle);
      removeEventListener("scroll", iste); removeEventListener("resize", iste); el.removeEventListener("pointermove", fare);
    };
  }, []);

  return (
    <section className="plaka" ref={kok}>
      <div className="plaka-sahne">
        <img className="plaka-foto" src="/isler/is-2.webp" fetchPriority="low" alt="Yeşil dolaplı mutfakta damarlı taş tezgah ve aynı taştan tezgah arası" />
        <Yarim yon="sol" />
        <Yarim yon="sag" />
        <div className="plaka-isik" aria-hidden="true" />
        <div className="plaka-yazi">
          <h1>Mutfağınızın taşını birlikte seçelim</h1>
          <p>2004’ten beri İstanbul’da mutfak ve banyo tezgahı yapıyoruz.</p>
          <div className="dugmeler">
            <Link className="dugme dugme-sari" href="/koleksiyon/">Taşlara bakın</Link>
            <a className="dugme dugme-cizgi" href="#dene">Tezgahta deneyin</a>
          </div>
        </div>
        <p className="plaka-alt">Tezgah ve tezgah arası aynı taştan. Kendi işlerimizden biri.</p>
      </div>
    </section>
  );
}

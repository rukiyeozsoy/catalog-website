"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { kucuk, markaYolu, type Tas } from "@/lib/katalog";
import { useKatalog } from "./veri";

/** Her markadan olabildiğince farklı tonlarda örnek seçer. */
function ornekler(taslar: Tas[], adet: number) {
  const kume = new Map<string, Tas[]>();
  for (const t of taslar) kume.set(t.ton, [...(kume.get(t.ton) ?? []), t]);
  const sonuc: Tas[] = [];
  for (let i = 0; sonuc.length < Math.min(adet, taslar.length); i++)
    for (const g of kume.values()) if (g[i] && sonuc.length < adet) sonuc.push(g[i]);
  return sonuc;
}

export function Raf() {
  const { taslar, markalar } = useKatalog();
  return (
    <section className="raf">
      <div className="raf-bas">
        <h2>{taslar.length} taş, {markalar.length} koleksiyon</h2>
        <Link href="/koleksiyon/">Hepsine bakın</Link>
      </div>
      <div className="raf-kolonlar">
        {markalar.map((m, i) => {
          const kendi = taslar.filter((t) => t.marka === m.slug);
          if (!kendi.length) return null;
          return (
            <Link key={m.slug} href={markaYolu(m.slug)} className="kolon" style={{ "--i": i % 2 ? 1 : -1 } as CSSProperties}>
              <span className="kolon-tas" aria-hidden="true">
                <span>{ornekler(kendi, 6).map((t) => <img key={t.id} src={kucuk(t.gorsel)} alt="" loading="lazy" style={{ background: t.renk }} />)}</span>
              </span>
              <span className="kolon-ad">{m.ad}<small>{kendi.length} taş</small></span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

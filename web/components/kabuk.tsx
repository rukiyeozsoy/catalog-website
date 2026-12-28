"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { markaYolu, telHref, whatsapp } from "@/lib/katalog";
import { useKatalog } from "./veri";

export function Logo() {
  return (
    <svg viewBox="7 11 50 36" width="50" height="36" aria-hidden="true">
      <rect x="19" y="21" width="14" height="24" fill="#e2cb6e" />
      <path d="M9 45h7V34l22-11V13H27v29h23V32l-12-7v20h17" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

const LINKLER = [
  ["/koleksiyon/", "Taşlar"],
  ["/rehber/", "Rehber"],
  ["/hakkimizda/", "Hakkımızda"],
  ["/iletisim/", "İletişim"],
];

export function Ust() {
  const yol = usePathname();
  const { ayarlar } = useKatalog();
  const [acikYol, setAcikYol] = useState<string | null>(null);
  const acik = acikYol === yol;
  return (
    <header className={"ust" + (yol === "/" ? " ust-koyu" : "") + (acik ? " ust-acik" : "")}>
      <Link href="/" className="marka-adi">
        <Logo />
        <span>Özsoy Mermer</span>
      </Link>
      <button className="menu-dugme" aria-expanded={acik} aria-controls="menu" onClick={() => setAcikYol(acik ? null : yol)}>
        {acik ? "Kapat" : "Menü"}
      </button>
      <nav id="menu" aria-label="Ana menü">
        {LINKLER.map(([h, ad]) => (
          <Link key={h} href={h} aria-current={yol.startsWith(h) ? "page" : undefined}>{ad}</Link>
        ))}
        <a className="dugme dugme-sari" href={whatsapp(ayarlar.telefon, "Merhaba, tezgah için bilgi almak istiyorum.")} target="_blank" rel="noopener">
          WhatsApp’tan yazın
        </a>
      </nav>
    </header>
  );
}

export function Alt() {
  const { ayarlar: a, markalar } = useKatalog();
  return (
    <footer className="alt">
      <div className="alt-ic">
        <div className="alt-ad"><Logo /> Özsoy Mermer</div>
        <address>
          <p>{a.adres}</p>
          <p><a href={telHref(a.telefon)}>{a.telefon}</a></p>
          <p><a href={`mailto:${a.eposta}`}>{a.eposta}</a></p>
          {a.instagram && <p><a href={`https://www.instagram.com/${a.instagram}/`} target="_blank" rel="noopener">Instagram: @{a.instagram}</a></p>}
        </address>
        <ul>
          {markalar.map((m) => <li key={m.slug}><Link href={markaYolu(m.slug)}>{m.ad}</Link></li>)}
        </ul>
      </div>
      <p className="alt-not">Taş renkleri ekrana göre değişebilir. Karar vermeden önce numuneyi yerinde görün.</p>
    </footer>
  );
}

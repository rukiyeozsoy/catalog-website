"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { markaliAd, markaYolu, tasYolu, telHref, whatsapp } from "@/lib/katalog";
import { RENKLER } from "@/lib/renk";
import { Arama } from "./ara";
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
  const router = useRouter();
  const { ayarlar, taslar, markalar } = useKatalog();
  const [araYol, setAraYol] = useState<string | null>(null);
  const [sorgu, setSorgu] = useState("");
  const araAcik = araYol === yol;
  const tasaGit = (id: string) => {
    setAraYol(null); setSorgu("");
    const hedef = tasYolu(id);
    // Panelden sonradan eklenen taşın sayfası yoktur; koleksiyondaki pencere tam yüklemeyle açılır.
    if (hedef.startsWith("/tas/")) router.push(hedef); else location.assign(hedef);
  };
  const [acikYol, setAcikYol] = useState<string | null>(null);
  const acik = acikYol === yol;
  // Menü hep üstte kalır; sayfa kayınca okunabilsin diye zemini dolar.
  const [dolu, setDolu] = useState(false);
  useEffect(() => {
    const bak = () => setDolu(scrollY > 8);
    bak();
    addEventListener("scroll", bak, { passive: true });
    return () => removeEventListener("scroll", bak);
  }, []);
  return (
    <header className={"ust" + (yol === "/" ? " ust-koyu" : "") + (dolu || araAcik ? " ust-dolu" : "") + (acik ? " ust-acik" : "")}>
      <Link href="/" className="marka-adi">
        <Logo />
        <span>Özsoy Mermer</span>
      </Link>
      <button className="ara-dugme" aria-expanded={araAcik} aria-controls="ust-ara" aria-label={araAcik ? "Aramayı kapatın" : "Taş arayın"} title="Taş arayın" onClick={() => { setAcikYol(null); setAraYol(araAcik ? null : yol); }}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={araAcik ? "M6 6l12 12M18 6L6 18" : "M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L20 20"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
      <button className="menu-dugme" aria-expanded={acik} aria-controls="menu" onClick={() => { setAraYol(null); setAcikYol(acik ? null : yol); }}>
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
      <div id="ust-ara" className="ust-ara" hidden={!araAcik} onKeyDown={(e) => { if (e.key === "Escape" && !e.defaultPrevented) setAraYol(null); }}>
        {araAcik && <Arama taslar={taslar} markalar={markalar} deger={sorgu} degistir={setSorgu} sec={tasaGit} odakla />}
      </div>
    </header>
  );
}

/** Mobilde ekranın altında duran hızlı iletişim. Taş sayfasındaysa mesaj o taşın adıyla başlar. */
export function HizliIletisim() {
  const yol = usePathname();
  const { ayarlar: a, taslar, markalar } = useKatalog();
  const tas = taslar.find((t) => yol === `/tas/${t.id}/`);
  const ad = tas && `${markaliAd(tas, markalar.find((m) => m.slug === tas.marka)?.ad)}${tas.kod ? ` ${tas.kod}` : ""}`;
  return (
    <div className="hizli" role="region" aria-label="Hızlı iletişim">
      <a className="dugme dugme-sari" target="_blank" rel="noopener" href={whatsapp(a.telefon, ad ? `Merhaba, ${ad} taşı için fiyat almak istiyorum.` : "Merhaba, tezgah için bilgi almak istiyorum.")}>WhatsApp’tan yazın</a>
      <a className="dugme dugme-cizgi" href={telHref(a.telefon)}>Arayın</a>
    </div>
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
          {RENKLER.map((r) => <li key={r.id}><Link href={`/renk/${r.id}/`}>{r.uzunAd} tezgah</Link></li>)}
        </ul>
      </div>
      <p className="alt-not">Taş renkleri ekrana göre değişebilir. Karar vermeden önce numuneyi yerinde görün. <Link href="/kvkk/">KVKK aydınlatma metni</Link></p>
    </footer>
  );
}

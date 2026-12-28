"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { benzerler, kucuk, malzeme, markaYolu, tamAd, tasYolu, whatsapp, type Tas } from "@/lib/katalog";
import { TONLAR } from "@/lib/ton";
import { useKatalog } from "./veri";
import { Ada } from "./ada";

const sade = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");

/** Destekleyen tarayıcıda geçişi canlandırır, desteklemeyende doğrudan uygular. */
function gecis(is: () => void) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return void is();
  return document.startViewTransition(() => flushSync(is));
}

export function Koleksiyon({ marka: sabit }: { marka?: string }) {
  const { taslar, markalar } = useKatalog();
  const [sorguMarka, setSorguMarka] = useState<string | null>(null);
  const [ton, setTon] = useState<string | null>(null);
  const [ara, setAra] = useState("");
  const [secili, setSecili] = useState<string | null>(null);
  const marka = sabit ?? sorguMarka;

  useEffect(() => {
    const oku = () => {
      const q = new URLSearchParams(location.search);
      setSorguMarka(q.get("marka"));
      setSecili(q.get("tas"));
    };
    oku();
    addEventListener("popstate", oku);
    return () => removeEventListener("popstate", oku);
  }, []);

  const markadakiler = useMemo(() => (marka ? taslar.filter((t) => t.marka === marka) : taslar), [taslar, marka]);
  const liste = useMemo(() => {
    const a = sade(ara.trim());
    return markadakiler.filter((t) => (!ton || t.ton === ton) && (!a || sade(`${t.ad} ${t.kod}`).includes(a)));
  }, [markadakiler, ton, ara]);
  const tas = taslar.find((t) => t.id === secili);
  const markaAdi = markalar.find((m) => m.slug === marka)?.ad;

  const ozet = useMemo(() => {
    const say = TONLAR.map((t) => [t.ad.toLocaleLowerCase("tr"), markadakiler.filter((x) => x.ton === t.id).length] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const tonlar = say.slice(0, 3).map(([ad, n]) => `${n} ${ad}`).join(", ");
    const tur = marka ? malzeme(marka) : null;
    if (!marka) return `${taslar.length} kuvars ve granit tezgah taşı bir arada. En çok seçenek şu tonlarda: ${tonlar}. Taşa dokunup 3D mutfak adasında deneyin.`;
    if (tur === "granit") return `${markadakiler.length} doğal granit var: ${tonlar} ve diğerleri. Granitte her plaka farklıdır, karar vermeden önce kullanılacak plakayı görün.`;
    return `${markaAdi ?? "Bu"} koleksiyonunda ${markadakiler.length} ${tur ? `${tur} ` : ""}tezgah rengi var: ${tonlar}${say.length > 3 ? " ve diğerleri" : ""}.${tur ? " Kuvars yüzey gözeneksizdir, koruyucu sürmek gerekmez." : ""}`;
  }, [taslar, markadakiler, marka, markaAdi]);

  const sec = (id: string | null) => {
    const kaynak = document.querySelector<HTMLElement>(`[data-tas="${id ?? secili}"] img`);
    const u = new URL(location.href);
    if (id) u.searchParams.set("tas", id); else u.searchParams.delete("tas");
    history.replaceState(history.state, "", u);
    if (id && !secili && kaynak) kaynak.style.viewTransitionName = "secili-tas";
    const g = gecis(() => {
      if (id && kaynak) kaynak.style.viewTransitionName = "";
      setSecili(id);
      if (!id && kaynak) kaynak.style.viewTransitionName = "secili-tas";
    });
    const temizle = () => { if (kaynak) kaynak.style.viewTransitionName = ""; };
    if (g) g.finished.finally(temizle); else temizle();
  };

  return (
    <div className="kol">
      <div className="kol-bas">
        <h1>{markaAdi ? (marka === "granit" ? "Granit taşlar" : `${markaAdi} taşları`) : "Mutfak tezgahı taşları"}</h1>
        <label className="ara">
          <span className="gizli">Taş adı veya kodu arayın</span>
          <input type="search" placeholder="Ad veya kod: Aizano, 4043" value={ara} onChange={(e) => setAra(e.target.value)} />
        </label>
      </div>
      <p className="kol-metin">{ozet}</p>
      <div className="filtre">
        <nav aria-label="Koleksiyonlar">
          <Link href="/koleksiyon/" scroll={false} aria-current={!marka ? "page" : undefined} onClick={() => setSorguMarka(null)}>Hepsi</Link>
          {markalar.map((m) => (
            <Link key={m.slug} href={markaYolu(m.slug)} scroll={false} aria-current={marka === m.slug ? "page" : undefined} onClick={() => setSorguMarka(m.slug)}>{m.ad}</Link>
          ))}
        </nav>
        <div className="tonlar" role="group" aria-label="Renk tonu">
          {TONLAR.filter((t) => markadakiler.some((x) => x.ton === t.id)).map((t) => (
            <button key={t.id} className={"ton ton-" + t.id} aria-pressed={ton === t.id} onClick={() => gecis(() => setTon(ton === t.id ? null : t.id))}>{t.ad}</button>
          ))}
        </div>
      </div>
      <p className="sonuc" aria-live="polite">{liste.length} taş</p>
      {liste.length ? (
        <ul className="izgara">
          {liste.map((t) => (
            <li key={t.id}>
              <a
                href={tasYolu(t.id)}
                data-tas={t.id}
                onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); sec(t.id); }}
              >
                <span className="kare" style={{ background: t.renk }}><img src={kucuk(t.gorsel)} alt={`${t.ad} taş yüzeyi`} loading="lazy" decoding="async" /></span>
                <span className="kart-ad">{t.ad}</span>
                <span className="kart-kod">{[!marka && markalar.find((m) => m.slug === t.marka)?.ad, t.kod].filter(Boolean).join(" ")}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <div className="bos">
          <p>Bu aramaya uyan taş yok.</p>
          <button className="dugme dugme-koyu" onClick={() => { setAra(""); setTon(null); }}>Filtreleri temizleyin</button>
        </div>
      )}
      {tas && <Detay tas={tas} sec={sec} />}
    </div>
  );
}

function Detay({ tas, sec }: { tas: Tas; sec: (id: string | null) => void }) {
  const { taslar, markalar, ayarlar } = useKatalog();
  const ref = useRef<HTMLDialogElement>(null);
  const [adada, setAdada] = useState(false);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    document.documentElement.classList.add("kilit");
    return () => { d.close(); document.documentElement.classList.remove("kilit"); };
  }, []);
  const benzer = useMemo(() => {
    return benzerler(taslar, tas);
  }, [taslar, tas]);

  return (
    <dialog
      ref={ref}
      className="detay"
      aria-labelledby="detay-ad"
      onCancel={(e) => { e.preventDefault(); sec(null); }}
      onClick={(e) => { if (e.target === e.currentTarget) sec(null); }}
    >
      <div className="detay-ic">
        <div className="detay-gorsel">
          {adada ? <Ada tas={tas} /> : <img key={tas.id} src={tas.gorsel} alt={`${tas.ad} taş yüzeyi`} style={{ background: tas.renk }} />}
        </div>
        <div className="detay-yazi">
          <button className="kapat" onClick={() => sec(null)}>Kapat</button>
          <h2 id="detay-ad">{tas.ad}</h2>
          <dl>
            <dt>Koleksiyon</dt><dd>{markalar.find((m) => m.slug === tas.marka)?.ad}</dd>
            {tas.kod && <><dt>Kod</dt><dd>{tas.kod}</dd></>}
            <dt>Ton</dt><dd>{TONLAR.find((t) => t.id === tas.ton)?.ad}</dd>
          </dl>
          <div className="dugmeler">
            <a className="dugme dugme-sari" target="_blank" rel="noopener" href={whatsapp(ayarlar.telefon, `Merhaba, ${tamAd(tas)} taşı için fiyat almak istiyorum.`)}>WhatsApp’tan fiyat sorun</a>
            <button className="dugme dugme-cizgi" aria-pressed={adada} onClick={() => setAdada(!adada)}>{adada ? "Taşı yakından görün" : "Tezgahta görün"}</button>
          </div>
          {tasYolu(tas.id).startsWith("/tas/") && <p><Link href={tasYolu(tas.id)}>{tas.ad} sayfasını açın</Link></p>}
          {benzer.length > 0 && (
            <div className="benzer">
              <h3>Benzer taşlar</h3>
              <div>{benzer.map((t) => <button key={t.id} title={t.ad} aria-label={t.ad} onClick={() => sec(t.id)}><img src={kucuk(t.gorsel)} alt="" /></button>)}</div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

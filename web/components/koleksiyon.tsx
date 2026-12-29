"use client";
import Link from "next/link";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { benzerler, kucuk, malzeme, markaliAd, markaYolu, tamAd, tasYolu, whatsapp, type Tas } from "@/lib/katalog";
import { RENKLER, tasAlt } from "@/lib/renk";
import { TONLAR, type Ton } from "@/lib/ton";
import { useKatalog } from "./veri";
import { Ada } from "./ada";
import { Paylas } from "./paylas";
import { Arama, taslardaAra } from "./ara";

const SAYFA = 24;

/** Destekleyen tarayıcıda geçişi canlandırır, desteklemeyende doğrudan uygular. */
function gecis(is: () => void) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return void is();
  const g = document.startViewTransition(() => flushSync(is));
  g.ready.catch(() => {}); // yeni geçiş başlayınca eskisi atlanır, hata değildir
  return g;
}

export function Koleksiyon({ marka: sabit, renk }: { marka?: string; renk?: Ton }) {
  const { taslar, markalar } = useKatalog();
  const [sorguMarka, setSorguMarka] = useState<string | null>(null);
  const [ton, setTon] = useState<string | null>(null);
  const [ara, setAra] = useState("");
  const [secili, setSecili] = useState<string | null>(null);
  const marka = sabit ?? sorguMarka;
  const renkBilgi = RENKLER.find((r) => r.id === renk);

  // Süzgeç değişince liste baştan, ilk 24 taşla başlar.
  const suzgec = [marka, renk, ton, ara].join("|");
  const [dahaFazla, setDahaFazla] = useState({ suzgec, adet: SAYFA });
  const adet = dahaFazla.suzgec === suzgec ? dahaFazla.adet : SAYFA;

  const markadakiler = useMemo(() => taslar.filter((t) => (!marka || t.marka === marka) && (!renk || t.ton === renk)), [taslar, marka, renk]);
  const liste = useMemo(() => taslardaAra(markadakiler.filter((t) => !ton || t.ton === ton), markalar, ara), [markadakiler, markalar, ton, ara]);
  const tas = taslar.find((t) => t.id === secili);
  const markaAdi = markalar.find((m) => m.slug === marka)?.ad;

  const ozet = useMemo(() => {
    if (renkBilgi) return renkBilgi.metin;
    const say = TONLAR.map((t) => [t.ad.toLocaleLowerCase("tr"), markadakiler.filter((x) => x.ton === t.id).length] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const tonlar = say.slice(0, 3).map(([ad, n]) => `${n} ${ad}`).join(", ");
    const tur = marka ? malzeme(marka) : null;
    if (!marka) return `${taslar.length} kuvars ve granit tezgah taşı bir arada. En çok seçenek şu tonlarda: ${tonlar}. Taşa dokunup 3D mutfak adasında deneyin.`;
    if (tur === "granit") return `${markadakiler.length} doğal granit var: ${tonlar} ve diğerleri. Granitte her plaka farklıdır, karar vermeden önce kullanılacak plakayı görün.`;
    return `${markaAdi ?? "Bu"} koleksiyonunda ${markadakiler.length} ${tur ? `${tur} ` : ""}tezgah rengi var: ${tonlar}${say.length > 3 ? " ve diğerleri" : ""}.${tur ? " Kuvars yüzey gözeneksizdir, koruyucu sürmek gerekmez." : ""}`;
  }, [taslar, markadakiler, marka, markaAdi, renkBilgi]);

  const goster = (id: string | null) => {
    if (id === secili) return;
    const kaynak = document.querySelector<HTMLElement>(`[data-tas="${id ?? secili}"] img`);
    if (id && !secili && kaynak) kaynak.style.viewTransitionName = "secili-tas";
    const g = gecis(() => {
      if (id && kaynak) kaynak.style.viewTransitionName = "";
      setSecili(id);
      if (!id && kaynak) kaynak.style.viewTransitionName = "secili-tas";
    });
    const temizle = () => { if (kaynak) kaynak.style.viewTransitionName = ""; };
    if (g) g.finished.finally(temizle); else temizle();
  };

  /** Pencere geçmişe eklenir ki telefonun geri tuşu sayfadan çıkarmasın, yalnızca pencereyi kapatsın. */
  const sec = (id: string | null) => {
    if (!id && history.state?.tasAcik) return history.back(); // kapanışı popstate yapar
    const u = new URL(location.href);
    if (id) u.searchParams.set("tas", id); else u.searchParams.delete("tas");
    if (id && !secili) history.pushState({ ...history.state, tasAcik: true }, "", u);
    else history.replaceState(history.state, "", u);
    goster(id);
  };

  const adrestenOku = useEffectEvent((ilk: boolean) => {
    const q = new URLSearchParams(location.search);
    setSorguMarka(q.get("marka"));
    if (ilk) setSecili(q.get("tas")); else goster(q.get("tas"));
  });
  useEffect(() => {
    const oku = () => adrestenOku(false);
    adrestenOku(true);
    addEventListener("popstate", oku);
    return () => removeEventListener("popstate", oku);
  }, []);

  return (
    <div className="kol">
      <div className="kol-bas">
        <h1>{renkBilgi ? `${renkBilgi.uzunAd} mutfak tezgahı` : markaAdi ? `${markaAdi} tezgah renkleri` : "Mutfak tezgahı taşları"}</h1>
        <Arama taslar={taslar} markalar={markalar} deger={ara} degistir={setAra} sec={sec} />
      </div>
      <p className="kol-metin">{ozet}</p>
      <div className="filtre">
        <nav aria-label="Koleksiyonlar">
          <Link href="/koleksiyon/" scroll={false} aria-current={!marka && !renk ? "page" : undefined} onClick={() => setSorguMarka(null)}>Hepsi</Link>
          {markalar.map((m) => (
            <Link key={m.slug} href={markaYolu(m.slug)} scroll={false} aria-current={marka === m.slug ? "page" : undefined} onClick={() => setSorguMarka(m.slug)}>{m.ad}</Link>
          ))}
        </nav>
        {renk ? (
          <nav className="tonlar" aria-label="Renkler">
            {RENKLER.map((r) => <Link key={r.id} href={`/renk/${r.id}/`} scroll={false} className={"ton ton-" + r.id} aria-current={r.id === renk ? "page" : undefined}>{r.ad}</Link>)}
          </nav>
        ) : <div className="tonlar" role="group" aria-label="Renk tonu">
          {TONLAR.filter((t) => markadakiler.some((x) => x.ton === t.id)).map((t) => (
            <button key={t.id} className={"ton ton-" + t.id} aria-pressed={ton === t.id} onClick={() => gecis(() => setTon(ton === t.id ? null : t.id))}>{t.ad}</button>
          ))}
        </div>}
      </div>
      <p className="sonuc" aria-live="polite">{liste.length} taş</p>
      {liste.length ? (
        <ul className="izgara">
          {/* Fazlası gizli ama HTML’de durur: arama motorları bütün taş bağlantılarını görür. */}
          {liste.map((t, i) => (
            <li key={t.id} hidden={i >= adet}>
              <a
                href={tasYolu(t.id)}
                data-tas={t.id}
                onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); sec(t.id); }}
              >
                <span className="kare" style={{ background: t.renk }}><img src={kucuk(t.gorsel)} alt={tasAlt(t, markalar.find((m) => m.slug === t.marka)?.ad)} loading="lazy" decoding="async" /></span>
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
      {liste.length > adet && (
        <div className="daha">
          <p>{liste.length} taştan {adet} tanesini görüyorsunuz.</p>
          <button className="dugme dugme-koyu" onClick={() => setDahaFazla({ suzgec, adet: adet + SAYFA })}>Daha fazla gösterin</button>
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
          {adada ? <Ada tas={tas} /> : <img key={tas.id} src={tas.gorsel} alt={tasAlt(tas, markalar.find((m) => m.slug === tas.marka)?.ad)} style={{ background: tas.renk }} />}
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
            <Paylas tas={tas} ad={markaliAd(tas, markalar.find((m) => m.slug === tas.marka)?.ad)} />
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

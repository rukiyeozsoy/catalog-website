"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { api, csrfAyarla, OturumHatasi } from "@/lib/api";
import { whatsapp, type Ayarlar, type Katalog, type Marka, type Tas } from "@/lib/katalog";
import { hex, tonBul, TONLAR, type Ton } from "@/lib/ton";
import { Logo } from "./kabuk";

type Mesaj = { id: string; ad: string; iletisim: string; mesaj: string; tarih: string; okundu: boolean };
type Durum = { kurulu: boolean; giris: boolean; csrf: string; yazilabilir: boolean; yazilamayan: string[] };
type Calistir = <T>(is: () => Promise<T>, tamam?: string) => Promise<T | undefined>;

export function Panel() {
  const [durum, setDurum] = useState<Durum | null>(null);
  const [hata, setHata] = useState("");
  const yukle = useCallback(async () => {
    try {
      const d = await api<Durum>("durum");
      csrfAyarla(d.csrf);
      setDurum(d);
    } catch {
      setHata("Panelin sunucu tarafı çalışmıyor. Plesk’te bu alan adı için PHP’nin (8.1 veya üstü) açık olduğunu kontrol edin.");
    }
  }, []);
  useEffect(() => { void yukle(); }, [yukle]);

  if (hata) return <main className="y-giris"><div className="y-kart"><Logo /><h1>Yönetim</h1><p className="y-hata">{hata}</p></div></main>;
  if (!durum) return <main className="y-giris"><p>Yükleniyor</p></main>;
  if (!durum.giris) return <Giris durum={durum} girildi={yukle} />;
  return <Icerik ciktiniz={yukle} />;
}

function Giris({ durum, girildi }: { durum: Durum; girildi: () => Promise<void> }) {
  const [hata, setHata] = useState("");
  const [mesgul, setMesgul] = useState(false);
  const kurulum = !durum.kurulu;
  async function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMesgul(true); setHata("");
    try {
      await api(kurulum ? "kurulum" : "giris", new FormData(e.currentTarget));
      await girildi();
    } catch (h) { setHata((h as Error).message); setMesgul(false); }
  }
  return (
    <main className="y-giris">
      <form className="y-kart" onSubmit={gonder}>
        <Logo />
        <h1>{kurulum ? "Paneli kurun" : "Yönetim girişi"}</h1>
        {kurulum && <p>Kurulum kodu, siteyi paketlerken verilen koddur. Kullanıcı adınızı ve şifrenizi burada belirleyin.</p>}
        {!durum.yazilabilir && <p className="y-hata">Şu klasörlere yazılamıyor: {durum.yazilamayan.join(", ")}. Plesk Dosya Yöneticisi’nden bu klasörlere yazma izni verin.</p>}
        {kurulum && <label>Kurulum kodu<input name="kod" required autoComplete="off" placeholder="XXXX-XXXX-XXXX-XXXX" /></label>}
        <label>Kullanıcı adı<input name="kullanici" required maxLength={40} autoComplete="username" /></label>
        <label>Şifre<input name="sifre" type="password" required minLength={kurulum ? 10 : undefined} autoComplete={kurulum ? "new-password" : "current-password"} />{kurulum && <small>En az 10 karakter</small>}</label>
        {hata && <p className="y-hata" role="alert">{hata}</p>}
        <button className="y-ana" disabled={mesgul}>{kurulum ? "Paneli kurun" : "Giriş yapın"}</button>
      </form>
    </main>
  );
}

function Icerik({ ciktiniz }: { ciktiniz: () => Promise<void> }) {
  const [k, setK] = useState<Katalog | null>(null);
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([]);
  const [sekme, setSekme] = useState<"taslar" | "mesajlar" | "ayarlar">("taslar");
  const [bildirim, setBildirim] = useState<{ metin: string; hata?: boolean } | null>(null);
  const zaman = useRef<ReturnType<typeof setTimeout>>(undefined);

  const calistir: Calistir = useCallback(async (is, tamam) => {
    try {
      const s = await is();
      if (tamam) setBildirim({ metin: tamam });
      return s;
    } catch (h) {
      if (h instanceof OturumHatasi) void ciktiniz();
      setBildirim({ metin: (h as Error).message, hata: true });
      return undefined;
    } finally {
      clearTimeout(zaman.current);
      zaman.current = setTimeout(() => setBildirim(null), 5000);
    }
  }, [ciktiniz]);

  useEffect(() => {
    void calistir(async () => {
      const v = await api<{ katalog: Katalog; mesajlar: Mesaj[] }>("veri");
      setK(v.katalog); setMesajlar(v.mesajlar);
    });
  }, [calistir]);

  const yeni = mesajlar.filter((m) => !m.okundu).length;
  return (
    <div className="y">
      <header className="y-ust">
        <strong><Logo /> Yönetim</strong>
        <nav>
          <button aria-current={sekme === "taslar"} onClick={() => setSekme("taslar")}>Taşlar</button>
          <button aria-current={sekme === "mesajlar"} onClick={() => setSekme("mesajlar")}>Mesajlar{yeni > 0 && <b aria-label={`${yeni} okunmamış`}>{yeni}</b>}</button>
          <button aria-current={sekme === "ayarlar"} onClick={() => setSekme("ayarlar")}>Ayarlar</button>
        </nav>
        <span><a href="/" target="_blank">Siteyi açın</a><button onClick={() => calistir(async () => { await api("cikis", {}); await ciktiniz(); })}>Çıkış yapın</button></span>
      </header>
      <main className="y-ic">
        {!k ? <p>Yükleniyor</p>
          : sekme === "taslar" ? <Taslar k={k} setK={setK} calistir={calistir} />
          : sekme === "mesajlar" ? <Mesajlar mesajlar={mesajlar} setMesajlar={setMesajlar} calistir={calistir} />
          : <AyarSayfasi k={k} setK={setK} calistir={calistir} />}
      </main>
      <div className="y-bildirim-kap" role="status">{bildirim && <p className={"y-bildirim" + (bildirim.hata ? " y-bildirim-hata" : "")}>{bildirim.metin}</p>}</div>
    </div>
  );
}

/** Görseli tarayıcıda küçültür; disk ve trafik kotası rahat eder. Ortalama rengi de çıkarır. */
async function hazirla(dosya: File) {
  let im: ImageBitmap;
  try { im = await createImageBitmap(dosya); } catch { throw new Error(`“${dosya.name}” açılamadı. JPG, PNG veya WebP seçin.`); }
  const o = Math.min(1, 1200 / Math.max(im.width, im.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(im.width * o)); c.height = Math.max(1, Math.round(im.height * o));
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(im, 0, 0, c.width, c.height);
  im.close();
  const cevir = (tur: string) => new Promise<Blob | null>((r) => c.toBlob(r, tur, 0.82));
  let blob = await cevir("image/webp");
  if (blob?.type !== "image/webp") blob = await cevir("image/jpeg"); // Safari WebP yazamıyor
  if (!blob) throw new Error("Görsel işlenemedi.");
  const d = x.getImageData(0, 0, c.width, c.height).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4 * 37) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
  return { blob, ton: tonBul(r / n, g / n, b / n), renk: hex(r / n, g / n, b / n) };
}

type Taslak = Omit<Tas, "id" | "gorsel"> & { id: string };
function tasFormu(t: Taslak, blob?: Blob) {
  const f = new FormData();
  for (const a of ["id", "ad", "kod", "marka", "ton", "renk"] as const) f.append(a, t[a]);
  f.append("aktif", t.aktif ? "1" : "0");
  if (blob) f.append("gorsel", blob, "tas");
  return f;
}

function Taslar({ k, setK, calistir }: { k: Katalog; setK: (k: Katalog) => void; calistir: Calistir }) {
  const [marka, setMarka] = useState("");
  const [ara, setAra] = useState("");
  const [gizli, setGizli] = useState(false);
  const [duzenle, setDuzenle] = useState<Tas | "yeni" | null>(null);
  const [toplu, setToplu] = useState("");
  const guncel = useRef(k);
  useEffect(() => { guncel.current = k; }, [k]);

  const liste = useMemo(() => {
    const a = ara.trim().toLocaleLowerCase("tr");
    return k.taslar.filter((t) => (!marka || t.marka === marka) && (!gizli || !t.aktif) && (!a || `${t.ad} ${t.kod}`.toLocaleLowerCase("tr").includes(a)));
  }, [k, marka, ara, gizli]);

  const yerlestir = (t: Tas) => {
    const eski = guncel.current;
    const var_ = eski.taslar.some((x) => x.id === t.id);
    const yeni = { ...eski, taslar: var_ ? eski.taslar.map((x) => (x.id === t.id ? t : x)) : [t, ...eski.taslar] };
    guncel.current = yeni;
    setK(yeni);
  };

  async function topluEkle(dosyalar: File[]) {
    const hedef = marka || k.markalar[0]?.slug;
    if (!hedef || !dosyalar.length) return;
    let tamam = 0;
    for (const [i, d] of dosyalar.entries()) {
      setToplu(`${i + 1} / ${dosyalar.length} yükleniyor`);
      const s = await calistir(async () => {
        const g = await hazirla(d);
        const ham = d.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
        const m = ham.match(/^(\d{2,6})\s+(.+)$/);
        const ad = (m ? m[2] : ham).replace(/(^|\s)(\S)/g, (_, b, h) => b + h.toLocaleUpperCase("tr")).slice(0, 80);
        return api<{ tas: Tas }>("tas-kaydet", tasFormu({ id: "", ad, kod: m?.[1] ?? "", marka: hedef, ton: g.ton, renk: g.renk, aktif: true }, g.blob));
      });
      if (!s) break;
      yerlestir(s.tas); tamam++;
    }
    setToplu("");
    if (tamam === dosyalar.length) void calistir(async () => {}, `${tamam} taş eklendi. Adlarını kontrol edin.`);
  }

  return (
    <>
      <div className="y-bas">
        <h1>Taşlar</h1>
        <div>
          <label className="y-dugme">{toplu || "Toplu görsel yükleyin"}<input type="file" className="gizli" multiple accept="image/*" disabled={!!toplu} onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ""; void topluEkle(f); }} /></label>
          <button className="y-ana" onClick={() => setDuzenle("yeni")}>Taş ekleyin</button>
        </div>
      </div>
      <div className="y-filtre">
        <input type="search" aria-label="Taş arayın" placeholder="Ad veya kod arayın" value={ara} onChange={(e) => setAra(e.target.value)} />
        <select aria-label="Marka" value={marka} onChange={(e) => setMarka(e.target.value)}>
          <option value="">Bütün markalar</option>
          {k.markalar.map((m) => <option key={m.slug} value={m.slug}>{m.ad} ({k.taslar.filter((t) => t.marka === m.slug).length})</option>)}
        </select>
        <label className="y-onay"><input type="checkbox" checked={gizli} onChange={(e) => setGizli(e.target.checked)} /> Yalnızca gizliler</label>
        <span>{liste.length} taş</span>
      </div>
      <p className="y-ipucu">Toplu yüklemede taşlar seçili markaya eklenir ve adı dosya adından alınır. Örnek: “4043 aizano.jpg”.</p>
      {liste.length === 0 && <p>Bu filtreye uyan taş yok.</p>}
      <ul className="y-liste">
        {liste.map((t) => (
          <li key={t.id} className={t.aktif ? "" : "y-gizli"}>
            <img src={t.gorsel} alt="" loading="lazy" />
            <button className="y-ad" onClick={() => setDuzenle(t)}><strong>{t.ad}</strong><span>{k.markalar.find((m) => m.slug === t.marka)?.ad} {t.kod}</span></button>
            <label className="y-onay"><input type="checkbox" checked={t.aktif} onChange={(e) => {
              const aktif = e.target.checked;
              void calistir(async () => yerlestir((await api<{ tas: Tas }>("tas-kaydet", tasFormu({ ...t, aktif }))).tas), aktif ? `${t.ad} yayında` : `${t.ad} gizlendi`);
            }} /> Yayında</label>
          </li>
        ))}
      </ul>
      {duzenle && (
        <TasFormu
          key={duzenle === "yeni" ? "yeni" : duzenle.id}
          tas={duzenle === "yeni" ? null : duzenle} markalar={k.markalar} varsayilanMarka={marka || k.markalar[0]?.slug || ""} calistir={calistir}
          kapat={() => setDuzenle(null)} kaydedildi={yerlestir}
          silindi={(id) => { const y = { ...guncel.current, taslar: guncel.current.taslar.filter((t) => t.id !== id) }; guncel.current = y; setK(y); }}
        />
      )}
    </>
  );
}

function TasFormu({ tas, markalar, varsayilanMarka, calistir, kapat, kaydedildi, silindi }: {
  tas: Tas | null; markalar: Marka[]; varsayilanMarka: string; calistir: Calistir; kapat: () => void; kaydedildi: (t: Tas) => void; silindi: (id: string) => void;
}) {
  const [t, setT] = useState<Taslak>(tas ?? { id: "", ad: "", kod: "", marka: varsayilanMarka, ton: "beyaz", renk: "#cccccc", aktif: true });
  const [gorsel, setGorsel] = useState<{ blob: Blob; url: string } | null>(null);
  const [mesgul, setMesgul] = useState(false);
  const [silOnay, setSilOnay] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  useEffect(() => () => { if (gorsel) URL.revokeObjectURL(gorsel.url); }, [gorsel]);

  const gorselSec = (f?: File) => f && calistir(async () => {
    const g = await hazirla(f);
    setGorsel({ blob: g.blob, url: URL.createObjectURL(g.blob) });
    setT((e) => ({ ...e, ton: g.ton, renk: g.renk }));
  });
  async function kaydet(e: FormEvent) {
    e.preventDefault();
    setMesgul(true);
    const s = await calistir(() => api<{ tas: Tas }>("tas-kaydet", tasFormu(t, gorsel?.blob)), `${t.ad} kaydedildi`);
    setMesgul(false);
    if (s) { kaydedildi(s.tas); kapat(); }
  }
  async function sil() {
    if (!silOnay) return setSilOnay(true);
    setMesgul(true);
    const s = await calistir(() => api("tas-sil", { id: t.id }), `${t.ad} silindi`);
    setMesgul(false);
    if (s) { silindi(t.id); kapat(); }
  }
  const onizleme = gorsel?.url ?? tas?.gorsel;
  return (
    <dialog ref={ref} className="y-pencere" aria-labelledby="y-form-ad" onCancel={(e) => { e.preventDefault(); kapat(); }}>
      <form onSubmit={kaydet}>
        <h2 id="y-form-ad">{tas ? "Taşı düzenleyin" : "Taş ekleyin"}</h2>
        <label className="y-gorsel" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void gorselSec(e.dataTransfer.files[0]); }}>
          {onizleme ? <img src={onizleme} alt="Taş görseli" /> : null}
          <span>{onizleme ? "Görseli değiştirin" : "Görsel seçin veya buraya sürükleyin"}</span>
          <input type="file" className="gizli" accept="image/*" onChange={(e) => { void gorselSec(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <label>Taş adı<input required maxLength={80} value={t.ad} onChange={(e) => setT({ ...t, ad: e.target.value })} /></label>
        <div className="y-iki">
          <label>Kod<input maxLength={20} value={t.kod} onChange={(e) => setT({ ...t, kod: e.target.value })} /></label>
          <label>Marka<select value={t.marka} onChange={(e) => setT({ ...t, marka: e.target.value })}>{markalar.map((m) => <option key={m.slug} value={m.slug}>{m.ad}</option>)}</select></label>
          <label>Renk tonu<select value={t.ton} onChange={(e) => setT({ ...t, ton: e.target.value as Ton })}>{TONLAR.map((x) => <option key={x.id} value={x.id}>{x.ad}</option>)}</select></label>
          <label className="y-onay"><input type="checkbox" checked={t.aktif} onChange={(e) => setT({ ...t, aktif: e.target.checked })} /> Sitede yayınla</label>
        </div>
        <div className="y-alt">
          {tas && <button type="button" className="y-sil" disabled={mesgul} onClick={sil}>{silOnay ? "Evet, kalıcı olarak silin" : "Silin"}</button>}
          <button type="button" className="y-dugme" onClick={kapat}>Vazgeçin</button>
          <button className="y-ana" disabled={mesgul || !onizleme}>Kaydedin</button>
        </div>
      </form>
    </dialog>
  );
}

function Mesajlar({ mesajlar, setMesajlar, calistir }: { mesajlar: Mesaj[]; setMesajlar: (m: Mesaj[]) => void; calistir: Calistir }) {
  const [onay, setOnay] = useState("");
  const is = (ad: string, id: string, tamam?: string) => calistir(async () => setMesajlar((await api<{ mesajlar: Mesaj[] }>(ad, { id })).mesajlar), tamam);
  return (
    <>
      <div className="y-bas"><h1>Mesajlar</h1></div>
      {mesajlar.length === 0 && <p>Henüz mesaj yok. İletişim formundan gelenler burada görünür.</p>}
      <ul className="y-mesajlar">
        {mesajlar.map((m) => {
          const rakam = m.iletisim.replace(/\D/g, "");
          const eposta = m.iletisim.includes("@");
          return (
            <li key={m.id} className={m.okundu ? "" : "y-yeni"}>
              <div><strong>{m.ad}</strong><span>{m.iletisim}</span><time dateTime={m.tarih}>{new Date(m.tarih).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" })}</time></div>
              <p>{m.mesaj}</p>
              <div>
                {eposta ? <a className="y-dugme" href={`mailto:${m.iletisim}`}>E-posta yazın</a>
                  : rakam.length >= 10 && <a className="y-dugme" target="_blank" rel="noopener" href={whatsapp(m.iletisim, `Merhaba ${m.ad}, Özsoy Mermer’den yazıyoruz.`)}>WhatsApp’tan yazın</a>}
                {!m.okundu && <button className="y-dugme" onClick={() => is("mesaj-okundu", m.id)}>Okundu işaretleyin</button>}
                <button className="y-sil" onClick={() => (onay === m.id ? is("mesaj-sil", m.id, "Mesaj silindi") : setOnay(m.id))}>{onay === m.id ? "Evet, silin" : "Silin"}</button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function AyarSayfasi({ k, setK, calistir }: { k: Katalog; setK: (k: Katalog) => void; calistir: Calistir }) {
  const a = k.ayarlar;
  const marka = (ad: string, veri: Record<string, string>, tamam: string) =>
    calistir(async () => setK({ ...k, markalar: (await api<{ markalar: Marka[] }>(ad, veri)).markalar }), tamam);
  return (
    <>
      <div className="y-bas"><h1>Ayarlar</h1></div>
      <div className="y-ayarlar">
        <form onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void calistir(async () => setK({ ...k, ayarlar: (await api<{ ayarlar: Ayarlar }>("ayar-kaydet", f)).ayarlar }), "Bilgiler kaydedildi");
        }}>
          <h2>Firma bilgileri</h2>
          <label>Telefon (WhatsApp da bu numaraya gider)<input name="telefon" required defaultValue={a.telefon} /></label>
          <label>E-posta<input name="eposta" type="email" required defaultValue={a.eposta} /></label>
          <label>Adres<input name="adres" required defaultValue={a.adres} /></label>
          <label>Instagram kullanıcı adı<input name="instagram" defaultValue={a.instagram} /></label>
          <label>Hakkımızda<textarea name="hakkimizda" rows={8} required defaultValue={a.hakkimizda} /></label>
          <button className="y-ana">Bilgileri kaydedin</button>
        </form>
        <div>
          <section>
            <h2>Markalar</h2>
            <ul className="y-markalar">
              {k.markalar.map((m) => {
                const n = k.taslar.filter((t) => t.marka === m.slug).length;
                return (
                  <li key={m.slug}>
                    <form onSubmit={(e) => { e.preventDefault(); void marka("marka-kaydet", { slug: m.slug, ad: String(new FormData(e.currentTarget).get("ad")) }, "Marka kaydedildi"); }}>
                      <input name="ad" aria-label={`${m.ad} marka adı`} required maxLength={40} defaultValue={m.ad} /><button className="y-dugme">Kaydedin</button>
                    </form>
                    {n ? <span>{n} taş</span> : <button className="y-sil" onClick={() => marka("marka-sil", { slug: m.slug }, `${m.ad} silindi`)}>Silin</button>}
                  </li>
                );
              })}
            </ul>
            <form className="y-satir" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; void marka("marka-kaydet", { slug: "", ad: String(new FormData(f).get("ad")) }, "Marka eklendi").then(() => f.reset()); }}>
              <input name="ad" aria-label="Yeni marka adı" placeholder="Yeni marka adı" required maxLength={40} /><button className="y-dugme">Marka ekleyin</button>
            </form>
          </section>
          <form onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            void calistir(async () => { csrfAyarla((await api<{ csrf: string }>("sifre-degistir", new FormData(f))).csrf); f.reset(); }, "Şifre değişti");
          }}>
            <h2>Şifre</h2>
            <label>Mevcut şifre<input name="eski" type="password" required autoComplete="current-password" /></label>
            <label>Yeni şifre<input name="yeni" type="password" required minLength={10} autoComplete="new-password" /><small>En az 10 karakter</small></label>
            <button className="y-ana">Şifreyi değiştirin</button>
          </form>
        </div>
      </div>
    </>
  );
}

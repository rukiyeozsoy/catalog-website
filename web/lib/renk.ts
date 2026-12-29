import { baslangic, markaliAd, SITE, type Tas } from "./katalog";
import { TONLAR, type Ton } from "./ton";

/** Kendi sayfası olan renkler. Az taşlı tonlara (kızıl, yeşil) zayıf sayfa açılmaz. */
const METIN: Partial<Record<Ton, string>> = {
  beyaz: "Beyaz tezgah ışığı yansıtır, küçük mutfağı daha ferah gösterir. Kuvars yüzey lekeyi içine çekmez ama dökülenleri bekletmeden silmek gerekir.",
  gri: "Gri tezgah hem beyaz hem koyu dolapla kolay uyum sağlar. Açık griler mutfağı aydınlık tutar, koyu griler siyaha göre daha yumuşak durur.",
  siyah: "Siyah tezgah açık renk dolapla güçlü bir kontrast kurar. Az ışıklı mutfakta ağır durabilir; açık renk dolap ve tezgah arasıyla dengeleyin.",
  bej: "Bej tezgah ahşap ve krem dolaplarla sıcak bir görünüm verir. Beyazı fazla soğuk bulanlar için iyi bir seçenektir.",
  kahve: "Kahverengi tezgah ahşap dolaplarla ve toprak tonlarıyla uyumludur. Bu tondaki taşların çoğu granittir; granitte her plaka farklı olduğu için kullanılacak plakayı görün.",
};

export const RENKLER = TONLAR.flatMap((t) => {
  const metin = METIN[t.id];
  if (!metin || !baslangic.taslar.some((x) => x.ton === t.id)) return [];
  return [{ id: t.id as Ton, ad: t.ad as string, uzunAd: t.id === "kahve" ? "Kahverengi" : (t.ad as string), metin }];
});
export const renkYolu = (ton: Ton) => (RENKLER.some((r) => r.id === ton) ? `/renk/${ton}/` : null);

/** Görselin alt metni: "Belenco Alinda, beyaz tezgah taşı". */
export const tasAlt = (t: Tas, markaAdi = "") =>
  `${markaliAd(t, markaAdi)}, ${TONLAR.find((x) => x.id === t.ton)?.ad.toLocaleLowerCase("tr") ?? ""} tezgah taşı`;

export const tasListesi = (name: string, taslar: typeof baslangic.taslar) => ({
  "@type": "ItemList", name, numberOfItems: taslar.length,
  itemListElement: taslar.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.ad, url: `${SITE}/tas/${t.id}/` })),
});

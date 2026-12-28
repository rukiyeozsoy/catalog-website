import ham from "@/data/katalog.json";
import type { Ton } from "./ton.ts";

export type Tas = { id: string; marka: string; kod: string; ad: string; gorsel: string; ton: Ton; renk: string; aktif: boolean };
export type Marka = { slug: string; ad: string };
export type Ayarlar = { telefon: string; eposta: string; adres: string; instagram: string; hakkimizda: string };
export type Katalog = { ayarlar: Ayarlar; markalar: Marka[]; taslar: Tas[] };

const tum = ham as Katalog;
export const baslangic: Katalog = { ...tum, taslar: tum.taslar.filter((t) => t.aktif) };
export const sabitMarkalar = tum.markalar.map((m) => m.slug);

/** Derleme sırasında sayfası üretilmiş markalar kendi adresine, sonradan eklenenler filtreye gider. */
export const markaYolu = (slug: string) =>
  sabitMarkalar.includes(slug) ? `/koleksiyon/${slug}/` : `/koleksiyon/?marka=${slug}`;

export const telHref = (t: string) => "tel:" + t.replace(/[^\d+]/g, "");
export const whatsapp = (t: string, mesaj: string) => {
  let n = t.replace(/\D/g, "");
  if (n.startsWith("0")) n = "90" + n.slice(1);
  else if (n.length === 10) n = "90" + n;
  return `https://wa.me/${n}?text=${encodeURIComponent(mesaj)}`;
};
export const tamAd = (t: Tas) => (t.kod ? `${t.ad} ${t.kod}` : t.ad);

export const SITE = "https://ozsoygranit.com.tr";
const sayfali = new Set(baslangic.taslar.map((t) => t.id));
/** Derlemede sayfası üretilen taşlar kendi adresine, panelden sonradan eklenenler koleksiyondaki pencereye gider. */
export const tasYolu = (id: string) => (sayfali.has(id) ? `/tas/${id}/` : `/koleksiyon/?tas=${id}`);
/** Eski kataloğun küçük önizlemesi; panelden yüklenenlerde görselin kendisi. */
export const kucuk = (gorsel: string) => gorsel.replace(/^\/taslar\//, "/taslar/k/");

const KUVARS = ["belenco", "calisco", "cimstone", "coante"];
export const malzeme = (marka: string) => (marka === "granit" ? "granit" : KUVARS.includes(marka) ? "kuvars" : null);
export const markaliAd = (t: Tas, markaAdi = "") => (t.marka === "granit" ? `${t.ad} granit` : `${markaAdi} ${t.ad}`.trim());

export function benzerler(taslar: Tas[], tas: Tas, adet = 6) {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = rgb(tas.renk);
  const uzak = (t: Tas) => rgb(t.renk).reduce((s, v, i) => s + (v - a[i]) ** 2, 0);
  return taslar.filter((t) => t.id !== tas.id && t.ton === tas.ton).sort((x, y) => uzak(x) - uzak(y)).slice(0, adet);
}

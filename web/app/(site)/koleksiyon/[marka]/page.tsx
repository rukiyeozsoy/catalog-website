import { sayfaMeta } from "@/lib/meta";
import type { Metadata } from "next";
import { Koleksiyon } from "@/components/koleksiyon";
import { JsonLd, kirinti } from "@/components/jsonld";
import { baslangic, SITE } from "@/lib/katalog";

type P = { params: Promise<{ marka: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => baslangic.markalar.map((m) => ({ marka: m.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { marka } = await params;
  const m = baslangic.markalar.find((x) => x.slug === marka)!;
  const ornek = baslangic.taslar.filter((t) => t.marka === marka).slice(0, 5).map((t) => t.ad).join(", ");
  return sayfaMeta(`/koleksiyon/${marka}/`, `${m.ad} tezgah modelleri ve renkleri`, `${m.ad} tezgah renkleri: ${ornek} ve diğerleri. Özsoy Mermer, Sultanbeyli İstanbul.`, baslangic.taslar.find((t) => t.marka === marka)?.gorsel);
}
export default async function Sayfa({ params }: P) { 
  const { marka } = await params;
  const m = baslangic.markalar.find((x) => x.slug === marka)!;
  const taslar = baslangic.taslar.filter((t) => t.marka === marka);
  return (
    <>
      <JsonLd veri={{ "@graph": [
        kirinti([["Taşlar", "/koleksiyon/"], [m.ad, `/koleksiyon/${marka}/`]]),
        { "@type": "ItemList", name: `${m.ad} tezgah renkleri`, numberOfItems: taslar.length, itemListElement: taslar.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.ad, url: `${SITE}/tas/${t.id}/` })) },
      ] }} />
      <Koleksiyon marka={marka} />
    </>
  );
}

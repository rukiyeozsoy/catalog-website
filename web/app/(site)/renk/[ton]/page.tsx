import type { Metadata } from "next";
import { JsonLd, kirinti } from "@/components/jsonld";
import { Koleksiyon } from "@/components/koleksiyon";
import { baslangic } from "@/lib/katalog";
import { sayfaMeta } from "@/lib/meta";
import { RENKLER, tasListesi } from "@/lib/renk";

type P = { params: Promise<{ ton: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => RENKLER.map((r) => ({ ton: r.id }));

async function bul(params: P["params"]) {
  const { ton } = await params;
  return { renk: RENKLER.find((r) => r.id === ton)!, taslar: baslangic.taslar.filter((t) => t.ton === ton) };
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { renk, taslar } = await bul(params);
  const markalar = baslangic.markalar.filter((m) => taslar.some((t) => t.marka === m.slug)).map((m) => m.ad).join(", ");
  return sayfaMeta(`/renk/${renk.id}/`, `${renk.uzunAd} mutfak tezgahı modelleri`, `${taslar.length} ${renk.uzunAd.toLocaleLowerCase("tr")} tezgah taşı: ${markalar}. 3D mutfak adasında deneyin, WhatsApp’tan fiyat sorun.`, taslar[0].gorsel);
}
export default async function Sayfa({ params }: P) {
  const { renk, taslar } = await bul(params);
  return (
    <>
      <JsonLd veri={{ "@graph": [
        kirinti([["Taşlar", "/koleksiyon/"], [`${renk.uzunAd} tezgah`, `/renk/${renk.id}/`]]),
        tasListesi(`${renk.uzunAd} mutfak tezgahı taşları`, taslar),
      ] }} />
      <Koleksiyon key={renk.id} renk={renk.id} />
    </>
  );
}

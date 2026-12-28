import { sayfaMeta } from "@/lib/meta";
import type { Metadata } from "next";
import { JsonLd, kirinti } from "@/components/jsonld";
import { TasSayfasi } from "@/components/tas-sayfasi";
import { baslangic, malzeme, markaliAd, SITE } from "@/lib/katalog";
import { TONLAR } from "@/lib/ton";

type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => baslangic.taslar.map((t) => ({ id: t.id }));

async function bul(params: P["params"]) {
  const { id } = await params;
  const tas = baslangic.taslar.find((t) => t.id === id)!;
  const marka = baslangic.markalar.find((m) => m.slug === tas.marka)!;
  return { tas, marka, ad: markaliAd(tas, marka.ad) };
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { tas, ad } = await bul(params);
  const ton = TONLAR.find((t) => t.id === tas.ton)!.ad.toLocaleLowerCase("tr");
  const baslik = `${ad}${tas.kod ? ` ${tas.kod}` : ""} tezgah`;
  return sayfaMeta(`/tas/${tas.id}/`, baslik, `${ad}${tas.kod ? ` (${tas.kod})` : ""}: ${ton} tonlarda ${malzeme(tas.marka) ?? ""} tezgah taşı. 3D mutfak adasında görün, benzer renklerle karşılaştırın, WhatsApp’tan fiyat sorun.`, tas.gorsel);
}
export default async function Sayfa({ params }: P) {
  const { tas, marka, ad } = await bul(params);
  return (
    <>
      <JsonLd veri={{
        "@graph": [
          kirinti([["Taşlar", "/koleksiyon/"], [marka.ad, `/koleksiyon/${marka.slug}/`], [tas.ad, `/tas/${tas.id}/`]]),
          { "@type": "ImageObject", contentUrl: SITE + tas.gorsel, name: `${ad} tezgah taşı`, caption: `${ad}${tas.kod ? ` ${tas.kod}` : ""} yüzey görünümü` },
        ],
      }} />
      <TasSayfasi ilk={tas} />
    </>
  );
}

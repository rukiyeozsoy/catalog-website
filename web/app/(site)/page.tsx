import { sayfaMeta } from "@/lib/meta";
import { Dene } from "@/components/dene";
import { Isler } from "@/components/hakkimizda";
import { Plaka } from "@/components/plaka";
import { Raf } from "@/components/raf";
import { JsonLd } from "@/components/jsonld";
import { Sorular } from "@/components/sorular";
import { baslangic, SITE } from "@/lib/katalog";
import { SORULAR } from "@/lib/sorular";
import type { Metadata } from "next";
import Link from "next/link";

const BASLIK = "Mutfak tezgahı, granit ve kuvars | Özsoy Mermer Sultanbeyli";
export const metadata: Metadata = {
  ...sayfaMeta("/", BASLIK, "Sultanbeyli, İstanbul’da granit, Belenco, Çimstone, Coante ve Calisco tezgah. 165 taşı 3D mutfak adasında deneyin, WhatsApp’tan fiyat alın."),
  title: { absolute: BASLIK },
};

export default function AnaSayfa() {
  const a = baslangic.ayarlar;
  const isletme = {
    "@type": "HomeAndConstructionBusiness", "@id": SITE + "/#isletme", name: "Özsoy Mermer", url: SITE + "/",
    description: "Sultanbeyli, İstanbul’da granit ve kuvars mutfak ve banyo tezgahı.", sameAs: [`https://www.instagram.com/${a.instagram}/`],
    brand: baslangic.markalar.filter((m) => m.slug !== "granit").map((m) => ({ "@type": "Brand", name: m.ad })),
    telephone: a.telefon, email: a.eposta, foundingDate: "2004", image: SITE + "/isler/is-2.webp",
    address: { "@type": "PostalAddress", streetAddress: "Necip Fazıl, Antalya Cd. No:132", postalCode: "34925", addressLocality: "Sultanbeyli", addressRegion: "İstanbul", addressCountry: "TR" },
  };
  return (
    <>
      <JsonLd veri={isletme} />
      <Plaka />
      <Dene />
      <Raf />
      <Isler />
      <section className="sss">
        <div><h2>Tezgah seçerken sorulanlar</h2><p><Link href="/rehber/">Rehberin tamamını okuyun</Link></p></div>
        <Sorular liste={SORULAR.slice(0, 5)} />
      </section>
    </>
  );
}

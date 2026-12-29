import { sayfaMeta } from "@/lib/meta";
import { Dene } from "@/components/dene";
import { Isler } from "@/components/hakkimizda";
import { Plaka } from "@/components/plaka";
import { Raf } from "@/components/raf";
import { JsonLd } from "@/components/jsonld";
import { Sorular } from "@/components/sorular";
import { baslangic } from "@/lib/katalog";
import { ISLETME, WEBSITE } from "@/lib/isletme";
import { SORULAR } from "@/lib/sorular";
import type { Metadata } from "next";
import Link from "next/link";

const BASLIK = "Mutfak tezgahı, granit ve kuvars | Özsoy Mermer Sultanbeyli";
export const metadata: Metadata = {
  ...sayfaMeta("/", BASLIK, `Sultanbeyli, İstanbul’da granit, Belenco, Çimstone, Coante ve Calisco tezgah. ${baslangic.taslar.length} taşı 3D mutfak adasında deneyin, WhatsApp’tan fiyat alın.`),
  title: { absolute: BASLIK },
};

export default function AnaSayfa() {
  return (
    <>
      <JsonLd veri={{ "@graph": [WEBSITE, ISLETME] }} />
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

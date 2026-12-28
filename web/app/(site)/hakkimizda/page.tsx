import { sayfaMeta } from "@/lib/meta";
import { HakkimizdaMetni, Isler } from "@/components/hakkimizda";

export const metadata = sayfaMeta("/hakkimizda/", "Hakkımızda", "Özsoy Mermer 2004’ten beri İstanbul’da mutfak ve banyo tezgahı yapıyor.");
export default function Sayfa() {
  return (
    <>
      <section className="hak">
        <div><h1>2004’ten beri tezgah yapıyoruz</h1><HakkimizdaMetni /></div>
        <img src="/isler/is-2.webp" alt="Yeşil dolaplı mutfakta damarlı taş tezgah" />
      </section>
      <Isler />
    </>
  );
}

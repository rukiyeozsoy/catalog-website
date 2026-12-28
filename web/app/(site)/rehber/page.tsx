import { sayfaMeta } from "@/lib/meta";
import Link from "next/link";
import { JsonLd } from "@/components/jsonld";
import { SORULAR } from "@/lib/sorular";

export const metadata = sayfaMeta("/rehber/", "Mutfak tezgahı seçim ve bakım rehberi", "Granit mi kuvars mı, fiyatı ne belirler, metretül nedir, taş tezgah nasıl temizlenir? Tezgah seçerken en çok sorulanların kısa cevapları.");
const TABLO = [
  ["Yapısı", "Kuvars taneleri ve reçine", "Doğal taş"],
  ["Desen", "Plakalar birbirine yakın", "Her plaka farklı"],
  ["Leke", "Gözeneksiz, koruyucu istemez", "Koruyucu sürülmesi iyi olur"],
  ["Sıcak tencere", "Altlık şart", "Daha dayanıklı, altlık önerilir"],
  ["Güneş alan dış mekân", "Rengi solabilir, önerilmez", "Uygundur"],
];
export default function Sayfa() {
  return (
    <article className="rehber">
      <JsonLd veri={{ "@type": "FAQPage", mainEntity: SORULAR.map((x) => ({ "@type": "Question", name: x.s, acceptedAnswer: { "@type": "Answer", text: x.c } })) }} />
      <h1>Mutfak tezgahı nasıl seçilir?</h1>
      <p className="giris">Kısa cevap: az bakım istiyorsanız kuvars, doğal ve benzersiz bir desen istiyorsanız granit. Rengi ekrandan değil, numuneye mutfağınızın ışığında bakarak kesinleştirin.</p>
      <h2>Kuvars ve granit farkı</h2>
      <div className="tablo"><table>
        <thead><tr><th scope="col">Özellik</th><th scope="col">Kuvars</th><th scope="col">Granit</th></tr></thead>
        <tbody>{TABLO.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody>
      </table></div>
      <h2>Fiyat sormadan önce hazırlayın</h2>
      <ul>
        <li>Tezgahın uzunluğu ve derinliği, varsa mutfağın çizimi</li>
        <li>Eviye ve ocağın yeri, tezgaha gömme mi üstten mi olacağı</li>
        <li>Tezgah arasının taş olup olmayacağı</li>
        <li>Beğendiğiniz birkaç taşın adı veya kodu</li>
      </ul>
      <p><Link href="/koleksiyon/">Taşlara bakın</Link> ya da <Link href="/iletisim/">bize yazın</Link>.</p>
      <h2>Sık sorulanlar</h2>
      {SORULAR.map((x) => <section key={x.s}><h3>{x.s}</h3><p>{x.c}</p></section>)}
    </article>
  );
}

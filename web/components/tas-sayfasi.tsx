"use client";
import Link from "next/link";
import { benzerler, kucuk, malzeme, markaliAd, markaYolu, tamAd, tasYolu, whatsapp, type Tas } from "@/lib/katalog";
import { renkYolu, tasAlt } from "@/lib/renk";
import { TONLAR } from "@/lib/ton";
import { useKatalog } from "./veri";
import { Paylas } from "./paylas";
import { Ada } from "./ada";

const BAKIM = {
  kuvars: "Kuvars yüzey gözeneksizdir, koruyucu sürmek gerekmez. Sıcak tencereyi doğrudan koymayın, altlık kullanın.",
  granit: "Granit doğal taştır, her plakanın deseni biraz farklıdır. Karar vermeden önce kullanılacak plakayı görün. Lekeye karşı zaman zaman koruyucu sürülmesi iyi olur.",
};

export function TasSayfasi({ ilk }: { ilk: Tas }) {
  const { taslar, markalar, ayarlar } = useKatalog();
  const canli = taslar.find((t) => t.id === ilk.id);
  const tas = canli ?? ilk;
  const marka = markalar.find((m) => m.slug === tas.marka)?.ad ?? "";
  const ton = TONLAR.find((t) => t.id === tas.ton)?.ad ?? "";
  const renk = renkYolu(tas.ton);
  const tur = malzeme(tas.marka);
  const ad = markaliAd(tas, marka);
  return (
    <div className="ts">
      <nav className="kirinti" aria-label="Sayfa yolu">
        <Link href="/koleksiyon/">Taşlar</Link> <span aria-hidden="true">/</span> <Link href={markaYolu(tas.marka)}>{marka}</Link> <span aria-hidden="true">/</span> <span aria-current="page">{tas.ad}</span>
      </nav>
      {!canli && <p className="ts-yok">Bu taş şu an koleksiyonda görünmüyor. Bulunup bulunmadığını bize sorabilirsiniz.</p>}
      <div className="ts-ust">
        <img src={tas.gorsel} alt={tasAlt(tas, marka)} style={{ background: tas.renk }} fetchPriority="high" />
        <div className="ts-yazi">
          <h1>{ad}</h1>
          <p>
            {ad}{tas.kod && `, ${tas.kod} kodlu,`} {ton.toLocaleLowerCase("tr")} tonlarda bir {tur ? `${tur} tezgah taşı` : "tezgah taşı"}. Mutfak tezgahı, ada, tezgah arası ve banyo tezgahında kullanılabilir.
          </p>
          {tur && <p>{BAKIM[tur]}</p>}
          <dl>
            <dt>Koleksiyon</dt><dd>{marka}</dd>
            {tas.kod && <><dt>Kod</dt><dd>{tas.kod}</dd></>}
            <dt>Renk tonu</dt><dd>{renk ? <Link href={renk}>{ton}</Link> : ton}</dd>
            {tur && <><dt>Malzeme</dt><dd>{tur === "kuvars" ? "Kuvars esaslı yüzey" : "Doğal granit"}</dd></>}
          </dl>
          <div className="dugmeler">
            <a className="dugme dugme-sari" target="_blank" rel="noopener" href={whatsapp(ayarlar.telefon, `Merhaba, ${marka} ${tamAd(tas)} taşı için fiyat almak istiyorum.`)}>WhatsApp’tan fiyat sorun</a>
            <Paylas tas={tas} ad={ad} />
          </div>
          <p><Link className="rahat" href="/rehber/">Seçim ve bakım rehberi</Link></p>
        </div>
      </div>
      <section className="ts-ada">
        <h2>Tezgahta nasıl durur?</h2>
        <Ada tas={tas} />
      </section>
      <section>
        <h2>Benzer taşlar</h2>
        <ul className="izgara">
          {benzerler(taslar, tas).map((t) => (
            <li key={t.id}>
              <Link href={tasYolu(t.id)} prefetch={false}>
                <span className="kare" style={{ background: t.renk }}><img src={kucuk(t.gorsel)} alt={tasAlt(t, markalar.find((m) => m.slug === t.marka)?.ad)} loading="lazy" /></span>
                <span className="kart-ad">{t.ad}</span>
                <span className="kart-kod">{markalar.find((m) => m.slug === t.marka)?.ad} {t.kod}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

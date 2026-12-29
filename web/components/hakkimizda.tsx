"use client";
import Link from "next/link";
import { Galeri } from "./galeri";
import { useKatalog } from "./veri";

export function HakkimizdaMetni() {
  const { ayarlar } = useKatalog();
  return <>{ayarlar.hakkimizda.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</>;
}

const ISLER = [
  { src: "/isler/is-4.webp", alt: "Açık renk taş tezgahlı mutfak adası ve duvar dolapları" },
  { src: "/isler/is-3.webp", alt: "Pencere önünde beyaz tezgah ve siyah eviye" },
  { src: "/isler/is-1.webp", alt: "Kırmızı fayanslı mutfakta gri uzun tezgah" },
];

export function Isler() {
  return (
    <section className="isler">
      <h2>Yaptığımız tezgahlardan</h2>
      <div className="isler-izgara">
        <Galeri resimler={ISLER} />
      </div>
      <Link href="/iletisim/" className="dugme dugme-koyu">Kendi mutfağınız için yazın</Link>
    </section>
  );
}

"use client";
import Link from "next/link";
import { useKatalog } from "./veri";

export function HakkimizdaMetni() {
  const { ayarlar } = useKatalog();
  return <>{ayarlar.hakkimizda.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</>;
}

export function Isler() {
  return (
    <section className="isler">
      <h2>Yaptığımız tezgahlardan</h2>
      <div className="isler-izgara">
        <img src="/isler/is-4.webp" alt="Açık renk taş tezgahlı mutfak adası ve duvar dolapları" loading="lazy" />
        <img src="/isler/is-3.webp" alt="Pencere önünde beyaz tezgah ve siyah eviye" loading="lazy" />
        <img src="/isler/is-1.webp" alt="Kırmızı fayanslı mutfakta gri uzun tezgah" loading="lazy" />
      </div>
      <Link href="/iletisim/" className="dugme dugme-koyu">Kendi mutfağınız için yazın</Link>
    </section>
  );
}

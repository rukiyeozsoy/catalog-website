import Link from "next/link";
export const metadata = { title: "Bu sayfa yok" };
export default function Yok() {
  return <main className="yok"><h1>Bu sayfa yok</h1><p>Adres değişmiş olabilir. Taşların hepsi koleksiyonda duruyor.</p><Link className="dugme dugme-koyu" href="/koleksiyon/">Taşlara bakın</Link></main>;
}

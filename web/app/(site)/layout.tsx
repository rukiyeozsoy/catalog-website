import { Alt, HizliIletisim, Ust } from "@/components/kabuk";
import { KatalogSaglayici } from "@/components/veri";

export default function SiteDuzeni({ children }: { children: React.ReactNode }) {
  return (
    <KatalogSaglayici>
      <a className="atla" href="#icerik">İçeriğe geçin</a>
      <Ust />
      <main id="icerik">{children}</main>
      <Alt />
      <HizliIletisim />
    </KatalogSaglayici>
  );
}

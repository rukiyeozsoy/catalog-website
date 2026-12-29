import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { SITE } from "@/lib/katalog";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Mutfak tezgahı, granit ve kuvars | Özsoy Mermer Sultanbeyli", template: "%s | Özsoy Mermer" },
  description:
    "Belenco, Çimstone, Coante, Calisco ve granit tezgah modelleri. Taşı 3D mutfak adasında deneyin, WhatsApp’tan fiyat alın.",
  openGraph: { type: "website", locale: "tr_TR", siteName: "Özsoy Mermer", images: ["/isler/paylasim.jpg"] },
};
export const viewport: Viewport = { themeColor: "#17251e" };

export default function Kok({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}

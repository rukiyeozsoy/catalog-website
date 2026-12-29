import type { Metadata } from "next";
/** Canonical ve paylaşım bilgileri tek yerden. Next, openGraph'ı üst düzenle birleştirmediği için hepsi burada verilir. */
export const sayfaMeta = (yol: string, title: string, description: string, gorsel = "/isler/paylasim.jpg"): Metadata => ({
  title, description,
  alternates: { canonical: yol },
  openGraph: { type: "website", locale: "tr_TR", siteName: "Özsoy Mermer", url: yol, title, description, images: [gorsel] },
});

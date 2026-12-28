import { SITE } from "@/lib/katalog";
export function JsonLd({ veri }: { veri: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...veri }).replace(/</g, "\\u003c") }} />;
}
export const kirinti = (adimlar: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: adimlar.map(([name, yol], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + yol })),
});

import type { MetadataRoute } from "next";
export const dynamic = "force-static";
// Panel burada bilerek yazmıyor: adresi ilan etmeyelim, sayfa zaten noindex.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: "https://ozsoygranit.com.tr/sitemap.xml" };
}

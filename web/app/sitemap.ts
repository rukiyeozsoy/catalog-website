import type { MetadataRoute } from "next";
import { baslangic, sabitMarkalar, SITE } from "@/lib/katalog";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/koleksiyon/", ...sabitMarkalar.map((m) => `/koleksiyon/${m}/`), "/rehber/", "/hakkimizda/", "/iletisim/", ...baslangic.taslar.map((t) => `/tas/${t.id}/`)].map((y) => ({ url: SITE + y }));
}

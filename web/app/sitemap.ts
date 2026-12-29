import type { MetadataRoute } from "next";
import { RENKLER } from "@/lib/renk";
import { baslangic, sabitMarkalar, SITE } from "@/lib/katalog";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/koleksiyon/", ...sabitMarkalar.map((m) => `/koleksiyon/${m}/`), ...RENKLER.map((r) => `/renk/${r.id}/`), "/rehber/", "/hakkimizda/", "/iletisim/", "/kvkk/"].map((y): MetadataRoute.Sitemap[number] => ({ url: SITE + y }))
    .concat(baslangic.taslar.map((t) => ({ url: `${SITE}/tas/${t.id}/`, images: [SITE + t.gorsel] })));
}

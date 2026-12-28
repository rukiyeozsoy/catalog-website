import type { NextConfig } from "next";

const config: NextConfig = {
  // Sunucuda Node.js gerekmesin diye site düz dosyalara çevrilir.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: import.meta.dirname },
};

export default config;

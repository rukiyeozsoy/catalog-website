"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { baslangic, type Katalog } from "@/lib/katalog";

const Ctx = createContext<Katalog>(baslangic);
export const useKatalog = () => useContext(Ctx);

/** Sayfalar derlenmiş veriyle açılır, panelde kaydedilen güncel hali arkadan gelir. */
export function KatalogSaglayici({ children }: { children: React.ReactNode }) {
  const [k, setK] = useState(baslangic);
  useEffect(() => {
    fetch("/data/katalog.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => v?.taslar && setK(v))
      .catch(() => {});
  }, []);
  return <Ctx value={k}>{children}</Ctx>;
}

"use client";
import { useState } from "react";
import { tasYolu, type Tas } from "@/lib/katalog";

/** Telefonda paylaşım menüsünü açar; desteklemeyen tarayıcıda bağlantıyı kopyalar. */
export function Paylas({ tas, ad }: { tas: Tas; ad: string }) {
  const [kopyalandi, setKopyalandi] = useState(false);
  const paylas = async () => {
    const url = location.origin + tasYolu(tas.id);
    if (navigator.share) {
      try { await navigator.share({ title: `${ad} | Özsoy Mermer`, text: `${ad} tezgah taşına bakar mısın?`, url }); return; }
      catch (h) { if ((h as Error).name === "AbortError") return; } // kullanıcı vazgeçti
    }
    try {
      await navigator.clipboard.writeText(url);
      setKopyalandi(true);
      setTimeout(() => setKopyalandi(false), 2500);
    } catch { prompt("Bağlantıyı kopyalayın:", url); }
  };
  return <button type="button" className="dugme dugme-cizgi" onClick={paylas}><span aria-live="polite">{kopyalandi ? "Bağlantı kopyalandı" : "Taşı paylaşın"}</span></button>;
}

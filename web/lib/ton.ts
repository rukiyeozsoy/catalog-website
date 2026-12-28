export const TONLAR = [
  { id: "beyaz", ad: "Beyaz" },
  { id: "bej", ad: "Bej" },
  { id: "gri", ad: "Gri" },
  { id: "siyah", ad: "Siyah" },
  { id: "kahve", ad: "Kahve" },
  { id: "kirmizi", ad: "Kızıl" },
  { id: "yesil", ad: "Yeşil" },
] as const;

export type Ton = (typeof TONLAR)[number]["id"];

/** Görselin ortalama renginden (0-255) kabaca ton çıkarır; panelden değiştirilebilir. */
export function tonBul(r: number, g: number, b: number): Ton {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const l = (max + min) / 2;
  const fark = max - min;
  let h = 0;
  if (fark > 0) {
    const R = r / 255, G = g / 255, B = b / 255;
    if (max === R) h = 60 * (((G - B) / fark) % 6);
    else if (max === G) h = 60 * ((B - R) / fark + 2);
    else h = 60 * ((R - G) / fark + 4);
    if (h < 0) h += 360;
  }
  if (l < 0.21) return h > 75 && h < 175 && fark > 0.035 ? "yesil" : "siyah";
  if (l > 0.8) return fark > 0.07 && h > 15 && h < 65 ? "bej" : "beyaz";
  if (fark < 0.055) return "gri";
  if (h > 75 && h < 175) return "yesil";
  if (h < 17 || h > 335) return l > 0.62 ? "bej" : fark > 0.1 ? "kirmizi" : "kahve";
  if (h <= 75) return l > 0.52 ? "bej" : "kahve";
  return "gri";
}

export const hex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

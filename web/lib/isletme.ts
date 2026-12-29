import { baslangic, SITE } from "./katalog";

const a = baslangic.ayarlar;
/** Çalışma saatleri tek yerden: iletişim sayfası, llms.txt ve Google verisi buradan okur. */
export const SAATLER = [
  { gun: "Pazartesi - Cuma", saat: "08:00 - 19:00" },
  { gun: "Cumartesi", saat: "08:00 - 16:00" },
  { gun: "Pazar", saat: "Kapalı" },
];
const acik = (dayOfWeek: string[], opens: string, closes: string) => ({ "@type": "OpeningHoursSpecification", dayOfWeek, opens, closes });
/** Google'a verilen işletme bilgisi; ana sayfa ve iletişimde aynı @id ile geçer. Konum (enlem, boylam) teyit edilince eklenmeli. */
export const ISLETME = {
  "@type": "HomeAndConstructionBusiness", "@id": SITE + "/#isletme", name: "Özsoy Mermer", url: SITE + "/",
  description: "Sultanbeyli, İstanbul’da granit ve kuvars mutfak ve banyo tezgahı.", sameAs: [`https://www.instagram.com/${a.instagram}/`],
  brand: baslangic.markalar.filter((m) => m.slug !== "granit").map((m) => ({ "@type": "Brand", name: m.ad })),
  telephone: a.telefon, email: a.eposta, foundingDate: "2004", image: SITE + "/isler/is-2.webp",
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.adres)}`,
  // Pazar yazılmaz: listede olmayan gün kapalı sayılır.
  openingHoursSpecification: [acik(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "08:00", "19:00"), acik(["Saturday"], "08:00", "16:00")],
  address: { "@type": "PostalAddress", streetAddress: "Necip Fazıl, Antalya Cd. No:132", postalCode: "34925", addressLocality: "Sultanbeyli", addressRegion: "İstanbul", addressCountry: "TR" },
};
export const WEBSITE = { "@type": "WebSite", "@id": SITE + "/#site", name: "Özsoy Mermer", url: SITE + "/", inLanguage: "tr", publisher: { "@id": SITE + "/#isletme" } };

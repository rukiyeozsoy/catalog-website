// Eski .NET projesindeki kayıtları ve görselleri yeni yapıya aktarır (tek seferlik).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { tonBul, hex } from "../lib/ton.ts";

const kok = path.resolve(import.meta.dirname, "..");
const eski = path.resolve(kok, "../Proje/CoreDemo/Demo/Demo/wwwroot/CoreBlogTema/images");
const markalar = [
  { slug: "belenco", ad: "Belenco" },
  { slug: "calisco", ad: "Calisco" },
  { slug: "cimstone", ad: "Çimstone" },
  { slug: "coante", ad: "Coante" },
  { slug: "granit", ad: "Granit" },
];
const duzelt = { "Cyrstal Yellow": "Crystal Yellow", "Giallo Veneziano Fioritoo": "Giallo Veneziano Fiorito" };
const dosyaDuzelt = { "volcano_black_seta.jpg": "volcano_seta.jpg" };
const tonDuzelt = {
  "New Imperial Red": "kirmizi", "Antiqu Labrad": "kirmizi", "Rosy Pink": "kirmizi", Rosavel: "kirmizi", "Santiago Red": "kirmizi",
  "Rain Forest Green": "yesil", "Verde Star": "yesil", "Verde Guatemala": "yesil", "Verde Fouco": "yesil",
};
const slug = (s) =>
  s.toLocaleLowerCase("tr").replace(/[çğıöşü]/g, (c) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" })[c])
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const kayitlar = [];
const kullanilan = new Set();
for (const satir of fs.readFileSync(path.join(kok, "scripts/eski-veri.txt"), "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)) {
  if (!satir.trim()) continue;
  const [marka, , tamAd, yol] = satir.split("|").map((x) => x.trim());
  let dosya = path.basename(yol);
  dosya = dosyaDuzelt[dosya] ?? dosya;
  const m = tamAd.match(/^(\d+)\s+(.*)$/);
  const ad = m ? m[2] : tamAd;
  kayitlar.push({ marka, kod: m ? m[1] : "", ad: duzelt[ad] ?? ad, dosya, aktif: true });
  kullanilan.add(`${marka}/${dosya}`);
}
// Klasörde duran ama veritabanında olmayanlar: panelde gizli olarak beklesin.
for (const { slug: marka } of markalar)
  for (const dosya of fs.readdirSync(path.join(eski, marka))) {
    if (kullanilan.has(`${marka}/${dosya}`) || /^[0-9a-f]{8}-/.test(dosya)) continue;
    const ad = path.parse(dosya).name.split("_").map((k) => k[0].toUpperCase() + k.slice(1)).join(" ");
    kayitlar.push({ marka, kod: "", ad, dosya, aktif: false });
  }

const taslar = await Promise.all(kayitlar.map(async (k) => {
  const girdi = path.join(eski, k.marka, k.dosya);
  const ad = slug(path.parse(k.dosya).name) + ".webp";
  const hedef = path.join(kok, "public/taslar", k.marka, ad);
  fs.mkdirSync(path.dirname(hedef), { recursive: true });
  const { data } = await sharp(girdi).flatten({ background: "#fff" }).resize(1, 1, { fit: "fill", kernel: "cubic" }).removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
  await sharp(girdi).resize({ width: 1000, height: 1000, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(hedef);
  return {
    id: slug([k.marka, k.kod, k.ad].filter(Boolean).join(" ")), marka: k.marka, kod: k.kod, ad: k.ad,
    gorsel: `/taslar/${k.marka}/${ad}`, ton: tonDuzelt[k.ad] ?? tonBul(data[0], data[1], data[2]), renk: hex(data[0], data[1], data[2]), aktif: k.aktif,
  };
}));
if (new Set(taslar.map((t) => t.id)).size !== taslar.length) throw new Error("Tekrarlanan kimlik var");

fs.mkdirSync(path.join(kok, "public/isler"), { recursive: true });
for (const n of [1, 2, 3, 4]) {
  let s = sharp(path.join(eski, "mutfak", `real${n}.jpg`)).rotate();
  if (n === 1) s = s.extract({ left: 0, top: 0, width: 1440, height: 1200 }); // sağdaki kişi kadraj dışı
  await s.resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 76 }).toFile(path.join(kok, "public/isler", `is-${n}.webp`));
}

const katalog = {
  ayarlar: {
    telefon: "+90 537 873 19 77",
    eposta: "ozsoy.rukiye@gmail.com",
    adres: "Necip Fazıl, Antalya Cd. No:132, 34925 Sultanbeyli/İstanbul",
    instagram: "ozsoymermer",
    hakkimizda:
      "Özsoy Mermer olarak 2004 yılında İstanbul’da faaliyete geçtik. Hedefimiz, mutfak ve banyolarınızı hayalinizdeki tezgahlarla en kısa sürede kullanılır kılmak.\n\nİstanbul içinde veya dışında her türlü soru ve öneriniz için hizmetinize hazırız.",
  },
  markalar, taslar,
};
fs.mkdirSync(path.join(kok, "data"), { recursive: true });
fs.writeFileSync(path.join(kok, "data/katalog.json"), JSON.stringify(katalog, null, 1));
const say = {};
for (const t of taslar) say[t.ton] = (say[t.ton] ?? 0) + 1;
console.log(taslar.length, "taş;", taslar.filter((t) => t.aktif).length, "yayında", say);
